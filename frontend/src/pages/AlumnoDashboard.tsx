import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import client from '../api/client';

// Interfaz alineada a la respuesta real del backend
interface BoletaMateria {
  materia_id: number;
  nombre: string;
  descripcion: string;
  maestro: string;
  parcial1: number | null;
  parcial2: number | null;
  final: number | null;
  promedio: number | null;
  estado: 'Aprobado' | 'Reprobado' | 'Cursando';
}

interface BoletaResponse {
  alumno: string;
  promedioGeneralActual: number;
  totalMateriasEvaluadas: number;
  boleta: BoletaMateria[];
}

export const AlumnoDashboard: React.FC = () => {
  const { user, logout } = useAuth();

  const [boleta, setBoleta] = useState<BoletaMateria[]>([]);
  const [promedioGeneral, setPromedioGeneral] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Cargar datos reales desde la API al montar
  useEffect(() => {
    const fetchCalificaciones = async () => {
      try {
        setLoading(true);
        setError(null);
        const respuesta = await client.get<BoletaResponse>('/alumno/calificaciones');
        setBoleta(respuesta.data.boleta);
        setPromedioGeneral(respuesta.data.promedioGeneralActual);
      } catch (err) {
        console.error(err);
        setError('No se pudo cargar tu boleta de calificaciones.');
      } finally {
        setLoading(false);
      }
    };
    fetchCalificaciones();
  }, []);

  // Helper para mostrar nota o guión
  const formatNota = (nota: number | null) => {
    if (nota === null) return <span className="text-slate-500">—</span>;
    return <span className={nota >= 6 ? 'text-emerald-400 font-bold' : 'text-red-400 font-bold'}>{nota.toFixed(1)}</span>;
  };

  return (
    <div className="flex min-h-screen bg-slate-900 text-slate-100">

      {/* SIDEBAR */}
      <aside className="w-64 bg-slate-800 border-r border-slate-700 p-6 flex-col justify-between hidden md:flex">
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white font-bold text-lg">S</div>
            <span className="text-xl font-bold tracking-wider text-white">CONTROL</span>
          </div>
          <nav className="space-y-2">
            <a href="#calificaciones" className="flex items-center gap-3 rounded-lg bg-indigo-600/10 px-4 py-2.5 text-sm font-medium text-indigo-400">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Mis Calificaciones
            </a>
          </nav>
        </div>
        <button
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium text-slate-400 hover:bg-red-500/10 hover:text-red-400 transition-colors"
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          Cerrar Sesión
        </button>
      </aside>

      {/* CONTENIDO PRINCIPAL */}
      <div className="flex-1 flex flex-col">

        {/* HEADER */}
        <header className="h-16 bg-slate-800 border-b border-slate-700 flex items-center justify-between px-6 sm:px-8">
          <h1 className="text-xl font-semibold text-white">Portal del Alumno</h1>
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium text-white">{user?.nombre || 'Estudiante'}</p>
              <p className="text-xs text-indigo-400 capitalize">Matrícula Activa</p>
            </div>
            <div className="h-9 w-9 rounded-full bg-slate-700 border border-slate-600 flex items-center justify-center font-bold text-sm text-indigo-400">
              {user?.nombre?.substring(0, 2).toUpperCase() || 'AL'}
            </div>
          </div>
        </header>

        {/* CUERPO */}
        <main className="flex-1 p-6 sm:p-8 space-y-6 overflow-y-auto" id="calificaciones">

          {/* Tarjeta de Bienvenida */}
          <div className="rounded-2xl bg-linear-to-r from-indigo-600 to-purple-700 p-6 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-white">¡Hola, {user?.nombre}!</h2>
              <p className="mt-1 text-indigo-100 text-sm">Consulta tu avance académico con las calificaciones de los 3 parciales.</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 text-center border border-white/10 min-w-25">
              <p className="text-xs uppercase text-indigo-200 font-semibold tracking-wider">Promedio</p>
              <p className="text-2xl font-black text-white mt-0.5">
                {loading ? '...' : promedioGeneral.toFixed(1)}
              </p>
            </div>
          </div>

          {/* Mensaje de Error */}
          {error && (
            <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-sm">{error}</div>
          )}

          {/* Tabla de Calificaciones */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-white tracking-wide">Boleta de Calificaciones</h3>

            <div className="overflow-hidden rounded-xl border border-slate-700 bg-slate-800 shadow-lg">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-300">
                  <thead className="bg-slate-900/50 text-xs font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-700">
                    <tr>
                      <th className="px-6 py-4">Asignatura</th>
                      <th className="px-6 py-4">Docente</th>
                      <th className="px-6 py-4 text-center">Parcial 1</th>
                      <th className="px-6 py-4 text-center">Parcial 2</th>
                      <th className="px-6 py-4 text-center">Final</th>
                      <th className="px-6 py-4 text-center">Promedio</th>
                      <th className="px-6 py-4 text-right">Estatus</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700/50">
                    {loading ? (
                      <tr>
                        <td colSpan={7} className="text-center py-10 text-slate-500">
                          <div className="flex items-center justify-center gap-2">
                            <svg className="animate-spin h-5 w-5 text-indigo-400" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                            </svg>
                            Cargando calificaciones...
                          </div>
                        </td>
                      </tr>
                    ) : boleta.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="text-center py-10 text-slate-500">
                          No tienes calificaciones registradas aún.
                        </td>
                      </tr>
                    ) : (
                      boleta.map((item) => (
                        <tr key={item.materia_id} className="hover:bg-slate-700/30 transition-colors">
                          <td className="px-6 py-4">
                            <p className="font-medium text-white">{item.nombre}</p>
                            {item.descripcion && (
                              <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{item.descripcion}</p>
                            )}
                          </td>
                          <td className="px-6 py-4 text-slate-400 font-medium">{item.maestro}</td>
                          <td className="px-6 py-4 text-center font-mono">{formatNota(item.parcial1)}</td>
                          <td className="px-6 py-4 text-center font-mono">{formatNota(item.parcial2)}</td>
                          <td className="px-6 py-4 text-center font-mono">{formatNota(item.final)}</td>
                          <td className="px-6 py-4 text-center">
                            {item.promedio !== null ? (
                              <span className={`font-mono font-bold ${item.promedio >= 6 ? 'text-emerald-400' : 'text-red-400'}`}>
                                {item.promedio.toFixed(2)}
                              </span>
                            ) : (
                              <span className="text-slate-500">—</span>
                            )}
                          </td>
                          <td className="px-6 py-4 text-right">
                            <span className={`inline-flex items-center rounded-md px-2.5 py-1 text-xs font-semibold ${
                              item.estado === 'Aprobado' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                              item.estado === 'Cursando' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                              'bg-red-500/10 text-red-400 border border-red-500/20'
                            }`}>
                              {item.estado}
                            </span>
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
    </div>
  );
};
