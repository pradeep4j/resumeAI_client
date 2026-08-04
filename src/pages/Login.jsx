import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LogIn, Mail } from 'lucide-react';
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
  const next = candidate.startsWith('/') && !candidate.startsWith('//') ? candidate : (user?.isAdmin ? '/admin' : '/dashboard');
  const nextQuery = next !== '/dashboard' ? `?next=${encodeURIComponent(next)}` : '';

  // Already signed in → don't show the login form, navigate to role's home
  if (user) {
    const target = user.isAdmin ? '/admin' : (next.startsWith('/admin') ? '/dashboard' : next);
    return <Navigate to={target} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const loggedInUser = await login(email, password);
      toast.success('Welcome back!');
      const target = loggedInUser?.isAdmin ? '/admin' : (next.startsWith('/admin') ? '/dashboard' : next);
      navigate(target);
    } catch (error) {
      toast.error(error.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6 pt-20 selection:bg-[#4248f5]/30">
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <div className="spatial-glass p-8 rounded-3xl border border-white/50 dark:border-white/10 shadow-2xl">
          <div className="text-center mb-8">
            <div className="inline-flex p-4 bg-[#4248f5] rounded-2xl mb-4 shadow-lg shadow-[#4248f5]/30">
              <LogIn className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-3xl font-bold gradient-text">Welcome Back</h2>
            <p className="text-gray-600 dark:text-gray-300 mt-2">Sign in to continue building</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-2">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4248f5] input-surface transition-all"
                  placeholder="you@example.com"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-2">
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

            <div className="text-right -mt-2">
              <Link to="/forgot-password" className="text-sm text-[#4248f5] dark:text-[#4248f5] hover:underline">Forgot password?</Link>
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-[#4248f5] hover:bg-[#353bd6] text-white rounded-xl font-semibold shadow-lg hover:shadow-xl hover:shadow-[#4248f5]/30 transition-all disabled:opacity-50"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </motion.button>
          </form>

          <p className="text-center text-gray-600 dark:text-gray-300 mt-6">
            Don't have an account?{' '}
            <Link to={`/register${nextQuery}`} className="text-[#4248f5] dark:text-[#4248f5] font-semibold hover:underline">
              Sign up
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
};




export default Login;

