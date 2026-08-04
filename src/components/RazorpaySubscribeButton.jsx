import { useState } from 'react';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { loadScript } from '../utils/loadScript';
import { track } from '../utils/analytics';
import { useAuth } from '../context/AuthContext';

const RZP_SRC = 'https://checkout.razorpay.com/v1/checkout.js';

// India recurring subscription (Razorpay). Mirrors Ushort's RazorpaySubscribeButton (single 'pro' tier).
export default function RazorpaySubscribeButton({ onSuccess }) {
  const [busy, setBusy] = useState(false);
  const { user, updateUser } = useAuth();
  const keyId = import.meta.env.VITE_RAZORPAY_KEY_ID;

  const handleClick = async () => {
    if (busy) return;
    setBusy(true);
    track('checkout_started', { kind: 'subscription', gateway: 'razorpay', plan: 'pro' });
    try {
      await loadScript(RZP_SRC);
      const { data: created } = await api.post('/api/billing/razorpay/create');
      const rzp = new window.Razorpay({
        key: created.keyId || keyId,
        subscription_id: created.subscriptionId,
        name: 'ResumeAI',
        description: 'Pro AI — unlimited AI (monthly)',
        prefill: { name: user?.name || '', email: user?.email || '' },
        theme: { color: '#0d9488' },
        handler: async (resp) => {
          try {
            const { data: verified } = await api.post('/api/billing/razorpay/verify', {
              razorpay_payment_id: resp.razorpay_payment_id,
              razorpay_subscription_id: resp.razorpay_subscription_id,
              razorpay_signature: resp.razorpay_signature,
            });
            updateUser({ subscription: verified.subscription });
            track('plan_subscribed_paid', { plan: 'pro', gateway: 'razorpay', value: 749, currency: 'INR' });
            toast.success('Welcome to Pro AI — your subscription is active.');
            onSuccess?.(verified);
          } catch {
            toast.error('Subscription verification failed');
          } finally {
            setBusy(false);
          }
        },
        modal: { ondismiss: () => setBusy(false) },
      });
      rzp.on('payment.failed', () => { toast.error('Payment failed'); setBusy(false); });
      rzp.open();
    } catch (e) {
      toast.error(e?.response?.data?.error || 'Could not start Razorpay checkout');
      setBusy(false);
    }
  };

  if (!keyId) return null;
  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={busy}
      className="w-full py-3 bg-[#4248f5] hover:bg-[#353bd6] text-white rounded-xl font-semibold disabled:opacity-50 transition-colors"

    >
      {busy ? 'Opening Razorpay…' : '🇮🇳 Subscribe with Razorpay · ₹749/mo'}
    </button>
  );
}
