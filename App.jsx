import React, { useState, useEffect, useMemo } from 'react';
import {
  Calendar,
  MapPin,
  Search,
  ExternalLink,
  ShieldCheck,
  LogOut,
  Plus,
  Edit3,
  Info,
  X,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Building2,
  Layers,
  Eye,
  Ban,
  RefreshCw,
} from 'lucide-react';

const API_URL = 'http://localhost:4000/api';

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem('fiestacity_token') || '');
  const [usuario, setUsuario] = useState(() => {
    const saved = localStorage.getItem('fiestacity_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [vistaAdmin, setVistaAdmin] = useState(false);
  const [tabAdmin, setTabAdmin] = useState('eventos');

  const [eventosPublicos, setEventosPublicos] = useState([]);
  const [eventosAdmin, setEventosAdmin] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [lugares, setLugares] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [errorGlobal, setErrorGlobal] = useState('');
  const [notificacion, setNotificacion] = useState(null);

  const [busqueda, setBusqueda] = useState('');
  const [filtroCategoria, setFiltroCategoria] = useState('todas');
  const [filtroLugar, setFiltroLugar] = useState('todos');
  const [soloGratis, setSoloGratis] = useState(false);

  const [eventoDetalle, setEventoDetalle] = useState(null);
  const [modalLoginAbierto, setModalLoginAbierto] = useState(false);
  const [loginForm, setLoginForm] = useState({ correo: 'admin@fiestacity.ec', contrasena: 'Admin123*' });
  const [loginError, setLoginError] = useState('');

  const [modalEventoAbierto, setModalEventoAbierto] = useState(false);
  const [eventoEditando, setEventoEditando] = useState(null);
  const [formEvento, setFormEvento] = useState({
    titulo: '',
    descripcion: '',
    id_categoria: '',
    id_lugar: '',
    fecha_inicio: '',
    fecha_fin: '',
    hora_inicio: '',
    hora_fin: '',
    precio: '0.00',
    enlace_compra: '',
    imagen_url: '',
    estado_publicacion: 'publicado',
  });

  const [formCategoria, setFormCategoria] = useState({ nombre: '', descripcion: '' });
  const [formLugar, setFormLugar] = useState({ nombre: '', direccion: '', referencia: '' });

  const mostrarAlerta = (tipo, texto) => {
    setNotificacion({ tipo, texto });
    setTimeout(() => setNotificacion(null), 4000);
  };

  const cargarDatosPublicos = async () => {
    setCargando(true);
    setErrorGlobal('');
    try {
      const [resEv, resCat, resLug] = await Promise.all([
        fetch(`${API_URL}/eventos/publicos`),
        fetch(`${API_URL}/categorias`),
        fetch(`${API_URL}/lugares`),
      ]);

      if (!resEv.ok || !resCat.ok || !resLug.ok) {
        throw new Error('No se pudo obtener la información desde el servidor.');
      }

      const [dataEv, dataCat, dataLug] = await Promise.all([
        resEv.json(),
        resCat.json(),
        resLug.json(),
      ]);

      setEventosPublicos(dataEv);
      setCategorias(dataCat);
      setLugares(dataLug);
    } catch (err) {
      setErrorGlobal(
        'No se pudo conectar con la API en http://localhost:4000. Verifica que XAMPP (MySQL) y el backend estén encendidos.'
      );
    } finally {
      setCargando(false);
    }
  };

  const cargarEventosAdmin = async (authToken = token) => {
    if (!authToken) return;
    try {
      const res = await fetch(`${API_URL}/admin/eventos`, {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.status === 401 || res.status === 403) {
        cerrarSesion();
        return;
      }
      if (res.ok) {
        const data = await res.json();
        setEventosAdmin(data);
      }
    } catch (err) {
      console.error('Error cargando eventos admin:', err);
    }
  };

  useEffect(() => {
    cargarDatosPublicos();
  }, []);

  useEffect(() => {
    if (token && usuario?.rol === 'administrador') {
      cargarEventosAdmin(token);
    }
  }, [token, usuario]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginForm),
      });
      const data = await res.json();

      if (!res.ok) {
        setLoginError(data.error || 'Error al iniciar sesión.');
        return;
      }

      localStorage.setItem('fiestacity_token', data.token);
      localStorage.setItem('fiestacity_user', JSON.stringify(data.usuario));
      setToken(data.token);
      setUsuario(data.usuario);
      setModalLoginAbierto(false);
      setVistaAdmin(true);
      mostrarAlerta('exito', `Bienvenido, ${data.usuario.nombres} (${data.usuario.rol})`);
    } catch (err) {
      setLoginError('Error de conexión con el servidor backend.');
    }
  };

  const cerrarSesion = () => {
    localStorage.removeItem('fiestacity_token');
    localStorage.removeItem('fiestacity_user');
    setToken('');
    setUsuario(null);
    setVistaAdmin(false);
    setEventosAdmin([]);
    mostrarAlerta('info', 'Sesión cerrada. Volviste a la vista pública.');
  };

  const eventosFiltrados = useMemo(() => {
    return eventosPublicos.filter((ev) => {
      const coincideTexto =
        ev.titulo.toLowerCase().includes(busqueda.toLowerCase()) ||
        ev.descripcion.toLowerCase().includes(busqueda.toLowerCase()) ||
        ev.lugar_nombre.toLowerCase().includes(busqueda.toLowerCase());

      const coincideCat =
        filtroCategoria === 'todas' || String(ev.id_categoria) === String(filtroCategoria);

      const coincideLug =
        filtroLugar === 'todos' || String(ev.id_lugar) === String(filtroLugar);

      const coincidePrecio = !soloGratis || Number(ev.precio) === 0;

      return coincideTexto && coincideCat && coincideLug && coincidePrecio;
    });
  }, [eventosPublicos, busqueda, filtroCategoria, filtroLugar, soloGratis]);

  const formatearFecha = (fechaStr) => {
    if (!fechaStr) return '';
    const soloFecha = String(fechaStr).split('T')[0];
    const [anio, mes, dia] = soloFecha.split('-');
    return `${dia}/${mes}/${anio}`;
  };

  const formatearHora = (horaStr) => {
    if (!horaStr) return '';
    return String(horaStr).slice(0, 5);
  };

  const abrirModalNuevoEvento = () => {
    const categoriasActivas = categorias.filter((c) => c.estado === 1);
    setEventoEditando(null);
    setFormEvento({
      titulo: '',
      descripcion: '',
      id_categoria: categoriasActivas[0]?.id_categoria || '',
      id_lugar: lugares[0]?.id_lugar || '',
      fecha_inicio: '',
      fecha_fin: '',
      hora_inicio: '19:00',
      hora_fin: '22:00',
      precio: '0.00',
      enlace_compra: '',
      imagen_url: '',
      estado_publicacion: 'publicado',
    });
    setModalEventoAbierto(true);
  };

  const abrirModalEditarEvento = (ev) => {
    setEventoEditando(ev);
    setFormEvento({
      titulo: ev.titulo,
      descripcion: ev.descripcion,
      id_categoria: ev.id_categoria,
      id_lugar: ev.id_lugar,
      fecha_inicio: String(ev.fecha_inicio).split('T')[0],
      fecha_fin: ev.fecha_fin ? String(ev.fecha_fin).split('T')[0] : '',
      hora_inicio: ev.hora_inicio ? String(ev.hora_inicio).slice(0, 5) : '',
      hora_fin: ev.hora_fin ? String(ev.hora_fin).slice(0, 5) : '',
      precio: Number(ev.precio).toFixed(2),
      enlace_compra: ev.enlace_compra || '',
      imagen_url: ev.imagen_url || '',
      estado_publicacion: ev.estado_publicacion,
    });
    setModalEventoAbierto(true);
  };

  const handleGuardarEvento = async (e) => {
    e.preventDefault();
    const url = eventoEditando
      ? `${API_URL}/admin/eventos/${eventoEditando.id_evento}`
      : `${API_URL}/admin/eventos`;
    const method = eventoEditando ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formEvento),
      });

      const data = await res.json();
      if (!res.ok) {
        mostrarAlerta('error', data.error || 'Error al guardar el evento.');
        return;
      }

      mostrarAlerta(
        'exito',
        eventoEditando ? 'Evento actualizado correctamente.' : 'Evento registrado exitosamente.'
      );
      setModalEventoAbierto(false);
      await Promise.all([cargarDatosPublicos(), cargarEventosAdmin()]);
    } catch (err) {
      mostrarAlerta('error', 'Error de red al guardar el evento.');
    }
  };

  const cambiarEstadoEvento = async (id_evento, nuevoEstado) => {
    try {
      const res = await fetch(`${API_URL}/admin/eventos/${id_evento}/estado`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ estado_publicacion: nuevoEstado }),
      });
      const data = await res.json();
      if (!res.ok) {
        mostrarAlerta('error', data.error || 'No se pudo actualizar el estado.');
        return;
      }
      mostrarAlerta('exito', `Estado actualizado a "${nuevoEstado}".`);
      await Promise.all([cargarDatosPublicos(), cargarEventosAdmin()]);
    } catch (err) {
      mostrarAlerta('error', 'Error de conexión al cambiar estado.');
    }
  };

  const handleCrearCategoria = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_URL}/admin/categorias`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ ...formCategoria, estado: 1 }),
      });
      const data = await res.json();
      if (!res.ok) {
        mostrarAlerta('error', data.error || 'Error al crear categoría.');
        return;
      }
      setFormCategoria({ nombre: '', descripcion: '' });
      mostrarAlerta('exito', 'Categoría creada correctamente.');
      await cargarDatosPublicos();
    } catch (err) {
      mostrarAlerta('error', 'Error de conexión al crear categoría.');
    }
  };

  const toggleEstadoCategoria = async (cat) => {
    try {
      const res = await fetch(`${API_URL}/admin/categorias/${cat.id_categoria}/estado`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ estado: cat.estado === 1 ? 0 : 1 }),
      });
      if (res.ok) {
        mostrarAlerta('exito', 'Estado de categoría actualizado.');
        await Promise.all([cargarDatosPublicos(), cargarEventosAdmin()]);
      }
    } catch (err) {
      mostrarAlerta('error', 'Error al actualizar estado de categoría.');
    }
  };

  const handleCrearLugar = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_URL}/admin/lugares`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formLugar),
      });
      const data = await res.json();
      if (!res.ok) {
        mostrarAlerta('error', data.error || 'Error al registrar lugar.');
        return;
      }
      setFormLugar({ nombre: '', direccion: '', referencia: '' });
      mostrarAlerta('exito', 'Lugar registrado en Loja.');
      await cargarDatosPublicos();
    } catch (err) {
      mostrarAlerta('error', 'Error de conexión al registrar lugar.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {notificacion && (
        <div
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-lg text-white text-sm font-medium transition-all ${
            notificacion.tipo === 'error'
              ? 'bg-rose-600'
              : notificacion.tipo === 'info'
              ? 'bg-slate-800'
              : 'bg-emerald-600'
          }`}
        >
          {notificacion.tipo === 'error' ? (
            <AlertCircle className="w-4 h-4 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          )}
          <span>{notificacion.texto}</span>
        </div>
      )}

      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div
            onClick={() => setVistaAdmin(false)}
            className="flex items-center gap-2.5 cursor-pointer"
          >
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-sm">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-lg tracking-tight text-slate-900">FIESTACITY</span>
              <span className="hidden sm:inline-block ml-2 text-xs font-medium px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                Loja, Ecuador
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {usuario?.rol === 'administrador' ? (
              <>
                <button
                  onClick={() => setVistaAdmin(!vistaAdmin)}
                  className={`px-3.5 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition ${
                    vistaAdmin
                      ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      : 'bg-indigo-600 text-white hover:bg-indigo-700'
                  }`}
                >
                  {vistaAdmin ? (
                    <>
                      <Eye className="w-4 h-4" />
                      Ver Portal Público
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-4 h-4" />
                      Panel Admin
                    </>
                  )}
                </button>
                <button
                  onClick={cerrarSesion}
                  title="Cerrar sesión"
                  className="p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </>
            ) : (
              <button
                onClick={() => setModalLoginAbierto(true)}
                className="px-4 py-2 rounded-lg text-sm font-medium bg-slate-900 text-white hover:bg-slate-800 flex items-center gap-2 transition"
              >
                <ShieldCheck className="w-4 h-4" />
                Acceso Admin
              </button>
            )}
          </div>
        </div>
      </header>

      {errorGlobal && (
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 mt-6">
          <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-semibold text-rose-900">Error de conexión con la API</h3>
                <p className="text-sm text-rose-700 mt-0.5">{errorGlobal}</p>
              </div>
            </div>
            <button
              onClick={cargarDatosPublicos}
              className="px-3 py-1.5 bg-rose-600 text-white text-xs font-medium rounded-lg hover:bg-rose-700 flex items-center gap-1.5 shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Reintentar
            </button>
          </div>
        </div>
      )}

      {!vistaAdmin ? (
        <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-gradient-to-r from-indigo-700 via-indigo-600 to-violet-600 rounded-2xl p-6 sm:p-10 text-white shadow-md mb-8">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider bg-white/15 px-3 py-1 rounded-full mb-3">
                Agenda Cultural y Turística de Loja
              </span>
              <h1 className="text-2xl sm:text-4xl font-bold tracking-tight">
                Descubre los mejores eventos en la ciudad de Loja
              </h1>
              <p className="mt-3 text-indigo-100 text-sm sm:text-base leading-relaxed">
                Consulta fechas, horarios, ubicaciones y precios referenciales de eventos culturales,
                musicales, deportivos, turísticos y sociales.
              </p>
            </div>

            <div className="mt-6 bg-white rounded-xl p-3 shadow-lg grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-slate-800">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  placeholder="Buscar evento o lugar..."
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <select
                value={filtroCategoria}
                onChange={(e) => setFiltroCategoria(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="todas">Todas las categorías</option>
                {categorias
                  .filter((c) => c.estado === 1)
                  .map((cat) => (
                    <option key={cat.id_categoria} value={cat.id_categoria}>
                      {cat.nombre}
                    </option>
                  ))}
              </select>

              <select
                value={filtroLugar}
                onChange={(e) => setFiltroLugar(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="todos">Todos los lugares de Loja</option>
                {lugares.map((lug) => (
                  <option key={lug.id_lugar} value={lug.id_lugar}>
                    {lug.nombre}
                  </option>
                ))}
              </select>

              <label className="flex items-center justify-center gap-2 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg cursor-pointer hover:bg-slate-100 text-sm font-medium select-none">
                <input
                  type="checkbox"
                  checked={soloGratis}
                  onChange={(e) => setSoloGratis(e.target.checked)}
                  className="rounded text-indigo-600 focus:ring-indigo-500"
                />
                <span>Solo entrada gratuita ($0.00)</span>
              </label>
            </div>
          </div>

          {cargando ? (
            <div className="text-center py-16 text-slate-500">Cargando eventos desde MySQL...</div>
          ) : eventosFiltrados.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
              <Calendar className="w-10 h-10 text-slate-400 mx-auto mb-3" />
              <h3 className="text-base font-semibold text-slate-900">No se encontraron eventos</h3>
              <p className="text-sm text-slate-500 mt-1">
                Intenta cambiar los filtros o verifica que existan eventos con estado publicado.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {eventosFiltrados.map((ev) => {
                const esGratis = Number(ev.precio) === 0;
                return (
                  <article
                    key={ev.id_evento}
                    className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition flex flex-col"
                  >
                    <div className="relative h-48 bg-slate-200">
                      <img
                        src={
                          ev.imagen_url ||
                          'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=900&q=80'
                        }
                        alt={ev.titulo}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-xs font-semibold bg-white/95 text-indigo-700 shadow-sm">
                        {ev.categoria_nombre}
                      </span>
                      <span
                        className={`absolute top-3 right-3 px-2.5 py-1 rounded-full text-xs font-bold shadow-sm ${
                          esGratis ? 'bg-emerald-600 text-white' : 'bg-slate-900/90 text-white'
                        }`}
                      >
                        {esGratis ? 'GRATUITO' : `$${Number(ev.precio).toFixed(2)}`}
                      </span>
                    </div>

                    <div className="p-5 flex-1 flex flex-col">
                      <h2 className="font-bold text-lg text-slate-900 line-clamp-2">{ev.titulo}</h2>
                      <p className="text-sm text-slate-600 mt-2 line-clamp-2 flex-1">
                        {ev.descripcion}
                      </p>

                      <div className="mt-4 pt-4 border-t border-slate-100 space-y-2 text-xs text-slate-600">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-indigo-600 shrink-0" />
                          <span>
                            {formatearFecha(ev.fecha_inicio)}
                            {ev.fecha_fin && ev.fecha_fin !== ev.fecha_inicio
                              ? ` al ${formatearFecha(ev.fecha_fin)}`
                              : ''}
                            {ev.hora_inicio ? ` • ${formatearHora(ev.hora_inicio)}h` : ''}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-indigo-600 shrink-0" />
                          <span className="truncate">{ev.lugar_nombre}</span>
                        </div>
                      </div>

                      <button
                        onClick={() => setEventoDetalle(ev)}
                        className="mt-4 w-full py-2.5 px-4 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold text-sm rounded-xl transition"
                      >
                        Ver detalles y ubicación
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </main>
      ) : (
        <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Panel de Administración</h1>
              <p className="text-sm text-slate-500">
                Conectado a MySQL (`fiestacity_db`) • Usuario: {usuario?.nombres}{' '}
                {usuario?.apellidos}
              </p>
            </div>

            {tabAdmin === 'eventos' && (
              <button
                onClick={abrirModalNuevoEvento}
                className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl flex items-center gap-2 shadow-sm self-start sm:self-auto"
              >
                <Plus className="w-4 h-4" />
                Nuevo Evento
              </button>
            )}
          </div>

          <div className="flex gap-2 border-b border-slate-200 mb-6">
            <button
              onClick={() => setTabAdmin('eventos')}
              className={`px-4 py-2.5 text-sm font-semibold border-b-2 flex items-center gap-2 transition ${
                tabAdmin === 'eventos'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Calendar className="w-4 h-4" />
              Eventos ({eventosAdmin.length})
            </button>
            <button
              onClick={() => setTabAdmin('categorias')}
              className={`px-4 py-2.5 text-sm font-semibold border-b-2 flex items-center gap-2 transition ${
                tabAdmin === 'categorias'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Layers className="w-4 h-4" />
              Categorías ({categorias.length})
            </button>
            <button
              onClick={() => setTabAdmin('lugares')}
              className={`px-4 py-2.5 text-sm font-semibold border-b-2 flex items-center gap-2 transition ${
                tabAdmin === 'lugares'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Building2 className="w-4 h-4" />
              Lugares de Loja ({lugares.length})
            </button>
          </div>

          {tabAdmin === 'eventos' && (
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase">
                      <th className="py-3.5 px-4">Evento</th>
                      <th className="py-3.5 px-4">Categoría / Lugar</th>
                      <th className="py-3.5 px-4">Fecha</th>
                      <th className="py-3.5 px-4">Precio</th>
                      <th className="py-3.5 px-4">Estado (R09/R10)</th>
                      <th className="py-3.5 px-4 text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {eventosAdmin.map((ev) => (
                      <tr key={ev.id_evento} className="hover:bg-slate-50/80">
                        <td className="py-3.5 px-4 font-medium text-slate-900 max-w-xs">
                          <div className="truncate">{ev.titulo}</div>
                          <div className="text-xs text-slate-400">ID #{ev.id_evento}</div>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="inline-block px-2 py-0.5 text-xs font-medium bg-indigo-50 text-indigo-700 rounded-md">
                            {ev.categoria_nombre}
                          </span>
                          <div className="text-xs text-slate-500 mt-1">{ev.lugar_nombre}</div>
                        </td>
                        <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                          {formatearFecha(ev.fecha_inicio)}
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-slate-800">
                          {Number(ev.precio) === 0 ? 'Gratis' : `$${Number(ev.precio).toFixed(2)}`}
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                              ev.estado_publicacion === 'publicado'
                                ? 'bg-emerald-100 text-emerald-800'
                                : ev.estado_publicacion === 'borrador'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-rose-100 text-rose-800'
                            }`}
                          >
                            {ev.estado_publicacion}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-2">
                          <button
                            onClick={() => abrirModalEditarEvento(ev)}
                            title="Editar evento"
                            className="p-1.5 text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          {ev.estado_publicacion !== 'publicado' && (
                            <button
                              onClick={() => cambiarEstadoEvento(ev.id_evento, 'publicado')}
                              title="Publicar evento"
                              className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg transition"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                            </button>
                          )}
                          {ev.estado_publicacion !== 'cancelado' && (
                            <button
                              onClick={() => cambiarEstadoEvento(ev.id_evento, 'cancelado')}
                              title="Cancelar evento (Conservación R10)"
                              className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition"
                            >
                              <Ban className="w-4 h-4" />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tabAdmin === 'categorias' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <form
                onSubmit={handleCrearCategoria}
                className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4 h-fit"
              >
                <h3 className="font-bold text-slate-900">Nueva Categoría</h3>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nombre (Único - R06) *
                  </label>
                  <input
                    type="text"
                    required
                    value={formCategoria.nombre}
                    onChange={(e) => setFormCategoria({ ...formCategoria, nombre: e.target.value })}
                    placeholder="Ej. Gastronómico"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Descripción
                  </label>
                  <textarea
                    rows={3}
                    value={formCategoria.descripcion}
                    onChange={(e) =>
                      setFormCategoria({ ...formCategoria, descripcion: e.target.value })
                    }
                    placeholder="Breve descripción de la temática..."
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl"
                >
                  Guardar Categoría
                </button>
              </form>

              <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase">
                      <th className="py-3 px-4">Nombre</th>
                      <th className="py-3 px-4">Descripción</th>
                      <th className="py-3 px-4">Estado</th>
                      <th className="py-3 px-4 text-right">Acción (R10)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {categorias.map((cat) => (
                      <tr key={cat.id_categoria}>
                        <td className="py-3 px-4 font-semibold text-slate-900">{cat.nombre}</td>
                        <td className="py-3 px-4 text-slate-600">{cat.descripcion || '—'}</td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                              cat.estado === 1
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-slate-200 text-slate-700'
                            }`}
                          >
                            {cat.estado === 1 ? 'Activa' : 'Inactiva'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => toggleEstadoCategoria(cat)}
                            className="text-xs font-semibold text-indigo-600 hover:underline"
                          >
                            {cat.estado === 1 ? 'Desactivar' : 'Activar'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tabAdmin === 'lugares' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <form
                onSubmit={handleCrearLugar}
                className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4 h-fit"
              >
                <h3 className="font-bold text-slate-900">Registrar Lugar en Loja</h3>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nombre del espacio *
                  </label>
                  <input
                    type="text"
                    required
                    value={formLugar.nombre}
                    onChange={(e) => setFormLugar({ ...formLugar, nombre: e.target.value })}
                    placeholder="Ej. Parque Lineal La Tebaida"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Dirección *
                  </label>
                  <input
                    type="text"
                    required
                    value={formLugar.direccion}
                    onChange={(e) => setFormLugar({ ...formLugar, direccion: e.target.value })}
                    placeholder="Ej. Av. Pío Jaramillo Alvarado"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Referencia adicional
                  </label>
                  <input
                    type="text"
                    value={formLugar.referencia}
                    onChange={(e) => setFormLugar({ ...formLugar, referencia: e.target.value })}
                    placeholder="Sector sur, junto al río Malacatos"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl"
                >
                  Guardar Lugar
                </button>
              </form>

              <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase">
                      <th className="py-3 px-4">Lugar</th>
                      <th className="py-3 px-4">Dirección</th>
                      <th className="py-3 px-4">Referencia</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {lugares.map((lug) => (
                      <tr key={lug.id_lugar}>
                        <td className="py-3 px-4 font-semibold text-slate-900">{lug.nombre}</td>
                        <td className="py-3 px-4 text-slate-600">{lug.direccion}</td>
                        <td className="py-3 px-4 text-slate-500">{lug.referencia || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      )}

      {eventoDetalle && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl">
            <div className="relative h-56 bg-slate-200">
              <img
                src={
                  eventoDetalle.imagen_url ||
                  'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=900&q=80'
                }
                alt={eventoDetalle.titulo}
                className="w-full h-full object-cover"
              />
              <button
                onClick={() => setEventoDetalle(null)}
                className="absolute top-3 right-3 p-2 bg-slate-900/75 text-white rounded-full hover:bg-slate-900"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="px-2.5 py-0.5 text-xs font-semibold bg-indigo-50 text-indigo-700 rounded-full">
                  {eventoDetalle.categoria_nombre}
                </span>
                <span className="px-2.5 py-0.5 text-xs font-bold bg-emerald-50 text-emerald-700 rounded-full">
                  {Number(eventoDetalle.precio) === 0
                    ? 'Entrada Gratuita ($0.00)'
                    : `Precio referencial: $${Number(eventoDetalle.precio).toFixed(2)}`}
                </span>
              </div>

              <h2 className="text-xl font-bold text-slate-900">{eventoDetalle.titulo}</h2>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                {eventoDetalle.descripcion}
              </p>

              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 p-4 rounded-xl text-sm">
                <div className="flex items-start gap-2.5">
                  <Calendar className="w-4 h-4 text-indigo-600 mt-0.5 shrink-0" />
                  <div>
                    <span className="font-semibold block text-slate-900">Fecha y Horario</span>
                    <span className="text-slate-600">
                      {formatearFecha(eventoDetalle.fecha_inicio)}
                      {eventoDetalle.fecha_fin &&
                      eventoDetalle.fecha_fin !== eventoDetalle.fecha_inicio
                        ? ` al ${formatearFecha(eventoDetalle.fecha_fin)}`
                        : ''}
                    </span>
                    {eventoDetalle.hora_inicio && (
                      <span className="block text-xs text-slate-500">
                        {formatearHora(eventoDetalle.hora_inicio)}
                        {eventoDetalle.hora_fin
                          ? ` - ${formatearHora(eventoDetalle.hora_fin)}`
                          : ''}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-indigo-600 mt-0.5 shrink-0" />
                  <div>
                    <span className="font-semibold block text-slate-900">
                      {eventoDetalle.lugar_nombre}
                    </span>
                    <span className="text-slate-600 block">{eventoDetalle.lugar_direccion}</span>
                    {eventoDetalle.lugar_referencia && (
                      <span className="text-xs text-slate-500">
                        Ref: {eventoDetalle.lugar_referencia}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-4 p-3 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-2.5 text-xs text-amber-900">
                <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Plataforma informativa (Regla R03):</strong> FIESTACITY no vende entradas
                  ni procesa pagos dentro del sitio. Si el evento requiere boleto, serás redirigido
                  al enlace externo oficial del organizador.
                </span>
              </div>

              <div className="mt-5 flex justify-end gap-3">
                <button
                  onClick={() => setEventoDetalle(null)}
                  className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl"
                >
                  Cerrar
                </button>
                {eventoDetalle.enlace_compra && (
                  <a
                    href={eventoDetalle.enlace_compra}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl inline-flex items-center gap-2"
                  >
                    Ir al enlace externo de entradas
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {modalLoginAbierto && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-indigo-600" />
                Acceso Administrador
              </h2>
              <button
                onClick={() => setModalLoginAbierto(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Correo electrónico
                </label>
                <input
                  type="email"
                  required
                  value={loginForm.correo}
                  onChange={(e) => setLoginForm({ ...loginForm, correo: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Contraseña
                </label>
                <input
                  type="password"
                  required
                  value={loginForm.contrasena}
                  onChange={(e) => setLoginForm({ ...loginForm, contrasena: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              {loginError && (
                <div className="text-xs text-rose-600 bg-rose-50 border border-rose-200 p-2.5 rounded-lg">
                  {loginError}
                </div>
              )}

              <button
                type="submit"
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl"
              >
                Iniciar Sesión
              </button>
            </form>
          </div>
        </div>
      )}

      {modalEventoAbierto && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl my-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-900">
                {eventoEditando ? `Editar Evento #${eventoEditando.id_evento}` : 'Registrar Evento'}
              </h2>
              <button
                onClick={() => setModalEventoAbierto(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleGuardarEvento} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Título del evento *
                </label>
                <input
                  type="text"
                  required
                  value={formEvento.titulo}
                  onChange={(e) => setFormEvento({ ...formEvento, titulo: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Categoría (FK) *
                  </label>
                  <select
                    required
                    value={formEvento.id_categoria}
                    onChange={(e) => setFormEvento({ ...formEvento, id_categoria: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  >
                    <option value="">Seleccione...</option>
                    {categorias.map((c) => (
                      <option key={c.id_categoria} value={c.id_categoria}>
                        {c.nombre} {c.estado === 0 ? '(Inactiva)' : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Lugar en Loja (FK) *
                  </label>
                  <select
                    required
                    value={formEvento.id_lugar}
                    onChange={(e) => setFormEvento({ ...formEvento, id_lugar: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  >
                    <option value="">Seleccione...</option>
                    {lugares.map((l) => (
                      <option key={l.id_lugar} value={l.id_lugar}>
                        {l.nombre}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Descripción *
                </label>
                <textarea
                  rows={3}
                  required
                  value={formEvento.descripcion}
                  onChange={(e) => setFormEvento({ ...formEvento, descripcion: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Fecha inicio *
                  </label>
                  <input
                    type="date"
                    required
                    value={formEvento.fecha_inicio}
                    onChange={(e) => setFormEvento({ ...formEvento, fecha_inicio: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Fecha fin (R08)
                  </label>
                  <input
                    type="date"
                    value={formEvento.fecha_fin}
                    onChange={(e) => setFormEvento({ ...formEvento, fecha_fin: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Hora inicio
                  </label>
                  <input
                    type="time"
                    value={formEvento.hora_inicio}
                    onChange={(e) => setFormEvento({ ...formEvento, hora_inicio: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Hora fin
                  </label>
                  <input
                    type="time"
                    value={formEvento.hora_fin}
                    onChange={(e) => setFormEvento({ ...formEvento, hora_fin: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Precio informativo USD (R07: 0.00 = Gratis) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={formEvento.precio}
                    onChange={(e) => setFormEvento({ ...formEvento, precio: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Estado publicación (R09) *
                  </label>
                  <select
                    value={formEvento.estado_publicacion}
                    onChange={(e) =>
                      setFormEvento({ ...formEvento, estado_publicacion: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  >
                    <option value="borrador">Borrador (oculto al público)</option>
                    <option value="publicado">Publicado (visible en catálogo)</option>
                    <option value="cancelado">Cancelado</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Enlace externo de compra (opcional)
                  </label>
                  <input
                    type="url"
                    placeholder="https://..."
                    value={formEvento.enlace_compra}
                    onChange={(e) =>
                      setFormEvento({ ...formEvento, enlace_compra: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    URL de imagen (opcional)
                  </label>
                  <input
                    type="url"
                    placeholder="https://..."
                    value={formEvento.imagen_url}
                    onChange={(e) => setFormEvento({ ...formEvento, imagen_url: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setModalEventoAbierto(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl"
                >
                  {eventoEditando ? 'Guardar Cambios' : 'Registrar Evento'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <footer className="bg-white border-t border-slate-200 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">
          <span>FIESTACITY — Plataforma informativa de eventos de la ciudad de Loja, Ecuador.</span>
          <span>No procesa pagos ni almacena datos bancarios (Alcance informativo).</span>
        </div>
      </footer>
    </div>
  );
}