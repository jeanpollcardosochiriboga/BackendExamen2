const express = require('express');
const router = express.Router();
const canchaController = require('../controllers/cancha.controller');

// Rutas para canchas
router.get('/', canchaController.obtenerCanchas);
router.get('/:id', canchaController.obtenerCanchaPorId);
router.post('/', canchaController.crearCancha);
router.put('/:id', canchaController.actualizarCancha);
router.delete('/:id', canchaController.eliminarCancha);
router.post('/inicializar', canchaController.inicializarCanchas);

module.exports = router;
