import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LogIn, Mail, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import PasswordInput from '../components/PasswordInput';
import toast from 'react-hot-toast';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const candidate = params.get('next') || '';
  const next = candidate.startsWith('/') && !candidate.startsWith('//') ? candidate : user?.isAdmin ? '/admin' : '/dashboard';
  const nextQuery = next !== '/dashboard' ? `?next=${encodeURIComponent(next)}` : '';

  if (user) {
    const target = user.isAdmin ? '/admin' : next.startsWith('/admin') ? '/dashboard' : next;
    return <Navigate to={target} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const loggedInUser = await login(email, password);
      toast.success('Welcome back!');
      const target = loggedInUser?.isAdmin ? '/admin' : next.startsWith('/admin') ? '/dashboard' : next;
      navigate(target);
    } catch (error) {
      toast.error(error.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 sm:px-6 pt-24 pb-16 relative overflow-hidden">
      <div className="absolute inset-0 -z-10 pointer-events-none">
        <div className="absolute w-80 h-80 bg-[#fc6203]/20 rounded-full blur-[110px] top-1/4 left-1/4 animate-aurora" />
        <div className="absolute w-72 h-72 bg-amber-500/15 rounded-full blur-[100px] bottom-1/4 right-1/4 animate-aurora-reverse" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45 }}
        className="w-full max-w-md"
      >
        <div className="spatial-glass p-6 sm:p-8 rounded-3xl">
          <div className="text-center mb-7">
            <div className="inline-flex p-3.5 bg-gradient-to-br from-[#fc6203] to-orange-500 rounded-2xl mb-4 shadow-lg shadow-[#fc6203]/30">
              <LogIn className="w-7 h-7 text-white" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold font-display gradient-text">Welcome Back</h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1.5">
              Sign in to continue building your resume
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-xl input-surface text-sm"
                  placeholder="you@example.com"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                Password
              </label>
              <PasswordInput
                withLock
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>

            <div className="text-right">
              <Link to="/forgot-password" className="text-xs sm:text-sm font-medium text-[#fc6203] dark:text-[#ffa46b] hover:underline">
                Forgot password?
              </Link>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full py-3.5 text-sm sm:text-base">
              <span>{loading ? 'Signing in…' : 'Sign In'}</span>
              {!loading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          <p className="text-center text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-6">
            Don't have an account?{' '}
            <Link to={`/register${nextQuery}`} className="text-[#fc6203] dark:text-[#ffa46b] font-semibold hover:underline">
              Sign up free
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;
