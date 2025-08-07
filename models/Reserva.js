const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequalize.config');

const Reserva = sequelize.define('Reserva', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    usuarioId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'usuarios',
            key: 'id'
        }
    },
    canchaId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'canchas',
            key: 'id'
        }
    },
    fecha: {
        type: DataTypes.DATEONLY,
        allowNull: false,
        validate: {
            isDate: {
                msg: 'Debe ser una fecha válida'
            },
            isAfter: {
                args: new Date().toISOString().split('T')[0],
                msg: 'La fecha de reserva debe ser posterior a hoy'
            }
        }
    },
    horaInicio: {
        type: DataTypes.TIME,
        allowNull: false,
        validate: {
            notEmpty: {
                msg: 'La hora de inicio es requerida'
            },
            is: {
                args: /^([01]?[0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$/,
                msg: 'Formato de hora inválido (HH:MM:SS)'
            }
        }
    },
    horaFin: {
        type: DataTypes.TIME,
        allowNull: false,
        validate: {
            notEmpty: {
                msg: 'La hora de fin es requerida'
            },
            is: {
                args: /^([01]?[0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$/,
                msg: 'Formato de hora inválido (HH:MM:SS)'
            }
        }
    },
    estado: {
        type: DataTypes.ENUM('activa', 'cancelada', 'completada'),
        defaultValue: 'activa',
        allowNull: false
    },
    observaciones: {
        type: DataTypes.TEXT,
        allowNull: true
    }
}, {
    tableName: 'reservas',
    timestamps: true,
    validate: {
        horaFinMayorQueInicio() {
            if (this.horaInicio >= this.horaFin) {
                throw new Error('La hora de fin debe ser posterior a la hora de inicio');
            }
        },
        duracionMinima() {
            const inicio = new Date(`2000-01-01 ${this.horaInicio}`);
            const fin = new Date(`2000-01-01 ${this.horaFin}`);
            const diferencia = (fin - inicio) / (1000 * 60); // diferencia en minutos
            
            if (diferencia < 60) {
                throw new Error('La reserva debe tener una duración mínima de 1 hora');
            }
        }
    }
});

module.exports = Reserva;
