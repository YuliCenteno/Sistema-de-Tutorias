import sequelize from "../data/db.js";
import { DataTypes, Model } from "sequelize";
import Tutor from "./tutor.js";
import Usuario from "./usuario.js";

class Turno extends Model {}

Turno.init({
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    tutorId: { type: DataTypes.INTEGER, allowNull: false },
    estudianteId: { type: DataTypes.INTEGER, allowNull: false },
    fecha: { type: DataTypes.STRING, allowNull: false },       // "2026-06-18"
    horaInicio: { type: DataTypes.STRING, allowNull: false },  // "10:00"
    horaFin: { type: DataTypes.STRING, allowNull: false },     // "10:30"
    tema: { type: DataTypes.STRING, allowNull: false },
    modalidad: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: { isIn: [["presencial", "virtual"]] }
    },
    estado: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: "solicitado",
        validate: { isIn: [["solicitado", "confirmado", "cancelado", "realizado"]] }
    },
    observaciones: { type: DataTypes.STRING, allowNull: true }
}, {
    sequelize,
    modelName: "Turno",
    tableName: "Turnos",
    timestamps: false
});

// Relaciones
Turno.belongsTo(Tutor, { foreignKey: "tutorId" });
Turno.belongsTo(Usuario, { foreignKey: "estudianteId", as: "estudiante" });

export default Turno;