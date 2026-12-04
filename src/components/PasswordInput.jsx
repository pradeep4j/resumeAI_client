import { useState } from 'react';
import { Lock, Eye, EyeOff } from 'lucide-react';

export default function PasswordInput({ withLock = false, className = '', ...props }) {
  const [show, setShow] = useState(false);
  const pad = withLock ? 'pl-11 pr-11' : 'pl-4 pr-11';
  return (
    <div className="relative">
      {withLock && <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-slate-500 pointer-events-none" />}
      <input
        {...props}
        type={show ? 'text' : 'password'}
        className={`w-full ${pad} py-3 rounded-xl input-surface text-sm ${className}`}
      />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        aria-label={show ? 'Hide password' : 'Show password'}
        tabIndex={-1}
        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
      >
        {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
      </button>
    </div>
  );
}
