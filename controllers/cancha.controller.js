const { Cancha } = require('../models');

// Obtener todas las canchas
const obtenerCanchas = async (req, res) => {
    try {
        const canchas = await Cancha.findAll();
        return res.status(200).json({
            success: true,
            data: canchas
        });
    } catch (error) {
        console.error('Error al obtener canchas:', error);
        return res.status(500).json({
            success: false,
            message: 'Error al obtener canchas',
            error: error.message
        });
    }
};

// Obtener cancha por ID
const obtenerCanchaPorId = async (req, res) => {
    try {
        const { id } = req.params;
        const cancha = await Cancha.findByPk(id);
        
        if (!cancha) {
            return res.status(404).json({
                success: false,
                message: 'Cancha no encontrada'
            });
        }
        
        return res.status(200).json({
            success: true,
            data: cancha
        });
    } catch (error) {
        console.error('Error al obtener cancha:', error);
        return res.status(500).json({
            success: false,
            message: 'Error al obtener cancha',
            error: error.message
        });
    }
};

// Crear una nueva cancha (solo para inicializar las 4 canchas)
const crearCancha = async (req, res) => {
    try {
        const { numero, nombre, descripcion } = req.body;
        
        // Verificar si ya existe una cancha con ese número
        const canchaExistente = await Cancha.findOne({ where: { numero } });
        if (canchaExistente) {
            return res.status(400).json({
                success: false,
                message: `Ya existe una cancha con el número ${numero}`
            });
        }
        
        // Validar que el número esté entre 1 y 4
        if (numero < 1 || numero > 4) {
            return res.status(400).json({
                success: false,
                message: 'El número de cancha debe estar entre 1 y 4'
            });
        }
        
        // Crear la cancha
        const nuevaCancha = await Cancha.create({
            numero,
            nombre,
            descripcion,
            disponible: true
        });
        
        return res.status(201).json({
            success: true,
            message: 'Cancha creada con éxito',
            data: nuevaCancha
        });
    } catch (error) {
        console.error('Error al crear cancha:', error);
        
        if (error.name === 'SequelizeValidationError') {
            return res.status(400).json({
                success: false,
                message: 'Error de validación',
                errors: error.errors.map(e => ({ field: e.path, message: e.message }))
            });
        }
        
        return res.status(500).json({
            success: false,
            message: 'Error al crear cancha',
            error: error.message
        });
    }
};

// Actualizar una cancha
const actualizarCancha = async (req, res) => {
    try {
        const { id } = req.params;
        const { nombre, descripcion, disponible } = req.body;
        
        // Verificar si la cancha existe
        const cancha = await Cancha.findByPk(id);
        if (!cancha) {
            return res.status(404).json({
                success: false,
                message: 'Cancha no encontrada'
            });
        }
        
        // Actualizar los datos
        const datosActualizados = {};
        if (nombre !== undefined) datosActualizados.nombre = nombre;
        if (descripcion !== undefined) datosActualizados.descripcion = descripcion;
        if (disponible !== undefined) datosActualizados.disponible = disponible;
        
        await cancha.update(datosActualizados);
        
        const canchaActualizada = await Cancha.findByPk(id);
        
        return res.status(200).json({
            success: true,
            message: 'Cancha actualizada con éxito',
            data: canchaActualizada
        });
    } catch (error) {
        console.error('Error al actualizar cancha:', error);
        
        if (error.name === 'SequelizeValidationError') {
            return res.status(400).json({
                success: false,
                message: 'Error de validación',
                errors: error.errors.map(e => ({ field: e.path, message: e.message }))
            });
        }
        
        return res.status(500).json({
            success: false,
            message: 'Error al actualizar cancha',
            error: error.message
        });
    }
};

// Eliminar una cancha
const eliminarCancha = async (req, res) => {
    try {
        const { id } = req.params;
        
        // Verificar si la cancha existe
        const cancha = await Cancha.findByPk(id);
        if (!cancha) {
            return res.status(404).json({
                success: false,
                message: 'Cancha no encontrada'
            });
        }
        
        await cancha.destroy();
        
        return res.status(200).json({
            success: true,
            message: 'Cancha eliminada con éxito'
        });
    } catch (error) {
        console.error('Error al eliminar cancha:', error);
        return res.status(500).json({
            success: false,
            message: 'Error al eliminar cancha',
            error: error.message
        });
    }
};

// Inicializar canchas (crear las 4 canchas si no existen)
const inicializarCanchas = async (req, res) => {
    try {
        // Verificar cuántas canchas ya existen
        const conteo = await Cancha.count();
        
        if (conteo >= 4) {
            return res.status(200).json({
                success: true,
                message: 'Las canchas ya están inicializadas',
                count: conteo
            });
        }
        
        // Crear las canchas que faltan
        const canchasACrear = [];
        
        for (let i = 1; i <= 4; i++) {
            // Verificar si ya existe esta cancha
            const existeCancha = await Cancha.findOne({ where: { numero: i } });
            
            if (!existeCancha) {
                canchasACrear.push({
                    numero: i,
                    nombre: `Cancha ${i}`,
                    descripcion: `Descripción de la cancha ${i}`,
                    disponible: true
                });
            }
        }
        
        // Crear las canchas que faltan
        if (canchasACrear.length > 0) {
            await Cancha.bulkCreate(canchasACrear);
        }
        
        const canchasActualizadas = await Cancha.findAll();
        
        return res.status(200).json({
            success: true,
            message: 'Canchas inicializadas con éxito',
            data: canchasActualizadas,
            count: canchasActualizadas.length
        });
        
    } catch (error) {
        console.error('Error al inicializar canchas:', error);
        return res.status(500).json({
            success: false,
            message: 'Error al inicializar canchas',
            error: error.message
        });
    }
};

module.exports = {
    obtenerCanchas,
    obtenerCanchaPorId,
    crearCancha,
    actualizarCancha,
    eliminarCancha,
    inicializarCanchas
};
