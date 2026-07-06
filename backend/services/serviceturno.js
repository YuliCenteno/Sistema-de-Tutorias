import { Op } from "sequelize";
import Turno from "../models/turno.js";
import Tutor from "../models/tutor.js";
import HistorialTurno from "../models/historial_turnos.js";

// ─── Helpers ────────────────────────────────────────────────

async function validarDisponibilidadTutor(tutorId, fecha) {
    const tutor = await Tutor.findByPk(tutorId);
    if (!tutor) {
        const error = new Error("El tutor no existe");
        error.status = 404;
        throw error;
    }
    if (!tutor.activo) {
        const error = new Error("El tutor no está activo");
        error.status = 400;
        throw error;
    }

    const dias = JSON.parse(tutor.diasDisponibles);
    // T12:00:00 para evitar problemas de timezone al interpretar la fecha
    const diaSemana = new Date(fecha + "T12:00:00").toLocaleDateString("es-AR", { weekday: "long" });
    if (!dias.includes(diaSemana)) {
        const error = new Error(`El tutor no atiende los días ${diaSemana}`);
        error.status = 400;
        throw error;
    }

    return tutor;
}

async function validarSuperposicion(tutorId, fecha, horaInicio, horaFin, ignorarTurnoId = null) {
    const where = {
        tutorId,
        fecha,
        estado: { [Op.in]: ["solicitado", "confirmado"] },
        horaInicio: { [Op.lt]: horaFin },
        horaFin: { [Op.gt]: horaInicio }
    };

    if (ignorarTurnoId) where.id = { [Op.ne]: ignorarTurnoId };

    const superposicion = await Turno.findOne({ where });
    if (superposicion) {
        const error = new Error("El tutor ya tiene un turno en esa franja horaria");
        error.status = 400;
        throw error;
    }
}

async function registrarHistorial(turnoId, usuarioId, accion, valorAnterior, valorNuevo) {
    await HistorialTurno.create({
        turnoId,
        usuarioId,
        accion,
        fechaHora: new Date().toISOString(),
        valorAnterior: valorAnterior ? JSON.stringify(valorAnterior) : null,
        valorNuevo: valorNuevo ? JSON.stringify(valorNuevo) : null
    });
}

// ─── Servicios principales ───────────────────────────────────

async function listarTurnos({ fecha, estado, tutorId, especialidad, estudianteId,
    page = 1, limit = 10, sortBy = "fecha", order = "ASC" }) {
    const where = {};
    if (fecha) where.fecha = fecha;
    if (estado) where.estado = estado;
    if (tutorId) where.tutorId = tutorId;
    if (estudianteId) where.estudianteId = estudianteId;

    // Si hay filtro de especialidad usamos INNER JOIN, si no LEFT JOIN
    const include = [{
        model: Tutor,
        ...(especialidad ? { where: { especialidad } } : {})
    }];

    const offset = (parseInt(page) - 1) * parseInt(limit);

    const columnasSortValidas = ["fecha", "horaInicio", "estado", "tema", "id"];
    const sortColumn = columnasSortValidas.includes(sortBy) ? sortBy : "fecha";
    const sortOrder = order.toUpperCase() === "DESC" ? "DESC" : "ASC";

    const { count, rows } = await Turno.findAndCountAll({
        where,
        include,
        order: [[sortColumn, sortOrder]],
        limit: parseInt(limit),
        offset
    });

    return { total: count, pagina: parseInt(page), turnos: rows };
}

async function obtenerTurnoPorId(id) {
    const turno = await Turno.findByPk(id, { include: [Tutor] });
    if (!turno) {
        const error = new Error("Turno no encontrado");
        error.status = 404;
        throw error;
    }
    return turno;
}

async function crearTurno(datos, usuarioId) {
    const { tutorId, fecha, horaInicio, horaFin, tema, modalidad, observaciones } = datos;

    if (horaInicio >= horaFin) {
        const error = new Error("La hora de inicio debe ser menor que la hora de fin");
        error.status = 400;
        throw error;
    }

    await validarDisponibilidadTutor(tutorId, fecha);
    await validarSuperposicion(tutorId, fecha, horaInicio, horaFin);

    const turno = await Turno.create({
        tutorId, estudianteId: usuarioId, fecha, horaInicio, horaFin,
        tema, modalidad, estado: "solicitado", observaciones
    });

    await registrarHistorial(turno.id, usuarioId, "creacion", null, { estado: "solicitado" });

    return turno;
}

async function editarTurno(id, datos, usuarioId) {
    const turno = await obtenerTurnoPorId(id);

    if (turno.estado === "realizado") {
        if (datos.observaciones !== undefined) {
            const anterior = { observaciones: turno.observaciones };
            await turno.update({ observaciones: datos.observaciones });
            await registrarHistorial(id, usuarioId, "edicion", anterior, { observaciones: datos.observaciones });
            return turno;
        }
        const error = new Error("Un turno realizado solo puede modificar observaciones");
        error.status = 400;
        throw error;
    }

    // Solo permitir campos editables (no estudianteId ni estado)
    const camposEditables = ["tutorId", "fecha", "horaInicio", "horaFin", "tema", "modalidad", "observaciones"];
    const datosLimpios = {};
    camposEditables.forEach(campo => {
        if (datos[campo] !== undefined) datosLimpios[campo] = datos[campo];
    });

    const nuevoTutorId = datosLimpios.tutorId || turno.tutorId;
    const nuevaFecha = datosLimpios.fecha || turno.fecha;
    const nuevoInicio = datosLimpios.horaInicio || turno.horaInicio;
    const nuevoFin = datosLimpios.horaFin || turno.horaFin;

    if (nuevoInicio >= nuevoFin) {
        const error = new Error("La hora de inicio debe ser menor que la hora de fin");
        error.status = 400;
        throw error;
    }

    await validarDisponibilidadTutor(nuevoTutorId, nuevaFecha);
    await validarSuperposicion(nuevoTutorId, nuevaFecha, nuevoInicio, nuevoFin, id);

    const anterior = {
        tutorId: turno.tutorId, fecha: turno.fecha,
        horaInicio: turno.horaInicio, horaFin: turno.horaFin,
        tema: turno.tema, modalidad: turno.modalidad
    };
    await turno.update(datosLimpios);
    await registrarHistorial(id, usuarioId, "edicion", anterior, datosLimpios);

    return turno;
}

async function cambiarEstado(id, nuevoEstado, usuarioId) {
    const turno = await obtenerTurnoPorId(id);
    const estadoAnterior = turno.estado;

    const transicionesValidas = {
        solicitado: ["confirmado", "cancelado"],
        confirmado: ["realizado", "cancelado"],
        cancelado: [],
        realizado: []
    };

    if (!transicionesValidas[estadoAnterior].includes(nuevoEstado)) {
        const error = new Error(`No se puede pasar de "${estadoAnterior}" a "${nuevoEstado}"`);
        error.status = 400;
        throw error;
    }

    await turno.update({ estado: nuevoEstado });
    await registrarHistorial(id, usuarioId, nuevoEstado, { estado: estadoAnterior }, { estado: nuevoEstado });

    return turno;
}

async function obtenerHistorial(turnoId) {
    await obtenerTurnoPorId(turnoId);
    return await HistorialTurno.findAll({ where: { turnoId }, order: [["fechaHora", "ASC"]] });
}

async function obtenerResumen() {
    const hoy = new Date().toISOString().split("T")[0];

    const turnosHoy = await Turno.count({ where: { fecha: hoy } });
    const pendientes = await Turno.count({ where: { estado: "solicitado" } });

    const porTutor = await Turno.findAll({ include: [Tutor], attributes: ["tutorId"] });
    const conteoTutor = {};
    porTutor.forEach(t => {
        const nombre = t.Tutor?.nombre || `Tutor ${t.tutorId}`;
        conteoTutor[nombre] = (conteoTutor[nombre] || 0) + 1;
    });

    const todosTurnos = await Turno.findAll({ attributes: ["tema"] });
    const conteoTema = {};
    todosTurnos.forEach(t => {
        conteoTema[t.tema] = (conteoTema[t.tema] || 0) + 1;
    });

    const totalPorEstado = {};
    const estados = ["solicitado", "confirmado", "cancelado", "realizado"];
    for (const estado of estados) {
        totalPorEstado[estado] = await Turno.count({ where: { estado } });
    }

    return { turnosHoy, pendientes, turnosPorTutor: conteoTutor, temasMasSolicitados: conteoTema, totalPorEstado };
}

export default { listarTurnos, obtenerTurnoPorId, crearTurno, editarTurno, cambiarEstado, obtenerHistorial, obtenerResumen };
