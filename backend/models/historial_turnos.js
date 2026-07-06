import sequelize from "../data/db.js";
import { DataTypes, Model } from "sequelize";
import Turno from "./turno.js";
import Usuario from "./usuario.js";

class HistorialTurno extends Model {}

HistorialTurno.init({
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    turnoId: { type: DataTypes.INTEGER, allowNull: false },
    usuarioId: { type: DataTypes.INTEGER, allowNull: false },
    accion: { type: DataTypes.STRING, allowNull: false },       // "creacion", "confirmacion", etc.
    fechaHora: { type: DataTypes.STRING, allowNull: false },    // ISO string
    valorAnterior: { type: DataTypes.STRING, allowNull: true }, // JSON string
    valorNuevo: { type: DataTypes.STRING, allowNull: true }     // JSON string
}, {
    sequelize,
    modelName: "HistorialTurno",
    tableName: "HistorialTurnos",
    timestamps: false
});

HistorialTurno.belongsTo(Turno, { foreignKey: "turnoId" });
HistorialTurno.belongsTo(Usuario, { foreignKey: "usuarioId" });

export default HistorialTurno;