import React, { useState, useEffect, useMemo } from 'react';
import {
  Calendar,
  MapPin,
  Search,
  Filter,
  Ticket,
  ExternalLink,
  ShieldCheck,
  LogOut,
  Plus,
  Edit3,
  Trash2,
  Eye,
  Database,
  Code2,
  CheckCircle2,
  XCircle,
  Clock,
  Music,
  Sparkles,
  Users,
  Building2,
  Tag,
  AlertCircle,
  Info,
  Copy,
  Check,
  RotateCcw,
  ChevronRight,
  Lock,
  LayoutDashboard,
  FileText,
  DollarSign,
  X
} from 'lucide-react';

// ============================================================================
// 1. ESQUEMA RELACIONAL Y DATOS INICIALES REALISTAS DE LOJA, ECUADOR
// Basado estrictamente en el diseño de base de datos FIESTACITY (UF2)
// Tablas: roles, usuarios, categorias, lugares, eventos
// ============================================================================

const STORAGE_KEY = 'fiestacity_loja_db_v1';

const INITIAL_DATABASE = {
  roles: [
    {
      id_rol: 1,
      nombre: 'administrador',
      descripcion: 'Administrador general de FIESTACITY con permisos CRUD sobre eventos, categorías y lugares de Loja.'
    },
    {
      id_rol: 2,
      nombre: 'visitante',
      descripcion: 'Ciudadano o turista que consulta la agenda pública informativa de eventos sin necesidad de registro.'
    }
  ],
  usuarios: [
    {
      id_usuario: 1,
      id_rol: 1,
      nombres: 'Carlos Andrés',
      apellidos: 'Jaramillo Ochoa',
      correo: 'admin@fiestacity.ec',
      contrasena_hash: 'Admin123*', // Simulación educativa para entorno demo
      estado: 1,
      fecha_registro: '2026-01-10 08:30:00'
    },
    {
      id_usuario: 2,
      id_rol: 1,
      nombres: 'María Fernanda',
      apellidos: 'Cueva Burneo',
      correo: 'cultura@fiestacity.ec',
      contrasena_hash: 'Loja2026*',
      estado: 1,
      fecha_registro: '2026-01-15 10:15:00'
    }
  ],
  categorias: [
    {
      id_categoria: 1,
      nombre: 'Cultural',
      descripcion: 'Artes escénicas, teatro, exposiciones pictóricas, literatura y patrimonio lojano.',
      estado: 1
    },
    {
      id_categoria: 2,
      nombre: 'Musical',
      descripcion: 'Conciertos sinfónicos, música nacional, festivales independientes y recitales en vivo.',
      estado: 1
    },
    {
      id_categoria: 3,
      nombre: 'Deportivo',
      descripcion: 'Encuentros futbolísticos, ciclismo de montaña, atletismo urbano y torneos intercantonales.',
      estado: 1
    },
    {
      id_categoria: 4,
      nombre: 'Turístico',
      descripcion: 'Rutas ecológicas, ferias gastronómicas, aviturismo y recorridos por parroquias como Vilcabamba.',
      estado: 1
    },
    {
      id_categoria: 5,
      nombre: 'Social',
      descripcion: 'Encuentros comunitarios, ferias de emprendimiento juvenil y jornadas cívicas.',
      estado: 1
    }
  ],
  lugares: [
    {
      id_lugar: 1,
      nombre: 'Teatro Nacional Benjamín Carrión Mora',
      direccion: 'Av. Salvador Bustamante Celi y Agustín Carrión Palacios',
      referencia: 'Sector Jipiro, junto al Complejo Ferial Simón Bolívar, norte de Loja.'
    },
    {
      id_lugar: 2,
      nombre: 'Parque Recreacional Jipiro',
      direccion: 'Av. Salvador Bustamante Celi s/n',
      referencia: 'Frente a la Urb. La Pradera, ingreso principal por la réplica de la Catedral de San Basilio.'
    },
    {
      id_lugar: 3,
      nombre: 'Plaza de San Sebastián',
      direccion: 'Calle Bolívar entre Lourdes y Mercadillo',
      referencia: 'Centro Histórico de Loja, junto a la Torre del Reloj y Museo de la Cultura Lojana.'
    },
    {
      id_lugar: 4,
      nombre: 'Estadio Federativo Reina del Cisne',
      direccion: 'Av. Emiliano Ortega y Macará',
      referencia: 'A dos cuadras del Parque Bolívar, ingreso general por la tribuna occidental.'
    },
    {
      id_lugar: 5,
      nombre: 'Centro Cultural Alfredo Mora Reyes',
      direccion: 'Calle Bernardo Valdivieso y Rocafuerte',
      referencia: 'Frente al Parque Central de Loja, edificio patrimonial municipal.'
    },
    {
      id_lugar: 6,
      nombre: 'Parque Central de Vilcabamba',
      direccion: 'Calle Diego Vaca de Vega y Bolívar, Parroquia Vilcabamba',
      referencia: 'Valle de la Longevidad, a 42 km al sur de la ciudad de Loja.'
    }
  ],
  eventos: [
    {
      id_evento: 1,
      id_categoria: 1,
      id_lugar: 1,
      id_usuario: 1,
      titulo: 'Gala Inaugural: XI Festival Internacional de Artes Vivas Loja',
      descripcion: 'Espectáculo multidisciplinario de teatro contemporáneo, danza aérea y mapping escénico con elencos invitados de Ecuador, España y Colombia celebrando la capital cultural del país.',
      fecha_inicio: '2026-11-14',
      fecha_fin: '2026-11-14',
      hora_inicio: '19:30',
      hora_fin: '22:00',
      precio: 15.00,
      enlace_compra: 'https://www.festivaldeloja.com/entradas-gala',
      imagen_url: 'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?auto=format&fit=crop&w=1000&q=80',
      estado_publicacion: 'publicado',
      fecha_creacion: '2026-02-01 09:00:00',
      fecha_actualizacion: '2026-02-05 14:20:00'
    },
    {
      id_evento: 2,
      id_categoria: 2,
      id_lugar: 3,
      id_usuario: 1,
      titulo: 'Noche de Pasillos y Serenata Lojana bajo la Torre',
      descripcion: 'Concierto al aire libre con la Orquesta Sinfónica de Loja y tríos tradicionales interpretando lo mejor del pentagrama nacional en el corazón histórico de San Sebastián.',
      fecha_inicio: '2026-12-08',
      fecha_fin: '2026-12-08',
      hora_inicio: '20:00',
      hora_fin: '22:30',
      precio: 0.00,
      enlace_compra: '',
      imagen_url: 'https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?auto=format&fit=crop&w=1000&q=80',
      estado_publicacion: 'publicado',
      fecha_creacion: '2026-02-10 11:30:00',
      fecha_actualizacion: '2026-02-10 11:30:00'
    },
    {
      id_evento: 3,
      id_categoria: 4,
      id_lugar: 2,
      id_usuario: 2,
      titulo: 'Feria Gastronómica y Artesanal "Sabores del Sur"',
      descripcion: 'Degustación de repe lojano, cecina, tamales, horchata y café de altura de Quilanga y Espíndola. Incluye recorrido guiado por los monumentos culturales de Jipiro.',
      fecha_inicio: '2026-12-12',
      fecha_fin: '2026-12-13',
      hora_inicio: '09:30',
      hora_fin: '18:00',
      precio: 0.00,
      enlace_compra: '',
      imagen_url: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1000&q=80',
      estado_publicacion: 'publicado',
      fecha_creacion: '2026-02-14 16:00:00',
      fecha_actualizacion: '2026-02-14 16:00:00'
    },
    {
      id_evento: 4,
      id_categoria: 3,
      id_lugar: 4,
      id_usuario: 1,
      titulo: 'Clásico del Sur: Libertad FC vs. Deportivo Cuenca',
      descripcion: 'Encuentro oficial por la LigaPro Serie A en el Estadio Federativo Reina del Cisne. Apertura de puertas 2 horas antes del pitazo inicial.',
      fecha_inicio: '2026-12-19',
      fecha_fin: '2026-12-19',
      hora_inicio: '15:30',
      hora_fin: '17:30',
      precio: 8.50,
      enlace_compra: 'https://www.superticket.ec/libertad-fc-loja',
      imagen_url: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1000&q=80',
      estado_publicacion: 'publicado',
      fecha_creacion: '2026-02-18 10:00:00',
      fecha_actualizacion: '2026-02-19 09:45:00'
    },
    {
      id_evento: 5,
      id_categoria: 4,
      id_lugar: 6,
      id_usuario: 2,
      titulo: 'Ruta del Café de Especialidad y Sendero Mandango',
      descripcion: 'Caminata interpretativa hacia el cerro Mandango en Vilcabamba con cata profesional de cafés especiales lojanos premiados en Taza Dorada.',
      fecha_inicio: '2026-12-20',
      fecha_fin: '2026-12-20',
      hora_inicio: '07:30',
      hora_fin: '14:00',
      precio: 12.00,
      enlace_compra: 'https://www.vilcabambatours.ec/reserva-ruta-cafe',
      imagen_url: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1000&q=80',
      estado_publicacion: 'publicado',
      fecha_creacion: '2026-02-20 12:00:00',
      fecha_actualizacion: '2026-02-20 12:00:00'
    },
    {
      id_evento: 6,
      id_categoria: 5,
      id_lugar: 5,
      id_usuario: 2,
      titulo: 'Exposición Pictórica "Colores de la Castellana"',
      descripcion: 'Muestra colectiva de jóvenes artistas plásticos de la Universidad Nacional de Loja y el Conservatorio Salvador Bustamante Celi.',
      fecha_inicio: '2026-12-22',
      fecha_fin: '2026-12-28',
      hora_inicio: '10:00',
      hora_fin: '18:30',
      precio: 0.00,
      enlace_compra: '',
      imagen_url: 'https://images.unsplash.com/photo-1531243269054-5ebf6f34081e?auto=format&fit=crop&w=1000&q=80',
      estado_publicacion: 'borrador',
      fecha_creacion: '2026-02-22 15:10:00',
      fecha_actualizacion: '2026-02-22 15:10:00'
    },
    {
      id_evento: 7,
      id_categoria: 2,
      id_lugar: 1,
      id_usuario: 1,
      titulo: 'Recital de Cámara: Cuerdas del Zamora (Reprogramado)',
      descripcion: 'Concierto de violín y guitarra clásica suspendido temporalmente por mantenimiento acústico de sala.',
      fecha_inicio: '2026-11-28',
      fecha_fin: '2026-11-28',
      hora_inicio: '19:00',
      hora_fin: '21:00',
      precio: 5.00,
      enlace_compra: '',
      imagen_url: 'https://images.unsplash.com/photo-1511192336575-5a79af67a629?auto=format&fit=crop&w=1000&q=80',
      estado_publicacion: 'cancelado',
      fecha_creacion: '2026-02-02 18:00:00',
      fecha_actualizacion: '2026-02-25 11:00:00'
    }
  ]
};

// ============================================================================
// 2. GENERADOR DE SCRIPT SQL (DDL + DML) PARA MYSQL / MARIADB (XAMPP)
// ============================================================================
function generateFullSQLScript(db) {
  const escapeSQL = (val) => {
    if (val === null || val === undefined) return 'NULL';
    if (typeof val === 'number') return val;
    return `'${String(val).replace(/'/g, "''")}'`;
  };

  let sql = `-- ============================================================================
-- SCRIPT DE BASE DE DATOS RELACIONAL: FIESTACITY (LOJA, ECUADOR)
-- Motor compatible: MySQL 8.0+ / MariaDB 10.4+ (XAMPP)
-- Cotejamiento: utf8mb4_unicode_ci
-- ============================================================================

CREATE DATABASE IF NOT EXISTS fiestacity_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE fiestacity_db;

SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS eventos;
DROP TABLE IF EXISTS usuarios;
DROP TABLE IF EXISTS lugares;
DROP TABLE IF EXISTS categorias;
DROP TABLE IF EXISTS roles;

-- 1. Tabla: roles
CREATE TABLE roles (
  id_rol INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(50) NOT NULL UNIQUE,
  descripcion VARCHAR(255) NULL
) ENGINE=InnoDB;

-- 2. Tabla: usuarios (R01, R05)
CREATE TABLE usuarios (
  id_usuario INT AUTO_INCREMENT PRIMARY KEY,
  id_rol INT NOT NULL,
  nombres VARCHAR(100) NOT NULL,
  apellidos VARCHAR(100) NOT NULL,
  correo VARCHAR(150) NOT NULL UNIQUE,
  contrasena_hash VARCHAR(255) NOT NULL,
  estado TINYINT(1) NOT NULL DEFAULT 1,
  fecha_registro DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_usuarios_rol FOREIGN KEY (id_rol)
    REFERENCES roles(id_rol) ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

-- 3. Tabla: categorias (R06)
CREATE TABLE categorias (
  id_categoria INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(80) NOT NULL UNIQUE,
  descripcion VARCHAR(255) NULL,
  estado TINYINT(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB;

-- 4. Tabla: lugares (Espacios físicos de Loja)
CREATE TABLE lugares (
  id_lugar INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(150) NOT NULL,
  direccion VARCHAR(255) NOT NULL,
  referencia VARCHAR(255) NULL
) ENGINE=InnoDB;

-- 5. Tabla: eventos (R02, R03, R04, R07, R08, R09, R10)
CREATE TABLE eventos (
  id_evento INT AUTO_INCREMENT PRIMARY KEY,
  id_categoria INT NOT NULL,
  id_lugar INT NOT NULL,
  id_usuario INT NOT NULL,
  titulo VARCHAR(180) NOT NULL,
  descripcion TEXT NOT NULL,
  fecha_inicio DATE NOT NULL,
  fecha_fin DATE NOT NULL,
  hora_inicio TIME NOT NULL,
  hora_fin TIME NULL,
  precio DECIMAL(10,2) NOT NULL DEFAULT 0.00 CHECK (precio >= 0),
  enlace_compra VARCHAR(500) NULL,
  imagen_url VARCHAR(500) NULL,
  estado_publicacion ENUM('borrador', 'publicado', 'cancelado') NOT NULL DEFAULT 'borrador',
  fecha_creacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT chk_fechas_evento CHECK (fecha_fin >= fecha_inicio),
  CONSTRAINT fk_eventos_categoria FOREIGN KEY (id_categoria)
    REFERENCES categorias(id_categoria) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_eventos_lugar FOREIGN KEY (id_lugar)
    REFERENCES lugares(id_lugar) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_eventos_usuario FOREIGN KEY (id_usuario)
    REFERENCES usuarios(id_usuario) ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

-- Índices recomendados para búsquedas públicas rápidas
CREATE INDEX idx_eventos_estado_fecha ON eventos(estado_publicacion, fecha_inicio);
CREATE INDEX idx_eventos_categoria ON eventos(id_categoria);
CREATE INDEX idx_eventos_lugar ON eventos(id_lugar);

-- ============================================================================
-- INSERCIÓN DE DATOS ACTUALES DESDE LA APLICACIÓN
-- ============================================================================

`;

  // Roles
  sql += `-- Registros tabla: roles\n`;
  db.roles.forEach(r => {
    sql += `INSERT INTO roles (id_rol, nombre, descripcion) VALUES (${r.id_rol}, ${escapeSQL(r.nombre)}, ${escapeSQL(r.descripcion)});\n`;
  });

  // Usuarios
  sql += `\n-- Registros tabla: usuarios\n`;
  db.usuarios.forEach(u => {
    sql += `INSERT INTO usuarios (id_usuario, id_rol, nombres, apellidos, correo, contrasena_hash, estado, fecha_registro) VALUES (${u.id_usuario}, ${u.id_rol}, ${escapeSQL(u.nombres)}, ${escapeSQL(u.apellidos)}, ${escapeSQL(u.correo)}, ${escapeSQL(u.contrasena_hash)}, ${u.estado}, ${escapeSQL(u.fecha_registro)});\n`;
  });

  // Categorías
  sql += `\n-- Registros tabla: categorias\n`;
  db.categorias.forEach(c => {
    sql += `INSERT INTO categorias (id_categoria, nombre, descripcion, estado) VALUES (${c.id_categoria}, ${escapeSQL(c.nombre)}, ${escapeSQL(c.descripcion)}, ${c.estado});\n`;
  });

  // Lugares
  sql += `\n-- Registros tabla: lugares\n`;
  db.lugares.forEach(l => {
    sql += `INSERT INTO lugares (id_lugar, nombre, direccion, referencia) VALUES (${l.id_lugar}, ${escapeSQL(l.nombre)}, ${escapeSQL(l.direccion)}, ${escapeSQL(l.referencia)});\n`;
  });

  // Eventos
  sql += `\n-- Registros tabla: eventos\n`;
  db.eventos.forEach(e => {
    sql += `INSERT INTO eventos (id_evento, id_categoria, id_lugar, id_usuario, titulo, descripcion, fecha_inicio, fecha_fin, hora_inicio, hora_fin, precio, enlace_compra, imagen_url, estado_publicacion, fecha_creacion, fecha_actualizacion) VALUES (${e.id_evento}, ${e.id_categoria}, ${e.id_lugar}, ${e.id_usuario}, ${escapeSQL(e.titulo)}, ${escapeSQL(e.descripcion)}, ${escapeSQL(e.fecha_inicio)}, ${escapeSQL(e.fecha_fin)}, ${escapeSQL(e.hora_inicio)}, ${escapeSQL(e.hora_fin || null)}, ${Number(e.precio).toFixed(2)}, ${escapeSQL(e.enlace_compra || null)}, ${escapeSQL(e.imagen_url || null)}, ${escapeSQL(e.estado_publicacion)}, ${escapeSQL(e.fecha_creacion)}, ${escapeSQL(e.fecha_actualizacion)});\n`;
  });

  sql += `\nSET FOREIGN_KEY_CHECKS = 1;\n`;
  return sql;
}

// ============================================================================
// 3. UTILIDADES DE FORMATO Y FECHAS
// ============================================================================
function formatDateSpanish(dateStr) {
  if (!dateStr) return '';
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('es-EC', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}

function getCurrentDateTimeString() {
  const now = new Date();
  return now.toISOString().slice(0, 19).replace('T', ' ');
}

function getCategoryBadgeStyle(categoryName) {
  const map = {
    Cultural: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    Musical: 'bg-amber-100 text-amber-900 border-amber-200',
    Deportivo: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    Turístico: 'bg-sky-100 text-sky-800 border-sky-200',
    Social: 'bg-rose-100 text-rose-800 border-rose-200'
  };
  return map[categoryName] || 'bg-slate-100 text-slate-800 border-slate-200';
}

// ============================================================================
// 4. COMPONENTE PRINCIPAL: APP
// ============================================================================
export default function App() {
  // Estado principal de la BD relacional persistida en LocalStorage
  const [db, setDb] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.roles && parsed.usuarios && parsed.categorias && parsed.lugares && parsed.eventos) {
          return parsed;
        }
      }
    } catch (err) {
      console.error('Error cargando LocalStorage:', err);
    }
    return INITIAL_DATABASE;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch (err) {
      console.error('Error guardando LocalStorage:', err);
    }
  }, [db]);

  // Estado de Sesión / Autenticación (R01, R05)
  const [currentUser, setCurrentUser] = useState(null);
  const [activeMode, setActiveMode] = useState('public'); // 'public' | 'admin'
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  // Estado para notificaciones Toast internas (sin alert/confirm nativos)
  const [toast, setToast] = useState(null);
  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((prev) => (prev && prev.message === message ? null : prev));
    }, 4000);
  };

  // Diálogo de confirmación personalizado (reemplazo seguro de window.confirm)
  const [confirmDialog, setConfirmDialog] = useState(null);

  // ==========================================================================
  // ESTADOS DE LA VISTA PÚBLICA (VISITANTES - R02, R03, R09)
  // ==========================================================================
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('all');
  const [selectedPlaceFilter, setSelectedPlaceFilter] = useState('all');
  const [priceFilter, setPriceFilter] = useState('all'); // 'all' | 'free' | 'paid'
  const [selectedEventDetail, setSelectedEventDetail] = useState(null);

  // ==========================================================================
  // ESTADOS DEL PANEL DE ADMINISTRACIÓN (R01, R04, R06, R07, R08, R10)
  // ==========================================================================
  const [adminTab, setAdminTab] = useState('dashboard'); // 'dashboard' | 'eventos' | 'categorias' | 'lugares' | 'sql'
  const [eventModalOpen, setEventModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);

  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);

  const [placeModalOpen, setPlaceModalOpen] = useState(false);
  const [editingPlace, setEditingPlace] = useState(null);

  // ==========================================================================
  // SELECTORES RELACIONALES (JOINS EN MEMORIA)
  // ==========================================================================
  const enrichedEvents = useMemo(() => {
    return db.eventos.map((ev) => {
      const categoria = db.categorias.find((c) => c.id_categoria === ev.id_categoria);
      const lugar = db.lugares.find((l) => l.id_lugar === ev.id_lugar);
      const usuario = db.usuarios.find((u) => u.id_usuario === ev.id_usuario);
      return {
        ...ev,
        categoriaNombre: categoria ? categoria.nombre : 'Sin categoría',
        categoriaActiva: categoria ? categoria.estado === 1 : false,
        lugarNombre: lugar ? lugar.nombre : 'Lugar por definir',
        lugarDireccion: lugar ? lugar.direccion : '',
        lugarReferencia: lugar ? lugar.referencia : '',
        autorNombre: usuario ? `${usuario.nombres} ${usuario.apellidos}` : 'Administrador'
      };
    });
  }, [db]);

  // Regla R02 & R09: Visitantes solo ven eventos con estado_publicacion === 'publicado' y categoría activa
  const publicEvents = useMemo(() => {
    return enrichedEvents
      .filter((ev) => ev.estado_publicacion === 'publicado' && ev.categoriaActiva)
      .filter((ev) => {
        const matchesQuery =
          ev.titulo.toLowerCase().includes(searchQuery.toLowerCase()) ||
          ev.descripcion.toLowerCase().includes(searchQuery.toLowerCase()) ||
          ev.lugarNombre.toLowerCase().includes(searchQuery.toLowerCase());

        const matchesCategory =
          selectedCategoryFilter === 'all' ||
          String(ev.id_categoria) === String(selectedCategoryFilter);

        const matchesPlace =
          selectedPlaceFilter === 'all' ||
          String(ev.id_lugar) === String(selectedPlaceFilter);

        const matchesPrice =
          priceFilter === 'all' ||
          (priceFilter === 'free' && Number(ev.precio) === 0) ||
          (priceFilter === 'paid' && Number(ev.precio) > 0);

        return matchesQuery && matchesCategory && matchesPlace && matchesPrice;
      })
      .sort((a, b) => a.fecha_inicio.localeCompare(b.fecha_inicio));
  }, [enrichedEvents, searchQuery, selectedCategoryFilter, selectedPlaceFilter, priceFilter]);

  // Métricas del Dashboard Administrativo
  const metrics = useMemo(() => {
    const publicados = db.eventos.filter((e) => e.estado_publicacion === 'publicado').length;
    const borradores = db.eventos.filter((e) => e.estado_publicacion === 'borrador').length;
    const cancelados = db.eventos.filter((e) => e.estado_publicacion === 'cancelado').length;
    const gratuitos = db.eventos.filter((e) => Number(e.precio) === 0).length;
    const categoriasActivas = db.categorias.filter((c) => c.estado === 1).length;
    const lugaresRegistrados = db.lugares.length;

    return {
      totalEventos: db.eventos.length,
      publicados,
      borradores,
      cancelados,
      gratuitos,
      categoriasActivas,
      lugaresRegistrados
    };
  }, [db]);

  // ==========================================================================
  // MANEJADORES DE AUTENTICACIÓN (R01, R05)
  // ==========================================================================
  const handleLogin = (correo, password) => {
    const userFound = db.usuarios.find(
      (u) =>
        u.correo.toLowerCase() === correo.trim().toLowerCase() &&
        u.contrasena_hash === password &&
        u.estado === 1
    );

    if (!userFound) {
      return { ok: false, error: 'Credenciales inválidas o usuario inactivo.' };
    }

    const role = db.roles.find((r) => r.id_rol === userFound.id_rol);
    if (!role || role.nombre !== 'administrador') {
      return { ok: false, error: 'Acceso denegado: el usuario no tiene rol de administrador.' };
    }

    setCurrentUser({ ...userFound, rolNombre: role.nombre });
    setActiveMode('admin');
    setIsLoginModalOpen(false);
    showToast(`Bienvenido/a, ${userFound.nombres}. Sesión administrativa iniciada.`);
    return { ok: true };
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setActiveMode('public');
    showToast('Sesión cerrada. Has vuelto al portal público de visitantes.', 'info');
  };

  // ==========================================================================
  // OPERACIONES CRUD: EVENTOS (R04, R07, R08, R10)
  // ==========================================================================
  const handleSaveEvent = (formData) => {
    const now = getCurrentDateTimeString();

    if (editingEvent) {
      setDb((prev) => ({
        ...prev,
        eventos: prev.eventos.map((ev) =>
          ev.id_evento === editingEvent.id_evento
            ? {
                ...ev,
                ...formData,
                precio: Number(formData.precio),
                fecha_actualizacion: now
              }
            : ev
        )
      }));
      showToast('Evento actualizado correctamente en la base de datos.');
    } else {
      const nextId =
        db.eventos.length > 0 ? Math.max(...db.eventos.map((e) => e.id_evento)) + 1 : 1;

      const newEvent = {
        id_evento: nextId,
        id_categoria: Number(formData.id_categoria),
        id_lugar: Number(formData.id_lugar),
        id_usuario: currentUser ? currentUser.id_usuario : 1,
        titulo: formData.titulo.trim(),
        descripcion: formData.descripcion.trim(),
        fecha_inicio: formData.fecha_inicio,
        fecha_fin: formData.fecha_fin,
        hora_inicio: formData.hora_inicio,
        hora_fin: formData.hora_fin || '',
        precio: Number(formData.precio),
        enlace_compra: formData.enlace_compra.trim(),
        imagen_url:
          formData.imagen_url.trim() ||
          'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1000&q=80',
        estado_publicacion: formData.estado_publicacion,
        fecha_creacion: now,
        fecha_actualizacion: now
      };

      setDb((prev) => ({
        ...prev,
        eventos: [newEvent, ...prev.eventos]
      }));
      showToast('Nuevo evento registrado exitosamente.');
    }

    setEventModalOpen(false);
    setEditingEvent(null);
  };

  const handleQuickStatusChange = (id_evento, nuevoEstado) => {
    setDb((prev) => ({
      ...prev,
      eventos: prev.eventos.map((ev) =>
        ev.id_evento === id_evento
          ? {
              ...ev,
              estado_publicacion: nuevoEstado,
              fecha_actualizacion: getCurrentDateTimeString()
            }
          : ev
      )
    }));
    showToast(`Estado del evento cambiado a "${nuevoEstado.toUpperCase()}".`);
  };

  const handleDeleteEvent = (evento) => {
    setConfirmDialog({
      title: 'Eliminar Evento de la Base de Datos',
      message: `¿Estás seguro de eliminar permanentemente "${evento.titulo}" (ID #${evento.id_evento})? Si solo deseas ocultarlo al público, puedes cambiar su estado a "cancelado" o "borrador".`,
      confirmText: 'Sí, eliminar registro',
      onConfirm: () => {
        setDb((prev) => ({
          ...prev,
          eventos: prev.eventos.filter((e) => e.id_evento !== evento.id_evento)
        }));
        setConfirmDialog(null);
        showToast('Evento eliminado correctamente.', 'info');
      }
    });
  };

  // ==========================================================================
  // OPERACIONES CRUD: CATEGORÍAS (R06)
  // ==========================================================================
  const handleSaveCategory = (formData) => {
    const normalizedName = formData.nombre.trim();
    // Regla R06: Validar unicidad del nombre de categoría
    const duplicate = db.categorias.find(
      (c) =>
        c.nombre.toLowerCase() === normalizedName.toLowerCase() &&
        (!editingCategory || c.id_categoria !== editingCategory.id_categoria)
    );

    if (duplicate) {
      return { ok: false, error: `Ya existe una categoría con el nombre "${normalizedName}" (Regla R06).` };
    }

    if (editingCategory) {
      setDb((prev) => ({
        ...prev,
        categorias: prev.categorias.map((c) =>
          c.id_categoria === editingCategory.id_categoria
            ? {
                ...c,
                nombre: normalizedName,
                descripcion: formData.descripcion.trim(),
                estado: Number(formData.estado)
              }
            : c
        )
      }));
      showToast('Categoría actualizada correctamente.');
    } else {
      const nextId =
        db.categorias.length > 0 ? Math.max(...db.categorias.map((c) => c.id_categoria)) + 1 : 1;
      setDb((prev) => ({
        ...prev,
        categorias: [
          ...prev.categorias,
          {
            id_categoria: nextId,
            nombre: normalizedName,
            descripcion: formData.descripcion.trim(),
            estado: Number(formData.estado)
          }
        ]
      }));
      showToast('Nueva categoría creada.');
    }

    setCategoryModalOpen(false);
    setEditingCategory(null);
    return { ok: true };
  };

  const toggleCategoryStatus = (cat) => {
    const newStatus = cat.estado === 1 ? 0 : 1;
    setDb((prev) => ({
      ...prev,
      categorias: prev.categorias.map((c) =>
        c.id_categoria === cat.id_categoria ? { ...c, estado: newStatus } : c
      )
    }));
    showToast(
      `Categoría "${cat.nombre}" ${newStatus === 1 ? 'activada' : 'desactivada (ocultará sus eventos en el portal público)'}.`
    );
  };

  // ==========================================================================
  // OPERACIONES CRUD: LUGARES DE LOJA
  // ==========================================================================
  const handleSavePlace = (formData) => {
    if (editingPlace) {
      setDb((prev) => ({
        ...prev,
        lugares: prev.lugares.map((l) =>
          l.id_lugar === editingPlace.id_lugar
            ? {
                ...l,
                nombre: formData.nombre.trim(),
                direccion: formData.direccion.trim(),
                referencia: formData.referencia.trim()
              }
            : l
        )
      }));
      showToast('Lugar actualizado correctamente.');
    } else {
      const nextId =
        db.lugares.length > 0 ? Math.max(...db.lugares.map((l) => l.id_lugar)) + 1 : 1;
      setDb((prev) => ({
        ...prev,
        lugares: [
          ...prev.lugares,
          {
            id_lugar: nextId,
            nombre: formData.nombre.trim(),
            direccion: formData.direccion.trim(),
            referencia: formData.referencia.trim()
          }
        ]
      }));
      showToast('Nuevo espacio físico de Loja registrado.');
    }
    setPlaceModalOpen(false);
    setEditingPlace(null);
  };

  // Restaurar base de datos de fábrica
  const handleResetDatabase = () => {
    setConfirmDialog({
      title: 'Restaurar Datos Iniciales de Loja',
      message:
        '¿Deseas restablecer todas las tablas (roles, usuarios, categorías, lugares y eventos) a sus valores iniciales de demostración?',
      confirmText: 'Restaurar BD',
      onConfirm: () => {
        setDb(INITIAL_DATABASE);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_DATABASE));
        setConfirmDialog(null);
        showToast('Base de datos relacional restaurada a los valores iniciales.', 'info');
      }
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      {/* ====================================================================
          BARRA DE NAVEGACIÓN PRINCIPAL (HEADER)
      ==================================================================== */}
      <header className="sticky top-0 z-40 bg-indigo-950 text-white shadow-lg border-b border-indigo-900/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20 gap-3">
            {/* Identidad de Marca FIESTACITY Loja */}
            <div
              onClick={() => setActiveMode('public')}
              className="flex items-center gap-3 cursor-pointer group"
            >
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-br from-amber-400 via-amber-500 to-orange-500 flex items-center justify-center text-indigo-950 shadow-md group-hover:scale-105 transition-transform">
                <Music className="w-6 h-6 stroke-[2.4]" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xl sm:text-2xl font-extrabold tracking-tight bg-gradient-to-r from-white via-amber-100 to-amber-300 bg-clip-text text-transparent">
                    FIESTACITY
                  </span>
                  <span className="hidden md:inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-400/20 text-amber-300 border border-amber-400/30">
                    LOJA • ECUADOR
                  </span>
                </div>
                <p className="text-[11px] sm:text-xs text-indigo-200 leading-none">
                  Capital Musical y Cultural del Ecuador
                </p>
              </div>
            </div>

            {/* Controles de Modo y Sesión */}
            <div className="flex items-center gap-2 sm:gap-3">
              {currentUser ? (
                <>
                  {/* Selector entre Vista Pública y Panel Admin */}
                  <div className="hidden sm:flex bg-indigo-900/80 p-1 rounded-xl border border-indigo-800">
                    <button
                      onClick={() => setActiveMode('public')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                        activeMode === 'public'
                          ? 'bg-white text-indigo-950 shadow-sm'
                          : 'text-indigo-200 hover:text-white'
                      }`}
                    >
                      Portal Público
                    </button>
                    <button
                      onClick={() => setActiveMode('admin')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                        activeMode === 'admin'
                          ? 'bg-amber-400 text-indigo-950 shadow-sm'
                          : 'text-indigo-200 hover:text-white'
                      }`}
                    >
                      <LayoutDashboard className="w-3.5 h-3.5" />
                      Panel Admin
                    </button>
                  </div>

                  {/* Badge usuario autenticado */}
                  <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-indigo-900/60 border border-indigo-800/80">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <div className="text-left">
                      <p className="text-xs font-semibold text-white leading-tight">
                        {currentUser.nombres}
                      </p>
                      <p className="text-[10px] text-indigo-300 uppercase tracking-wider">
                        Rol: {currentUser.rolNombre}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => setActiveMode(activeMode === 'admin' ? 'public' : 'admin')}
                    className="sm:hidden px-3 py-2 rounded-xl bg-amber-400 text-indigo-950 text-xs font-bold"
                  >
                    {activeMode === 'admin' ? 'Ver Portal' : 'Admin'}
                  </button>

                  <button
                    onClick={handleLogout}
                    title="Cerrar sesión administrativa"
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 border border-rose-400/30 text-xs font-semibold transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    <span className="hidden sm:inline">Salir</span>
                  </button>
                </>
              ) : (
                <button
                  onClick={() => setIsLoginModalOpen(true)}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-indigo-950 font-bold text-xs sm:text-sm shadow-md transition-all cursor-pointer"
                >
                  <Lock className="w-4 h-4" />
                  <span>Acceso Administrador</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* ====================================================================
          CONTENIDO PRINCIPAL: PORTAL PÚBLICO VS PANEL DE ADMINISTRACIÓN
      ==================================================================== */}
      <main className="flex-1">
        {activeMode === 'public' ? (
          <PublicPortalView
            events={publicEvents}
            categorias={db.categorias.filter((c) => c.estado === 1)}
            lugares={db.lugares}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            selectedCategoryFilter={selectedCategoryFilter}
            setSelectedCategoryFilter={setSelectedCategoryFilter}
            selectedPlaceFilter={selectedPlaceFilter}
            setSelectedPlaceFilter={setSelectedPlaceFilter}
            priceFilter={priceFilter}
            setPriceFilter={setPriceFilter}
            onSelectEvent={(ev) => setSelectedEventDetail(ev)}
          />
        ) : (
          <AdminPanelView
            db={db}
            enrichedEvents={enrichedEvents}
            metrics={metrics}
            adminTab={adminTab}
            setAdminTab={setAdminTab}
            onOpenNewEvent={() => {
              setEditingEvent(null);
              setEventModalOpen(true);
            }}
            onOpenEditEvent={(ev) => {
              setEditingEvent(ev);
              setEventModalOpen(true);
            }}
            onQuickStatusChange={handleQuickStatusChange}
            onDeleteEvent={handleDeleteEvent}
            onOpenNewCategory={() => {
              setEditingCategory(null);
              setCategoryModalOpen(true);
            }}
            onOpenEditCategory={(cat) => {
              setEditingCategory(cat);
              setCategoryModalOpen(true);
            }}
            onToggleCategoryStatus={toggleCategoryStatus}
            onOpenNewPlace={() => {
              setEditingPlace(null);
              setPlaceModalOpen(true);
            }}
            onOpenEditPlace={(place) => {
              setEditingPlace(place);
              setPlaceModalOpen(true);
            }}
            onResetDatabase={handleResetDatabase}
            showToast={showToast}
          />
        )}
      </main>

      {/* ====================================================================
          FOOTER INFORMATIVO (CUMPLIMIENTO REGLA R03)
      ==================================================================== */}
      <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 text-white font-bold text-lg">
                <Sparkles className="w-5 h-5 text-amber-400" />
                <span>FIESTACITY — Agenda Cultural y Turística de Loja</span>
              </div>
              <p className="text-xs text-slate-400 mt-1 max-w-2xl">
                Plataforma informativa centralizada para la difusión de eventos culturales, musicales,
                deportivos, turísticos y sociales en el cantón Loja, Ecuador.
              </p>
            </div>
            <div className="bg-slate-800/80 border border-slate-700 rounded-xl p-3.5 max-w-md">
              <p className="text-xs text-amber-300 font-semibold flex items-center gap-1.5">
                <Info className="w-4 h-4 shrink-0" />
                Aviso de Alcance Informativo (Regla R03)
              </p>
              <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
                FIESTACITY no procesa pagos en línea ni emite boletos directamente. Los precios
                mostrados son referenciales y los enlaces redirigen a las boleterías oficiales externas.
              </p>
            </div>
          </div>
          <div className="mt-6 pt-6 border-t border-slate-800 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-500 gap-2">
            <span>© 2026 FIESTACITY Loja • Diseño Relacional UF2 (5 Tablas Normalizadas)</span>
            <span>Loja, Provincia de Loja — República del Ecuador</span>
          </div>
        </div>
      </footer>

      {/* ====================================================================
          MODALES DE LA APLICACIÓN
      ==================================================================== */}
      {selectedEventDetail && (
        <EventDetailModal
          event={selectedEventDetail}
          onClose={() => setSelectedEventDetail(null)}
        />
      )}

      {isLoginModalOpen && (
        <LoginModal
          onClose={() => setIsLoginModalOpen(false)}
          onLogin={handleLogin}
        />
      )}

      {eventModalOpen && (
        <EventFormModal
          initialData={editingEvent}
          categorias={db.categorias.filter((c) => c.estado === 1)}
          lugares={db.lugares}
          onClose={() => {
            setEventModalOpen(false);
            setEditingEvent(null);
          }}
          onSave={handleSaveEvent}
        />
      )}

      {categoryModalOpen && (
        <CategoryFormModal
          initialData={editingCategory}
          onClose={() => {
            setCategoryModalOpen(false);
            setEditingCategory(null);
          }}
          onSave={handleSaveCategory}
        />
      )}

      {placeModalOpen && (
        <PlaceFormModal
          initialData={editingPlace}
          onClose={() => {
            setPlaceModalOpen(false);
            setEditingPlace(null);
          }}
          onSave={handleSavePlace}
        />
      )}

      {confirmDialog && (
        <ConfirmDialogModal
          title={confirmDialog.title}
          message={confirmDialog.message}
          confirmText={confirmDialog.confirmText}
          onCancel={() => setConfirmDialog(null)}
          onConfirm={confirmDialog.onConfirm}
        />
      )}

      {/* Notificación Toast flotante */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm animate-fade-in">
          <div
            className={`flex items-center gap-3 px-4 py-3 rounded-xl shadow-xl border text-sm font-medium ${
              toast.type === 'error'
                ? 'bg-rose-950 text-rose-100 border-rose-800'
                : toast.type === 'info'
                ? 'bg-indigo-950 text-indigo-100 border-indigo-800'
                : 'bg-emerald-950 text-emerald-100 border-emerald-800'
            }`}
          >
            {toast.type === 'error' ? (
              <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
            ) : (
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 5. VISTA PÚBLICA: CATÁLOGO PARA VISITANTES (REGLAS R02, R03, R09)
// ============================================================================
function PublicPortalView({
  events,
  categorias,
  lugares,
  searchQuery,
  setSearchQuery,
  selectedCategoryFilter,
  setSelectedCategoryFilter,
  selectedPlaceFilter,
  setSelectedPlaceFilter,
  priceFilter,
  setPriceFilter,
  onSelectEvent
}) {
  const activeFiltersCount =
    (searchQuery ? 1 : 0) +
    (selectedCategoryFilter !== 'all' ? 1 : 0) +
    (selectedPlaceFilter !== 'all' ? 1 : 0) +
    (priceFilter !== 'all' ? 1 : 0);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategoryFilter('all');
    setSelectedPlaceFilter('all');
    setPriceFilter('all');
  };

  return (
    <div>
      {/* Hero Banner Inspirado en Loja */}
      <section className="relative bg-gradient-to-br from-indigo-950 via-indigo-900 to-slate-900 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-15 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-amber-400 via-transparent to-transparent" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 relative z-10">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-400/30 text-amber-300 text-xs font-semibold mb-4">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Agenda Oficial de Eventos • Acceso Libre sin Registro (Regla R02)</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
              Vive la cultura, música y tradición de{' '}
              <span className="text-amber-400">Loja</span>
            </h1>
            <p className="mt-4 text-base sm:text-lg text-indigo-100/90 leading-relaxed">
              Explora conciertos sinfónicos, festivales de artes vivas, rutas turísticas por
              Vilcabamba y encuentros deportivos en los escenarios más emblemáticos de la ciudad.
            </p>
          </div>

          {/* Barra de Búsqueda y Filtros Rápidos */}
          <div className="mt-8 bg-white rounded-2xl p-4 sm:p-5 shadow-xl text-slate-900 border border-indigo-100">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
              {/* Buscador por título/descripción */}
              <div className="md:col-span-5 relative">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Buscar evento o escenario
                </label>
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Ej. Artes Vivas, Pasillos, Jipiro..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 text-sm outline-none transition-all"
                  />
                </div>
              </div>

              {/* Filtro por Categoría */}
              <div className="md:col-span-3">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Categoría
                </label>
                <select
                  value={selectedCategoryFilter}
                  onChange={(e) => setSelectedCategoryFilter(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-600 text-sm outline-none"
                >
                  <option value="all">Todas las categorías</option>
                  {categorias.map((cat) => (
                    <option key={cat.id_categoria} value={cat.id_categoria}>
                      {cat.nombre}
                    </option>
                  ))}
                </select>
              </div>

              {/* Filtro por Lugar */}
              <div className="md:col-span-2">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Lugar en Loja
                </label>
                <select
                  value={selectedPlaceFilter}
                  onChange={(e) => setSelectedPlaceFilter(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-600 text-sm outline-none"
                >
                  <option value="all">Todos los lugares</option>
                  {lugares.map((lug) => (
                    <option key={lug.id_lugar} value={lug.id_lugar}>
                      {lug.nombre}
                    </option>
                  ))}
                </select>
              </div>

              {/* Filtro por Precio */}
              <div className="md:col-span-2">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Acceso / Precio
                </label>
                <select
                  value={priceFilter}
                  onChange={(e) => setPriceFilter(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-600 text-sm outline-none"
                >
                  <option value="all">Todos los precios</option>
                  <option value="free">Entrada Gratuita ($0.00)</option>
                  <option value="paid">Eventos de Pago</option>
                </select>
              </div>
            </div>

            {/* Píldoras rápidas de categorías y contador */}
            <div className="mt-4 pt-3.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  onClick={() => setSelectedCategoryFilter('all')}
                  className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                    selectedCategoryFilter === 'all'
                      ? 'bg-indigo-950 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  Todos
                </button>
                {categorias.map((cat) => (
                  <button
                    key={cat.id_categoria}
                    onClick={() =>
                      setSelectedCategoryFilter(
                        String(selectedCategoryFilter) === String(cat.id_categoria)
                          ? 'all'
                          : String(cat.id_categoria)
                      )
                    }
                    className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                      String(selectedCategoryFilter) === String(cat.id_categoria)
                        ? 'bg-amber-400 text-indigo-950 shadow-sm'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {cat.nombre}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-3 text-xs text-slate-500">
                <span>
                  Mostrando <strong className="text-slate-900">{events.length}</strong> eventos
                  publicados
                </span>
                {activeFiltersCount > 0 && (
                  <button
                    onClick={resetFilters}
                    className="text-indigo-700 hover:text-indigo-900 font-semibold underline"
                  >
                    Limpiar filtros
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Listado de Tarjetas de Eventos Publicados */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {events.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-sm">
            <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-4">
              <Filter className="w-7 h-7" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">
              No se encontraron eventos con los filtros seleccionados
            </h3>
            <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
              Intenta ampliar los criterios de búsqueda o restablecer los filtros para visualizar toda
              la cartelera cultural publicada de Loja.
            </p>
            <button
              onClick={resetFilters}
              className="mt-5 px-5 py-2.5 rounded-xl bg-indigo-950 text-white text-sm font-semibold hover:bg-indigo-900 transition-colors"
            >
              Ver todos los eventos publicados
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((ev) => {
              const isFree = Number(ev.precio) === 0;
              return (
                <article
                  key={ev.id_evento}
                  onClick={() => onSelectEvent(ev)}
                  className="group bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col cursor-pointer"
                >
                  {/* Imagen del Evento */}
                  <div className="relative h-48 bg-slate-200 overflow-hidden">
                    <img
                      src={ev.imagen_url}
                      alt={ev.titulo}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      onError={(e) => {
                        e.currentTarget.src =
                          'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1000&q=80';
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />

                    {/* Badge Categoría */}
                    <span
                      className={`absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-bold border shadow-sm ${getCategoryBadgeStyle(
                        ev.categoriaNombre
                      )}`}
                    >
                      {ev.categoriaNombre}
                    </span>

                    {/* Badge Precio */}
                    <span
                      className={`absolute bottom-3 right-3 px-3 py-1 rounded-xl text-xs font-extrabold shadow-md ${
                        isFree
                          ? 'bg-emerald-500 text-white'
                          : 'bg-amber-400 text-indigo-950'
                      }`}
                    >
                      {isFree ? 'Entrada Gratuita' : `$${Number(ev.precio).toFixed(2)} USD`}
                    </span>
                  </div>

                  {/* Cuerpo de la Tarjeta */}
                  <div className="p-5 flex-1 flex flex-col">
                    {/* Fecha y Hora */}
                    <div className="flex items-center gap-2 text-xs font-semibold text-indigo-700 mb-2">
                      <Calendar className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {formatDateSpanish(ev.fecha_inicio)}
                        {ev.fecha_fin !== ev.fecha_inicio &&
                          ` — ${formatDateSpanish(ev.fecha_fin)}`}
                      </span>
                      <span className="text-slate-300">•</span>
                      <span className="text-slate-600">{ev.hora_inicio}h</span>
                    </div>

                    {/* Título */}
                    <h2 className="text-lg font-bold text-slate-900 group-hover:text-indigo-800 transition-colors line-clamp-2">
                      {ev.titulo}
                    </h2>

                    {/* Descripción resumida */}
                    <p className="mt-2 text-sm text-slate-600 line-clamp-2 flex-1">
                      {ev.descripcion}
                    </p>

                    {/* Lugar en Loja */}
                    <div className="mt-4 pt-4 border-t border-slate-100 flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2 min-w-0">
                        <MapPin className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-800 truncate">
                            {ev.lugarNombre}
                          </p>
                          <p className="text-[11px] text-slate-500 truncate">
                            {ev.lugarDireccion}
                          </p>
                        </div>
                      </div>
                      <span className="inline-flex items-center text-xs font-bold text-indigo-700 group-hover:translate-x-0.5 transition-transform shrink-0 mt-1">
                        Detalles
                        <ChevronRight className="w-4 h-4" />
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

// ============================================================================
// 6. MODAL DE DETALLE DEL EVENTO (CUMPLIMIENTO REGLA R03 Y DETALLE DE LOJA)
// ============================================================================
function EventDetailModal({ event, onClose }) {
  const isFree = Number(event.precio) === 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden my-8 animate-fade-in">
        {/* Cabecera con Imagen */}
        <div className="relative h-60 sm:h-72 bg-slate-900">
          <img
            src={event.imagen_url}
            alt={event.titulo}
            className="w-full h-full object-cover"
            onError={(e) => {
              e.currentTarget.src =
                'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1000&q=80';
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />

          <button
            onClick={onClose}
            aria-label="Cerrar detalle"
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-slate-950/70 hover:bg-slate-950 text-white flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="absolute bottom-4 left-5 right-5">
            <span
              className={`inline-block px-3 py-1 rounded-full text-xs font-bold border mb-2 ${getCategoryBadgeStyle(
                event.categoriaNombre
              )}`}
            >
              {event.categoriaNombre}
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white leading-snug">
              {event.titulo}
            </h2>
          </div>
        </div>

        {/* Contenido Detallado */}
        <div className="p-6 space-y-6">
          {/* Grid de Fecha, Horario y Valor Referencial */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
              <div className="flex items-center gap-2 text-indigo-700 text-xs font-bold uppercase">
                <Calendar className="w-4 h-4" />
                <span>Fecha</span>
              </div>
              <p className="mt-1 text-sm font-bold text-slate-900">
                {formatDateSpanish(event.fecha_inicio)}
              </p>
              {event.fecha_fin !== event.fecha_inicio && (
                <p className="text-xs text-slate-500">
                  Hasta: {formatDateSpanish(event.fecha_fin)}
                </p>
              )}
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
              <div className="flex items-center gap-2 text-indigo-700 text-xs font-bold uppercase">
                <Clock className="w-4 h-4" />
                <span>Horario</span>
              </div>
              <p className="mt-1 text-sm font-bold text-slate-900">
                {event.hora_inicio} hrs
                {event.hora_fin ? ` — ${event.hora_fin} hrs` : ''}
              </p>
              <p className="text-xs text-slate-500">Hora local de Ecuador</p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
              <div className="flex items-center gap-2 text-indigo-700 text-xs font-bold uppercase">
                <Ticket className="w-4 h-4" />
                <span>Valor Informativo</span>
              </div>
              <p
                className={`mt-1 text-sm font-extrabold ${
                  isFree ? 'text-emerald-700' : 'text-amber-700'
                }`}
              >
                {isFree ? 'Entrada Gratuita ($0.00)' : `$${Number(event.precio).toFixed(2)} USD`}
              </p>
              <p className="text-xs text-slate-500">
                {isFree ? 'Acceso libre al público' : 'Sujeto a disponibilidad externa'}
              </p>
            </div>
          </div>

          {/* Descripción Completa */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Descripción del Evento
            </h3>
            <p className="text-sm text-slate-700 leading-relaxed">{event.descripcion}</p>
          </div>

          {/* Información del Lugar en Loja (Tabla lugares) */}
          <div className="p-4 rounded-xl bg-indigo-50/70 border border-indigo-100">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-indigo-950 text-amber-400 flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-indigo-950">{event.lugarNombre}</h4>
                <p className="text-xs font-medium text-slate-700 mt-0.5">
                  <strong>Dirección:</strong> {event.lugarDireccion}
                </p>
                {event.lugarReferencia && (
                  <p className="text-xs text-slate-600 mt-1">
                    <strong>Referencia en Loja:</strong> {event.lugarReferencia}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Enlace externo de compra y Aviso Regla R03 */}
          <div className="pt-2 border-t border-slate-100 space-y-3">
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200/80 flex items-start gap-2.5">
              <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <p className="text-xs text-amber-900 leading-relaxed">
                <strong>Nota informativa (Regla R03):</strong> FIESTACITY es una plataforma
                informativa; no procesa pagos ni vende entradas directamente.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-end gap-3">
              {event.enlace_compra && (
                <a
                  href={event.enlace_compra}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-indigo-950 font-bold text-sm shadow-sm transition-colors"
                >
                  <span>Ir al sitio externo de entradas</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}
              <button
                onClick={onClose}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm transition-colors"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 7. MODAL DE INICIO DE SESIÓN ADMINISTRATIVO (R01, R05)
// ============================================================================
function LoginModal({ onClose, onLogin }) {
  const [correo, setCorreo] = useState('admin@fiestacity.ec');
  const [password, setPassword] = useState('Admin123*');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const res = onLogin(correo, password);
    if (!res.ok) {
      setError(res.error);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-indigo-950 text-amber-400 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-slate-900">Acceso Administrativo</h3>
              <p className="text-xs text-slate-500">Validación de Rol (Regla R01 y R05)</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Correo Electrónico Institucional
            </label>
            <input
              type="email"
              required
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 text-sm outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Contraseña</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 text-sm outline-none"
            />
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Credenciales Demo Precargadas */}
          <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-100 text-xs text-indigo-900">
            <p className="font-bold mb-1">Credenciales Demo Disponibles:</p>
            <div className="flex flex-wrap gap-2 mt-1.5">
              <button
                type="button"
                onClick={() => {
                  setCorreo('admin@fiestacity.ec');
                  setPassword('Admin123*');
                  setError('');
                }}
                className="px-2.5 py-1 rounded-lg bg-white border border-indigo-200 hover:bg-indigo-100 font-mono text-[11px]"
              >
                admin@fiestacity.ec / Admin123*
              </button>
              <button
                type="button"
                onClick={() => {
                  setCorreo('cultura@fiestacity.ec');
                  setPassword('Loja2026*');
                  setError('');
                }}
                className="px-2.5 py-1 rounded-lg bg-white border border-indigo-200 hover:bg-indigo-100 font-mono text-[11px]"
              >
                cultura@fiestacity.ec / Loja2026*
              </button>
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-sm font-semibold hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-indigo-950 hover:bg-indigo-900 text-white text-sm font-bold shadow-sm"
            >
              Ingresar al Panel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ============================================================================
// 8. PANEL DE ADMINISTRACIÓN COMPLETO (DASHBOARD, CRUDs Y VISOR SQL)
// ============================================================================
function AdminPanelView({
  db,
  enrichedEvents,
  metrics,
  adminTab,
  setAdminTab,
  onOpenNewEvent,
  onOpenEditEvent,
  onQuickStatusChange,
  onDeleteEvent,
  onOpenNewCategory,
  onOpenEditCategory,
  onToggleCategoryStatus,
  onOpenNewPlace,
  onOpenEditPlace,
  onResetDatabase,
  showToast
}) {
  const [adminEventFilter, setAdminEventFilter] = useState('all');
  const [selectedTableInspect, setSelectedTableInspect] = useState('eventos');
  const [copiedSQL, setCopiedSQL] = useState(false);

  const filteredAdminEvents = useMemo(() => {
    if (adminEventFilter === 'all') return enrichedEvents;
    return enrichedEvents.filter((e) => e.estado_publicacion === adminEventFilter);
  }, [enrichedEvents, adminEventFilter]);

  const generatedSQL = useMemo(() => generateFullSQLScript(db), [db]);

  const handleCopySQL = () => {
    navigator.clipboard.writeText(generatedSQL);
    setCopiedSQL(true);
    showToast('Script SQL copiado al portapapeles listo para MySQL/MariaDB.');
    setTimeout(() => setCopiedSQL(false), 3000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Cabecera del Panel */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-100 text-indigo-800 mb-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            Módulo de Gestión Relacional (Reglas R01 – R10)
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Panel de Administración FIESTACITY
          </h1>
          <p className="text-sm text-slate-500">
            Administra eventos, categorías, escenarios de Loja e inspecciona la base de datos SQL.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={onResetDatabase}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restaurar Datos Demo</span>
          </button>
          <button
            onClick={onOpenNewEvent}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-950 hover:bg-indigo-900 text-white text-xs sm:text-sm font-bold shadow-sm transition-colors"
          >
            <Plus className="w-4 h-4 text-amber-400" />
            <span>Nuevo Evento</span>
          </button>
        </div>
      </div>

      {/* Navegación por Pestañas del Panel */}
      <div className="flex overflow-x-auto gap-2 pb-2 mb-6 border-b border-slate-200">
        {[
          { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { id: 'eventos', label: `Eventos (${db.eventos.length})`, icon: Calendar },
          { id: 'categorias', label: `Categorías (${db.categorias.length})`, icon: Tag },
          { id: 'lugares', label: `Lugares de Loja (${db.lugares.length})`, icon: Building2 },
          { id: 'sql', label: 'Esquema & SQL', icon: Database }
        ].map((tab) => {
          const Icon = tab.icon;
          const active = adminTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setAdminTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
                active
                  ? 'bg-indigo-950 text-white shadow-sm'
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              <Icon className={`w-4 h-4 ${active ? 'text-amber-400' : 'text-slate-400'}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ====================================================================
          PESTAÑA 1: DASHBOARD DE MÉTRICAS
      ==================================================================== */}
      {adminTab === 'dashboard' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <MetricCard
              title="Eventos Publicados"
              value={metrics.publicados}
              subtitle="Visibles actualmente en el portal público (R09)"
              color="emerald"
              icon={CheckCircle2}
            />
            <MetricCard
              title="Borradores en Edición"
              value={metrics.borradores}
              subtitle="Ocultos al público hasta su aprobación (R07)"
              color="amber"
              icon={FileText}
            />
            <MetricCard
              title="Eventos Cancelados"
              value={metrics.cancelados}
              subtitle="Suspendidos sin perder historial relacional (R10)"
              color="rose"
              icon={XCircle}
            />
            <MetricCard
              title="Eventos Gratuitos ($0.00)"
              value={metrics.gratuitos}
              subtitle="Acceso libre cultural y ciudadano"
              color="indigo"
              icon={Sparkles}
            />
            <MetricCard
              title="Lugares Registrados"
              value={metrics.lugaresRegistrados}
              subtitle="Escenarios físicos activos en Loja"
              color="sky"
              icon={MapPin}
            />
            <MetricCard
              title="Categorías Activas"
              value={metrics.categoriasActivas}
              subtitle={`De ${db.categorias.length} categorías totales (R06)`}
              color="purple"
              icon={Tag}
            />
          </div>

          {/* Resumen de Reglas de Negocio Implementadas */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h3 className="text-base font-extrabold text-slate-900 mb-3 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-indigo-700" />
              Matriz de Reglas de Negocio Verificadas (R01 – R10)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              {[
                ['R01 / R05', 'Solo usuarios activos con rol "administrador" pueden gestionar datos.'],
                ['R02', 'Visitantes consultan eventos públicos libremente sin iniciar sesión.'],
                ['R03', 'Alcance estrictamente informativo: sin pasarela de pagos ni venta directa.'],
                ['R04', 'Todo evento exige título, descripción, fecha inicio, hora, categoría y lugar.'],
                ['R06', 'Los nombres de categorías son únicos y pueden activarse/desactivarse.'],
                ['R07 / R09', 'Estados de publicación: borrador, publicado (único visible) y cancelado.'],
                ['R08', 'Integridad temporal y económica: fecha_fin >= fecha_inicio y precio >= 0.'],
                ['R10', 'Eliminación controlada o cambio de estado a cancelado preservando auditoría.']
              ].map(([code, desc]) => (
                <div
                  key={code}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 flex items-start gap-2.5"
                >
                  <span className="px-2 py-0.5 rounded bg-indigo-950 text-amber-400 font-mono font-bold shrink-0">
                    {code}
                  </span>
                  <span className="text-slate-700 leading-relaxed">{desc}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          PESTAÑA 2: GESTIÓN DE EVENTOS (CRUD RELACIONAL)
      ==================================================================== */}
      {adminTab === 'eventos' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: 'all', label: 'Todos' },
                { id: 'publicado', label: 'Publicados' },
                { id: 'borrador', label: 'Borradores' },
                { id: 'cancelado', label: 'Cancelados' }
              ].map((st) => (
                <button
                  key={st.id}
                  onClick={() => setAdminEventFilter(st.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                    adminEventFilter === st.id
                      ? 'bg-indigo-950 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>

            <button
              onClick={onOpenNewEvent}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-indigo-950 text-xs font-extrabold"
            >
              <Plus className="w-4 h-4" />
              <span>Crear Evento</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-4">ID / Evento</th>
                  <th className="py-3.5 px-4">Categoría (FK)</th>
                  <th className="py-3.5 px-4">Lugar en Loja (FK)</th>
                  <th className="py-3.5 px-4">Fecha y Hora</th>
                  <th className="py-3.5 px-4">Precio</th>
                  <th className="py-3.5 px-4">Estado (R07)</th>
                  <th className="py-3.5 px-4 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredAdminEvents.map((ev) => (
                  <tr key={ev.id_evento} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4 max-w-xs">
                      <div className="flex items-center gap-3">
                        <img
                          src={ev.imagen_url}
                          alt={ev.titulo}
                          className="w-11 h-11 rounded-lg object-cover bg-slate-200 shrink-0"
                        />
                        <div className="min-w-0">
                          <span className="text-[10px] font-mono font-bold text-slate-400">
                            #EVT-{ev.id_evento}
                          </span>
                          <p className="font-bold text-slate-900 truncate">{ev.titulo}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold border ${getCategoryBadgeStyle(
                          ev.categoriaNombre
                        )}`}
                      >
                        {ev.categoriaNombre}
                      </span>
                      {!ev.categoriaActiva && (
                        <span className="block text-[10px] text-rose-600 font-semibold mt-0.5">
                          Categoría inactiva
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="text-xs font-bold text-slate-800">{ev.lugarNombre}</p>
                      <p className="text-[11px] text-slate-500 truncate max-w-[180px]">
                        {ev.lugarDireccion}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap text-xs">
                      <p className="font-semibold text-slate-800">{ev.fecha_inicio}</p>
                      <p className="text-slate-500">{ev.hora_inicio} hrs</p>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap text-xs font-bold">
                      {Number(ev.precio) === 0 ? (
                        <span className="text-emerald-700">Gratuito ($0.00)</span>
                      ) : (
                        <span className="text-slate-900">${Number(ev.precio).toFixed(2)}</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <select
                        value={ev.estado_publicacion}
                        onChange={(e) => onQuickStatusChange(ev.id_evento, e.target.value)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold border outline-none cursor-pointer ${
                          ev.estado_publicacion === 'publicado'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : ev.estado_publicacion === 'borrador'
                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                            : 'bg-rose-50 text-rose-800 border-rose-200'
                        }`}
                      >
                        <option value="borrador">Borrador</option>
                        <option value="publicado">Publicado</option>
                        <option value="cancelado">Cancelado</option>
                      </select>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => onOpenEditEvent(ev)}
                          title="Editar evento"
                          className="p-2 rounded-lg text-indigo-700 hover:bg-indigo-50 transition-colors"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onDeleteEvent(ev)}
                          title="Eliminar evento"
                          className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ====================================================================
          PESTAÑA 3: GESTIÓN DE CATEGORÍAS (REGLA R06)
      ==================================================================== */}
      {adminTab === 'categorias' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h3 className="text-base font-extrabold text-slate-900">
                Catálogo de Categorías (Tabla: categorias)
              </h3>
              <p className="text-xs text-slate-500">
                Regla R06: Nombres únicos. Desactivar una categoría oculta temporalmente sus eventos
                en el portal público.
              </p>
            </div>
            <button
              onClick={onOpenNewCategory}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-950 text-white text-xs font-bold hover:bg-indigo-900"
            >
              <Plus className="w-4 h-4 text-amber-400" />
              <span>Nueva Categoría</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-4">ID</th>
                  <th className="py-3.5 px-4">Nombre (UNIQUE)</th>
                  <th className="py-3.5 px-4">Descripción</th>
                  <th className="py-3.5 px-4">Eventos Asociados</th>
                  <th className="py-3.5 px-4">Estado</th>
                  <th className="py-3.5 px-4 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {db.categorias.map((cat) => {
                  const count = db.eventos.filter((e) => e.id_categoria === cat.id_categoria).length;
                  return (
                    <tr key={cat.id_categoria} className="hover:bg-slate-50">
                      <td className="py-3.5 px-4 font-mono text-xs text-slate-500">
                        #{cat.id_categoria}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-slate-900">{cat.nombre}</td>
                      <td className="py-3.5 px-4 text-xs text-slate-600 max-w-md">
                        {cat.descripcion}
                      </td>
                      <td className="py-3.5 px-4 text-xs font-semibold text-slate-700">
                        {count} evento(s)
                      </td>
                      <td className="py-3.5 px-4">
                        <button
                          onClick={() => onToggleCategoryStatus(cat)}
                          className={`px-3 py-1 rounded-full text-xs font-bold transition-colors ${
                            cat.estado === 1
                              ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                              : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                          }`}
                        >
                          {cat.estado === 1 ? 'Activa (1)' : 'Inactiva (0)'}
                        </button>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => onOpenEditCategory(cat)}
                          className="p-2 rounded-lg text-indigo-700 hover:bg-indigo-50"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ====================================================================
          PESTAÑA 4: GESTIÓN DE LUGARES DE LOJA (Tabla: lugares)
      ==================================================================== */}
      {adminTab === 'lugares' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h3 className="text-base font-extrabold text-slate-900">
                Espacios Físicos y Escenarios de Loja (Tabla: lugares)
              </h3>
              <p className="text-xs text-slate-500">
                Gestiona teatros, plazas, parques y estadios del cantón Loja.
              </p>
            </div>
            <button
              onClick={onOpenNewPlace}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-950 text-white text-xs font-bold hover:bg-indigo-900"
            >
              <Plus className="w-4 h-4 text-amber-400" />
              <span>Nuevo Lugar</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-5">
            {db.lugares.map((lugar) => {
              const count = db.eventos.filter((e) => e.id_lugar === lugar.id_lugar).length;
              return (
                <div
                  key={lugar.id_lugar}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-white hover:shadow-md transition-all flex items-start justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-indigo-100 text-indigo-800">
                        #LUG-{lugar.id_lugar}
                      </span>
                      <span className="text-xs font-semibold text-slate-500">
                        {count} evento(s)
                      </span>
                    </div>
                    <h4 className="font-bold text-slate-900 text-sm">{lugar.nombre}</h4>
                    <p className="text-xs text-slate-700">
                      <strong>Dirección:</strong> {lugar.direccion}
                    </p>
                    {lugar.referencia && (
                      <p className="text-xs text-slate-500">
                        <strong>Referencia:</strong> {lugar.referencia}
                      </p>
                    )}
                  </div>

                  <button
                    onClick={() => onOpenEditPlace(lugar)}
                    title="Editar lugar"
                    className="p-2 rounded-lg text-indigo-700 hover:bg-indigo-100 shrink-0"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ====================================================================
          PESTAÑA 5: ESQUEMA RELACIONAL EN TIEMPO REAL & SCRIPT SQL MYSQL
      ==================================================================== */}
      {adminTab === 'sql' && (
        <div className="space-y-6">
          {/* Inspector de Tablas Relacionales Crudas */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                  <Database className="w-5 h-5 text-indigo-700" />
                  Inspector en Tiempo Real de Tablas Relacionales
                </h3>
                <p className="text-xs text-slate-500">
                  Visualiza los registros almacenados actualmente en cada una de las 5 tablas.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {['roles', 'usuarios', 'categorias', 'lugares', 'eventos'].map((tbl) => (
                  <button
                    key={tbl}
                    onClick={() => setSelectedTableInspect(tbl)}
                    className={`px-3 py-1.5 rounded-lg font-mono text-xs font-bold transition-colors ${
                      selectedTableInspect === tbl
                        ? 'bg-indigo-950 text-amber-400'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {tbl} ({db[tbl].length})
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 bg-slate-950 text-emerald-300 font-mono text-xs overflow-x-auto max-h-72">
              <pre>{JSON.stringify(db[selectedTableInspect], null, 2)}</pre>
            </div>
          </div>

          {/* Generador y Copiador de Script SQL para MySQL / MariaDB (XAMPP) */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                  <Code2 className="w-5 h-5 text-indigo-700" />
                  Script SQL Completo (CREATE TABLE + INSERT INTO)
                </h3>
                <p className="text-xs text-slate-500">
                  Sincronizado con tus cambios actuales. Listo para ejecutar en phpMyAdmin /
                  MySQL / MariaDB (XAMPP).
                </p>
              </div>
              <button
                onClick={handleCopySQL}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-indigo-950 text-xs font-extrabold shadow-sm"
              >
                {copiedSQL ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copiedSQL ? '¡Script SQL Copiado!' : 'Copiar Script SQL'}</span>
              </button>
            </div>

            <div className="p-4 bg-slate-900 text-slate-100 font-mono text-xs overflow-x-auto max-h-96 leading-relaxed">
              <pre>{generatedSQL}</pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 9. COMPONENTES DE FORMULARIOS CRUD Y UTILIDADES UI
// ============================================================================
function MetricCard({ title, value, subtitle, color, icon: Icon }) {
  const colorMap = {
    emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    amber: 'bg-amber-50 text-amber-700 border-amber-200',
    rose: 'bg-rose-50 text-rose-700 border-rose-200',
    indigo: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    sky: 'bg-sky-50 text-sky-700 border-sky-200',
    purple: 'bg-purple-50 text-purple-700 border-purple-200'
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex items-start justify-between">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-slate-500">{title}</p>
        <p className="text-3xl font-extrabold text-slate-900 mt-1">{value}</p>
        <p className="text-xs text-slate-500 mt-1">{subtitle}</p>
      </div>
      <div className={`w-11 h-11 rounded-xl border flex items-center justify-center ${colorMap[color]}`}>
        <Icon className="w-5 h-5" />
      </div>
    </div>
  );
}

function EventFormModal({ initialData, categorias, lugares, onClose, onSave }) {
  const [formData, setFormData] = useState({
    titulo: initialData?.titulo || '',
    descripcion: initialData?.descripcion || '',
    id_categoria: initialData?.id_categoria || (categorias[0]?.id_categoria ?? ''),
    id_lugar: initialData?.id_lugar || (lugares[0]?.id_lugar ?? ''),
    fecha_inicio: initialData?.fecha_inicio || '2026-12-15',
    fecha_fin: initialData?.fecha_fin || '2026-12-15',
    hora_inicio: initialData?.hora_inicio || '19:00',
    hora_fin: initialData?.hora_fin || '21:30',
    precio: initialData?.precio !== undefined ? initialData.precio : 0,
    enlace_compra: initialData?.enlace_compra || '',
    imagen_url:
      initialData?.imagen_url ||
      'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=1000&q=80',
    estado_publicacion: initialData?.estado_publicacion || 'borrador'
  });

  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    // Validación Regla R04: Campos obligatorios
    if (
      !formData.titulo.trim() ||
      !formData.descripcion.trim() ||
      !formData.id_categoria ||
      !formData.id_lugar ||
      !formData.fecha_inicio ||
      !formData.hora_inicio
    ) {
      setError('Todos los campos obligatorios marcados con * deben completarse (Regla R04).');
      return;
    }

    // Validación Regla R08: Coherencia de fechas y precio >= 0
    if (formData.fecha_fin < formData.fecha_inicio) {
      setError('La fecha de finalización no puede ser anterior a la fecha de inicio (Regla R08).');
      return;
    }

    if (Number(formData.precio) < 0 || isNaN(Number(formData.precio))) {
      setError('El precio referencial debe ser mayor o igual a $0.00 (Regla R08).');
      return;
    }

    onSave({
      ...formData,
      id_categoria: Number(formData.id_categoria),
      id_lugar: Number(formData.id_lugar),
      precio: Number(formData.precio)
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 my-8">
        <div className="flex items-center justify-between pb-4 border-b border-slate-200">
          <div>
            <h3 className="text-lg font-extrabold text-slate-900">
              {initialData ? `Editar Evento #${initialData.id_evento}` : 'Registrar Nuevo Evento'}
            </h3>
            <p className="text-xs text-slate-500">
              Validación relacional activa (FK Categoría, FK Lugar, Reglas R04, R07 y R08)
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Título del Evento *
            </label>
            <input
              type="text"
              required
              value={formData.titulo}
              onChange={(e) => setFormData({ ...formData, titulo: e.target.value })}
              placeholder="Ej. Concierto Sinfónico de Aniversario de Loja"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-indigo-600 outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Categoría Activa (FK) *
              </label>
              <select
                required
                value={formData.id_categoria}
                onChange={(e) => setFormData({ ...formData, id_categoria: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-indigo-600 outline-none"
              >
                {categorias.map((c) => (
                  <option key={c.id_categoria} value={c.id_categoria}>
                    {c.nombre}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Lugar en Loja (FK) *
              </label>
              <select
                required
                value={formData.id_lugar}
                onChange={(e) => setFormData({ ...formData, id_lugar: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-indigo-600 outline-none"
              >
                {lugares.map((l) => (
                  <option key={l.id_lugar} value={l.id_lugar}>
                    {l.nombre}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Descripción Detallada *
            </label>
            <textarea
              rows={3}
              required
              value={formData.descripcion}
              onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
              placeholder="Describe la programación artística, organizadores y detalles relevantes..."
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-indigo-600 outline-none"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Fecha Inicio *</label>
              <input
                type="date"
                required
                value={formData.fecha_inicio}
                onChange={(e) => setFormData({ ...formData, fecha_inicio: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-indigo-600 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Fecha Fin *</label>
              <input
                type="date"
                required
                value={formData.fecha_fin}
                onChange={(e) => setFormData({ ...formData, fecha_fin: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-indigo-600 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Hora Inicio *</label>
              <input
                type="time"
                required
                value={formData.hora_inicio}
                onChange={(e) => setFormData({ ...formData, hora_inicio: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-indigo-600 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Hora Fin</label>
              <input
                type="time"
                value={formData.hora_fin}
                onChange={(e) => setFormData({ ...formData, hora_fin: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-indigo-600 outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Precio USD (0 = Gratuito) *
              </label>
              <div className="relative">
                <DollarSign className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  value={formData.precio}
                  onChange={(e) => setFormData({ ...formData, precio: e.target.value })}
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-indigo-600 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Estado de Publicación *
              </label>
              <select
                value={formData.estado_publicacion}
                onChange={(e) => setFormData({ ...formData, estado_publicacion: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-semibold focus:ring-2 focus:ring-indigo-600 outline-none"
              >
                <option value="borrador">Borrador (Oculto)</option>
                <option value="publicado">Publicado (Visible)</option>
                <option value="cancelado">Cancelado</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                URL Boletería Externa
              </label>
              <input
                type="url"
                value={formData.enlace_compra}
                onChange={(e) => setFormData({ ...formData, enlace_compra: e.target.value })}
                placeholder="https://..."
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-indigo-600 outline-none"
              />
            </div>
          </div>

          {/* URL Imagen + Vista Previa */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
            <div className="sm:col-span-8">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                URL de Imagen Promocional
              </label>
              <input
                type="url"
                value={formData.imagen_url}
                onChange={(e) => setFormData({ ...formData, imagen_url: e.target.value })}
                placeholder="https://images.unsplash.com/..."
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-indigo-600 outline-none"
              />
            </div>
            <div className="sm:col-span-4">
              <div className="h-20 rounded-xl border border-slate-200 overflow-hidden bg-slate-100">
                <img
                  src={formData.imagen_url}
                  alt="Vista previa"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.currentTarget.src =
                      'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1000&q=80';
                  }}
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-sm font-semibold hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-indigo-950 hover:bg-indigo-900 text-white text-sm font-bold shadow-sm"
            >
              {initialData ? 'Guardar Cambios' : 'Registrar Evento'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function CategoryFormModal({ initialData, onClose, onSave }) {
  const [nombre, setNombre] = useState(initialData?.nombre || '');
  const [descripcion, setDescripcion] = useState(initialData?.descripcion || '');
  const [estado, setEstado] = useState(initialData?.estado !== undefined ? initialData.estado : 1);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!nombre.trim()) {
      setError('El nombre de la categoría es obligatorio.');
      return;
    }
    const res = onSave({ nombre, descripcion, estado });
    if (!res.ok) {
      setError(res.error);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
        <div className="flex items-center justify-between pb-3 border-b border-slate-200">
          <h3 className="text-lg font-extrabold text-slate-900">
            {initialData ? 'Editar Categoría' : 'Nueva Categoría'}
          </h3>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-700">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-semibold">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Nombre Único de Categoría (R06) *
            </label>
            <input
              type="text"
              required
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej. Gastronómico, Académico..."
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm outline-none focus:ring-2 focus:ring-indigo-600"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Descripción</label>
            <textarea
              rows={3}
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm outline-none focus:ring-2 focus:ring-indigo-600"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Estado</label>
            <select
              value={estado}
              onChange={(e) => setEstado(Number(e.target.value))}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm outline-none focus:ring-2 focus:ring-indigo-600"
            >
              <option value={1}>Activa (1)</option>
              <option value={0}>Inactiva (0)</option>
            </select>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-indigo-950 text-white text-sm font-bold"
            >
              Guardar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function PlaceFormModal({ initialData, onClose, onSave }) {
  const [nombre, setNombre] = useState(initialData?.nombre || '');
  const [direccion, setDireccion] = useState(initialData?.direccion || '');
  const [referencia, setReferencia] = useState(initialData?.referencia || '');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!nombre.trim() || !direccion.trim()) return;
    onSave({ nombre, direccion, referencia });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
        <div className="flex items-center justify-between pb-3 border-b border-slate-200">
          <h3 className="text-lg font-extrabold text-slate-900">
            {initialData ? 'Editar Lugar de Loja' : 'Registrar Lugar en Loja'}
          </h3>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-700">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Nombre del Escenario / Espacio *
            </label>
            <input
              type="text"
              required
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej. Teatro Segundo Cueva Celi"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm outline-none focus:ring-2 focus:ring-indigo-600"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Dirección Exacta *
            </label>
            <input
              type="text"
              required
              value={direccion}
              onChange={(e) => setDireccion(e.target.value)}
              placeholder="Ej. Calle Bernardo Valdivieso y Rocafuerte"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm outline-none focus:ring-2 focus:ring-indigo-600"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Referencia Geográfica en Loja
            </label>
            <textarea
              rows={2}
              value={referencia}
              onChange={(e) => setReferencia(e.target.value)}
              placeholder="Ej. Junto a la CCE Núcleo de Loja, sector Centro Histórico."
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm outline-none focus:ring-2 focus:ring-indigo-600"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-indigo-950 text-white text-sm font-bold"
            >
              Guardar Lugar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ConfirmDialogModal({ title, message, confirmText, onCancel, onConfirm }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
        <h3 className="text-lg font-extrabold text-slate-900">{title}</h3>
        <p className="mt-2 text-sm text-slate-600 leading-relaxed">{message}</p>
        <div className="mt-6 flex justify-end gap-2.5">
          <button
            onClick={onCancel}
            className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cancelar
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-bold"
          >
            {confirmText || 'Confirmar'}
          </button>
        </div>
      </div>
    </div>
  );
}