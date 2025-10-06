const express = require('express');
const router = express.Router();
const medicoController = require('../controllers/medicoController');

router.get('/', medicoController.obtenerMedicos);
router.get('/:usuario_id/citas', medicoController.obtenerCitas); // Cambiado de :id a :usuario_id
router.get('/especialidad/:especialidad', medicoController.obtenerMedicosPorEspecialidad);

module.exports = router;