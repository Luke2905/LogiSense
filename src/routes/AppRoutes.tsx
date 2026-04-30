import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import ChecklistPage from '../pages/ChecklistPage';
import DashboardPage from '../pages/DashboardPage';
import EquipamentosPage from '../pages/EquipamentosPage';
import ItensChecklistPage from '../pages/ItensChecklistPage';
import LoginPage from '../pages/LoginPage';
import OrdensServicoPage from '../pages/OrdensServicoPage';
import UsuariosPage from '../pages/UsuariosPage';
import Visao360Page from '../pages/Visao360Page';
import ProtectedRoute from './ProtectedRoute';
import PublicRoute from './PublicRoute';
import RoleProtectedRoute from './RoleProtectedRoute';
import { ROUTE_PATHS } from './routePaths';

function AppLayout() {
  const { usuario, logout } = useAuth();
  const usuarioForLayout = usuario ? {
    nome: usuario.nome,
    email: usuario.email,
    perfil: usuario.perfil || 'Operador'
  } : null;
  return <Layout usuario={usuarioForLayout} onLogout={logout} />;
}

export default function AppRoutes() {
  const { isAuthenticated, usuario } = useAuth();

  return (
    <Routes>
      <Route element={<PublicRoute />}>
        <Route path={ROUTE_PATHS.LOGIN} element={<LoginPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          {/* Rotas restritas para ADMIN */}
          <Route element={<RoleProtectedRoute allowedRoles={['ADMIN']} />}>
            <Route path={ROUTE_PATHS.USUARIOS} element={<UsuariosPage />} />
          </Route>

          {/* Rotas restritas para ADMIN e GERENCIA */}
          <Route element={<RoleProtectedRoute allowedRoles={['ADMIN', 'GERENCIA']} />}>
            <Route path={ROUTE_PATHS.ROOT} element={<DashboardPage />} />
            <Route path={ROUTE_PATHS.EQUIPAMENTOS} element={<EquipamentosPage />} />
            <Route path="/equipamentos/:equipamentoId/visao360" element={<Visao360Page />} />
            <Route path={ROUTE_PATHS.ORDENS_SERVICO} element={<OrdensServicoPage />} />
            <Route path={ROUTE_PATHS.ITENS_CHECKLIST} element={<ItensChecklistPage />} />
          </Route>

          {/* Rotas que o OPERADOR também pode acessar */}
          <Route element={<RoleProtectedRoute allowedRoles={['ADMIN', 'GERENCIA', 'OPERADOR']} />}>
            <Route path={ROUTE_PATHS.CHECKLIST} element={<ChecklistPage />} />
          </Route>
        </Route>
      </Route>

      <Route
        path="*"
        element={
          <Navigate
            to={
              isAuthenticated
                ? usuario?.perfil === 'OPERADOR'
                  ? ROUTE_PATHS.CHECKLIST
                  : ROUTE_PATHS.ROOT
                : ROUTE_PATHS.LOGIN
            }
            replace
          />
        }
      />
    </Routes>
  );
}
