import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Crown, Sparkles, Clock, ArrowRight } from 'lucide-react';
import api from '../utils/api';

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
    return () => {
      alive = false;
    };
  }, []);

  if (!loaded) return null;

  const plan = sub?.plan || 'free';
  const status = (sub?.status || 'NONE').toUpperCase();
  const isPro = plan === 'pro';
  const periodEnd = sub?.currentPeriodEnd || sub?.cancelAt || null;
  const cancelled = status === 'CANCELLED' || status === 'EXPIRED';
  const daysLeft = periodEnd ? daysUntil(periodEnd) : null;

  let detail;
  if (!isPro) detail = "You're on the Free plan — 10 AI actions/month included.";
  else if (cancelled && periodEnd) detail = `Cancelled — Pro access until ${fmtDate(periodEnd)}.`;
  else if (cancelled) detail = 'Cancelled.';
  else if (periodEnd) detail = `Active — renews on ${fmtDate(periodEnd)}.`;
  else detail = 'Unlimited Improve-with-AI, STAR interview prep & JD tailoring active.';

  return (
    <div className="spatial-glass rounded-3xl p-4 sm:p-5 mb-8 relative overflow-hidden animate-fade-in">
      <div className="absolute -right-12 -top-12 w-40 h-40 rounded-full bg-[#fc6203]/10 blur-2xl pointer-events-none" />
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
        <div className="flex items-start sm:items-center gap-3.5">
          <div
            className={`h-12 w-12 grid place-items-center rounded-2xl shrink-0 ${
              isPro
                ? 'bg-gradient-to-br from-[#fc6203] to-orange-500 text-white shadow-lg shadow-[#fc6203]/25'
                : 'bg-[#fc6203]/12 text-[#fc6203] dark:text-[#ff8538] border border-[#fc6203]/25'
            }`}
          >
            {isPro ? <Crown className="w-6 h-6" /> : <Sparkles className="w-6 h-6" />}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-bold text-base text-slate-900 dark:text-white font-display">
                {isPro ? 'Pro AI Plan' : 'Free Plan'}
              </span>
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full spatial-badge">
                {isPro ? 'Unlimited AI' : 'Standard'}
              </span>
              {isPro && daysLeft !== null && (
                <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20 tabular-nums">
                  <Clock className="w-3 h-3" /> {daysLeft}d left
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">{detail}</p>
          </div>
        </div>

        {!isPro && (
          <Link to="/pricing" className="btn-primary px-4 py-2.5 text-sm w-full sm:w-auto shrink-0">
            <Crown className="w-4 h-4" />
            <span>Upgrade to Pro AI</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        )}
      </div>
    </div>
  );
}
