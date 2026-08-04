import { useEffect, useState } from 'react';
import { analyticsEnabled, consentChoice, grantConsent, denyConsent } from '../utils/analytics';

// Minimal Consent Mode v2 banner. Shows only when analytics is enabled (VITE_GTM_ID set) and the user
// hasn't chosen yet. Default consent is denied (cookieless/modeled) until Accept.
export default function ConsentBanner() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (analyticsEnabled() && !consentChoice()) setShow(true);
  }, []);

  if (!show) return null;

  const accept = () => { grantConsent(); setShow(false); };
  const decline = () => { denyConsent(); setShow(false); };

  return (
    <div className="fixed bottom-4 inset-x-4 z-[55] mx-auto max-w-2xl glass-effect rounded-2xl p-4 shadow-xl flex flex-col sm:flex-row sm:items-center gap-3">
      <p className="text-sm text-gray-600 dark:text-gray-300 flex-1">
        We use privacy-friendly analytics to improve ResumeAI. Accept analytics cookies, or continue without.
      </p>
      <div className="flex gap-2 shrink-0">
        <button onClick={decline} className="px-4 py-2 glass-effect rounded-xl text-sm font-semibold">Decline</button>
        <button onClick={accept} className="px-4 py-2 bg-[#4248f5] hover:bg-[#353bd6] text-white rounded-xl text-sm font-semibold transition-colors">Accept</button>

      </div>
    </div>
  );
}
