import { useEffect, useState } from 'react';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { Palette } from 'lucide-react';

function ColorRow({ label, hint, value, onChange }) {
  return (
    <div>
      <label className="block text-sm font-medium mb-1">{label}</label>
      <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">{hint}</p>
      <div className="flex items-center gap-3">
        <input type="color" value={value || '#0d9488'} onChange={onChange} className="w-12 h-10 rounded-lg cursor-pointer bg-transparent" />
        <input type="text" value={value} onChange={onChange} placeholder="#0d9488" className="flex-1 px-4 py-2.5 rounded-xl input-surface text-sm" />
      </div>
    </div>
  );
}

export default function BrandKit() {
  const [kit, setKit] = useState({ primaryColor: '', accentColor: '', logoUrl: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/api/account/brand-kit')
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

  if (loading) return null;

  return (
    <div className="min-h-screen pt-28 px-6 pb-20">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-4xl font-bold mb-2 gradient-text flex items-center gap-2"><Palette className="w-8 h-8" /> Brand Kit</h1>
        <p className="text-gray-600 dark:text-gray-300 mb-8">
          Set a default accent color for new resumes, plus a primary color and logo for your brand.
          New resumes start from your accent color.
        </p>

        <form onSubmit={save} className="glass-effect rounded-2xl p-6 space-y-6">
          <ColorRow label="Accent color" hint="Used as the default accent for new resumes." value={kit.accentColor} onChange={set('accentColor')} />
          <ColorRow label="Primary color" hint="Your brand's primary color." value={kit.primaryColor} onChange={set('primaryColor')} />
          <div>
            <label className="block text-sm font-medium mb-2">Logo URL (https)</label>
            <input type="url" value={kit.logoUrl} onChange={set('logoUrl')} placeholder="https://…/logo.png" className="w-full px-4 py-2.5 rounded-xl input-surface" />
          </div>
          <button type="submit" disabled={saving} className="px-5 py-2.5 bg-[#4248f5] hover:bg-[#353bd6] text-white rounded-xl font-semibold disabled:opacity-50 transition-colors">

            {saving ? 'Saving…' : 'Save brand kit'}
          </button>
        </form>
      </div>
    </div>
  );
}
