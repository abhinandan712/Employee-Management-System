import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Building2,
  CalendarCheck,
  CalendarClock,
  Wallet,
  Settings,
  LogOut,
  Menu,
  X,
  Briefcase,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getInitials } from '../utils/format';
import { Badge } from './Badge';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/employees', label: 'Employees', icon: Users, roles: ['admin', 'hr', 'manager'] },
  { to: '/departments', label: 'Departments', icon: Building2 },
  { to: '/attendance', label: 'Attendance', icon: CalendarCheck },
  { to: '/leaves', label: 'Leave Requests', icon: CalendarClock },
  { to: '/payroll', label: 'Payroll', icon: Wallet },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export const Layout = () => {
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const visibleNav = NAV_ITEMS.filter(
    (item) => !item.roles || item.roles.includes(user?.role)
  );

  const currentNav = NAV_ITEMS.find((item) => location.pathname.startsWith(item.to));

  const handleLogout = async () => {
    await logout();
    toast.success('Signed out successfully');
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex text-slate-100">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/70 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Frosted Black Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-neutral-950/85 backdrop-blur-xl text-slate-300 flex flex-col border-r border-white/10 transform transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 flex items-center justify-between px-5 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center text-white shadow-[0_0_20px_rgba(34,211,238,0.4)]">
              <Briefcase className="w-4 h-4" />
            </div>
            <div>
              <p className="text-sm font-bold text-white leading-tight tracking-tight">EMS</p>
              <p className="text-[11px] text-slate-400">HR &amp; Operations</p>
            </div>
          </div>
          <button
            className="lg:hidden text-slate-400 hover:text-white"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-5 pt-5 pb-2">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-500">
            Workspace
          </p>
        </div>

        <nav className="flex-1 px-3 pb-3 space-y-1 overflow-y-auto">
          {visibleNav.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `group relative flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? 'bg-gradient-to-r from-cyan-400/20 to-blue-500/20 text-cyan-300 border border-cyan-400/30 shadow-[0_0_20px_-6px_rgba(34,211,238,0.4)]'
                    : 'text-slate-300/90 border border-transparent hover:bg-white/[0.06] hover:text-white'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-white/10 bg-black/30">
          <div className="flex items-center gap-3 mb-3 p-2 rounded-xl bg-white/[0.04] border border-white/10">
            <div className="relative w-9 h-9 rounded-full bg-cyan-400/15 text-cyan-300 border border-cyan-400/30 flex items-center justify-center text-xs font-bold shrink-0">
              {getInitials(user?.name)}
              <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-neutral-950" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
              <p className="text-[11px] text-slate-400 truncate capitalize">{user?.role}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold bg-white/[0.06] text-slate-200 border border-white/10 hover:bg-rose-600 hover:border-rose-500 hover:text-white transition-all duration-150"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-neutral-950/75 backdrop-blur-xl border-b border-white/10 px-4 lg:px-8 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              className="lg:hidden p-2 rounded-xl text-slate-300 hover:bg-white/10 transition"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h2 className="text-sm font-bold text-white leading-tight">
                {currentNav?.label || 'EMS'}
              </h2>
              <p className="text-xs text-slate-400 hidden sm:block">
                Welcome back, <span className="text-slate-100 font-medium">{user?.name}</span>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Badge value={user?.role} />
            <span className="text-xs text-slate-400 hidden md:inline">{user?.email}</span>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-200 bg-white/[0.06] border border-white/15 hover:bg-rose-500/20 hover:text-rose-300 hover:border-rose-400/40 transition-all duration-150"
              title="Sign out"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </header>

        <main key={location.pathname} className="animate-page-in flex-1 p-4 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
