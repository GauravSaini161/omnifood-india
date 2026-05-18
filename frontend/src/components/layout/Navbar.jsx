import { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ShoppingCart, Menu, X, Sun, Moon } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useCartStore } from '../../store/cartStore';
import { useThemeStore } from '../../store/themeStore';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, isAuthenticated, logout, isAdmin } = useAuthStore();
  const { getCount, toggleCart } = useCartStore();
  const { theme, toggleTheme } = useThemeStore();
  const navigate = useNavigate();
  const count = getCount();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogout = () => { logout(); navigate('/'); };

  const navLinks = [
    { to: '/meals', label: 'Meals' },
    { to: '/pricing', label: 'Pricing' },
    { to: '/about', label: 'About' },
    { to: '/contact', label: 'Contact' },
  ];

  const isDark = theme === 'dark';

  return (
    <>
      <nav className={`fixed top-0 left-0 right-0 z-50 px-6 md:px-12 flex items-center justify-between h-[68px] transition-all duration-300 ${
        scrolled ? 'bg-[var(--bg-primary)]/92 backdrop-blur-xl border-b border-[var(--border-card)]' : ''
      }`}>
        <Link to="/" className="flex items-center gap-2.5 font-display font-bold text-xl no-underline" style={{ color: 'var(--text-primary)' }}>
          <div className="w-9 h-9 bg-brand-500 rounded-xl flex items-center justify-center">🥗</div>
          Omnifood
        </Link>

        <div className="hidden md:flex items-center gap-1">
          {navLinks.map(({ to, label }) => (
            <NavLink key={to} to={to}
              className={({ isActive }) =>
                `px-3.5 py-2 rounded-xl text-sm font-medium transition-all ${
                  isActive ? 'bg-white/6 text-brand-400' : 'text-slate-400 hover:text-[var(--text-primary)] hover:bg-white/6'
                }`
              }>
              {label}
            </NavLink>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-2">
          {/* Theme toggle */}
          <button onClick={toggleTheme}
            className="p-2 rounded-xl text-slate-400 hover:text-[var(--text-primary)] hover:bg-white/6 transition-all"
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}>
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {isAuthenticated() ? (
            <>
              {isAdmin() && (
                <Link to="/admin" className="text-sm px-4 py-2 rounded-xl border border-[var(--border-card)] text-slate-400 hover:text-[var(--text-primary)] transition-all">
                  Admin
                </Link>
              )}
              <Link to="/dashboard" className="text-sm px-4 py-2 rounded-xl border border-[var(--border-card)] text-slate-400 hover:text-[var(--text-primary)] transition-all">
                {user?.name?.split(' ')[0]}
              </Link>
              <button onClick={handleLogout} className="text-sm text-slate-400 hover:text-[var(--text-primary)] px-3 py-2 transition-all">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="px-4 py-2 rounded-xl border border-[var(--border-card)] text-slate-400 hover:text-[var(--text-primary)] text-sm font-medium transition-all">
                Log in
              </Link>
              <Link to="/signup" className="btn-brand text-sm py-2 px-4 rounded-xl">
                Get started →
              </Link>
            </>
          )}
          <button onClick={toggleCart}
            className="relative p-2 rounded-xl text-slate-400 hover:text-[var(--text-primary)] hover:bg-white/6 transition-all">
            <ShoppingCart size={20} />
            {count > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-[18px] h-[18px] bg-brand-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {count > 9 ? '9+' : count}
              </span>
            )}
          </button>
        </div>

        <button className="md:hidden p-2 text-slate-400" onClick={() => setMobileOpen(!mobileOpen)}>
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 pt-20 px-6 md:hidden" style={{ background: 'var(--bg-primary)' }}>
          <div className="flex flex-col gap-2">
            {navLinks.map(({ to, label }) => (
              <Link key={to} to={to} onClick={() => setMobileOpen(false)}
                className="py-3 px-4 text-lg rounded-xl hover:bg-white/5" style={{ color: 'var(--text-primary)' }}>
                {label}
              </Link>
            ))}
            <button onClick={() => { toggleTheme(); setMobileOpen(false); }}
              className="flex items-center gap-2 py-3 px-4 text-lg text-slate-400">
              {isDark ? <Sun size={18} /> : <Moon size={18} />}
              {isDark ? 'Light mode' : 'Dark mode'}
            </button>
            <hr className="border-[var(--border-card)] my-3" />
            {isAuthenticated() ? (
              <>
                <Link to="/dashboard" onClick={() => setMobileOpen(false)} className="py-3 px-4" style={{ color: 'var(--text-primary)' }}>Dashboard</Link>
                <button onClick={() => { handleLogout(); setMobileOpen(false); }} className="py-3 px-4 text-left text-red-400">Logout</button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setMobileOpen(false)} className="py-3 px-4" style={{ color: 'var(--text-primary)' }}>Log in</Link>
                <Link to="/signup" onClick={() => setMobileOpen(false)} className="btn-brand text-center mt-2">Get started →</Link>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
