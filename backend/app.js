import express from "express";
import cors from "cors";
import authRoutes from "./routes/autenticroutes.js";
import turnosRoutes from "./routes/turnosroutes.js";
import tutoresRoutes from "./routes/tutoresroutes.js";
import { errorHandler } from "./middleware/errores.js";
import sequelize from "./data/db.js";
import { inicializarDb } from "./models/iniciliazarDb.js";

const app = express();

app.use(cors());
app.use(express.json());

// Rutas
app.use("/api/auth", authRoutes);
app.use("/api/tutores", tutoresRoutes);
app.use("/api/turnos", turnosRoutes);

// Middleware de errores — SIEMPRE después de las rutas
app.use(errorHandler);

const PORT = process.env.PORT || 3000;

// Sincronizar BD y cargar semilla
sequelize.sync({ alter: true }).then(async () => {
    await inicializarDb();
    app.listen(PORT, () => {
        console.log(`Servidor corriendo en http://localhost:${PORT}`);
    });
}).catch(err => {
    console.error("Error al conectar la BD:", err);
});

export default app;
