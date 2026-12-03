# FIESTACITY — Plataforma Informativa de Eventos (Loja, Ecuador)

Aplicación web full-stack para consultar y administrar eventos culturales, deportivos, musicales, turísticos y sociales de la ciudad de **Loja, Ecuador**, construida con **React + Vite**, **Node.js + Express** y **MySQL / MariaDB (XAMPP)** sobre un modelo relacional.

> **Alcance funcional:** FIESTACITY tiene un fin estrictamente **informativo**. Muestra precios referenciales (incluyendo `0.00` para eventos gratuitos) y puede incluir un enlace externo hacia sitios de venta de entradas. **No procesa pagos, no vende boletos dentro de la plataforma ni almacena datos bancarios.**

---

## ¿Qué hace el sistema?

### 1. Portal Público (Visitantes)
* Muestra únicamente los eventos con estado **`publicado`** que pertenecen a **categorías activas**.
* Permite buscar eventos por palabra clave o lugar y filtrar por **categoría**, **lugar en Loja** y **entrada gratuita (`$0.00`)**.
* Abre una vista detallada con fecha, horario, dirección, referencia de ubicación y aviso de redirección externa si existe enlace de compra.

### 2. Panel Administrativo (Rol Administrador)
* Autenticación mediante correo y contraseña con verificación de hash y token **JWT**.
* **Gestión de eventos:** crear, editar, publicar, pasar a borrador o marcar como `cancelado` sin perder el historial.
* **Gestión de categorías:** crear nuevas categorías con nombre único y activar o desactivar categorías existentes.
* **Gestión de lugares:** registrar espacios o recintos de Loja (teatros, parques, plazas, estadios) para reutilizarlos en distintos eventos.

### 3. Base de Datos Relacional (`fiestacity_db`)
Organizada en cinco tablas conectadas mediante claves primarias (`PK`) y foráneas (`FK`):
* `roles` (`id_rol`) — Perfiles de acceso (`administrador`, `visitante`).
* `usuarios` (`id_usuario`) — Cuentas de usuario vinculadas a `roles`.
* `categorias` (`id_categoria`) — Clasificación temática y estado (`1` activa / `0` inactiva).
* `lugares` (`id_lugar`) — Espacios físicos en Loja, dirección y referencia.
* `eventos` (`id_evento`) — Información del evento, fechas, horas, precio (`>= 0.00`), enlace externo, imagen, estado (`borrador`, `publicado`, `cancelado`) y relaciones con `categorias`, `lugares` y `usuarios`.

---

## Estructura del Repositorio

```text
fiestacity/
├── fiestacity-backend/       # API REST en Node.js + Express + MySQL2
│   ├── .env.example          # Plantilla de variables de entorno
│   ├── package.json
│   └── server.js
├── fiestacity-loja/          # Frontend en React + Vite + Tailwind CSS
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── index.css
│       └── App.jsx
├── database/
│   └── fiestacity_db.sql     # Script SQL de tablas, restricciones y datos iniciales
└── README.md
