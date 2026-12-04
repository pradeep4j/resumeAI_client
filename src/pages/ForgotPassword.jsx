import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, KeyRound, ArrowLeft } from 'lucide-react';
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
    <div className="min-h-screen flex items-center justify-center px-4 sm:px-6 pt-24 pb-16">
      <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="spatial-glass p-6 sm:p-8 rounded-3xl">
          <div className="inline-flex p-3 rounded-2xl bg-[#fc6203]/12 text-[#fc6203] dark:text-[#ff8538] border border-[#fc6203]/25 mb-4">
            <KeyRound className="w-6 h-6" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-display mb-2 gradient-text">Forgot password</h1>

          {sent ? (
            <div className="text-sm text-slate-600 dark:text-slate-300 space-y-4">
              <p className="leading-relaxed">
                If an account exists for <strong className="text-slate-900 dark:text-white">{email}</strong>, we've sent a password reset link. Check your inbox.
              </p>
              <Link to="/login" className="btn-primary px-5 py-2.5 text-sm inline-flex">
                <ArrowLeft className="w-4 h-4" /> Back to login
              </Link>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-4 mt-2">
              <div>
                <label className="block text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                  Email address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full pl-11 pr-4 py-3 rounded-xl input-surface text-sm"
                  />
                </div>
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-sm">
                {loading ? 'Sending link…' : 'Send reset link'}
              </button>
              <Link to="/login" className="block text-center text-xs sm:text-sm text-slate-500 hover:text-[#fc6203] dark:hover:text-[#ffa46b] pt-1">
                Back to login
              </Link>
            </form>
          )}
        </div>
      </motion.div>
    </div>
  );
}
