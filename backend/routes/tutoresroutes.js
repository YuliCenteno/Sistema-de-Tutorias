import express from "express";
import Tutor from "../models/tutor.js";
import { verificarToken, verificarRol } from "../middleware/autenticjwt.js";

const router = express.Router();

// GET /api/tutores — público
router.get("/", async (req, res, next) => {
    try {
        const tutores = await Tutor.findAll({ where: { activo: true } });
        // Parsear diasDisponibles para que salga como array
        const resultado = tutores.map(t => ({
            ...t.toJSON(),
            diasDisponibles: JSON.parse(t.diasDisponibles)
        }));
        res.json(resultado);
    } catch (error) {
        next(error);
    }
});

// GET /api/tutores/todos — solo admin (incluye inactivos)
router.get("/todos", verificarToken, verificarRol("admin"), async (req, res, next) => {
    try {
        const tutores = await Tutor.findAll();
        const resultado = tutores.map(t => ({
            ...t.toJSON(),
            diasDisponibles: JSON.parse(t.diasDisponibles)
        }));
        res.json(resultado);
    } catch (error) {
        next(error);
    }
});

export default router;
