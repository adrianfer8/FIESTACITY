# FIESTACITY — Sistema de Gestión y Consulta de Eventos de Loja

**FIESTACITY** es una plataforma web moderna, responsiva e informativa diseñada para centralizar, organizar y difundir la agenda cultural, musical, deportiva, turística y social del cantón **Loja, Ecuador** (*Capital Musical y Cultural del Ecuador*).

---

## 1. Descripción del Sistema

El sistema resuelve la dispersión de información sobre actividades ciudadanas y turísticas en Loja mediante dos entornos claramente diferenciados:

1. **Portal Público de Consulta (Visitantes):**
   - Acceso libre y gratuito sin necesidad de registro o inicio de sesión (**Regla R02**).
   - Visualización exclusiva de eventos aprobados (`estado_publicacion = 'publicado'`) cuyas categorías se encuentren activas (**Regla R09**).
   - Búsqueda instantánea por palabra clave y filtros combinables por **categoría**, **escenario físico en Loja** y **rango de acceso** (*Entrada Gratuita $0.00* o *Eventos de Pago*).
   - Ficha detallada de cada evento con ubicación exacta, referencia geográfica en Loja y redirección externa opcional hacia boleterías oficiales, aclarando explícitamente que **FIESTACITY no procesa pagos ni vende entradas directamente** (**Regla R03**).

2. **Panel de Administración (Gestores Autorizados):**
   - Acceso protegido mediante autenticación y validación estricta del rol `administrador` (**Reglas R01 y R05**).
   - **Dashboard ejecutivo** con indicadores en tiempo real (eventos publicados, borradores, cancelados, eventos gratuitos, lugares y categorías).
   - **Gestión CRUD relacional** de **Eventos**, **Categorías** (con control de unicidad y activación/desactivación) y **Lugares de Loja**.
   - **Inspector de Base de Datos & Generador SQL:** Permite auditar los registros de las 5 tablas relacionales en vivo y exportar el script SQL (`CREATE TABLE` + `INSERT INTO`) listo para importar en **MySQL / MariaDB (XAMPP)**.

---

## 2. Arquitectura Relacional de Base de Datos (5 Tablas)

El modelo de datos cumple con la Tercera Forma Normal (3FN) y está compuesto por las siguientes entidades:

| Tabla | Clave Primaria (PK) | Claves Foráneas (FK) | Descripción Funcional |
| :--- | :--- | :--- | :--- |
| **`roles`** | `id_rol` | — | Define los perfiles del sistema (`administrador`, `visitante`). |
| **`usuarios`** | `id_usuario` | `id_rol` → `roles` | Almacena credenciales, estado activo/inactivo y auditoría de administradores. |
| **`categorias`** | `id_categoria` | — | Clasifica los eventos (`Cultural`, `Musical`, `Deportivo`, `Turístico`, `Social`) con nombre `UNIQUE`. |
| **`lugares`** | `id_lugar` | — | Registra teatros, plazas, parques y estadios de Loja con dirección y referencia. |
| **`eventos`** | `id_evento` | `id_categoria`, `id_lugar`, `id_usuario` | Entidad central con fechas, horarios, precio referencial (`>= 0`), imagen, URL externa y flujo editorial (`borrador`, `publicado`, `cancelado`). |

---

## 3. Reglas de Negocio Implementadas (`R01` – `R10`)

- **R01 / R05 (Control de Acceso):** Únicamente usuarios activos con rol `administrador` acceden al panel CRUD.
- **R02 (Consulta Pública Abierta):** Los visitantes exploran el catálogo sin crear cuenta.
- **R03 (Límite Informativo):** No existe carrito de compras ni pasarela de pagos; solo enlaces externos informativos.
- **R04 (Integridad de Datos Obligatorios):** Todo evento requiere título, descripción, fecha de inicio, hora de inicio, categoría y lugar válidos.
- **R06 (Unicidad de Categorías):** No se permiten nombres duplicados en `categorias`; al desactivar una categoría (`estado = 0`), sus eventos dejan de mostrarse al público.
- **R07 / R09 (Ciclo de Vida Editorial):** Los eventos atraviesan los estados `borrador`, `publicado` (único visible en la vista pública) y `cancelado`.
- **R08 (Validación Temporal y Económica):** El sistema impide guardar eventos donde `fecha_fin < fecha_inicio` o `precio < 0`.
- **R10 (Trazabilidad y Cancelación Segura):** Permite cambiar un evento a `cancelado` sin perder su registro histórico o eliminarlo con confirmación explícita.

---

## 4. Guía Paso a Paso de Instalación y Ejecución

### Opción A: Ejecución Rápida en React (Frontend con Persistencia LocalStorage)

1. **Crear proyecto con Vite + React + Tailwind CSS:**
   ```bash
   npm create vite@latest fiestacity-loja -- --template react
   cd fiestacity-loja
   npm install lucide-react
   ```
2. **Configurar Tailwind CSS** en el proyecto y reemplazar el contenido de `src/App.jsx` con el código generado.
3. **Iniciar el servidor de desarrollo:**
   ```bash
   npm run dev
   ```
4. **Credenciales de Acceso al Panel Administrativo:**
   - **Correo:** `admin@fiestacity.ec`
   - **Contraseña:** `Admin123*`
   - *(Usuario alternativo: `cultura@fiestacity.ec` / `Loja2026*`)*

### Opción B: Despliegue de la Base de Datos en MySQL / MariaDB (XAMPP)

1. Inicia los servicios **Apache** y **MySQL** en el panel de control de **XAMPP**.
2. Abre **phpMyAdmin** (`http://localhost/phpmyadmin`).
3. En la aplicación web FIESTACITY, ingresa al **Panel Admin → Pestaña "Esquema & SQL"** y haz clic en **"Copiar Script SQL"**.
4. Pega el script en la pestaña **SQL** de phpMyAdmin y presiona **Continuar**. Se creará automáticamente la base de datos `fiestacity_db` con sus 5 tablas, llaves foráneas, restricciones `CHECK` y datos iniciales de Loja.


### Pasos para probarlo en otra computadora 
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
