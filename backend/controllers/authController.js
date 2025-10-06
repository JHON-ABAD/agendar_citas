const Usuario = require('../models/usuario');

exports.registrar = (req, res) => {
  const { nombre, email, password } = req.body;
  
  // Verificar si el usuario ya existe
  Usuario.obtenerPorEmail(email, (err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Error en el servidor' });
    }
    
    if (results.length > 0) {
      return res.status(400).json({ error: 'El email ya está registrado' });
    }
    
    // Crear nuevo paciente
    Usuario.crear(nombre, email, password, 'paciente', (err, results) => {
      if (err) {
        return res.status(500).json({ error: 'Error al crear usuario' });
      }
      
      res.json({ 
        mensaje: 'Usuario registrado exitosamente',
        usuario: {
          id: results.insertId,
          nombre,
          email,
          rol: 'paciente'
        }
      });
    });
  });
};

exports.login = (req, res) => {
  const { email, password } = req.body;
  
  Usuario.obtenerPorEmail(email, (err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Error en el servidor' });
    }
    
    if (results.length === 0) {
      return res.status(401).json({ error: 'Credenciales incorrectas' });
    }
    
    const usuario = results[0];
    
    // Verificar contraseña (sin hash por ahora)
    if (usuario.password !== password) {
      return res.status(401).json({ error: 'Credenciales incorrectas' });
    }
    
    res.json({
      mensaje: 'Login exitoso',
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol
      }
    });
  });
};