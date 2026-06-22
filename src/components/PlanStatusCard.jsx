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
  const isPaid = plan === 'pro';
  const periodEnd = sub?.currentPeriodEnd || sub?.cancelAt || null;
  const cancelled = status === 'CANCELLED' || status === 'EXPIRED';

  let detail;
  if (!isPaid) detail = "You're on the Free plan — 10 AI actions/month.";
  else if (cancelled && periodEnd) detail = `Cancelled — access until ${fmtDate(periodEnd)}, then reverts to Free.`;
  else if (cancelled) detail = 'Cancelled.';
  else if (periodEnd) detail = `Active — renews on ${fmtDate(periodEnd)}.`;
  else detail = 'Active.';

  return (
    <div className="glass-effect rounded-3xl p-5 mb-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <div className="h-11 w-11 grid place-items-center rounded-2xl bg-teal-600/10 text-teal-600 dark:text-teal-400 shrink-0">
          {isPaid ? <Crown className="w-5 h-5" /> : <Sparkles className="w-5 h-5" />}
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-semibold">Your plan</h2>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-teal-600/10 text-teal-600 dark:text-teal-400">
              {isPaid ? 'Pro AI' : 'Free'}
            </span>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-300 mt-0.5">{detail}</p>
        </div>
      </div>
      <div className="shrink-0">
        {isPaid && periodEnd ? (
          <div className="flex items-center gap-2 text-sm">
            <Clock className="w-4 h-4 text-gray-500" />
            <span><span className="font-semibold">{daysUntil(periodEnd)}</span> days {cancelled ? 'left' : 'until renewal'}</span>
          </div>
        ) : (
          <Link to="/pricing" className="px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-xl text-sm font-semibold inline-flex items-center gap-2 transition-colors">
            <Sparkles className="w-4 h-4" /> {isPaid ? 'Manage' : 'Go Pro AI'}
          </Link>
        )}
      </div>
    </div>
  );
}
