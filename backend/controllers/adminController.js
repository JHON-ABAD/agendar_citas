const Usuario = require('../models/usuario');
const Medico = require('../models/medico');
const Cita = require('../models/cita');

exports.obtenerPacientes = (req, res) => {
  Usuario.obtenerPacientes((err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener pacientes' });
    }
    
    res.json({ pacientes: results });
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

exports.obtenerCitas = (req, res) => {
  Cita.obtenerTodas((err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener citas' });
    }
    
    res.json({ citas: results });
  });
};

exports.crearMedico = (req, res) => {
  const { nombre, email, password, especialidad, horarios } = req.body;
  
  // Verificar si el usuario ya existe
  Usuario.obtenerPorEmail(email, (err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Error en el servidor' });
    }
    
    if (results.length > 0) {
      return res.status(400).json({ error: 'El email ya está registrado' });
    }
    
    // Crear usuario médico
    Usuario.crear(nombre, email, password, 'medico', (err, results) => {
      if (err) {
        return res.status(500).json({ error: 'Error al crear usuario' });
      }
      
      const usuario_id = results.insertId;
      
      // Crear médico
      Medico.crear(usuario_id, especialidad, horarios, (err, results) => {
        if (err) {
          return res.status(500).json({ error: 'Error al crear médico' });
        }
        
        res.json({ 
          mensaje: 'Médico creado exitosamente',
          medico: {
            id: results.insertId,
            nombre,
            email,
            especialidad,
            horarios
          }
        });
      });
    });
  });
};

exports.eliminarMedico = (req, res) => {
  const { id } = req.params;
  
  // Primero eliminamos las citas asociadas al médico
  Cita.eliminarPorMedico(id, (err, citaResults) => {
    if (err) {
      return res.status(500).json({ error: 'Error al eliminar citas del médico' });
    }
    
    // Luego eliminamos el médico
    Medico.eliminar(id, (err, results) => {
      if (err) {
        return res.status(500).json({ error: 'Error al eliminar médico' });
      }
      
      if (results.affectedRows === 0) {
        return res.status(404).json({ error: 'Médico no encontrado' });
      }
      
      res.json({ 
        mensaje: 'Médico eliminado exitosamente',
        citasEliminadas: citaResults.affectedRows || 0,
        medicoEliminado: results.affectedRows
      });
    });
  });
};

exports.eliminarCita = (req, res) => {
  const { id } = req.params;
  
  Cita.eliminar(id, (err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Error al eliminar cita' });
    }
    
    if (results.affectedRows === 0) {
      return res.status(404).json({ error: 'Cita no encontrada' });
    }
    
    res.json({ 
      mensaje: 'Cita eliminada exitosamente',
      affectedRows: results.affectedRows
    });
  });
};