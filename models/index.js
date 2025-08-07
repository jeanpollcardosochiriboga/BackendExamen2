const Usuario = require('./Usuario');
const Cancha = require('./Cancha');
const Reserva = require('./Reserva');

// Definir las relaciones entre modelos

// Un usuario puede tener muchas reservas
Usuario.hasMany(Reserva, {
    foreignKey: 'usuarioId',
    as: 'reservas'
});

// Una reserva pertenece a un usuario
Reserva.belongsTo(Usuario, {
    foreignKey: 'usuarioId',
    as: 'usuario'
});

// Una cancha puede tener muchas reservas
Cancha.hasMany(Reserva, {
    foreignKey: 'canchaId',
    as: 'reservas'
});

// Una reserva pertenece a una cancha
Reserva.belongsTo(Cancha, {
    foreignKey: 'canchaId',
    as: 'cancha'
});

module.exports = {
    Usuario,
    Cancha,
    Reserva
};
