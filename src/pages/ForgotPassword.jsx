import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';

export default function ForgotPassword() {
  const { forgotPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await forgotPassword(email);
    } catch {
      // No user enumeration — succeed either way.
    } finally {
      setSent(true);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6 pt-24">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="glass-effect p-8 rounded-3xl">
          <h1 className="text-3xl font-bold mb-2 gradient-text">Forgot password</h1>
          {sent ? (
            <div className="text-gray-600 dark:text-gray-300">
              <p className="mb-4">If an account exists for <strong>{email}</strong>, we've sent a reset link. Check your inbox.</p>
              <Link to="/login" className="text-[#4248f5] dark:text-[#4248f5] font-semibold hover:underline">Back to login</Link>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Email address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4248f5] input-surface transition-all"
                />
              </div>
              <button type="submit" disabled={loading} className="w-full py-3 bg-[#4248f5] hover:bg-[#353bd6] text-white rounded-xl font-semibold disabled:opacity-50 transition-colors">
                {loading ? 'Sending link…' : 'Send reset link'}
              </button>
              <Link to="/login" className="block text-center text-sm text-gray-500 hover:text-[#4248f5] dark:hover:text-[#4248f5]">Back to login</Link>
            </form>
          )}
        </div>
      </motion.div>
    </div>
  );
}
