const db = require('../config/database');

class Medico {
  static obtenerTodos(callback) {
    const sql = `
      SELECT m.id, u.nombre, m.especialidad, m.horarios 
      FROM medicos m 
      JOIN usuarios u ON m.usuario_id = u.id
    `;
    db.query(sql, callback);
  }

  static obtenerPorId(id, callback) {
    const sql = `
      SELECT m.id, u.nombre, m.especialidad, m.horarios 
      FROM medicos m 
      JOIN usuarios u ON m.usuario_id = u.id 
      WHERE m.id = ?
    `;
    db.query(sql, [id], callback);
  }

  static obtenerPorEspecialidad(especialidad, callback) {
    const sql = `
      SELECT m.id, u.nombre, m.especialidad, m.horarios 
      FROM medicos m 
      JOIN usuarios u ON m.usuario_id = u.id 
      WHERE m.especialidad = ?
    `;
    db.query(sql, [especialidad], callback);
  }

  static crear(usuario_id, especialidad, horarios, callback) {
    const sql = 'INSERT INTO medicos (usuario_id, especialidad, horarios) VALUES (?, ?, ?)';
    db.query(sql, [usuario_id, especialidad, horarios], callback);
  }

  static eliminar(id, callback) {
    const sql = 'DELETE FROM medicos WHERE id = ?';
    db.query(sql, [id], callback);
  }

  static actualizar(id, especialidad, horarios, callback) {
    const sql = 'UPDATE medicos SET especialidad = ?, horarios = ? WHERE id = ?';
    db.query(sql, [especialidad, horarios, id], callback);
  }
}

module.exports = Medico;