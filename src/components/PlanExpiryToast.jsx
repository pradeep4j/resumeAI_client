import { useEffect, useRef } from 'react';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

// Shows a one-time toast (per browser session) when a logged-in user's Pro plan has expired,
// so they know to renew. Reads the `expired` flag from GET /api/ai/status. Renders nothing.
export default function PlanExpiryToast() {
  const { user } = useAuth();
  const shown = useRef(false);

  useEffect(() => {
    if (!user || shown.current) return;
    if (sessionStorage.getItem('planExpiredToast') === '1') { shown.current = true; return; }
    let cancelled = false;
    api
      .get('/api/ai/status')
      .then(({ data }) => {
        if (cancelled || !data || !data.expired) return;
        shown.current = true;
        sessionStorage.setItem('planExpiredToast', '1');
        toast('Your Pro plan has expired — renew to keep using Pro features.', {
          icon: '⚠️',
          duration: 6000,
        });
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [user]);

  return null;
}
