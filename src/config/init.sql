CREATE TABLE roles (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(50) UNIQUE NOT NULL,
    descripcion TEXT,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE usuarios (
    id SERIAL PRIMARY KEY,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    nombre_completo VARCHAR(100) NOT NULL,
    tienda_id VARCHAR(50),
    mfa_habilitado BOOLEAN DEFAULT FALSE,
    mfa_secret TEXT,
    activo BOOLEAN DEFAULT TRUE,
    intentos_fallidos INT DEFAULT 0,
    bloqueado_hasta TIMESTAMP,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE usuario_roles (
    id SERIAL PRIMARY KEY,
    usuario_id INT REFERENCES usuarios(id),
    rol_id INT REFERENCES roles(id),
    asignado_por INT,
    fecha_asignacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE productos (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    precio NUMERIC(10,2),
    stock INT,
    categoria VARCHAR(50),
    tienda_id VARCHAR(50) NOT NULL,
    es_premium BOOLEAN DEFAULT FALSE,
    creado_por INT REFERENCES usuarios(id),
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Roles iniciales
INSERT INTO roles (nombre, descripcion) VALUES
('Administrador', 'Acceso total'),
('Gerente', 'Gestión de tienda'),
('Empleado', 'Ventas y stock'),
('Auditor', 'Solo lectura');