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
        <div className="mx-auto mb-4 w-14 h-14 grid place-items-center rounded-2xl bg-[#4248f5]/10 text-[#4248f5] dark:text-[#4248f5]">
          <Crown className="w-7 h-7" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Upgrade to Pro AI</h2>
        <p className="text-sm text-gray-600 dark:text-gray-300 mb-6">
          You've reached your free monthly AI limit. Upgrade to Pro AI for unlimited AI rewrites, JD tailoring, and interview prep.
        </p>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={closeUpgradeModal}
            className="flex-1 py-3 glass-effect text-gray-700 dark:text-gray-300 rounded-xl font-semibold hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
          >
            Cancel
          </button>
          <Link
            to="/pricing"
            onClick={closeUpgradeModal}
            className="flex-1 py-3 bg-[#4248f5] hover:bg-[#353bd6] text-white rounded-xl font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            <Sparkles className="w-4 h-4" /> Go Pro AI
          </Link>
        </div>

      </div>
    </div>
  );
}
