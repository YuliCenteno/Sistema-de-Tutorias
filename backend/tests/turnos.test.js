import request from "supertest";
import app from "../app.js";
import sequelize from "../data/db.js";
import Usuario from "../models/usuario.js";
import Tutor from "../models/tutor.js";
import Turno from "../models/turno.js";
import bcrypt from "bcrypt";

let tokenAdmin, tokenEstudiante, tokenTutor;
let tutorId, estudianteId, adminId;
let turnoIdExistente;

beforeAll(async () => {
    await sequelize.sync({ force: true });

    const hash = await bcrypt.hash("test123", 10);

    const admin = await Usuario.create({ nombre: "Admin Test", email: "admin@test.com", passwordHash: hash, rol: "admin", activo: true });
    const usuTutor = await Usuario.create({ nombre: "Tutor Test", email: "tutor@test.com", passwordHash: hash, rol: "tutor", activo: true });
    const usuEst = await Usuario.create({ nombre: "Estudiante Test", email: "est@test.com", passwordHash: hash, rol: "estudiante", activo: true });

    adminId = admin.id;
    estudianteId = usuEst.id;

    const tutor = await Tutor.create({
        usuarioId: usuTutor.id, nombre: "Tutor Test", email: "tutor@test.com",
        especialidad: "backend",
        diasDisponibles: JSON.stringify(["lunes", "martes", "miércoles", "jueves", "viernes"]),
        activo: true
    });
    tutorId = tutor.id;

    const resAdmin = await request(app).post("/api/auth/login").send({ email: "admin@test.com", password: "test123" });
    tokenAdmin = resAdmin.body.token;
    const resTutor = await request(app).post("/api/auth/login").send({ email: "tutor@test.com", password: "test123" });
    tokenTutor = resTutor.body.token;
    const resEst = await request(app).post("/api/auth/login").send({ email: "est@test.com", password: "test123" });
    tokenEstudiante = resEst.body.token;
});

afterAll(async () => { await sequelize.close(); });

describe("Auth", () => {
    test("login correcto devuelve token y rol", async () => {
        const res = await request(app).post("/api/auth/login").send({ email: "admin@test.com", password: "test123" });
        expect(res.status).toBe(200);
        expect(res.body).toHaveProperty("token");
        expect(res.body.rol).toBe("admin");
    });

    test("login con contraseña incorrecta devuelve 401", async () => {
        const res = await request(app).post("/api/auth/login").send({ email: "admin@test.com", password: "mala" });
        expect(res.status).toBe(401);
        expect(res.body).toHaveProperty("error");
    });
});

describe("Listado de turnos", () => {
    test("sin token devuelve 401", async () => {
        const res = await request(app).get("/api/turnos");
        expect(res.status).toBe(401);
    });

    test("con token admin devuelve lista paginada", async () => {
        const res = await request(app).get("/api/turnos").set("Authorization", `Bearer ${tokenAdmin}`);
        expect(res.status).toBe(200);
        expect(res.body).toHaveProperty("turnos");
        expect(res.body).toHaveProperty("total");
    });

    test("filtro por estado funciona", async () => {
        const res = await request(app).get("/api/turnos?estado=solicitado").set("Authorization", `Bearer ${tokenAdmin}`);
        expect(res.status).toBe(200);
        res.body.turnos.forEach(t => expect(t.estado).toBe("solicitado"));
    });
});

describe("Detalle de turno", () => {
    beforeAll(async () => {
        const turno = await Turno.create({ tutorId, estudianteId, fecha: "2026-06-16", horaInicio: "10:00", horaFin: "10:30", tema: "Test", modalidad: "virtual", estado: "solicitado" });
        turnoIdExistente = turno.id;
    });

    test("turno existente devuelve 200", async () => {
        const res = await request(app).get(`/api/turnos/${turnoIdExistente}`).set("Authorization", `Bearer ${tokenAdmin}`);
        expect(res.status).toBe(200);
        expect(res.body.id).toBe(turnoIdExistente);
    });

    test("turno inexistente devuelve 404", async () => {
        const res = await request(app).get("/api/turnos/99999").set("Authorization", `Bearer ${tokenAdmin}`);
        expect(res.status).toBe(404);
        expect(res.body).toHaveProperty("error");
    });
});

describe("Creacion de turnos", () => {
    test("creacion valida devuelve 201", async () => {
        const res = await request(app)
            .post("/api/turnos").set("Authorization", `Bearer ${tokenEstudiante}`)
            .send({ tutorId, fecha: "2026-06-15", horaInicio: "09:00", horaFin: "09:30", tema: "Express", modalidad: "virtual" });
        expect(res.status).toBe(201);
        expect(res.body.estado).toBe("solicitado");
    });

    test("horario inconsistente devuelve 400", async () => {
        const res = await request(app)
            .post("/api/turnos").set("Authorization", `Bearer ${tokenEstudiante}`)
            .send({ tutorId, fecha: "2026-06-15", horaInicio: "10:00", horaFin: "09:00", tema: "Test", modalidad: "virtual" });
        expect(res.status).toBe(400);
        expect(res.body.error).toMatch(/hora/i);
    });

    test("superposicion horaria devuelve 400", async () => {
        await request(app).post("/api/turnos").set("Authorization", `Bearer ${tokenEstudiante}`)
            .send({ tutorId, fecha: "2026-06-15", horaInicio: "14:00", horaFin: "14:30", tema: "Tema1", modalidad: "virtual" });
        const res = await request(app).post("/api/turnos").set("Authorization", `Bearer ${tokenEstudiante}`)
            .send({ tutorId, fecha: "2026-06-15", horaInicio: "14:15", horaFin: "14:45", tema: "Tema2", modalidad: "virtual" });
        expect(res.status).toBe(400);
        expect(res.body.error).toMatch(/franja/i);
    });

    test("dia no disponible devuelve 400", async () => {
        const usuDos = await Usuario.create({ nombre: "T2", email: "t2@test.com", passwordHash: await bcrypt.hash("x", 10), rol: "tutor", activo: true });
        const tutorDos = await Tutor.create({ usuarioId: usuDos.id, nombre: "T2", email: "t2@test.com", especialidad: "frontend", diasDisponibles: JSON.stringify(["lunes"]), activo: true });
        // 2026-06-16 es martes
        const res = await request(app).post("/api/turnos").set("Authorization", `Bearer ${tokenEstudiante}`)
            .send({ tutorId: tutorDos.id, fecha: "2026-06-16", horaInicio: "10:00", horaFin: "10:30", tema: "Test", modalidad: "virtual" });
        expect(res.status).toBe(400);
        expect(res.body.error).toMatch(/no atiende/i);
    });
});

describe("Permisos", () => {
    test("sin JWT devuelve 401", async () => {
        const res = await request(app).post("/api/turnos").send({});
        expect(res.status).toBe(401);
    });

    test("estudiante no puede confirmar turno ajeno: 403", async () => {
        const turno = await Turno.create({ tutorId, estudianteId: adminId, fecha: "2026-06-16", horaInicio: "20:00", horaFin: "20:30", tema: "X", modalidad: "virtual", estado: "solicitado" });
        const res = await request(app).patch(`/api/turnos/${turno.id}/confirmar`).set("Authorization", `Bearer ${tokenEstudiante}`);
        expect(res.status).toBe(403);
    });

    test("estudiante no puede acceder al resumen: 403", async () => {
        const res = await request(app).get("/api/turnos/resumen").set("Authorization", `Bearer ${tokenEstudiante}`);
        expect(res.status).toBe(403);
    });
});

describe("Edicion de turno", () => {
    test("reasignar a tutor con superposicion devuelve 400", async () => {
        const usuOtro = await Usuario.create({ nombre: "TO", email: "to@test.com", passwordHash: await bcrypt.hash("x", 10), rol: "tutor", activo: true });
        const tutorOcupado = await Tutor.create({ usuarioId: usuOtro.id, nombre: "TO", email: "to@test.com", especialidad: "backend", diasDisponibles: JSON.stringify(["lunes", "martes", "miércoles", "jueves", "viernes"]), activo: true });
        await Turno.create({ tutorId: tutorOcupado.id, estudianteId, fecha: "2026-06-15", horaInicio: "08:00", horaFin: "08:30", tema: "Ocupado", modalidad: "virtual", estado: "confirmado" });
        const turnoEditar = await Turno.create({ tutorId, estudianteId, fecha: "2026-06-15", horaInicio: "07:00", horaFin: "07:30", tema: "Editar", modalidad: "virtual", estado: "solicitado" });
        const res = await request(app).put(`/api/turnos/${turnoEditar.id}`).set("Authorization", `Bearer ${tokenAdmin}`)
            .send({ tutorId: tutorOcupado.id, fecha: "2026-06-15", horaInicio: "08:00", horaFin: "08:30" });
        expect(res.status).toBe(400);
        expect(res.body.error).toMatch(/franja/i);
    });
});
