import express from "express";
import turnoService from "../services/serviceturno.js";
import { verificarToken, verificarRol } from "../middleware/autenticjwt.js";

const router = express.Router();

// GET /api/turnos/resumen — solo admin (debe ir ANTES de /:id)
router.get("/resumen", verificarToken, verificarRol("admin"), async (req, res, next) => {
    try {
        const resumen = await turnoService.obtenerResumen();
        res.json(resumen);
    } catch (error) {
        next(error);
    }
});

// GET /api/turnos — listado con filtros
router.get("/", verificarToken, async (req, res, next) => {
    try {
        const { fecha, estado, tutorId, especialidad, page, limit, sortBy, order } = req.query;

        // Estudiantes solo ven sus propios turnos
        let filtroEstudiante = {};
        if (req.usuario.rol === "estudiante") {
            filtroEstudiante = { estudianteId: req.usuario.id };
        }
        // Tutores solo ven sus turnos asignados
        if (req.usuario.rol === "tutor") {
            // Buscar el perfil de tutor del usuario
            const { default: Tutor } = await import("../models/tutor.js");
            const perfilTutor = await Tutor.findOne({ where: { usuarioId: req.usuario.id } });
            if (perfilTutor) filtroEstudiante = { tutorId: perfilTutor.id };
        }

        const resultado = await turnoService.listarTurnos({
            fecha, estado, tutorId, especialidad,
            page, limit, sortBy, order,
            ...filtroEstudiante
        });
        res.json(resultado);
    } catch (error) {
        next(error);
    }
});

// GET /api/turnos/:id — detalle
router.get("/:id", verificarToken, async (req, res, next) => {
    try {
        const turno = await turnoService.obtenerTurnoPorId(req.params.id);
        // Verificar que el estudiante solo vea sus propios turnos
        if (req.usuario.rol === "estudiante" && turno.estudianteId !== req.usuario.id) {
            const error = new Error("No tenés permisos para ver este turno");
            error.status = 403;
            throw error;
        }
        res.json(turno);
    } catch (error) {
        next(error);
    }
});

// GET /api/turnos/:id/historial
router.get("/:id/historial", verificarToken, async (req, res, next) => {
    try {
        const historial = await turnoService.obtenerHistorial(req.params.id);
        res.json(historial);
    } catch (error) {
        next(error);
    }
});

// POST /api/turnos — solo estudiantes (y admin)
router.post("/", verificarToken, verificarRol("estudiante", "admin"), async (req, res, next) => {
    try {
        const { tutorId, fecha, horaInicio, horaFin, tema, modalidad, observaciones } = req.body;
        if (!tutorId || !fecha || !horaInicio || !horaFin || !tema || !modalidad) {
            const error = new Error("tutorId, fecha, horaInicio, horaFin, tema y modalidad son obligatorios");
            error.status = 400;
            throw error;
        }
        const turno = await turnoService.crearTurno(req.body, req.usuario.id);
        res.status(201).json(turno);
    } catch (error) {
        next(error);
    }
});

// PUT /api/turnos/:id — edición general
router.put("/:id", verificarToken, async (req, res, next) => {
    try {
        const turno = await turnoService.obtenerTurnoPorId(req.params.id);
        // Solo el estudiante propietario o un admin puede editar
        if (req.usuario.rol === "estudiante" && turno.estudianteId !== req.usuario.id) {
            const error = new Error("No tenés permisos para editar este turno");
            error.status = 403;
            throw error;
        }
        // Tutores no pueden editar
        if (req.usuario.rol === "tutor") {
            const error = new Error("Los tutores no pueden editar turnos");
            error.status = 403;
            throw error;
        }
        const actualizado = await turnoService.editarTurno(req.params.id, req.body, req.usuario.id);
        res.json(actualizado);
    } catch (error) {
        next(error);
    }
});

// PATCH /api/turnos/:id/cancelar — estudiante propio, tutor asignado o admin
router.patch("/:id/cancelar", verificarToken, async (req, res, next) => {
    try {
        const turno = await turnoService.obtenerTurnoPorId(req.params.id);
        const { default: Tutor } = await import("../models/tutor.js");

        const esEstudiantePropietario = req.usuario.rol === "estudiante" && turno.estudianteId === req.usuario.id;
        const esTutorAsignado = req.usuario.rol === "tutor" && await Tutor.findOne({ where: { id: turno.tutorId, usuarioId: req.usuario.id } });
        const esAdmin = req.usuario.rol === "admin";

        if (!esEstudiantePropietario && !esTutorAsignado && !esAdmin) {
            const error = new Error("No tenés permisos para cancelar este turno");
            error.status = 403;
            throw error;
        }
        const actualizado = await turnoService.cambiarEstado(req.params.id, "cancelado", req.usuario.id);
        res.json(actualizado);
    } catch (error) {
        next(error);
    }
});

// PATCH /api/turnos/:id/confirmar — tutor asignado o admin
router.patch("/:id/confirmar", verificarToken, async (req, res, next) => {
    try {
        const turno = await turnoService.obtenerTurnoPorId(req.params.id);
        const { default: Tutor } = await import("../models/tutor.js");

        const esTutorAsignado = req.usuario.rol === "tutor" && await Tutor.findOne({ where: { id: turno.tutorId, usuarioId: req.usuario.id } });
        const esAdmin = req.usuario.rol === "admin";

        if (!esTutorAsignado && !esAdmin) {
            const error = new Error("Solo el tutor asignado o un admin puede confirmar este turno");
            error.status = 403;
            throw error;
        }
        const actualizado = await turnoService.cambiarEstado(req.params.id, "confirmado", req.usuario.id);
        res.json(actualizado);
    } catch (error) {
        next(error);
    }
});

// PATCH /api/turnos/:id/realizar — tutor asignado o admin
router.patch("/:id/realizar", verificarToken, async (req, res, next) => {
    try {
        const turno = await turnoService.obtenerTurnoPorId(req.params.id);
        const { default: Tutor } = await import("../models/tutor.js");

        const esTutorAsignado = req.usuario.rol === "tutor" && await Tutor.findOne({ where: { id: turno.tutorId, usuarioId: req.usuario.id } });
        const esAdmin = req.usuario.rol === "admin";

        if (!esTutorAsignado && !esAdmin) {
            const error = new Error("Solo el tutor asignado o un admin puede marcar este turno como realizado");
            error.status = 403;
            throw error;
        }
        const actualizado = await turnoService.cambiarEstado(req.params.id, "realizado", req.usuario.id);
        res.json(actualizado);
    } catch (error) {
        next(error);
    }
});

export default router;
