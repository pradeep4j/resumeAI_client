import { useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function ResetPassword() {
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const { resetPassword } = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (password.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }
    setLoading(true);
    try {
      await resetPassword(token, password);
      toast.success('Password updated — please log in.');
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Could not reset password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6 pt-24">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="glass-effect p-8 rounded-3xl">
          <h1 className="text-3xl font-bold mb-6 gradient-text">Reset password</h1>
          {token ? (
            <form onSubmit={submit} className="space-y-4">
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="New password (min 8 characters)"
                className="w-full px-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 input-surface transition-all"
              />
              <button type="submit" disabled={loading} className="w-full py-3 bg-teal-600 hover:bg-teal-500 text-white rounded-xl font-semibold disabled:opacity-50 transition-colors">
                {loading ? 'Updating…' : 'Update password'}
              </button>
            </form>
          ) : (
            <div className="text-center text-gray-600 dark:text-gray-300">
              <p className="mb-4">This reset link is missing or invalid.</p>
              <Link to="/forgot-password" className="text-teal-600 dark:text-teal-400 font-semibold hover:underline">Request a new link</Link>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
