import { useState } from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, Mail } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import PasswordInput from '../../components/PasswordInput';
import toast from 'react-hot-toast';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const loggedInUser = await login(email, password);
      if (loggedInUser && loggedInUser.isAdmin) {
        toast.success('Admin access granted!');
      } else {
        toast.error('This account does not have admin privileges.');
      }
    } catch (error) {
      toast.error(error.response?.data?.error || 'Admin authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6 pt-20 pb-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="glass-effect p-8 rounded-3xl border border-[#4248f5]/20 shadow-2xl">
          <div className="text-center mb-8">
            <div className="inline-flex p-4 bg-[#4248f5]/10 border border-[#4248f5]/30 rounded-2xl mb-4 text-[#4248f5]">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <h2 className="text-3xl font-bold gradient-text">Admin Portal</h2>
            <p className="text-gray-600 dark:text-gray-300 mt-2">Sign in to access admin console</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4248f5] input-surface transition-all"
                  placeholder="admin@example.com"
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

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-[#4248f5] hover:bg-[#353bd6] text-white rounded-xl font-semibold shadow-lg hover:shadow-xl hover:shadow-[#4248f5]/30 transition-all disabled:opacity-50"
            >
              {loading ? 'Authenticating...' : 'Sign In as Admin'}
            </motion.button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
