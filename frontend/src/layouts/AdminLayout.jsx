import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Users, UtensilsCrossed, ShoppingBag, LogOut, CreditCard } from 'lucide-react';
import { useAuthStore } from '../store/authStore';

const links = [
  { to: '/admin', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/admin/meals', icon: UtensilsCrossed, label: 'Meals' },
  { to: '/admin/orders', icon: ShoppingBag, label: 'Orders' },
  { to: '/admin/users', icon: Users, label: 'Users' },
  { to: '/admin/subscriptions', icon: CreditCard, label: 'Subscriptions' },
];

export default function AdminLayout() {
  const { logout, user } = useAuthStore();
  const navigate = useNavigate();
  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <div className="flex min-h-screen bg-dark-950">
      <aside className="w-60 bg-dark-900 border-r border-white/5 flex flex-col fixed h-full z-10">
        <div className="p-6 border-b border-white/5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-brand-500 rounded-xl flex items-center justify-center text-lg">🥗</div>
            <span className="font-display font-bold text-white">Admin Panel</span>
          </div>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {links.map(({ to, icon: Icon, label, end }) => (
            <NavLink key={to} to={to} end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive ? 'bg-brand-500/10 text-brand-400 border border-brand-500/20' : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`
              }>
              <Icon size={16} />{label}
            </NavLink>
          ))}
        </nav>
        <div className="p-4 border-t border-white/5">
          <div className="flex items-center gap-3 mb-3 px-3">
            <div className="w-8 h-8 bg-brand-500/20 rounded-lg flex items-center justify-center text-sm">👤</div>
            <div>
              <p className="text-xs font-semibold text-white truncate">{user?.name}</p>
              <p className="text-xs text-slate-500">Administrator</p>
            </div>
          </div>
          <button onClick={handleLogout}
            className="flex items-center gap-2 w-full px-3 py-2 text-sm text-slate-400 hover:text-red-400 rounded-xl hover:bg-red-400/5 transition-all">
            <LogOut size={14} /> Logout
          </button>
        </div>
      </aside>
      <div className="ml-60 flex-1 p-8 min-h-screen" style={{ background: 'var(--bg-primary)' }}>
        <Outlet />
      </div>
    </div>
  );
}
