import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Palette, Save } from 'lucide-react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

function ColorRow({ label, hint, value, onChange }) {
  return (
    <div>
      <label className="block text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 mb-1">
        {label}
      </label>
      <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">{hint}</p>
      <div className="flex items-center gap-3">
        <input
          type="color"
          value={value || '#fc6203'}
          onChange={onChange}
          className="w-12 h-10 rounded-xl cursor-pointer bg-transparent border border-slate-300/70 dark:border-white/15 shrink-0"
        />
        <input
          type="text"
          value={value}
          onChange={onChange}
          placeholder="#fc6203"
          className="flex-1 px-4 py-2.5 rounded-xl input-surface text-sm font-mono"
        />
      </div>
    </div>
  );
}

export default function BrandKit() {
  const [kit, setKit] = useState({ primaryColor: '', accentColor: '', logoUrl: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api
      .get('/api/account/brand-kit')
      .then(({ data }) => setKit({ primaryColor: '', accentColor: '', logoUrl: '', ...(data.brandKit || {}) }))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const set = (k) => (e) => setKit((p) => ({ ...p, [k]: e.target.value }));

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.patch('/api/account/brand-kit', kit);
      setKit({ primaryColor: '', accentColor: '', logoUrl: '', ...(data.brandKit || {}) });
      toast.success('Brand kit saved');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Could not save brand kit');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-24 sm:pt-28 px-4 sm:px-6 pb-20">
        <div className="max-w-2xl mx-auto space-y-4">
          <div className="h-10 w-52 rounded-xl skeleton-shimmer" />
          <div className="h-80 rounded-3xl skeleton-shimmer" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 sm:pt-28 px-4 sm:px-6 pb-20">
      <div className="max-w-2xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2.5 bg-gradient-to-br from-[#fc6203] to-orange-500 rounded-2xl shadow-lg shadow-[#fc6203]/25">
              <Palette className="w-6 h-6 text-white" />
            </div>
            <h1 className="type-h1 gradient-text">Brand Kit</h1>
          </div>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
            Configure your default accent color, primary palette, and brand logo. New resumes automatically inherit your accent color.
          </p>
        </motion.div>

        {/* Live swatch preview */}
        <div className="spatial-glass rounded-2xl p-4 mb-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <span
              className="w-9 h-9 rounded-xl border border-white/20 shadow-sm shrink-0"
              style={{ background: kit.accentColor || '#fc6203' }}
            />
            <span
              className="w-9 h-9 rounded-xl border border-white/20 shadow-sm shrink-0"
              style={{ background: kit.primaryColor || '#73462a' }}
            />
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Active Swatch Preview
              </p>
              <p className="text-xs font-mono text-slate-700 dark:text-slate-200 truncate">
                {kit.accentColor || '#fc6203'} · {kit.primaryColor || '#73462a'}
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={save} className="spatial-glass rounded-3xl p-5 sm:p-7 space-y-6">
          <ColorRow
            label="Accent color"
            hint="Used as the default accent for new resumes."
            value={kit.accentColor}
            onChange={set('accentColor')}
          />
          <ColorRow
            label="Primary color"
            hint="Your brand's primary header/surface color."
            value={kit.primaryColor}
            onChange={set('primaryColor')}
          />
          <div>
            <label className="block text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 mb-1.5">
              Logo URL (https)
            </label>
            <input
              type="url"
              value={kit.logoUrl}
              onChange={set('logoUrl')}
              placeholder="https://…/logo.png"
              className="w-full px-4 py-2.5 rounded-xl input-surface text-sm"
            />
          </div>
          <button type="submit" disabled={saving} className="btn-primary px-6 py-3 text-sm w-full sm:w-auto">
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving…' : 'Save brand kit'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
