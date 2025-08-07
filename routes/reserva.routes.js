const express = require('express');
const router = express.Router();
const reservaController = require('../controllers/reserva.controller');
const { verificarAutenticacion } = require('../middlewares/auth');

// Rutas públicas
router.get('/', reservaController.obtenerReservas);
router.get('/:id', reservaController.obtenerReservaPorId);
router.get('/cancha/:canchaId', reservaController.obtenerReservasPorCancha);
router.post('/disponibilidad', reservaController.verificarDisponibilidad);

// Rutas protegidas que requieren autenticación
router.get('/usuario/:usuarioId', verificarAutenticacion, reservaController.obtenerReservasPorUsuario);
router.post('/', verificarAutenticacion, reservaController.crearReserva);
router.put('/:id/estado', verificarAutenticacion, reservaController.actualizarEstadoReserva);
router.delete('/:id', verificarAutenticacion, reservaController.eliminarReserva);

module.exports = router;
