import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './routes/ProtectedRoute';
import { LoginPage } from './pages/LoginPage';
import { MaestroDashboard } from './pages/MaestroDashboard';
import { AlumnoDashboard } from './pages/AlumnoDashboard';

function App() {
  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 antialiased">
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        {/* Rutas protegidas para Maestros */}
        <Route element={<ProtectedRoute rolesPermitidos={['maestro']} />}>
          <Route path="/maestro" element={<MaestroDashboard />} />
        </Route>

        {/* Rutas protegidas para Alumnos */}
        <Route element={<ProtectedRoute rolesPermitidos={['alumno']} />}>
          <Route path="/alumno" element={<AlumnoDashboard />} />
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </div>
  );
}

export default App;
