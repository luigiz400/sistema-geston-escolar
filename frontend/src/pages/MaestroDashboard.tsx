import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import client from '../api/client';

// Interfaces alineadas a la respuesta del backend
interface Materia {
  id: number;
  nombre: string;
  descripcion: string;
}

interface AlumnoNota {
  alumno_id: number;
  alumno_nombre: string;
  alumno_email: string;
  parcial1: number | null;
  parcial2: number | null;
  final: number | null;
  calificacion: number | null;
  periodo: string | null;
  observaciones: string | null;
  fecha_registro: string | null;
}

export const MaestroDashboard: React.FC = () => {
  const { user, logout } = useAuth();

  // Estados de datos
  const [materias, setMaterias] = useState<Materia[]>([]);
  const [materiaSeleccionada, setMateriaSeleccionada] = useState<number | null>(null);
  const [alumnosNotas, setAlumnosNotas] = useState<AlumnoNota[]>([]);

  // Estados UI
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Estados del Modal
  const [mostrarModal, setMostrarModal] = useState<boolean>(false);
  const [alumnoSeleccionado, setAlumnoSeleccionado] = useState<{ id: number; nombre: string } | null>(null);
  const [calificacionInput, setCalificacionInput] = useState<string>('');
  const [periodoInput, setPeriodoInput] = useState<string>('Parcial 1');
  const [observacionesInput, setObservacionesInput] = useState<string>('');

  // 1. Cargar materias al montar el componente
  useEffect(() => {
    const fetchMaterias = async () => {
      try {
        setLoading(true);
        setError(null);
        const respuesta = await client.get<Materia[]>('/maestro/materias');
        setMaterias(respuesta.data);
        if (respuesta.data.length > 0) {
          setMateriaSeleccionada(respuesta.data[0].id);
        }
      } catch (err) {
        console.error(err);
        setError('No se pudieron cargar tus asignaturas asignadas.');
      } finally {
        setLoading(false);
      }
    };
    fetchMaterias();
  }, []);

  // 2. Cargar alumnos y calificaciones al cambiar materia
  useEffect(() => {
    if (!materiaSeleccionada) return;

    const fetchAlumnosYNotas = async () => {
      try {
        setLoading(true);
        setError(null);
        const respuesta = await client.get(`/maestro/materias/${materiaSeleccionada}/alumnos`);
        const alumnos = respuesta.data?.alumnos ?? [];
        setAlumnosNotas(alumnos);
      } catch (err) {
        console.error(err);
        setError('Error al obtener la lista de alumnos.');
        setAlumnosNotas([]);
      } finally {
        setLoading(false);
      }
    };
    fetchAlumnosYNotas();
  }, [materiaSeleccionada]);

  // 3. Abrir formulario de evaluación
  const abrirEvaluacion = (alumno: AlumnoNota) => {
    setAlumnoSeleccionado({ id: alumno.alumno_id, nombre: alumno.alumno_nombre });
    // Pre-llenar con la calificación del periodo seleccionado si existe
    setCalificacionInput('');
    setPeriodoInput('Parcial 1');
    setObservacionesInput(alumno.observaciones || '');
    setMostrarModal(true);
  };

  // 4. Guardar calificación y recargar la tabla
  const guardarCalificacionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!alumnoSeleccionado || !materiaSeleccionada || !calificacionInput) return;

    try {
      setLoading(true);
      await client.post('/maestro/calificaciones', {
        alumno_id: alumnoSeleccionado.id,
        materia_id: materiaSeleccionada,
        calificacion: parseFloat(calificacionInput),
        periodo: periodoInput,
        observaciones: observacionesInput
      });

      // Recargar datos frescos del servidor
      const respuesta = await client.get(`/maestro/materias/${materiaSeleccionada}/alumnos`);
      const alumnos = respuesta.data?.alumnos ?? [];
      setAlumnosNotas(alumnos);
      setMostrarModal(false);
    } catch (err) {
      console.error(err);
      alert('Error al guardar la calificación. Verifica los datos e inténtalo de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  // 5. Exportar CSV desde el cliente
  const exportarA_CSV = () => {
    if (alumnosNotas.length === 0) return;
    const nombreMateria = materias.find(m => m.id === materiaSeleccionada)?.nombre || 'Materia';
    const encabezados = ['Nombre del Alumno', 'Email', 'Materia', 'Parcial 1', 'Parcial 2', 'Final', 'Periodo Activo', 'Calificación'];

    const filas = alumnosNotas.map(item => [
      `"${item.alumno_nombre}"`,
      `"${item.alumno_email}"`,
      `"${nombreMateria}"`,
      item.parcial1 !== null ? item.parcial1 : '—',
      item.parcial2 !== null ? item.parcial2 : '—',
      item.final !== null ? item.final : '—',
      `"${item.periodo || 'N/A'}"`,
      item.calificacion !== null ? item.calificacion : 'Sin Nota'
    ]);

    const contenidoCsv = [encabezados.join(','), ...filas.map(f => f.join(','))].join('\n');
    const blob = new Blob([new Uint8Array([0xEF, 0xBB, 0xBF]), contenidoCsv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const enlace = document.createElement('a');
    enlace.href = url;
    enlace.setAttribute('download', `Calificaciones_${nombreMateria.replace(/\s+/g, '_')}.csv`);
    document.body.appendChild(enlace);
    enlace.click();
    document.body.removeChild(enlace);
  };

  // Calcular promedio del grupo
  const calcularPromedioGrupo = () => {
    if (!alumnosNotas || alumnosNotas.length === 0) return '0.00';
    const notasValidas = alumnosNotas
      .map(a => (a.calificacion !== null && a.calificacion !== undefined) ? Number(a.calificacion) : null)
      .filter((n): n is number => n !== null && !isNaN(n));
    if (notasValidas.length === 0) return '0.00';
    return (notasValidas.reduce((acc, curr) => acc + curr, 0) / notasValidas.length).toFixed(2);
  };

  // Helper para formatear nota con color
  const notaBadge = (nota: number | null) => {
    if (nota === null) return <span className="text-slate-500 font-mono">—</span>;
    const color = nota >= 7 ? 'text-emerald-400' : 'text-red-400';
    return <span className={`font-mono font-bold ${color}`}>{nota.toFixed(1)}</span>;
  };

  return (
    <div className="flex min-h-screen bg-slate-900 text-slate-100">

      {/* SIDEBAR */}
      <aside className="w-64 bg-slate-800 border-r border-slate-700 p-6 flex-col justify-between hidden md:flex">
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white font-bold text-lg">S</div>
            <span className="text-xl font-bold tracking-wider text-white">CONTROL</span>
          </div>
          <nav className="space-y-2">
            <button className="w-full flex items-center gap-3 rounded-lg bg-blue-600/10 px-4 py-2.5 text-sm font-medium text-blue-400">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
              Panel del Docente
            </button>
          </nav>
        </div>
        <button onClick={logout} className="flex w-full items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium text-slate-400 hover:bg-red-500/10 hover:text-red-400 transition-colors">
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          Cerrar Sesión
        </button>
      </aside>

      {/* CONTENIDO PRINCIPAL */}
      <div className="flex-1 flex flex-col overflow-hidden">

        <header className="h-16 bg-slate-800 border-b border-slate-700 flex items-center justify-between px-6 sm:px-8 shrink-0">
          <h1 className="text-xl font-semibold text-white">Sistema de Gestión Académica</h1>
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium text-white">{user?.nombre || 'Docente'}</p>
              <p className="text-xs text-blue-400 capitalize">{user?.rol}</p>
            </div>
            <div className="h-9 w-9 rounded-full bg-slate-700 border border-slate-600 flex items-center justify-center font-bold text-sm text-blue-400">
              {user?.nombre?.substring(0, 2).toUpperCase() || 'MA'}
            </div>
          </div>
        </header>

        <main className="flex-1 p-6 sm:p-8 space-y-6 overflow-y-auto">

          {error && (
            <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-sm">{error}</div>
          )}

          {/* Selector de Materias */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2 rounded-2xl bg-slate-800 border border-slate-700 p-6 flex flex-col justify-between">
              <div>
                <h2 className="text-xl font-bold text-white">¡Bienvenido, {user?.nombre}!</h2>
                <p className="mt-1 text-slate-400 text-sm">Selecciona una asignatura para gestionar calificaciones de los 3 parciales.</p>
              </div>
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                {loading && materias.length === 0 ? (
                  <p className="text-slate-500 text-sm">Cargando materias...</p>
                ) : materias.length === 0 ? (
                  <p className="text-slate-500 text-sm">No tienes materias asignadas.</p>
                ) : (
                  materias.map((m) => (
                    <button
                      key={m.id}
                      onClick={() => setMateriaSeleccionada(m.id)}
                      className={`p-3 rounded-xl border text-left transition-all ${
                        materiaSeleccionada === m.id
                          ? 'bg-blue-600/20 border-blue-500 text-white'
                          : 'bg-slate-900/50 border-slate-700 text-slate-400 hover:border-slate-600'
                      }`}
                    >
                      <p className="text-xs font-mono text-blue-400 uppercase tracking-wider">ID: {m.id}</p>
                      <p className="font-semibold text-sm line-clamp-1 mt-0.5">{m.nombre}</p>
                    </button>
                  ))
                )}
              </div>
            </div>

            {/* Tarjeta de Promedio */}
            <div className="rounded-2xl bg-linear-to-br from-blue-600 to-indigo-700 p-6 shadow-xl flex flex-col justify-between">
              <div>
                <span className="text-xs uppercase font-bold text-blue-200 tracking-widest">Rendimiento</span>
                <h4 className="text-slate-100 text-sm mt-1">Promedio General del Grupo</h4>
              </div>
              <div className="my-2">
                <span className="text-4xl font-extrabold text-white">{calcularPromedioGrupo()}</span>
                <span className="text-sm text-blue-200 ml-1">/ 10.0</span>
              </div>
              <p className="text-xs text-blue-100/80">Basado en todas las calificaciones registradas.</p>
            </div>
          </div>

          {/* Tabla de Alumnos con los 3 Parciales */}
          <div className="space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <h3 className="text-lg font-bold text-white tracking-wide">
                  Alumnos Inscritos ({alumnosNotas.length})
                </h3>
                <p className="text-xs text-slate-400">
                  {materias.find(m => m.id === materiaSeleccionada)?.nombre || 'Selecciona una materia'}
                </p>
              </div>
              <button
                onClick={exportarA_CSV}
                disabled={alumnosNotas.length === 0}
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-500 disabled:opacity-50 shadow-md"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Exportar CSV
              </button>
            </div>

            <div className="overflow-hidden rounded-xl border border-slate-700 bg-slate-800 shadow-lg">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-300">
                  <thead className="bg-slate-900/50 text-xs font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-700">
                    <tr>
                      <th className="px-5 py-4">Alumno</th>
                      <th className="px-5 py-4">Correo</th>
                      <th className="px-5 py-4 text-center">Parcial 1</th>
                      <th className="px-5 py-4 text-center">Parcial 2</th>
                      <th className="px-5 py-4 text-center">Final</th>
                      <th className="px-5 py-4 text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700/50">
                    {loading && alumnosNotas.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="text-center py-8 text-slate-500">Cargando registros...</td>
                      </tr>
                    ) : alumnosNotas.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="text-center py-8 text-slate-500">No hay alumnos registrados en esta materia.</td>
                      </tr>
                    ) : (
                      alumnosNotas.map((item) => (
                        <tr key={item.alumno_id} className="hover:bg-slate-700/30 transition-colors">
                          <td className="px-5 py-4 font-medium text-white">
                            <p>{item.alumno_nombre}</p>
                            <p className="text-xs text-slate-500 font-mono">#{item.alumno_id}</p>
                          </td>
                          <td className="px-5 py-4 text-slate-400">{item.alumno_email}</td>
                          <td className="px-5 py-4 text-center">{notaBadge(item.parcial1)}</td>
                          <td className="px-5 py-4 text-center">{notaBadge(item.parcial2)}</td>
                          <td className="px-5 py-4 text-center">{notaBadge(item.final)}</td>
                          <td className="px-5 py-4 text-right">
                            <button
                              onClick={() => abrirEvaluacion(item)}
                              className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-blue-500"
                            >
                              Evaluar
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* MODAL DE EVALUACIÓN */}
      {mostrarModal && alumnoSeleccionado && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-slate-800 border border-slate-700 p-6 shadow-2xl space-y-4">
            <div>
              <h3 className="text-lg font-bold text-white">Registrar Calificación</h3>
              <p className="text-xs text-slate-400">Alumno: <span className="text-blue-400 font-semibold">{alumnoSeleccionado.nombre}</span></p>
            </div>

            <form onSubmit={guardarCalificacionSubmit} className="space-y-4">
              <div>
                <label htmlFor="periodo-select" className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
                  Periodo Escolar
                </label>
                <select
                  id="periodo-select"
                  title="Seleccionar Periodo"
                  value={periodoInput}
                  onChange={(e) => setPeriodoInput(e.target.value)}
                  className="w-full rounded-lg border border-slate-600 bg-slate-900 px-4 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                >
                  <option value="Parcial 1">Primer Parcial</option>
                  <option value="Parcial 2">Segundo Parcial</option>
                  <option value="Final">Evaluación Final</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
                  Calificación (0.0 – 10.0)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="10"
                  required
                  placeholder="Ej: 8.5"
                  value={calificacionInput}
                  onChange={(e) => setCalificacionInput(e.target.value)}
                  className="w-full rounded-lg border border-slate-600 bg-slate-900 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
                  Observaciones (opcional)
                </label>
                <textarea
                  rows={3}
                  placeholder="Ej: Buen desempeño en proyectos grupales..."
                  value={observacionesInput}
                  onChange={(e) => setObservacionesInput(e.target.value)}
                  className="w-full rounded-lg border border-slate-600 bg-slate-900 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-700">
                <button
                  type="button"
                  onClick={() => setMostrarModal(false)}
                  className="rounded-lg bg-slate-700 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-600 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 transition-colors disabled:opacity-50"
                >
                  {loading ? 'Guardando...' : 'Guardar Nota'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
