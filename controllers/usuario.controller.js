const { Usuario } = require('../models');
const bcrypt = require('bcrypt');

// Obtener todos los usuarios
const obtenerUsuarios = async (req, res) => {
    try {
        const usuarios = await Usuario.findAll({
            attributes: { exclude: ['contraseña'] } // No enviar las contraseñas en la respuesta
        });
        return res.status(200).json({
            success: true,
            data: usuarios
        });
    } catch (error) {
        console.error('Error al obtener usuarios:', error);
        return res.status(500).json({
            success: false,
            message: 'Error al obtener usuarios',
            error: error.message
        });
    }
};

// Obtener un usuario por ID
const obtenerUsuarioPorId = async (req, res) => {
    try {
        const { id } = req.params;
        const usuario = await Usuario.findByPk(id, {
            attributes: { exclude: ['contraseña'] }
        });
        
        if (!usuario) {
            return res.status(404).json({
                success: false,
                message: 'Usuario no encontrado'
            });
        }
        
        return res.status(200).json({
            success: true,
            data: usuario
        });
    } catch (error) {
        console.error('Error al obtener usuario:', error);
        return res.status(500).json({
            success: false,
            message: 'Error al obtener usuario',
            error: error.message
        });
    }
};

// Crear un nuevo usuario
const crearUsuario = async (req, res) => {
    try {
        const { nombre, correo, contraseña } = req.body;
        
        // Verificar si el correo ya está registrado
        const usuarioExistente = await Usuario.findOne({ where: { correo } });
        if (usuarioExistente) {
            return res.status(400).json({
                success: false,
                message: 'Este correo ya está registrado'
            });
        }
        
        // Crear el nuevo usuario
        const nuevoUsuario = await Usuario.create({
            nombre,
            correo,
            contraseña
        });
        
        // No devolver la contraseña en la respuesta
        const { contraseña: _, ...usuarioSinContraseña } = nuevoUsuario.toJSON();
        
        return res.status(201).json({
            success: true,
            message: 'Usuario creado con éxito',
            data: usuarioSinContraseña
        });
    } catch (error) {
        console.error('Error al crear usuario:', error);
        
        if (error.name === 'SequelizeValidationError') {
            return res.status(400).json({
                success: false,
                message: 'Error de validación',
                errors: error.errors.map(e => ({ field: e.path, message: e.message }))
            });
        }
        
        return res.status(500).json({
            success: false,
            message: 'Error al crear usuario',
            error: error.message
        });
    }
};

// Actualizar un usuario
const actualizarUsuario = async (req, res) => {
    try {
        const { id } = req.params;
        const { nombre, correo, contraseña } = req.body;
        
        // Verificar si el usuario existe
        const usuario = await Usuario.findByPk(id);
        if (!usuario) {
            return res.status(404).json({
                success: false,
                message: 'Usuario no encontrado'
            });
        }
        
        // Actualizar los datos
        const datosActualizados = {};
        if (nombre) datosActualizados.nombre = nombre;
        if (correo) datosActualizados.correo = correo;
        if (contraseña) datosActualizados.contraseña = contraseña;
        
        await usuario.update(datosActualizados);
        
        // No devolver la contraseña en la respuesta
        const usuarioActualizado = await Usuario.findByPk(id, {
            attributes: { exclude: ['contraseña'] }
        });
        
        return res.status(200).json({
            success: true,
            message: 'Usuario actualizado con éxito',
            data: usuarioActualizado
        });
    } catch (error) {
        console.error('Error al actualizar usuario:', error);
        
        if (error.name === 'SequelizeValidationError') {
            return res.status(400).json({
                success: false,
                message: 'Error de validación',
                errors: error.errors.map(e => ({ field: e.path, message: e.message }))
            });
        }
        
        return res.status(500).json({
            success: false,
            message: 'Error al actualizar usuario',
            error: error.message
        });
    }
};

// Eliminar un usuario
const eliminarUsuario = async (req, res) => {
    try {
        const { id } = req.params;
        
        // Verificar si el usuario existe
        const usuario = await Usuario.findByPk(id);
        if (!usuario) {
            return res.status(404).json({
                success: false,
                message: 'Usuario no encontrado'
            });
        }
        
        await usuario.destroy();
        
        return res.status(200).json({
            success: true,
            message: 'Usuario eliminado con éxito'
        });
    } catch (error) {
        console.error('Error al eliminar usuario:', error);
        return res.status(500).json({
            success: false,
            message: 'Error al eliminar usuario',
            error: error.message
        });
    }
};

// Iniciar sesión
const iniciarSesion = async (req, res) => {
    try {
        const { correo, contraseña } = req.body;
        
        // Buscar al usuario por correo
        const usuario = await Usuario.findOne({ where: { correo } });
        if (!usuario) {
            return res.status(401).json({
                success: false,
                message: 'Credenciales inválidas'
            });
        }
        
        // Verificar contraseña
        const contraseñaValida = await usuario.compararContraseña(contraseña);
        if (!contraseñaValida) {
            return res.status(401).json({
                success: false,
                message: 'Credenciales inválidas'
            });
        }
        
        // Datos del usuario para la sesión (sin contraseña)
        const usuarioData = {
            id: usuario.id,
            nombre: usuario.nombre,
            correo: usuario.correo
        };
        
        return res.status(200).json({
            success: true,
            message: 'Inicio de sesión exitoso',
            data: usuarioData,
            userId: usuario.id // Devolvemos el ID del usuario para usar en el header 'user-id'
        });
        
    } catch (error) {
        console.error('Error en inicio de sesión:', error);
        return res.status(500).json({
            success: false,
            message: 'Error en el servidor',
            error: error.message
        });
    }
};

module.exports = {
    obtenerUsuarios,
    obtenerUsuarioPorId,
    crearUsuario,
    actualizarUsuario,
    eliminarUsuario,
    iniciarSesion
};
