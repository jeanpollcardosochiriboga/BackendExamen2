const { Reserva, Cancha, Usuario } = require('../models');
const sequelize = require('../config/sequalize.config');
const { Op } = require('sequelize');

// Obtener todas las reservas
const obtenerReservas = async (req, res) => {
    try {
        const reservas = await Reserva.findAll({
            include: [
                { model: Usuario, as: 'usuario', attributes: ['id', 'nombre', 'correo'] },
                { model: Cancha, as: 'cancha' }
            ]
        });
        return res.status(200).json({
            success: true,
            data: reservas
        });
    } catch (error) {
        console.error('Error al obtener reservas:', error);
        return res.status(500).json({
            success: false,
            message: 'Error al obtener reservas',
            error: error.message
        });
    }
};

// Obtener reservas por usuario
const obtenerReservasPorUsuario = async (req, res) => {
    try {
        const { usuarioId } = req.params;
        
        // Verificar si el usuario existe
        const usuario = await Usuario.findByPk(usuarioId);
        if (!usuario) {
            return res.status(404).json({
                success: false,
                message: 'Usuario no encontrado'
            });
        }
        
        const reservas = await Reserva.findAll({
            where: { usuarioId },
            include: [
                { model: Cancha, as: 'cancha' }
            ],
            order: [['fecha', 'ASC'], ['horaInicio', 'ASC']]
        });
        
        return res.status(200).json({
            success: true,
            data: reservas
        });
    } catch (error) {
        console.error('Error al obtener reservas del usuario:', error);
        return res.status(500).json({
            success: false,
            message: 'Error al obtener reservas del usuario',
            error: error.message
        });
    }
};

// Obtener reservas por cancha
const obtenerReservasPorCancha = async (req, res) => {
    try {
        const { canchaId } = req.params;
        
        // Verificar si la cancha existe
        const cancha = await Cancha.findByPk(canchaId);
        if (!cancha) {
            return res.status(404).json({
                success: false,
                message: 'Cancha no encontrada'
            });
        }
        
        const reservas = await Reserva.findAll({
            where: { canchaId },
            include: [
                { model: Usuario, as: 'usuario', attributes: ['id', 'nombre', 'correo'] }
            ],
            order: [['fecha', 'ASC'], ['horaInicio', 'ASC']]
        });
        
        return res.status(200).json({
            success: true,
            data: reservas
        });
    } catch (error) {
        console.error('Error al obtener reservas de la cancha:', error);
        return res.status(500).json({
            success: false,
            message: 'Error al obtener reservas de la cancha',
            error: error.message
        });
    }
};

// Obtener una reserva por ID
const obtenerReservaPorId = async (req, res) => {
    try {
        const { id } = req.params;
        const reserva = await Reserva.findByPk(id, {
            include: [
                { model: Usuario, as: 'usuario', attributes: ['id', 'nombre', 'correo'] },
                { model: Cancha, as: 'cancha' }
            ]
        });
        
        if (!reserva) {
            return res.status(404).json({
                success: false,
                message: 'Reserva no encontrada'
            });
        }
        
        return res.status(200).json({
            success: true,
            data: reserva
        });
    } catch (error) {
        console.error('Error al obtener reserva:', error);
        return res.status(500).json({
            success: false,
            message: 'Error al obtener reserva',
            error: error.message
        });
    }
};

// Verificar disponibilidad de cancha
const verificarDisponibilidad = async (req, res) => {
    try {
        const { canchaId, fecha, horaInicio, horaFin } = req.body;
        
        // Verificar si la cancha existe
        const cancha = await Cancha.findByPk(canchaId);
        if (!cancha) {
            return res.status(404).json({
                success: false,
                message: 'Cancha no encontrada'
            });
        }
        
        // Verificar si la cancha está disponible en ese horario
        const reservasExistentes = await Reserva.findAll({
            where: {
                canchaId,
                fecha,
                estado: 'activa',
                [Op.or]: [
                    // Caso 1: La hora de inicio cae dentro de otra reserva
                    {
                        horaInicio: { [Op.lt]: horaFin },
                        horaFin: { [Op.gt]: horaInicio }
                    },
                    // Caso 2: La hora de fin cae dentro de otra reserva
                    {
                        horaInicio: { [Op.lt]: horaFin },
                        horaFin: { [Op.gt]: horaInicio }
                    }
                ]
            }
        });
        
        const disponible = reservasExistentes.length === 0;
        
        return res.status(200).json({
            success: true,
            disponible,
            reservasConflicto: !disponible ? reservasExistentes : []
        });
    } catch (error) {
        console.error('Error al verificar disponibilidad:', error);
        return res.status(500).json({
            success: false,
            message: 'Error al verificar disponibilidad',
            error: error.message
        });
    }
};

// Crear una nueva reserva
const crearReserva = async (req, res) => {
    const t = await sequelize.transaction();
    
    try {
        const { usuarioId, canchaId, fecha, horaInicio, horaFin, observaciones } = req.body;
        
        // Verificar si el usuario existe
        const usuario = await Usuario.findByPk(usuarioId);
        if (!usuario) {
            await t.rollback();
            return res.status(404).json({
                success: false,
                message: 'Usuario no encontrado'
            });
        }
        
        // Verificar si la cancha existe
        const cancha = await Cancha.findByPk(canchaId);
        if (!cancha) {
            await t.rollback();
            return res.status(404).json({
                success: false,
                message: 'Cancha no encontrada'
            });
        }
        
        // Verificar si la cancha está disponible en ese horario
        const reservasExistentes = await Reserva.findAll({
            where: {
                canchaId,
                fecha,
                estado: 'activa',
                [Op.or]: [
                    // Caso 1: La hora de inicio cae dentro de otra reserva
                    {
                        horaInicio: { [Op.lt]: horaFin },
                        horaFin: { [Op.gt]: horaInicio }
                    },
                    // Caso 2: La hora de fin cae dentro de otra reserva
                    {
                        horaInicio: { [Op.lt]: horaFin },
                        horaFin: { [Op.gt]: horaInicio }
                    }
                ]
            },
            transaction: t
        });
        
        if (reservasExistentes.length > 0) {
            await t.rollback();
            return res.status(400).json({
                success: false,
                message: 'La cancha no está disponible en el horario seleccionado',
                reservasConflicto: reservasExistentes
            });
        }
        
        // Crear la reserva
        const nuevaReserva = await Reserva.create({
            usuarioId,
            canchaId,
            fecha,
            horaInicio,
            horaFin,
            estado: 'activa',
            observaciones
        }, { transaction: t });
        
        await t.commit();
        
        // Obtener la reserva con los datos relacionados
        const reservaCompleta = await Reserva.findByPk(nuevaReserva.id, {
            include: [
                { model: Usuario, as: 'usuario', attributes: ['id', 'nombre', 'correo'] },
                { model: Cancha, as: 'cancha' }
            ]
        });
        
        return res.status(201).json({
            success: true,
            message: 'Reserva creada con éxito',
            data: reservaCompleta
        });
    } catch (error) {
        await t.rollback();
        console.error('Error al crear reserva:', error);
        
        if (error.name === 'SequelizeValidationError') {
            return res.status(400).json({
                success: false,
                message: 'Error de validación',
                errors: error.errors.map(e => ({ field: e.path, message: e.message }))
            });
        }
        
        return res.status(500).json({
            success: false,
            message: 'Error al crear reserva',
            error: error.message
        });
    }
};

// Actualizar el estado de una reserva (Activa, Cancelada, Completada)
const actualizarEstadoReserva = async (req, res) => {
    try {
        const { id } = req.params;
        const { estado, observaciones } = req.body;
        
        // Validar el estado
        if (!['activa', 'cancelada', 'completada'].includes(estado)) {
            return res.status(400).json({
                success: false,
                message: 'Estado inválido. Los estados permitidos son: activa, cancelada, completada'
            });
        }
        
        // Verificar si la reserva existe
        const reserva = await Reserva.findByPk(id);
        if (!reserva) {
            return res.status(404).json({
                success: false,
                message: 'Reserva no encontrada'
            });
        }
        
        // Actualizar el estado
        const datosActualizados = { estado };
        if (observaciones !== undefined) datosActualizados.observaciones = observaciones;
        
        await reserva.update(datosActualizados);
        
        // Obtener la reserva actualizada con los datos relacionados
        const reservaActualizada = await Reserva.findByPk(id, {
            include: [
                { model: Usuario, as: 'usuario', attributes: ['id', 'nombre', 'correo'] },
                { model: Cancha, as: 'cancha' }
            ]
        });
        
        return res.status(200).json({
            success: true,
            message: 'Estado de la reserva actualizado con éxito',
            data: reservaActualizada
        });
    } catch (error) {
        console.error('Error al actualizar estado de reserva:', error);
        
        if (error.name === 'SequelizeValidationError') {
            return res.status(400).json({
                success: false,
                message: 'Error de validación',
                errors: error.errors.map(e => ({ field: e.path, message: e.message }))
            });
        }
        
        return res.status(500).json({
            success: false,
            message: 'Error al actualizar estado de reserva',
            error: error.message
        });
    }
};

// Eliminar una reserva
const eliminarReserva = async (req, res) => {
    try {
        const { id } = req.params;
        
        // Verificar si la reserva existe
        const reserva = await Reserva.findByPk(id);
        if (!reserva) {
            return res.status(404).json({
                success: false,
                message: 'Reserva no encontrada'
            });
        }
        
        await reserva.destroy();
        
        return res.status(200).json({
            success: true,
            message: 'Reserva eliminada con éxito'
        });
    } catch (error) {
        console.error('Error al eliminar reserva:', error);
        return res.status(500).json({
            success: false,
            message: 'Error al eliminar reserva',
            error: error.message
        });
    }
};

module.exports = {
    obtenerReservas,
    obtenerReservasPorUsuario,
    obtenerReservasPorCancha,
    obtenerReservaPorId,
    verificarDisponibilidad,
    crearReserva,
    actualizarEstadoReserva,
    eliminarReserva
};
