const db = require('../config/database');

class Usuario {
  static crear(nombre, email, password, rol, callback) {
    const sql = 'INSERT INTO usuarios (nombre, email, password, rol) VALUES (?, ?, ?, ?)';
    db.query(sql, [nombre, email, password, rol], callback);
  }

  static obtenerPorEmail(email, callback) {
    const sql = 'SELECT * FROM usuarios WHERE email = ?';
    db.query(sql, [email], callback);
  }

  static obtenerPorId(id, callback) {
    const sql = 'SELECT * FROM usuarios WHERE id = ?';
    db.query(sql, [id], callback);
  }

  static obtenerPacientes(callback) {
    const sql = 'SELECT * FROM usuarios WHERE rol = "paciente"';
    db.query(sql, callback);
  }

  static eliminar(id, callback) {
    const sql = 'DELETE FROM usuarios WHERE id = ?';
    db.query(sql, [id], callback);
  }
}

module.exports = Usuario;