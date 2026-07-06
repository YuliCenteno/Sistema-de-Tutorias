import bcrypt from "bcrypt";
import Usuario from "./usuario.js";
import Tutor from "./tutor.js";
import Turno from "./turno.js";
import HistorialTurno from "./historial_turnos.js";

export async function inicializarDb() {
    const count = await Usuario.count();
    if (count > 0) {
        console.log("BD ya inicializada, saltando semilla.");
        return;
    }

    console.log("Cargando datos semilla...");

    // Contraseña para todos: "password123"
    const hash = await bcrypt.hash("password123", 10);

    // Admin
    const admin = await Usuario.create({
        nombre: "Admin Sistema", email: "admin@tutorias.com",
        passwordHash: hash, rol: "admin", activo: true
    });

    // Tutores (usuarios)
    const usuarioTutor1 = await Usuario.create({ nombre: "Marina López", email: "marina@tutorias.com", passwordHash: hash, rol: "tutor", activo: true });
    const usuarioTutor2 = await Usuario.create({ nombre: "Carlos Romero", email: "carlos@tutorias.com", passwordHash: hash, rol: "tutor", activo: true });
    const usuarioTutor3 = await Usuario.create({ nombre: "Sofía Benítez", email: "sofia@tutorias.com", passwordHash: hash, rol: "tutor", activo: true });
    const usuarioTutor4 = await Usuario.create({ nombre: "Lucas Vera", email: "lucas@tutorias.com", passwordHash: hash, rol: "tutor", activo: true });
    const usuarioTutor5 = await Usuario.create({ nombre: "Valentina Cruz", email: "vale@tutorias.com", passwordHash: hash, rol: "tutor", activo: true });

    // Estudiantes
    const est1 = await Usuario.create({ nombre: "Tomás García", email: "tomas@tutorias.com", passwordHash: hash, rol: "estudiante", activo: true });
    const est2 = await Usuario.create({ nombre: "Lucía Fernández", email: "lucia@tutorias.com", passwordHash: hash, rol: "estudiante", activo: true });
    const est3 = await Usuario.create({ nombre: "Mateo Sánchez", email: "mateo@tutorias.com", passwordHash: hash, rol: "estudiante", activo: true });

    // Perfiles de tutor
    const tutor1 = await Tutor.create({ usuarioId: usuarioTutor1.id, nombre: "Marina López", email: "marina@tutorias.com", especialidad: "backend", diasDisponibles: JSON.stringify(["lunes", "miércoles", "viernes"]), activo: true });
    const tutor2 = await Tutor.create({ usuarioId: usuarioTutor2.id, nombre: "Carlos Romero", email: "carlos@tutorias.com", especialidad: "frontend", diasDisponibles: JSON.stringify(["martes", "jueves"]), activo: true });
    const tutor3 = await Tutor.create({ usuarioId: usuarioTutor3.id, nombre: "Sofía Benítez", email: "sofia@tutorias.com", especialidad: "testing", diasDisponibles: JSON.stringify(["lunes", "martes", "miércoles"]), activo: true });
    const tutor4 = await Tutor.create({ usuarioId: usuarioTutor4.id, nombre: "Lucas Vera", email: "lucas@tutorias.com", especialidad: "seguridad", diasDisponibles: JSON.stringify(["miércoles", "viernes"]), activo: true });
    const tutor5 = await Tutor.create({ usuarioId: usuarioTutor5.id, nombre: "Valentina Cruz", email: "vale@tutorias.com", especialidad: "backend", diasDisponibles: JSON.stringify(["lunes", "jueves", "viernes"]), activo: true });

    // 12 turnos en distintos estados
    // Fechas fijas para no depender del día actual
    const t1 = await Turno.create({ tutorId: tutor1.id, estudianteId: est1.id, fecha: "2026-06-16", horaInicio: "10:00", horaFin: "10:30", tema: "JWT y middlewares", modalidad: "virtual", estado: "solicitado" });
    const t2 = await Turno.create({ tutorId: tutor1.id, estudianteId: est2.id, fecha: "2026-06-16", horaInicio: "11:00", horaFin: "11:30", tema: "Express Router", modalidad: "presencial", estado: "confirmado" });
    const t3 = await Turno.create({ tutorId: tutor2.id, estudianteId: est1.id, fecha: "2026-06-17", horaInicio: "09:00", horaFin: "09:45", tema: "React Hooks", modalidad: "virtual", estado: "confirmado" });
    const t4 = await Turno.create({ tutorId: tutor2.id, estudianteId: est3.id, fecha: "2026-06-17", horaInicio: "10:00", horaFin: "10:30", tema: "React Router", modalidad: "virtual", estado: "solicitado" });
    const t5 = await Turno.create({ tutorId: tutor3.id, estudianteId: est2.id, fecha: "2026-06-16", horaInicio: "14:00", horaFin: "14:30", tema: "Jest y Supertest", modalidad: "virtual", estado: "realizado", observaciones: "Muy buena clase" });
    const t6 = await Turno.create({ tutorId: tutor3.id, estudianteId: est3.id, fecha: "2026-06-16", horaInicio: "15:00", horaFin: "15:30", tema: "Pruebas de integración", modalidad: "presencial", estado: "cancelado" });
    const t7 = await Turno.create({ tutorId: tutor4.id, estudianteId: est1.id, fecha: "2026-06-18", horaInicio: "10:00", horaFin: "11:00", tema: "CORS y seguridad", modalidad: "virtual", estado: "solicitado" });
    const t8 = await Turno.create({ tutorId: tutor4.id, estudianteId: est2.id, fecha: "2026-06-18", horaInicio: "11:00", horaFin: "11:30", tema: "Autenticación JWT", modalidad: "virtual", estado: "confirmado" });
    const t9 = await Turno.create({ tutorId: tutor5.id, estudianteId: est3.id, fecha: "2026-06-19", horaInicio: "09:00", horaFin: "09:30", tema: "Sequelize ORM", modalidad: "presencial", estado: "solicitado" });
    const t10 = await Turno.create({ tutorId: tutor5.id, estudianteId: est1.id, fecha: "2026-06-19", horaInicio: "10:00", horaFin: "10:30", tema: "Backend con Express", modalidad: "virtual", estado: "realizado", observaciones: "Excelente explicación" });
    const t11 = await Turno.create({ tutorId: tutor1.id, estudianteId: est3.id, fecha: "2026-06-20", horaInicio: "09:00", horaFin: "09:30", tema: "JWT y middlewares", modalidad: "virtual", estado: "solicitado" });
    const t12 = await Turno.create({ tutorId: tutor3.id, estudianteId: est1.id, fecha: "2026-06-18", horaInicio: "09:00", horaFin: "09:30", tema: "Mocking en Jest", modalidad: "presencial", estado: "confirmado" });

    // Historial inicial para cada turno
    const seeds = [
        [t1.id, est1.id], [t2.id, est2.id], [t3.id, est1.id], [t4.id, est3.id],
        [t5.id, est2.id], [t6.id, est3.id], [t7.id, est1.id], [t8.id, est2.id],
        [t9.id, est3.id], [t10.id, est1.id], [t11.id, est3.id], [t12.id, est1.id]
    ];

    for (const [turnoId, userId] of seeds) {
        await HistorialTurno.create({
            turnoId, usuarioId: userId, accion: "creacion",
            fechaHora: new Date().toISOString(),
            valorAnterior: null, valorNuevo: JSON.stringify({ estado: "solicitado" })
        });
    }

    console.log("✅ Semilla cargada correctamente.");
    console.log("Usuarios de prueba (password: password123):");
    console.log("  admin@tutorias.com — admin");
    console.log("  marina@tutorias.com — tutor");
    console.log("  tomas@tutorias.com — estudiante");
}
