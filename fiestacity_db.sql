-- ============================================================================
-- BASE DE DATOS: FIESTACITY (Plataforma informativa de eventos - Loja, Ecuador)
-- Motor: MySQL / MariaDB (XAMPP)
-- ============================================================================

CREATE DATABASE IF NOT EXISTS fiestacity_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE fiestacity_db;

-- ----------------------------------------------------------------------------
-- 1. TABLA: roles
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS roles (
  id_rol INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(30) NOT NULL UNIQUE,
  descripcion VARCHAR(150) NULL
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 2. TABLA: usuarios (Reglas R01, R05, R06)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS usuarios (
  id_usuario INT AUTO_INCREMENT PRIMARY KEY,
  id_rol INT NOT NULL,
  nombres VARCHAR(100) NOT NULL,
  apellidos VARCHAR(100) NOT NULL,
  correo VARCHAR(150) NOT NULL UNIQUE,
  contrasena_hash VARCHAR(255) NOT NULL,
  estado TINYINT(1) NOT NULL DEFAULT 1 COMMENT '1 = activo, 0 = inactivo',
  fecha_registro DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_usuarios_rol FOREIGN KEY (id_rol)
    REFERENCES roles(id_rol)
    ON UPDATE CASCADE
    ON DELETE RESTRICT
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 3. TABLA: categorias (Reglas R06, R10)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS categorias (
  id_categoria INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(80) NOT NULL UNIQUE,
  descripcion VARCHAR(255) NULL,
  estado TINYINT(1) NOT NULL DEFAULT 1 COMMENT '1 = activa, 0 = inactiva'
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 4. TABLA: lugares
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS lugares (
  id_lugar INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL,
  direccion VARCHAR(200) NOT NULL,
  referencia VARCHAR(200) NULL
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 5. TABLA: eventos (Reglas R03, R04, R07, R08, R09, R10)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS eventos (
  id_evento INT AUTO_INCREMENT PRIMARY KEY,
  id_categoria INT NOT NULL,
  id_lugar INT NOT NULL,
  id_usuario INT NOT NULL,
  titulo VARCHAR(150) NOT NULL,
  descripcion TEXT NOT NULL,
  fecha_inicio DATE NOT NULL,
  fecha_fin DATE NULL,
  hora_inicio TIME NULL,
  hora_fin TIME NULL,
  precio DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  enlace_compra VARCHAR(500) NULL,
  imagen_url VARCHAR(500) NULL,
  estado_publicacion VARCHAR(20) NOT NULL DEFAULT 'borrador',
  fecha_creacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion DATETIME NULL ON UPDATE CURRENT_TIMESTAMP,

  -- Claves foráneas (Regla R04)
  CONSTRAINT fk_eventos_categoria FOREIGN KEY (id_categoria)
    REFERENCES categorias(id_categoria)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT fk_eventos_lugar FOREIGN KEY (id_lugar)
    REFERENCES lugares(id_lugar)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT fk_eventos_usuario FOREIGN KEY (id_usuario)
    REFERENCES usuarios(id_usuario)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,

  -- Reglas de integridad (R07, R08, R09)
  CONSTRAINT chk_evento_precio CHECK (precio >= 0.00),
  CONSTRAINT chk_evento_fechas CHECK (fecha_fin IS NULL OR fecha_fin >= fecha_inicio),
  CONSTRAINT chk_evento_estado CHECK (estado_publicacion IN ('borrador', 'publicado', 'cancelado'))
) ENGINE=InnoDB;

-- ============================================================================
-- DATOS INICIALES (SEED DATA) - LOJA, ECUADOR
-- ============================================================================

INSERT INTO roles (id_rol, nombre, descripcion) VALUES
(1, 'administrador', 'Acceso total para registrar, editar, publicar y gestionar eventos, categorías y lugares.'),
(2, 'visitante', 'Consulta pública del catálogo de eventos publicados.');

-- Contraseña de ejemplo para admin@fiestacity.ec: Admin123* (hasheada con bcrypt)
INSERT INTO usuarios (id_usuario, id_rol, nombres, apellidos, correo, contrasena_hash, estado) VALUES
(1, 1, 'Carlos Andrés', 'Mendoza Loja', 'admin@fiestacity.ec', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 1);

INSERT INTO categorias (id_categoria, nombre, descripcion, estado) VALUES
(1, 'Cultural', 'Teatro, artes escénicas, exposiciones y patrimonio de Loja.', 1),
(2, 'Musical', 'Conciertos sinfónicos, festivales independientes y recitales.', 1),
(3, 'Deportivo', 'Carreras atléticas, ciclismo de ruta y torneos locales.', 1),
(4, 'Turístico', 'Rutas ecológicas, ferias gastronómicas y recorridos patrimoniales.', 1),
(5, 'Social', 'Encuentros comunitarios, ferias de emprendimiento y beneficencia.', 1);

INSERT INTO lugares (id_lugar, nombre, direccion, referencia) VALUES
(1, 'Teatro Nacional Benjamín Carrión', 'Av. Salvador Bustamante Celi y Agustín Carrión', 'Frente al Parque Jipiro, sector norte de Loja'),
(2, 'Parque Recreacional Jipiro', 'Av. Salvador Bustamante Celi', 'Junto al complejo ferial y terminal terrestre'),
(3, 'Plaza de San Sebastián', 'Calle Bolívar y Lourdes', 'Centro Histórico de Loja, junto a la Torre del Reloj'),
(4, 'Estadio Federativo Reina del Cisne', 'Av. Emiliano Ortega y Azuay', 'Sector centro-sur, frente al Coliseo Ciudad de Loja');

INSERT INTO eventos (
  id_categoria, id_lugar, id_usuario, titulo, descripcion,
  fecha_inicio, fecha_fin, hora_inicio, hora_fin,
  precio, enlace_compra, imagen_url, estado_publicacion
) VALUES
(
  1, 1, 1,
  'Festival Internacional de Artes Vivas - Muestra Inaugural',
  'Gala de apertura con compañías nacionales e internacionales de danza contemporánea y teatro en el escenario principal de Loja.',
  '2026-12-12', '2026-12-12', '19:30:00', '22:00:00',
  15.00, 'https://boletos-externos.example.com/artes-vivas',
  'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?auto=format&fit=crop&w=900&q=80',
  'publicado'
),
(
  2, 3, 1,
  'Noche de Pasillos y Música Lojana Bajo las Estrellas',
  'Concierto acústico al aire libre con agrupaciones tradicionales de la Capital Musical del Ecuador.',
  '2026-12-18', '2026-12-18', '20:00:00', '23:00:00',
  0.00, NULL,
  'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=900&q=80',
  'publicado'
),
(
  3, 2, 1,
  'Ruta Atlética 10K Senderos de Loja',
  'Competencia urbana y ecológica que recorre los principales parques lineales de la ciudad.',
  '2026-12-20', '2026-12-20', '07:00:00', '11:30:00',
  10.00, 'https://inscripciones-externas.example.com/10k-loja',
  'https://images.unsplash.com/photo-1552674605-db6ffd4facb5?auto=format&fit=crop&w=900&q=80',
  'publicado'
);