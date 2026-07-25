import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, LogOut, User, Sun, Moon, Menu, X, ChevronDown, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useIsAdmin } from '../hooks/useIsAdmin';

// Opaque (not see-through) surface for the menus — glass-effect is bg-white/5 in dark (too transparent).
const SURFACE = 'bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { isAdmin } = useIsAdmin();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false); // desktop user dropdown (slides down)
  const [panelOpen, setPanelOpen] = useState(false); // mobile panel (slides down)
  const menuRef = useRef(null);

  const isAdminPage = location.pathname.startsWith('/admin');

  const handleLogout = () => {
    setMenuOpen(false);
    setPanelOpen(false);
    logout();
    navigate('/');
  };

  useEffect(() => {
    const onClick = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false); };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') { setMenuOpen(false); setPanelOpen(false); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // ResumeAI app links (shown in the dropdown + mobile panel when logged in).
  const appLinks = [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/templates', label: 'Templates' },
    { to: '/career-memory', label: 'Career Memory' },
    { to: '/applications', label: 'Applications' },
    { to: '/interview-prep', label: 'Interview' },
    { to: '/account/api-keys', label: 'API Keys' },
    { to: '/account/brand-kit', label: 'Brand Kit' },
    // { to: '/account/settings', label: 'Settings' },
    ...(isAdmin ? [{ to: '/admin', label: 'Admin' }] : []),
  ];

  const ThemeToggle = ({ className = '' }) => (
    <button
      onClick={toggleTheme}
      aria-label="Toggle theme"
      title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      className={`p-2 rounded-xl text-gray-600 dark:text-gray-300 hover:bg-black/5 dark:hover:bg-white/10 transition-colors ${className}`}
    >
      {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
    </button>
  );

  const desktopLinkCls = 'text-gray-700 dark:text-gray-200 hover:text-teal-600 dark:hover:text-teal-400 font-medium transition-colors';
  const itemCls = 'flex items-center gap-2 px-3 py-2.5 rounded-xl text-gray-700 dark:text-gray-200 hover:bg-black/5 dark:hover:bg-white/10 font-medium transition-colors';

  // Dedicated Admin Header when viewing /admin routes
  if (isAdminPage) {
    return (
      <nav className="fixed top-0 left-0 right-0 z-50 glass-effect border-b border-teal-500/20 bg-slate-900/90 backdrop-blur-xl text-white">
        <div className="max-w-7xl mx-auto px-6 py-3.5">
          <div className="flex items-center justify-between gap-3">
            {/* Admin Brand */}
            <div className="flex items-center gap-3">
              <Link to="/admin" className="flex items-center gap-2">
                <div className="p-2 bg-teal-600 rounded-xl">
                  <ShieldCheck className="w-6 h-6 text-white" />
                </div>
                <span className="text-xl font-bold gradient-text">ResumeAI</span>
              </Link>
              <span className="px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider rounded-full bg-teal-500/20 text-teal-300 border border-teal-500/30">
                Admin Console
              </span>
            </div>

            {/* Admin Controls */}
            <div className="flex items-center gap-4">
              <ThemeToggle />

              {user ? (
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium text-gray-300 hidden md:inline">
                    {user.name} <span className="text-teal-400 text-xs">(Admin)</span>
                  </span>
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-1.5 text-xs font-semibold px-3 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-xl border border-red-500/20 transition-all"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Logout</span>
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </nav>
    );
  }

  // Exact normal user Navbar (100% untouched)
  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-50 glass-effect border-b border-white/20 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between gap-3">
            {/* Logo */}
            <Link to="/" onClick={() => setPanelOpen(false)}>
              <motion.div whileHover={{ scale: 1.05 }} className="flex items-center gap-2">
                <div className="p-2 bg-teal-600 rounded-xl"><FileText className="w-6 h-6 text-white" /></div>
                <span className="text-2xl font-bold gradient-text">ResumeAI</span>
              </motion.div>
            </Link>

            {/* Desktop (no hamburger — the user dropdown holds the app links) */}
            <div className="hidden md:flex items-center gap-3">
              <Link to="/features"><motion.button whileHover={{ scale: 1.05 }} className={desktopLinkCls}>Features</motion.button></Link>
              <Link to="/pricing"><motion.button whileHover={{ scale: 1.05 }} className={desktopLinkCls}>Pricing</motion.button></Link>
              <ThemeToggle />
              {user ? (
                <div className="relative" ref={menuRef}>
                  <button onClick={() => setMenuOpen((o) => !o)} className="flex items-center gap-2 px-3 py-2 bg-teal-500/10 border border-teal-500/20 rounded-xl hover:bg-teal-500/20 transition-colors">
                    <User className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-200 max-w-[140px] truncate">Hi, {user.name}</span>
                    <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform ${menuOpen ? 'rotate-180' : ''}`} />
                  </button>
                  <AnimatePresence>
                    {menuOpen && (
                      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className={`absolute right-0 mt-2 w-56 rounded-2xl p-2 shadow-xl border border-black/5 dark:border-white/10 ${SURFACE}`}>
                        {appLinks.map((l) => (
                          <Link key={l.to} to={l.to} onClick={() => setMenuOpen(false)} className={`${itemCls} text-sm`}>{l.label}</Link>
                        ))}
                        <div className="my-1 border-t border-black/10 dark:border-white/10" />
                        <button onClick={handleLogout} className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 font-medium">
                          <LogOut className="w-4 h-4" /> Logout
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <>
                  <Link to="/login"><motion.button whileHover={{ scale: 1.05 }} className={desktopLinkCls}>Login</motion.button></Link>
                  <Link to="/register"><motion.button whileHover={{ scale: 1.05 }} className="px-6 py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-xl font-medium shadow-lg transition-all">Get Started</motion.button></Link>
                </>
              )}
            </div>

            {/* Mobile trigger */}
            <div className="flex md:hidden items-center gap-2">
              <ThemeToggle />
              <button onClick={() => setPanelOpen(true)} aria-label="Open menu" className="p-2 rounded-xl text-gray-600 dark:text-gray-300 hover:bg-black/5 dark:hover:bg-white/10">
                <Menu className="w-6 h-6" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile slide-DOWN panel — OUTSIDE <nav> so `fixed` is viewport-relative
          (the nav's backdrop-filter would otherwise trap fixed positioning). */}
      <AnimatePresence>
        {panelOpen && (
          <motion.div
            initial={{ y: '-100%', opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '-100%', opacity: 0 }}
            transition={{ type: 'tween', duration: 0.25 }}
            className={`md:hidden fixed inset-0 z-[60] overflow-y-auto p-6 ${SURFACE}`}
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-teal-600 rounded-xl"><FileText className="w-5 h-5 text-white" /></div>
                <span className="text-xl font-bold gradient-text">ResumeAI</span>
              </div>
              <button onClick={() => setPanelOpen(false)} aria-label="Close menu" className="p-2 rounded-xl bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/20"><X className="w-5 h-5" /></button>
            </div>

            <div className="flex flex-col gap-1">
              <Link to="/features" onClick={() => setPanelOpen(false)} className={itemCls}>Features</Link>
              <Link to="/pricing" onClick={() => setPanelOpen(false)} className={itemCls}>Pricing</Link>

              {user ? (
                <>
                  <p className="px-3 pt-4 pb-1 text-xs uppercase tracking-wide text-gray-400">Signed in as {user.name}</p>
                  {appLinks.map((l) => (
                    <Link key={l.to} to={l.to} onClick={() => setPanelOpen(false)} className={itemCls}>{l.label}</Link>
                  ))}
                  <button onClick={handleLogout} className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 font-medium">
                    <LogOut className="w-4 h-4" /> Logout
                  </button>
                </>
              ) : (
                <>
                  <Link to="/templates" onClick={() => setPanelOpen(false)} className={itemCls}>Templates</Link>
                  <Link to="/login" onClick={() => setPanelOpen(false)} className={itemCls}>Login</Link>
                  <Link to="/register" onClick={() => setPanelOpen(false)} className="px-3 py-2.5 rounded-xl text-center bg-teal-600 hover:bg-teal-500 text-white font-medium mt-1">Get Started</Link>
                </>
              )}

              <div className="my-2 border-t border-black/10 dark:border-white/10" />
              <div className="flex items-center justify-between px-3 py-2">
                <span className="text-sm text-gray-600 dark:text-gray-300">Theme</span>
                <ThemeToggle />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
