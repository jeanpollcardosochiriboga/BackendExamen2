const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequalize.config');
const bcrypt = require('bcrypt');

const Usuario = sequelize.define('Usuario', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    nombre: {
        type: DataTypes.STRING(100),
        allowNull: false,
        validate: {
            notEmpty: {
                msg: 'El nombre no puede estar vacío'
            },
            len: {
                args: [2, 100],
                msg: 'El nombre debe tener entre 2 y 100 caracteres'
            }
        }
    },
    correo: {
        type: DataTypes.STRING(150),
        allowNull: false,
        unique: {
            msg: 'Este correo ya está registrado'
        },
        validate: {
            isEmail: {
                msg: 'Debe ser un correo electrónico válido'
            },
            notEmpty: {
                msg: 'El correo no puede estar vacío'
            }
        }
    },
    contraseña: {
        type: DataTypes.STRING(255),
        allowNull: false,
        validate: {
            notEmpty: {
                msg: 'La contraseña no puede estar vacía'
            },
            len: {
                args: [6, 255],
                msg: 'La contraseña debe tener al menos 6 caracteres'
            }
        }
    }
}, {
    tableName: 'usuarios',
    timestamps: true,
    hooks: {
        beforeCreate: async (usuario) => {
            const rounds = parseInt(process.env.BCRYPT_ROUNDS) || 10;
            usuario.contraseña = await bcrypt.hash(usuario.contraseña, rounds);
        },
        beforeUpdate: async (usuario) => {
            if (usuario.changed('contraseña')) {
                const rounds = parseInt(process.env.BCRYPT_ROUNDS) || 10;
                usuario.contraseña = await bcrypt.hash(usuario.contraseña, rounds);
            }
        }
    }
});

// Método para comparar contraseñas
Usuario.prototype.compararContraseña = async function(contraseñaPlana) {
    return await bcrypt.compare(contraseñaPlana, this.contraseña);
};

module.exports = Usuario;
