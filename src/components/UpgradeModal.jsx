import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Crown, X } from 'lucide-react';

// Global upgrade prompt. Opens whenever api.js dispatches 'plan:upgrade' (server 402 with
// QUOTA_EXCEEDED or PLAN_UPGRADE_REQUIRED). Mounted once at the app root.
export default function UpgradeModal() {
  const [info, setInfo] = useState(null);

  useEffect(() => {
    const onUpgrade = (e) => setInfo(e.detail || {});
    window.addEventListener('plan:upgrade', onUpgrade);
    return () => window.removeEventListener('plan:upgrade', onUpgrade);
  }, []);

  if (!info) return null;
  const quota = info.code === 'QUOTA_EXCEEDED';

  return (
    <div className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setInfo(null)}>
      <div className="glass-effect rounded-3xl p-8 max-w-md w-full text-center relative" onClick={(e) => e.stopPropagation()}>
        <button onClick={() => setInfo(null)} className="absolute top-4 right-4 p-2 rounded-xl hover:bg-white/10 transition-colors" title="Close">
          <X className="w-5 h-5 text-gray-500 dark:text-gray-300" />
        </button>
        <div className="mx-auto mb-4 w-14 h-14 grid place-items-center rounded-2xl bg-teal-600/10 text-teal-600 dark:text-teal-400">
          <Crown className="w-7 h-7" />
        </div>
        <h2 className="text-2xl font-bold mb-2 gradient-text">Upgrade to Pro AI</h2>
        <p className="text-gray-600 dark:text-gray-300 mb-6">
          {quota
            ? "You've used all your free AI actions this month. Go Pro AI for unlimited Improve-with-AI, JD tailoring and interview prep."
            : 'This feature is part of Pro AI. Upgrade to unlock unlimited AI.'}
        </p>
        <div className="flex gap-3">
          <button
            onClick={() => setInfo(null)}
            className="flex-1 py-3 glass-effect text-gray-700 dark:text-gray-200 rounded-xl font-semibold hover:bg-white/70 dark:hover:bg-white/10 transition-all"
          >
            Not now
          </button>
          <Link
            to="/pricing"
            onClick={() => setInfo(null)}
            className="flex-1 py-3 bg-teal-600 hover:bg-teal-500 text-white rounded-xl font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            <Crown className="w-4 h-4" /> See Pro AI
          </Link>
        </div>
      </div>
    </div>
  );
}
