import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface ProtectedRouteProps {
  rolesPermitidos?: ('maestro' | 'alumno')[];
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ rolesPermitidos }) => {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) return <div className="flex h-screen items-center justify-center text-white bg-slate-900">Cargando...</div>;

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (rolesPermitidos && user && !rolesPermitidos.includes(user.rol)) {
    return <Navigate to={user.rol === 'maestro' ? '/maestro' : '/alumno'} replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
