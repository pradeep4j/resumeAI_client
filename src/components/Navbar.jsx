import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileText,
  LogOut,
  Sun,
  Moon,
  Menu,
  X,
  ChevronDown,
  ShieldCheck,
  LayoutDashboard,
  LayoutTemplate,
  Brain,
  Briefcase,
  MessageSquare,
  Key,
  Palette,
  Settings,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useIsAdmin } from '../hooks/useIsAdmin';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { isAdmin } = useIsAdmin();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef(null);

  const isAdminPage = location.pathname.startsWith('/admin');

  const handleLogout = () => {
    setMenuOpen(false);
    setPanelOpen(false);
    logout();
    navigate('/');
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setPanelOpen(false);
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        setPanelOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Lock body scroll when mobile drawer is open
  useEffect(() => {
    if (!panelOpen) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [panelOpen]);

  const publicLinks = [
    { to: '/features', label: 'Features' },
    { to: '/templates', label: 'Templates' },
    { to: '/pricing', label: 'Pricing' },
  ];

  const appLinks = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/templates', label: 'Templates', icon: LayoutTemplate },
    { to: '/career-memory', label: 'Career Memory', icon: Brain },
    { to: '/applications', label: 'Applications', icon: Briefcase },
    { to: '/interview-prep', label: 'Interview Prep', icon: MessageSquare },
    { to: '/account/api-keys', label: 'API Keys', icon: Key },
    { to: '/account/brand-kit', label: 'Brand Kit', icon: Palette },
    { to: '/account/settings', label: 'Settings', icon: Settings },
    ...(isAdmin ? [{ to: '/admin', label: 'Admin Console', icon: ShieldCheck }] : []),
  ];

  const isActive = (path) => location.pathname === path;

  const ThemeToggle = ({ className = '' }) => (
    <motion.button
      type="button"
      whileTap={{ scale: 0.9 }}
      onClick={toggleTheme}
      aria-label="Toggle theme"
      title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      className={`relative p-2.5 rounded-xl border border-slate-200/80 dark:border-white/[0.1] bg-white/80 dark:bg-white/[0.05] text-slate-700 dark:text-slate-200 hover:border-[#fc6203]/45 hover:text-[#fc6203] dark:hover:text-[#ff8538] transition-all ${className}`}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={theme}
          initial={{ rotate: -45, opacity: 0, scale: 0.7 }}
          animate={{ rotate: 0, opacity: 1, scale: 1 }}
          exit={{ rotate: 45, opacity: 0, scale: 0.7 }}
          transition={{ duration: 0.18 }}
          className="block"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );

  // Dedicated Admin Header when viewing /admin routes
  if (isAdminPage) {
    return (
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/85 dark:bg-gradient-to-r dark:from-[#73462a]/40 dark:via-[#26160c]/95 dark:to-[#140b06]/95 backdrop-blur-xl border-b border-slate-200/80 dark:border-[#73462a]/40 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <Link to="/admin" className="flex items-center gap-2.5 shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#fc6203] rounded-xl">
                <div className="p-2 bg-gradient-to-br from-[#fc6203] to-orange-500 rounded-xl shadow-md shadow-[#fc6203]/25">
                  <ShieldCheck className="w-5 h-5 text-white" />
                </div>
                <span className="text-lg sm:text-xl font-bold font-display gradient-text">ResumeAI</span>
              </Link>
              <span className="px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider rounded-full spatial-badge truncate">
                Admin Console
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <ThemeToggle />
              {user && (
                <div className="flex items-center gap-2.5">
                  <span className="text-sm font-medium text-slate-600 dark:text-slate-300 hidden md:inline">
                    {user.name} <span className="text-[#fc6203] dark:text-[#ff8538] text-xs font-semibold">(Admin)</span>
                  </span>
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-1.5 text-xs font-semibold px-3 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-400 rounded-xl border border-red-500/20 transition-all"
                  >
                    <LogOut className="w-4 h-4" />
                    <span className="hidden sm:inline">Logout</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>
    );
  }

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'py-2 px-3 sm:px-6'
            : 'py-0 px-0'
        }`}
      >
        <nav
          className={`mx-auto transition-all duration-300 ${
            scrolled
              ? 'max-w-6xl rounded-2xl spatial-glass px-4 sm:px-5 py-2.5'
              : 'w-full bg-white/75 dark:bg-gradient-to-r dark:from-[#73462a]/35 dark:via-[#26160c]/90 dark:to-[#140b06]/92 backdrop-blur-xl border-b border-slate-200/70 dark:border-[#73462a]/40 px-4 sm:px-6 py-3.5'
          }`}
        >
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
            {/* Logo */}
            <Link to="/" onClick={() => setPanelOpen(false)} className="shrink-0 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#fc6203] rounded-xl">
              <div className="flex items-center gap-2.5">
                <div className="relative p-2 bg-gradient-to-br from-[#fc6203] to-orange-500 rounded-xl shadow-md shadow-[#fc6203]/25 group-hover:scale-105 group-hover:shadow-[#fc6203]/45 transition-all duration-300">
                  <FileText className="w-5 h-5 text-white" />
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-xl sm:text-2xl font-extrabold font-display tracking-tight gradient-text">
                    ResumeAI
                  </span>
                </div>
              </div>
            </Link>

            {/* Desktop Navigation (>= 768px) */}
            <div className="hidden md:flex items-center gap-1.5 bg-slate-100/80 dark:bg-white/[0.04] p-1 rounded-2xl border border-slate-200/70 dark:border-white/[0.06]">
              {publicLinks.map((item) => {
                const active = isActive(item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`relative px-3.5 py-1.5 rounded-xl text-sm font-semibold transition-colors ${
                      active
                        ? 'text-slate-900 dark:text-white'
                        : 'text-slate-600 dark:text-slate-300 hover:text-[#fc6203] dark:hover:text-white'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="nav-active-pill"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                        className="absolute inset-0 rounded-xl bg-white dark:bg-white/[0.1] shadow-sm border border-slate-200/60 dark:border-white/[0.08]"
                      />
                    )}
                    <span className="relative z-10">{item.label}</span>
                  </Link>
                );
              })}
              {user && (
                <Link
                  to="/dashboard"
                  className={`relative px-3.5 py-1.5 rounded-xl text-sm font-semibold transition-colors ${
                    isActive('/dashboard')
                      ? 'text-slate-900 dark:text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:text-[#fc6203] dark:hover:text-white'
                  }`}
                >
                  {isActive('/dashboard') && (
                    <motion.span
                      layoutId="nav-active-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className="absolute inset-0 rounded-xl bg-white dark:bg-white/[0.1] shadow-sm border border-slate-200/60 dark:border-white/[0.08]"
                    />
                  )}
                  <span className="relative z-10">Dashboard</span>
                </Link>
              )}
            </div>

            {/* Desktop Actions */}
            <div className="hidden md:flex items-center gap-2.5">
              <ThemeToggle />

              {user ? (
                <div className="relative" ref={menuRef}>
                  <button
                    type="button"
                    onClick={() => setMenuOpen((o) => !o)}
                    className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl bg-[#fc6203]/10 dark:bg-[#fc6203]/15 border border-[#fc6203]/25 hover:bg-[#fc6203]/15 dark:hover:bg-[#fc6203]/25 transition-all"
                  >
                    <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#fc6203] to-orange-500 text-white text-xs font-bold grid place-items-center uppercase">
                      {(user.name || user.email || 'U')[0]}
                    </span>
                    <span className="text-sm font-semibold text-slate-800 dark:text-slate-100 max-w-[120px] truncate">
                      {user.name || 'Account'}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-500 dark:text-slate-400 transition-transform duration-200 ${
                        menuOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  <AnimatePresence>
                    {menuOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.96 }}
                        transition={{ duration: 0.16 }}
                        className="absolute right-0 mt-2.5 w-64 rounded-2xl p-2 spatial-glass shadow-2xl"
                      >
                        <div className="px-3 py-2 mb-1 border-b border-slate-200/70 dark:border-white/10">
                          <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">{user.name}</p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{user.email}</p>
                        </div>

                        <div className="space-y-0.5 max-h-[60vh] overflow-y-auto">
                          {appLinks.map((l) => {
                            const Icon = l.icon;
                            const active = isActive(l.to);
                            return (
                              <Link
                                key={l.to}
                                to={l.to}
                                onClick={() => setMenuOpen(false)}
                                className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
                                  active
                                    ? 'bg-[#fc6203]/12 text-[#fc6203] dark:text-[#ffa46b]'
                                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.07]'
                                }`}
                              >
                                <Icon className="w-4 h-4 shrink-0 opacity-80" />
                                <span>{l.label}</span>
                              </Link>
                            );
                          })}
                        </div>

                        <div className="my-1.5 border-t border-slate-200/70 dark:border-white/10" />
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 font-medium transition-colors"
                        >
                          <LogOut className="w-4 h-4" /> Logout
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-200 hover:text-[#fc6203] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-all"
                  >
                    Login
                  </Link>
                  <Link to="/register" className="btn-primary px-5 py-2.5 text-sm">
                    <Sparkles className="w-4 h-4" />
                    <span>Get Started</span>
                  </Link>
                </>
              )}
            </div>

            {/* Mobile Trigger (< 768px) */}
            <div className="flex md:hidden items-center gap-2">
              <ThemeToggle />
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={() => setPanelOpen(true)}
                aria-label="Open menu"
                className="p-2.5 rounded-xl border border-slate-200/80 dark:border-white/[0.1] bg-white/80 dark:bg-white/[0.05] text-slate-700 dark:text-slate-200"
              >
                <Menu className="w-5 h-5" />
              </motion.button>
            </div>
          </div>
        </nav>
      </header>

      {/* Mobile Full-Height Slide Drawer (< 768px) */}
      <AnimatePresence>
        {panelOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden fixed inset-0 z-[70] bg-[#140b06]/70 backdrop-blur-sm"
            onClick={() => setPanelOpen(false)}
          >
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 340, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
              className="ml-auto h-full w-[86vw] max-w-sm bg-white dark:bg-gradient-to-b dark:from-[#3d2415] dark:via-[#24150c] dark:to-[#140b06] border-l border-slate-200 dark:border-[#73462a]/45 shadow-2xl flex flex-col"
            >
              <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200/80 dark:border-white/10">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-gradient-to-br from-[#fc6203] to-orange-500 rounded-xl">
                    <FileText className="w-4 h-4 text-white" />
                  </div>
                  <span className="text-lg font-extrabold font-display gradient-text">ResumeAI</span>
                </div>
                <button
                  type="button"
                  onClick={() => setPanelOpen(false)}
                  aria-label="Close menu"
                  className="p-2 rounded-xl bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
                {user && (
                  <div className="p-3.5 rounded-2xl bg-[#fc6203]/10 dark:bg-[#fc6203]/15 border border-[#fc6203]/20 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#fc6203] to-orange-500 text-white font-bold grid place-items-center uppercase shrink-0">
                      {(user.name || user.email || 'U')[0]}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{user.name}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{user.email}</p>
                    </div>
                  </div>
                )}

                <div>
                  <p className="px-3 mb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Explore
                  </p>
                  <div className="space-y-1">
                    {publicLinks.map((l) => (
                      <Link
                        key={l.to}
                        to={l.to}
                        onClick={() => setPanelOpen(false)}
                        className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                          isActive(l.to)
                            ? 'bg-[#fc6203]/12 text-[#fc6203] dark:text-[#ffa46b]'
                            : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.06]'
                        }`}
                      >
                        <span>{l.label}</span>
                        <ArrowRight className="w-4 h-4 opacity-50" />
                      </Link>
                    ))}
                  </div>
                </div>

                {user ? (
                  <div>
                    <p className="px-3 mb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Workspace
                    </p>
                    <div className="space-y-1">
                      {appLinks.map((l) => {
                        const Icon = l.icon;
                        return (
                          <Link
                            key={l.to}
                            to={l.to}
                            onClick={() => setPanelOpen(false)}
                            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                              isActive(l.to)
                                ? 'bg-[#fc6203]/12 text-[#fc6203] dark:text-[#ffa46b]'
                                : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.06]'
                            }`}
                          >
                            <Icon className="w-4 h-4 opacity-80" />
                            <span>{l.label}</span>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2.5 pt-2">
                    <Link
                      to="/login"
                      onClick={() => setPanelOpen(false)}
                      className="w-full py-3 btn-secondary text-sm"
                    >
                      Sign In
                    </Link>
                    <Link
                      to="/register"
                      onClick={() => setPanelOpen(false)}
                      className="w-full py-3 btn-primary text-sm"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>Get Started Free</span>
                    </Link>
                  </div>
                )}
              </div>

              <div className="p-4 border-t border-slate-200/80 dark:border-white/10 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {theme === 'dark' ? 'Dark mode' : 'Light mode'}
                  </span>
                  <ThemeToggle />
                </div>
                {user && (
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-red-600 dark:text-red-400 bg-red-500/10 hover:bg-red-500/20 transition-colors"
                  >
                    <LogOut className="w-4 h-4" /> Logout
                  </button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
