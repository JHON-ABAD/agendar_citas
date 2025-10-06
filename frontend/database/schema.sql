CREATE DATABASE IF NOT EXISTS citas_db;
USE citas_db;

-- Tabla de usuarios (pacientes, médicos, administradores)
CREATE TABLE usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(100) NOT NULL,
    rol ENUM('paciente', 'medico', 'admin') NOT NULL,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de médicos
CREATE TABLE medicos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL,
    especialidad VARCHAR(100) NOT NULL,
    horarios TEXT,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

-- Tabla de citas
CREATE TABLE citas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    fecha DATE NOT NULL,
    hora TIME NOT NULL,
    paciente_id INT NOT NULL,
    medico_id INT NOT NULL,
    estado ENUM('pendiente', 'confirmada', 'cancelada') DEFAULT 'pendiente',
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (paciente_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    FOREIGN KEY (medico_id) REFERENCES medicos(id) ON DELETE CASCADE
);

-- Insertar administrador por defecto
INSERT INTO usuarios (nombre, email, password, rol) VALUES 
('Administrador', 'admin@citas.com', 'admin123', 'admin');

-- Insertar algunos médicos de ejemplo
INSERT INTO usuarios (nombre, email, password, rol) VALUES 
('Dr. Juan Pérez', 'juan.perez@citas.com', 'medico123', 'medico'),
('Dra. María García', 'maria.garcia@citas.com', 'medico123', 'medico'),
('Dr. Carlos López', 'carlos.lopez@citas.com', 'medico123', 'medico');

INSERT INTO medicos (usuario_id, especialidad, horarios) VALUES 
(2, 'Cardiología', 'Lunes a Viernes: 8:00-12:00, 14:00-18:00'),
(3, 'Pediatría', 'Lunes, Miércoles, Viernes: 9:00-13:00, 15:00-19:00'),
(4, 'Dermatología', 'Martes, Jueves, Sábado: 8:00-14:00');

ALTER TABLE citas ADD COLUMN motivo_cancelacion TEXT;