import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import Usuario from "../models/usuario.js";
import { JWT_SECRET } from "../middleware/autenticjwt.js";

async function registrar({ nombre, email, password, rol }) {
    const existe = await Usuario.findOne({ where: { email } });
    if (existe) {
        const error = new Error("Ya existe un usuario con ese email");
        error.status = 400;
        throw error;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const usuario = await Usuario.create({ nombre, email, passwordHash, rol: rol || "estudiante" });

    return { id: usuario.id, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol };
}

async function login({ email, password }) {
    const usuario = await Usuario.findOne({ where: { email } });
    if (!usuario) {
        const error = new Error("Email o contraseña incorrectos");
        error.status = 401;
        throw error;
    }

    if (!usuario.activo) {
        const error = new Error("El usuario está deshabilitado");
        error.status = 401;
        throw error;
    }

    const passwordOk = await bcrypt.compare(password, usuario.passwordHash);
    if (!passwordOk) {
        const error = new Error("Email o contraseña incorrectos");
        error.status = 401;
        throw error;
    }

    const token = jwt.sign(
        { id: usuario.id, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol },
        JWT_SECRET,
        { expiresIn: "8h" }
    );

    return { token, rol: usuario.rol, nombre: usuario.nombre, id: usuario.id };
}

export default { registrar, login };
