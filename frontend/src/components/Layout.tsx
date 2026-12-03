import React from 'react';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  ShieldCheck,
  Users,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { OpsFlowLogo } from './OpsFlowLogo';

export const Layout: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isAdmin = user?.role === 'ADMIN';
  const isManagerOrAdmin = user?.role === 'ADMIN' || user?.role === 'MANAGER';

  const navItems = [
    {
      to: '/',
      label: isManagerOrAdmin ? 'Command Center' : 'My SLA Queue',
      icon: LayoutDashboard,
    },
    {
      to: '/tasks',
      label: 'Board & SLAs',
      icon: CheckSquare,
    },
    {
      to: '/projects',
      label: 'Workstreams',
      icon: FolderKanban,
    },
    ...(isAdmin ? [{ to: '/team', label: 'Team & Access', icon: Users }] : []),
    ...(isManagerOrAdmin ? [{ to: '/audit', label: 'Audit Ledger', icon: ShieldCheck }] : []),
  ];

  const currentTitle =
    navItems.find((item) => item.to === location.pathname)?.label || 'Workspace';

  const portalLabel =
    user?.role === 'ADMIN'
      ? 'Executive Workspace'
      : user?.role === 'MANAGER'
        ? 'Operations Lead'
        : 'Specialist Queue';

  return (
    <div className="min-h-screen flex bg-[#F7F8FA] text-zinc-900 antialiased">
      <aside className="w-64 bg-white border-r border-zinc-200/90 flex flex-col justify-between shrink-0">
        <div>
          <div className="px-5 py-4 border-b border-zinc-100">
            <OpsFlowLogo size="md" subtext={portalLabel} />
          </div>

          <div className="px-3 pt-4 pb-2">
            <p className="px-3 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
              Workspace Views
            </p>
          </div>

          <nav className="px-3 space-y-1">
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] font-medium transition-all ${
                    isActive
                      ? 'bg-violet-50 text-violet-700 font-semibold shadow-2xs ring-1 ring-violet-200/80'
                      : 'text-zinc-600 hover:bg-zinc-100/80 hover:text-zinc-950'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                {label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="p-3.5 border-t border-zinc-100 bg-zinc-50/60">
          <div className="flex items-center gap-2.5 mb-3 px-1">
            <div className="h-8 w-8 rounded-full bg-violet-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
              {user?.fullName?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-1.5">
                <p className="text-xs font-semibold text-zinc-900 truncate">{user?.fullName}</p>
                <span className="px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider rounded bg-violet-100 text-violet-700">
                  {user?.role}
                </span>
              </div>
              <p className="text-[11px] text-zinc-500 truncate">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-1.5 text-xs font-medium text-zinc-600 bg-white border border-zinc-200 hover:bg-zinc-100 hover:text-zinc-900 rounded-lg transition-colors cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign out
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 bg-white/80 backdrop-blur-xs border-b border-zinc-200/80 px-6 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-2 text-xs text-zinc-500">
            <span className="font-medium text-zinc-400">OpsFlow</span>
            <span>/</span>
            <span className="font-semibold text-zinc-900">{currentTitle}</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-zinc-500">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span>Workspace Live</span>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
          <div className="max-w-7xl mx-auto px-6 py-7">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};