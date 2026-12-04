import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { loadScript } from '../utils/loadScript';
import { track } from '../utils/analytics';
import { useAuth } from '../context/AuthContext';

const sdkSrc = (cid) =>
  `https://www.paypal.com/sdk/js?client-id=${encodeURIComponent(cid)}&vault=true&intent=subscription&components=buttons`;

export default function PayPalSubscribeButton({ onSuccess }) {
  const ref = useRef(null);
  const [err, setErr] = useState('');
  const { updateUser } = useAuth();
  const clientId = import.meta.env.VITE_PAYPAL_CLIENT_ID;
  const planId = import.meta.env.VITE_PAYPAL_PLAN_ID_PRO;

  useEffect(() => {
    if (!clientId || !planId) return;
    let cancelled = false;
    loadScript(sdkSrc(clientId))
      .then(() => {
        if (cancelled || !window.paypal || !ref.current) return;
        ref.current.innerHTML = '';
        window.paypal
          .Buttons({
            style: { layout: 'vertical', shape: 'pill', color: 'gold', label: 'subscribe' },
            createSubscription: (_d, actions) => {
              track('checkout_started', { kind: 'subscription', gateway: 'paypal', plan: 'pro' });
              return actions.subscription.create({ plan_id: planId });
            },
            onApprove: async (data) => {
              try {
                const { data: r } = await api.post('/api/billing/paypal/subscribe', { subscriptionId: data.subscriptionID });
                updateUser({ subscription: r.subscription });
                track('plan_subscribed_paid', { plan: 'pro', gateway: 'paypal', value: 9, currency: 'USD' });
                toast.success('Welcome to Pro AI — your subscription is active.');
                onSuccess?.(r);
              } catch {
                toast.error('Subscription failed');
              }
            },
            onError: () => toast.error('PayPal error'),
          })
          .render(ref.current);
      })
      .catch(() => setErr('Could not load PayPal'));
    return () => {
      cancelled = true;
    };
  }, [clientId, planId]);

  if (!clientId || !planId) {
    return (
      <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-2.5 px-3 rounded-xl bg-slate-100/80 dark:bg-white/[0.04]">
        International subscription coming soon.
      </p>
    );
  }
  if (err) return <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-2">Couldn't load PayPal. Try again shortly.</p>;
  return <div ref={ref} className="min-h-[48px]" />;
}
