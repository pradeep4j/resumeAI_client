import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck } from 'lucide-react';
import { analyticsEnabled, consentChoice, grantConsent, denyConsent } from '../utils/analytics';

export default function ConsentBanner() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (analyticsEnabled() && !consentChoice()) setShow(true);
  }, []);

  const accept = () => {
    grantConsent();
    setShow(false);
  };
  const decline = () => {
    denyConsent();
    setShow(false);
  };

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          className="fixed bottom-4 left-3 right-3 sm:inset-x-4 z-[55] mx-auto max-w-2xl spatial-glass rounded-2xl p-4 shadow-2xl flex flex-col sm:flex-row sm:items-center gap-3.5"
        >
          <div className="flex items-start sm:items-center gap-3 flex-1">
            <span className="p-2 rounded-xl bg-[#fc6203]/12 text-[#fc6203] dark:text-[#ff8538] shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </span>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              We use privacy-friendly analytics to improve ResumeAI. Accept analytics cookies, or continue without.
            </p>
          </div>
          <div className="flex gap-2 shrink-0">
            <button type="button" onClick={decline} className="flex-1 sm:flex-initial px-4 py-2 btn-secondary text-xs sm:text-sm">
              Decline
            </button>
            <button type="button" onClick={accept} className="flex-1 sm:flex-initial px-4 py-2 btn-primary text-xs sm:text-sm">
              Accept
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
