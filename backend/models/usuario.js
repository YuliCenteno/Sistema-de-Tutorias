import sequelize from "../data/db.js";
import { DataTypes, Model } from "sequelize";

class Usuario extends Model {}

Usuario.init({
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    nombre: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: false, unique: true },
    passwordHash: { type: DataTypes.STRING, allowNull: false },
    rol: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: "estudiante",
        validate: { isIn: [["estudiante", "tutor", "admin"]] }
    },
    activo: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true }
}, {
    sequelize,
    modelName: "Usuario",
    tableName: "Usuarios",
    timestamps: false
});

export default Usuario;