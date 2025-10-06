const express = require('express');
const router = express.Router();
const citaController = require('../controllers/citaController');

router.post('/', citaController.crear);
router.get('/horarios/:medico_id/:fecha', citaController.obtenerHorariosDisponibles);
router.put('/:id/confirmar', citaController.confirmarCita);
// MODIFICADA: Cambiada la ruta de cancelar a solicitar-cancelacion
router.put('/:id/solicitar-cancelacion', citaController.solicitarCancelacionCita);
// NUEVAS: Rutas para confirmar/rechazar cancelación
router.put('/:id/confirmar-cancelacion', citaController.confirmarCancelacion);
router.put('/:id/rechazar-cancelacion', citaController.rechazarCancelacion);

module.exports = router;