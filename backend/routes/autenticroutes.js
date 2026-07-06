import express from "express";
import autenticacionService from "../services/autenticacion.js";

const router = express.Router();

// POST /api/auth/register
router.post("/register", async (req, res, next) => {
    try {
        const { nombre, email, password, rol } = req.body;
        if (!nombre || !email || !password) {
            const error = new Error("nombre, email y password son obligatorios");
            error.status = 400;
            throw error;
        }
        const usuario = await autenticacionService.registrar({ nombre, email, password, rol });
        res.status(201).json(usuario);
    } catch (error) {
        next(error);
    }
});

// POST /api/auth/login
router.post("/login", async (req, res, next) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            const error = new Error("email y password son obligatorios");
            error.status = 400;
            throw error;
        }
        const resultado = await autenticacionService.login({ email, password });
        res.json(resultado);
    } catch (error) {
        next(error);
    }
});

export default router;
