import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Crown, Sparkles, Clock } from 'lucide-react';
import api from '../utils/api';

// Read-only: current plan + days remaining in the period (GET /api/billing/me).
// Fails silently so it never affects the rest of the Dashboard. Mirrors Ushort's PlanStatusCard.
function fmtDate(d) {
  try {
    return new Date(d).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
  } catch {
    return '';
  }
}

function daysUntil(d) {
  return Math.max(0, Math.ceil((new Date(d).getTime() - Date.now()) / 86400000));
}

export default function PlanStatusCard() {
  const [sub, setSub] = useState(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const { data } = await api.get('/api/billing/me');
        if (alive) setSub(data?.subscription || null);
      } catch {
        // silent — card just shows the free/default state
      } finally {
        if (alive) setLoaded(true);
      }
    })();
    return () => { alive = false; };
  }, []);

  if (!loaded) return null;

  const plan = sub?.plan || 'free';
  const status = (sub?.status || 'NONE').toUpperCase();
  const isPro = plan === 'pro';
  const periodEnd = sub?.currentPeriodEnd || sub?.cancelAt || null;
  const cancelled = status === 'CANCELLED' || status === 'EXPIRED';

  let detail;
  if (!isPro) detail = "You're on the Free plan — 10 AI actions/month.";
  else if (cancelled && periodEnd) detail = `Cancelled — access until ${fmtDate(periodEnd)}, then reverts to Free.`;
  else if (cancelled) detail = 'Cancelled.';
  else if (periodEnd) detail = `Active — renews on ${fmtDate(periodEnd)}.`;
  else detail = 'Active.';


  return (
    <div className="glass-effect rounded-3xl p-5 mb-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 grid place-items-center rounded-2xl bg-[#4248f5]/10 text-[#4248f5] dark:text-[#4248f5] shrink-0">
            {isPro ? <Crown className="w-6 h-6 text-[#4248f5]" /> : <Sparkles className="w-6 h-6 text-[#4248f5]" />}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-base text-gray-900 dark:text-gray-100">
                {isPro ? 'Pro AI Plan Active' : 'Free Plan'}
              </span>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-[#4248f5]/10 text-[#4248f5] dark:text-[#4248f5]">
                {isPro ? 'Unlimited AI' : 'Standard'}
              </span>
            </div>
            <p className="text-xs text-subtle mt-0.5">
              {isPro
                ? 'Enjoy unlimited Improve-with-AI, STAR interview prep & JD tailoring.'
                : 'Upgrade to Pro AI for unlimited AI rewrites, STAR interview prep & JD match reports.'}
            </p>
          </div>
        </div>

        {!isPro && (
          <Link to="/pricing" className="px-4 py-2 bg-[#4248f5] hover:bg-[#353bd6] text-white rounded-xl text-sm font-semibold inline-flex items-center gap-2 transition-colors">
            <Crown className="w-4 h-4" /> Upgrade to Pro AI
          </Link>
        )}
      </div>
    </div>
  );
}
