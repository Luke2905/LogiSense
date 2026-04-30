import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
  Activity,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Truck,
  User,
  Users,
  Wrench,
} from 'lucide-react';
import { ROUTE_PATHS } from '../routes/routePaths';

const navItems = [
  { to: ROUTE_PATHS.ROOT, icon: LayoutDashboard, label: 'Dashboard' },
  { to: ROUTE_PATHS.EQUIPAMENTOS, icon: Truck, label: 'Equipamentos' },
  { to: ROUTE_PATHS.ORDENS_SERVICO, icon: Wrench, label: 'Ordens de Servico' },
  { to: ROUTE_PATHS.CHECKLIST, icon: ClipboardCheck, label: 'Checklist Diario' },
  { to: ROUTE_PATHS.ITENS_CHECKLIST, icon: ListChecks, label: 'Itens do Checklist' },
  { to: ROUTE_PATHS.USUARIOS, icon: Users, label: 'Usuarios' },
];

interface LayoutProps {
  usuario?: { nome: string; email: string; perfil: string } | null;
  onLogout?: () => void;
}

export default function Layout({ usuario, onLogout }: LayoutProps) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden">
      <aside
        className={`
        flex flex-col shrink-0 bg-slate-900 border-r border-slate-800
        transition-all duration-300 ease-in-out
        ${collapsed ? 'w-[72px]' : 'w-[260px]'}
      `}
      >
        <div className="flex items-center gap-3 px-5 h-16 border-b border-slate-800 shrink-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/20 shrink-0">
            <Activity className="w-5 h-5 text-white" />
          </div>
          {!collapsed && (
            <div className="animate-fade-in overflow-hidden whitespace-nowrap">
              <h1 className="text-xl font-black text-white tracking-tight">
                Logi<span className="text-indigo-400">Sense</span>
              </h1>
              <p className="text-[10px] text-slate-500 font-medium -mt-0.5 tracking-wider uppercase">
                Gestao de Frota
              </p>
            </div>
          )}
        </div>

        <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
          {navItems
            .filter(({ to }) => {
              // Regras de bloqueio de menu
              if (usuario?.perfil === 'OPERADOR') {
                return to === ROUTE_PATHS.CHECKLIST;
              }
              if (to === ROUTE_PATHS.USUARIOS) {
                return usuario?.perfil === 'ADMIN';
              }
              // GERENCIA e ADMIN veem o resto
              return true;
            })
            .map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === ROUTE_PATHS.ROOT}
              className={({ isActive }) => `
                flex items-center gap-3 px-3 py-2.5 rounded-xl font-semibold text-sm
                transition-all duration-200 group
                ${
                  isActive
                    ? 'bg-indigo-500/15 text-indigo-400 shadow-sm'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }
              `}
            >
              <Icon className="w-5 h-5 shrink-0" />
              {!collapsed && <span className="overflow-hidden whitespace-nowrap">{label}</span>}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-slate-800">
          {usuario && !collapsed && (
            <div className="px-4 py-3 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-indigo-500/20 flex items-center justify-center shrink-0">
                <User className="w-4 h-4 text-indigo-400" />
              </div>
              <div className="overflow-hidden">
                <p className="text-sm font-bold text-white truncate">{usuario.nome}</p>
                <p className="text-xs text-slate-500 truncate">{usuario.perfil || usuario.email}</p>
              </div>
            </div>
          )}
          <div className="flex">
            <button
              onClick={() => setCollapsed(!collapsed)}
              className="flex-1 flex items-center justify-center h-12 text-slate-500 hover:text-white hover:bg-slate-800 transition"
              title={collapsed ? 'Expandir' : 'Recolher'}
            >
              {collapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
            </button>
            {onLogout && (
              <button
                onClick={onLogout}
                className="flex items-center justify-center h-12 px-4 text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition border-l border-slate-800"
                title="Sair"
              >
                <LogOut className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto bg-slate-950">
        <div className="p-6 md:p-8 max-w-7xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
