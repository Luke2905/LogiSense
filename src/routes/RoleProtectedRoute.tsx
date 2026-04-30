import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ROUTE_PATHS } from './routePaths';
import type { Perfil } from '../types/auth';

interface RoleProtectedRouteProps {
  allowedRoles: Perfil[];
}

export default function RoleProtectedRoute({ allowedRoles }: RoleProtectedRouteProps) {
  const { usuario, isAuthenticated } = useAuth();

  if (!isAuthenticated || !usuario) {
    return <Navigate to={ROUTE_PATHS.LOGIN} replace />;
  }

  if (!allowedRoles.includes(usuario.perfil as Perfil)) {
    // If user is OPERADOR and is trying to access unallowed route
    if (usuario.perfil === 'OPERADOR') {
      return <Navigate to={ROUTE_PATHS.CHECKLIST} replace />;
    }
    
    // Default fallback
    return <Navigate to={ROUTE_PATHS.ROOT} replace />;
  }

  return <Outlet />;
}
