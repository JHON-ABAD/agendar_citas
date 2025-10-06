const Cita = require('../models/cita');

exports.obtenerCitas = (req, res) => {
  const paciente_id = req.params.id;
  
  Cita.obtenerPorPaciente(paciente_id, (err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener citas' });
    }
    
    res.json({ citas: results });
  });
};