const Cita = require('../models/cita');

exports.crear = (req, res) => {
  const { fecha, hora, paciente_id, medico_id } = req.body;
  
  // Verificar disponibilidad
  Cita.obtenerHorariosOcupados(medico_id, fecha, (err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Error al verificar disponibilidad' });
    }
    
    const horariosOcupados = results.map(r => r.hora);
    
    if (horariosOcupados.includes(hora)) {
      return res.status(400).json({ error: 'El horario no está disponible' });
    }
    
    // Crear cita
    Cita.crear(fecha, hora, paciente_id, medico_id, (err, results) => {
      if (err) {
        return res.status(500).json({ error: 'Error al crear cita' });
      }
      
      res.json({ 
        mensaje: 'Cita agendada exitosamente',
        cita: {
          id: results.insertId,
          fecha,
          hora,
          paciente_id,
          medico_id,
          estado: 'pendiente'
        }
      });
    });
  });
};

exports.obtenerHorariosDisponibles = (req, res) => {
  const { medico_id, fecha } = req.params;
  
  Cita.obtenerHorariosOcupados(medico_id, fecha, (err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener horarios' });
    }
    
    const horariosOcupados = results.map(r => r.hora);
    
    // Generar horarios disponibles (de 8:00 a 18:00, cada 30 minutos)
    const horariosDisponibles = [];
    for (let h = 8; h < 18; h++) {
      for (let m = 0; m < 60; m += 30) {
        const hora = `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:00`;
        if (!horariosOcupados.includes(hora)) {
          horariosDisponibles.push(hora);
        }
      }
    }
    
    res.json({ horariosDisponibles });
  });
};

exports.confirmarCita = (req, res) => {
  const { id } = req.params;
  
  Cita.actualizarEstado(id, 'confirmada', (err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Error al confirmar cita' });
    }
    
    if (results.affectedRows === 0) {
      return res.status(404).json({ error: 'Cita no encontrada' });
    }
    
    res.json({ mensaje: 'Cita confirmada exitosamente' });
  });
};

// MODIFICADO: Ahora solo solicita cancelación
exports.solicitarCancelacionCita = (req, res) => {
  const { id } = req.params;
  const { motivo } = req.body;
  
  if (!motivo) {
    return res.status(400).json({ error: 'El motivo de cancelación es requerido' });
  }
  
  Cita.solicitarCancelacion(id, motivo, (err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Error al solicitar cancelación' });
    }
    
    if (results.affectedRows === 0) {
      return res.status(404).json({ error: 'Cita no encontrada' });
    }
    
    res.json({ mensaje: 'Solicitud de cancelación enviada al médico' });
  });
};

// NUEVO: Médico confirma cancelación
exports.confirmarCancelacion = (req, res) => {
  const { id } = req.params;
  
  Cita.actualizarEstado(id, 'cancelada', (err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Error al confirmar cancelación' });
    }
    
    if (results.affectedRows === 0) {
      return res.status(404).json({ error: 'Cita no encontrada' });
    }
    
    res.json({ mensaje: 'Cancelación confirmada exitosamente' });
  });
};

// NUEVO: Médico rechaza cancelación
exports.rechazarCancelacion = (req, res) => {
  const { id } = req.params;
  
  Cita.rechazarCancelacion(id, (err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Error al rechazar cancelación' });
    }
    
    if (results.affectedRows === 0) {
      return res.status(404).json({ error: 'Cita no encontrada' });
    }
    
    res.json({ mensaje: 'Solicitud de cancelación rechazada' });
  });
};