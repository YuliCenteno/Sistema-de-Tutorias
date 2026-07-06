import Sequelize from "sequelize";

// A diferencia del parcial anterior que usaba :memory:,
// acá usamos un archivo real para que los datos persistan al reiniciar
const sequelize = new Sequelize({
    dialect: "sqlite",
    storage: "./data/tutorias.sqlite",
    logging: false
});

export default sequelize;