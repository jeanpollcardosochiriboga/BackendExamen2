const { Sequelize } = require('sequelize');
require('dotenv').config();

const username = process.env.DB_USER || 'root';
const password = process.env.DB_PASSWORD || 'admin';
const bdd_name = process.env.DB_NAME || 'examen2_backend';
const hostName = process.env.DB_HOST || 'localhost';

// Conexión inicial sin especificar la base de datos
const initialSequelize = new Sequelize(`mysql://${username}:${password}@${hostName}`);

// Crear la base de datos si no existe
initialSequelize.query(`CREATE DATABASE IF NOT EXISTS ${bdd_name};`)
    .then(() => {
        console.log('BDD creada o ya existía');
        return initialSequelize.close(); // Cerrar la conexión inicial
    })
    .catch((error) => {
        console.error('Error al crear la BDD', error);
        process.exit(1); // Termina el proceso si hay un error
    });

// Conectar a la base de datos específica y sincronizar modelos
const sequelize = new Sequelize(bdd_name, username, password, {
    host: hostName,
    dialect: 'mysql'
});


// Se sincroniza los modelos con la base de datos
sequelize.sync({ force: false }).then(() => {
    console.log('Base de datos sincronizada');
}).catch(err => {
    console.log('Error al sincronizar la BDD', err);
});

module.exports = sequelize; // Exportar la instancia de Sequelize para usarla en otros archivos
