// Middleware de errores — debe tener los 4 parámetros (err, req, res, next)
// y registrarse DESPUÉS de todas las rutas en app.js
export function errorHandler(err, req, res, next) {
    console.error("Error:", err.message);
    const status = err.status || 500;
    res.status(status).json({ error: err.message || "Error interno del servidor" });
}