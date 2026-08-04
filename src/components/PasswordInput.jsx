import { useState } from 'react';
import { Lock, Eye, EyeOff } from 'lucide-react';

// Password field with a show/hide eye toggle. Pass `withLock` to include the left lock icon
// (matches the Login/Register style); omit it for a plain field (e.g. ResetPassword).
export default function PasswordInput({ withLock = false, className = '', ...props }) {
  const [show, setShow] = useState(false);
  const pad = withLock ? 'pl-12 pr-12' : 'pl-4 pr-12';
  return (
    <div className="relative">
      {withLock && <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />}
      <input
        {...props}
        type={show ? 'text' : 'password'}
        className={`w-full ${pad} py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4248f5] input-surface transition-all ${className}`}
      />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        aria-label={show ? 'Hide password' : 'Show password'}
        tabIndex={-1}
        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
      >
        {show ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
      </button>
    </div>
  );
}
