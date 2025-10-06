const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');

router.get('/pacientes', adminController.obtenerPacientes);
router.get('/medicos', adminController.obtenerMedicos);
router.get('/citas', adminController.obtenerCitas);
router.post('/medicos', adminController.crearMedico);
router.delete('/medicos/:id', adminController.eliminarMedico);
router.delete('/citas/:id', adminController.eliminarCita);

module.exports = router;