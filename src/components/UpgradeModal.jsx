import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Crown, X, Sparkles, Check } from 'lucide-react';

// Global upgrade prompt. Opens whenever api.js dispatches 'plan:upgrade' (server 402 with
// QUOTA_EXCEEDED or PLAN_UPGRADE_REQUIRED). Mounted once at the app root.
export default function UpgradeModal() {
  const [info, setInfo] = useState(null);

  useEffect(() => {
    const onUpgrade = (e) => setInfo(e.detail || {});
    window.addEventListener('plan:upgrade', onUpgrade);
    return () => window.removeEventListener('plan:upgrade', onUpgrade);
  }, []);

  useEffect(() => {
    if (!info) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setInfo(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [info]);

  const closeUpgradeModal = () => setInfo(null);
  const quota = info?.code === 'QUOTA_EXCEEDED';

  return (
    <AnimatePresence>
      {info && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[75] bg-[#140b06]/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={closeUpgradeModal}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 14 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="spatial-glass rounded-3xl p-6 sm:p-8 max-w-md w-full text-center relative overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-48 h-32 bg-[#fc6203]/25 blur-3xl pointer-events-none" />

            <button
              type="button"
              onClick={closeUpgradeModal}
              className="absolute top-4 right-4 p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
              title="Close"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mx-auto mb-4 w-14 h-14 grid place-items-center rounded-2xl bg-gradient-to-br from-[#fc6203] to-orange-500 text-white shadow-lg shadow-[#fc6203]/30">
              <Crown className="w-7 h-7" />
            </div>

            <h2 className="text-2xl font-extrabold font-display text-slate-900 dark:text-white mb-2">
              {quota ? 'Monthly AI Limit Reached' : 'Upgrade to Pro AI'}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mb-5 leading-relaxed">
              {quota
                ? "You've used all free monthly AI actions. Upgrade to Pro AI for unlimited rewrites, JD tailoring, and interview prep."
                : 'This feature requires Pro AI. Unlock unlimited AI across every resume and template.'}
            </p>

            <ul className="text-left space-y-2 mb-6 p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/[0.08] text-xs sm:text-sm text-slate-700 dark:text-slate-200">
              {[
                'Unlimited Improve-with-AI rewrites',
                'Unlimited JD tailoring & match reports',
                'Pinecone RAG Career Memory + STAR Interview Prep',
              ].map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#fc6203] dark:text-[#ff8538] shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={closeUpgradeModal}
                className="flex-1 py-3 btn-secondary text-sm"
              >
                Maybe later
              </button>
              <Link
                to="/pricing"
                onClick={closeUpgradeModal}
                className="flex-1 py-3 btn-primary text-sm"
              >
                <Sparkles className="w-4 h-4" /> Go Pro AI
              </Link>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
