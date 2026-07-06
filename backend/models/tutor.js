import sequelize from "../data/db.js";
import { DataTypes, Model } from "sequelize";
import Usuario from "./usuario.js";

class Tutor extends Model {}

Tutor.init({
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    usuarioId: { type: DataTypes.INTEGER, allowNull: false },
    nombre: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: false },
    especialidad: { type: DataTypes.STRING, allowNull: false },
    // Se guarda como JSON string: '["lunes","miercoles"]'
    diasDisponibles: { type: DataTypes.STRING, allowNull: false },
    activo: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true }
}, {
    sequelize,
    modelName: "Tutor",
    tableName: "Tutores",
    timestamps: false
});

// Un tutor pertenece a un usuario
Tutor.belongsTo(Usuario, { foreignKey: "usuarioId" });

export default Tutor;