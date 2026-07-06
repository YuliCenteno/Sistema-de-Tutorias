import jwt from "jsonwebtoken";

export const JWT_SECRET = "clave_secreta_tutorias_2026";

// Verifica que el token JWT sea válido
// Si no hay token o es inválido, responde 401
export function verificarToken(req, res, next) {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1]; // "Bearer <token>"

    if (!token) {
        return res.status(401).json({ error: "Token no proporcionado" });
    }

    try {
        const payload = jwt.verify(token, JWT_SECRET);
        req.usuario = payload; // { id, nombre, email, rol }
        next();
    } catch (error) {
        return res.status(401).json({ error: "Token inválido o expirado" });
    }
}

// Verifica que el usuario tenga alguno de los roles permitidos
// Uso: verificarRol("admin") o verificarRol("admin", "tutor")
export function verificarRol(...rolesPermitidos) {
    return (req, res, next) => {
        if (!rolesPermitidos.includes(req.usuario.rol)) {
            return res.status(403).json({ error: "No tenés permisos para esta acción" });
        }
        next();
    };
}