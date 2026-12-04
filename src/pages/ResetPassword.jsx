import { useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import PasswordInput from '../components/PasswordInput';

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
    <div className="min-h-screen flex items-center justify-center px-4 sm:px-6 pt-24 pb-16">
      <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="spatial-glass p-6 sm:p-8 rounded-3xl">
          <div className="inline-flex p-3 rounded-2xl bg-[#fc6203]/12 text-[#fc6203] dark:text-[#ff8538] border border-[#fc6203]/25 mb-4">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-display mb-5 gradient-text">Reset password</h1>
          {token ? (
            <form onSubmit={submit} className="space-y-4">
              <PasswordInput
                withLock
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="New password (min 8 characters)"
              />
              <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-sm">
                {loading ? 'Updating…' : 'Update password'}
              </button>
            </form>
          ) : (
            <div className="text-center text-sm text-slate-600 dark:text-slate-300 space-y-4">
              <p>This reset link is missing or invalid.</p>
              <Link to="/forgot-password" className="btn-primary px-5 py-2.5 text-sm inline-flex">
                Request a new link
              </Link>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
