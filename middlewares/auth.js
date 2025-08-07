const { Usuario } = require('../models');

// Middleware para verificar si el usuario está autenticado
// Este enfoque usa una autenticación básica con el ID de usuario en los headers
const verificarAutenticacion = async (req, res, next) => {
    try {
        // Obtenemos el ID del usuario desde los headers o del body como alternativa
        const usuarioId = req.headers['user-id'] || (req.body ? req.body.usuarioId : null);

        if (!usuarioId) {
            return res.status(401).json({
                success: false,
                message: 'Autenticación requerida: El ID de usuario no está presente en los headers ni en el body'
            });
        }

        // Verificar si el usuario existe
        const usuario = await Usuario.findByPk(usuarioId);
        if (!usuario) {
            return res.status(401).json({
                success: false,
                message: 'Usuario no encontrado'
            });
        }

        // Agregar información del usuario al request
        req.usuario = {
            id: usuario.id,
            nombre: usuario.nombre,
            correo: usuario.correo
        };

        next();
    } catch (error) {
        console.error('Error en autenticación:', error);
        return res.status(500).json({
            success: false,
            message: 'Error interno del servidor'
        });
    }
};

module.exports = {
    verificarAutenticacion
};
