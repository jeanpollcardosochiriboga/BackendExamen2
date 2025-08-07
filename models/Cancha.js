const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequalize.config');

const Cancha = sequelize.define('Cancha', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    numero: {
        type: DataTypes.INTEGER,
        allowNull: false,
        unique: {
            msg: 'El número de cancha debe ser único'
        },
        validate: {
            min: {
                args: [1],
                msg: 'El número de cancha debe ser mayor a 0'
            },
            max: {
                args: [4],
                msg: 'Solo existen 4 canchas disponibles'
            }
        }
    },
    nombre: {
        type: DataTypes.STRING(50),
        allowNull: false,
        validate: {
            notEmpty: {
                msg: 'El nombre de la cancha no puede estar vacío'
            }
        }
    },
    disponible: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
        allowNull: false
    },
    descripcion: {
        type: DataTypes.TEXT,
        allowNull: true
    }
}, {
    tableName: 'canchas',
    timestamps: true
});

module.exports = Cancha;
