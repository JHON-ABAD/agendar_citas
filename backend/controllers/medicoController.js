const Cita = require('../models/cita');
const Medico = require('../models/medico');

exports.obtenerCitas = (req, res) => {
  const usuario_id = req.params.usuario_id;
  
  // Primero obtener el ID del médico basado en el usuario_id
  Cita.obtenerMedicoPorUsuario(usuario_id, (err, medicoResults) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener médico' });
    }
    
    if (medicoResults.length === 0) {
      return res.status(404).json({ error: 'Médico no encontrado' });
    }
    
    const medico_id = medicoResults[0].id;
    
    // Luego obtener las citas del médico
    Cita.obtenerPorMedico(medico_id, (err, results) => {
      if (err) {
        return res.status(500).json({ error: 'Error al obtener citas' });
      }
      
      res.json({ citas: results });
    });
  });
};

exports.obtenerMedicos = (req, res) => {
  Medico.obtenerTodos((err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener médicos' });
    }
    
    res.json({ medicos: results });
  });
};

exports.obtenerMedicosPorEspecialidad = (req, res) => {
  const { especialidad } = req.params;
  
  Medico.obtenerPorEspecialidad(especialidad, (err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener médicos' });
    }
    
    res.json({ medicos: results });
  });
};