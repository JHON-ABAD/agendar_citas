const db = require('../config/database');

class Cita {
  static crear(fecha, hora, paciente_id, medico_id, callback) {
    const sql = 'INSERT INTO citas (fecha, hora, paciente_id, medico_id) VALUES (?, ?, ?, ?)';
    db.query(sql, [fecha, hora, paciente_id, medico_id], callback);
  }

  static obtenerPorPaciente(paciente_id, callback) {
    const sql = `
      SELECT c.id, c.fecha, c.hora, c.estado, c.motivo_cancelacion,
             u.nombre as medico_nombre, 
             m.especialidad,
             m.id as medico_id
      FROM citas c 
      JOIN medicos m ON c.medico_id = m.id 
      JOIN usuarios u ON m.usuario_id = u.id 
      WHERE c.paciente_id = ? 
      ORDER BY c.fecha DESC, c.hora DESC
    `;
    db.query(sql, [paciente_id], callback);
  }

  static obtenerPorMedico(medico_id, callback) {
    const sql = `
      SELECT c.id, c.fecha, c.hora, c.estado, c.motivo_cancelacion,
             u.nombre as paciente_nombre,
             u.email as paciente_email,
             u_p.nombre as medico_nombre,
             m.especialidad
      FROM citas c 
      JOIN usuarios u ON c.paciente_id = u.id 
      JOIN medicos m ON c.medico_id = m.id
      JOIN usuarios u_p ON m.usuario_id = u_p.id
      WHERE c.medico_id = ? 
      ORDER BY c.fecha DESC, c.hora DESC
    `;
    db.query(sql, [medico_id], callback);
  }

  static obtenerTodas(callback) {
    const sql = `
      SELECT c.id, c.fecha, c.hora, c.estado, c.motivo_cancelacion,
             u_p.nombre as paciente_nombre, 
             u_p.email as paciente_email,
             u_m.nombre as medico_nombre, 
             m.especialidad
      FROM citas c 
      JOIN usuarios u_p ON c.paciente_id = u_p.id 
      JOIN medicos m ON c.medico_id = m.id 
      JOIN usuarios u_m ON m.usuario_id = u_m.id 
      ORDER BY c.fecha DESC, c.hora DESC
    `;
    db.query(sql, callback);
  }

  static obtenerHorariosOcupados(medico_id, fecha, callback) {
    const sql = 'SELECT hora FROM citas WHERE medico_id = ? AND fecha = ? AND estado != "cancelada"';
    db.query(sql, [medico_id, fecha], callback);
  }

  static eliminar(id, callback) {
    const sql = 'DELETE FROM citas WHERE id = ?';
    db.query(sql, [id], callback);
  }

  static eliminarPorMedico(medico_id, callback) {
    const sql = 'DELETE FROM citas WHERE medico_id = ?';
    db.query(sql, [medico_id], callback);
  }

  static actualizarEstado(id, estado, callback) {
    const sql = 'UPDATE citas SET estado = ? WHERE id = ?';
    db.query(sql, [estado, id], callback);
  }

  // MODIFICADO: Ahora solo cambia a solicitud_cancelacion
  static solicitarCancelacion(id, motivo, callback) {
    const sql = 'UPDATE citas SET estado = "solicitud_cancelacion", motivo_cancelacion = ? WHERE id = ?';
    db.query(sql, [motivo, id], callback);
  }

  // NUEVO: Confirmar cancelación (médico)
  static confirmarCancelacion(id, callback) {
    const sql = 'UPDATE citas SET estado = "cancelada" WHERE id = ?';
    db.query(sql, [id], callback);
  }

  // NUEVO: Rechazar cancelación (médico)
  static rechazarCancelacion(id, callback) {
    const sql = 'UPDATE citas SET estado = "confirmada", motivo_cancelacion = NULL WHERE id = ?';
    db.query(sql, [id], callback);
  }

  static obtenerMedicoPorUsuario(usuario_id, callback) {
    const sql = 'SELECT id FROM medicos WHERE usuario_id = ?';
    db.query(sql, [usuario_id], callback);
  }

  static obtenerPorMedicoConDetalles(medico_id, callback) {
    const sql = `
        SELECT c.id, c.fecha, c.hora, c.estado, c.motivo_cancelacion,
               u.nombre as paciente_nombre,
               u.email as paciente_email,
               u.telefono as paciente_telefono
        FROM citas c 
        JOIN usuarios u ON c.paciente_id = u.id 
        WHERE c.medico_id = ? 
        ORDER BY c.fecha DESC, c.hora DESC
    `;
    db.query(sql, [medico_id], callback);
  }
}

module.exports = Cita;