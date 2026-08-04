import { useEffect, useState } from 'react';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { Key, Plus, Trash2, Copy, Check } from 'lucide-react';

export default function ApiKeys() {
  const [keys, setKeys] = useState([]);
  const [label, setLabel] = useState('');
  const [creating, setCreating] = useState(false);
  const [newKey, setNewKey] = useState(null); // raw key, shown once
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = () => {
    api.get('/api/account/api-keys')
      .then(({ data }) => setKeys(data.keys || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const create = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const { data } = await api.post('/api/account/api-keys', { label });
      setNewKey(data.key);
      setLabel('');
      load();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Could not create key');
    } finally {
      setCreating(false);
    }
  };

  const revoke = async (id) => {
    if (!confirm('Revoke this API key? Any app using it will stop working.')) return;
    try {
      await api.delete(`/api/account/api-keys/${id}`);
      load();
      toast.success('Key revoked');
    } catch {
      toast.error('Could not revoke key');
    }
  };

  const copy = () => {
    navigator.clipboard?.writeText(newKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const fmt = (d) => {
    try { return d ? new Date(d).toLocaleDateString() : '—'; } catch { return '—'; }
  };

  return (
    <div className="min-h-screen pt-28 px-6 pb-20">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-4xl font-bold mb-2 gradient-text flex items-center gap-2"><Key className="w-8 h-8" /> API Keys</h1>
        <p className="text-gray-600 dark:text-gray-300 mb-8">
          Authenticate programmatic requests with <code>Authorization: Bearer rsk_…</code>. Keys are shown once.
        </p>

        {newKey && (
          <div className="glass-effect rounded-2xl p-5 mb-6 border border-[#4248f5]/40">
            <p className="text-xs font-semibold text-[#4248f5] dark:text-[#4248f5] mb-1">Save this key now — it won't be shown again</p>
            <div className="flex items-center gap-2 font-mono text-sm bg-black/5 dark:bg-white/5 p-3 rounded-xl">
              <span className="flex-1 truncate">{newKey}</span>
              <button onClick={copy} className="p-2 rounded-lg bg-[#4248f5] hover:bg-[#353bd6] text-white">
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
            <button onClick={() => setNewKey(null)} className="mt-3 text-sm text-gray-500 hover:text-[#4248f5]">Done</button>
          </div>
        )}

        <form onSubmit={create} className="flex gap-3 mb-8">
          <input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Key description (e.g. My Script)" className="flex-1 px-4 py-2.5 rounded-xl glass-effect text-sm" />
          <button type="submit" disabled={creating} className="px-4 py-2.5 bg-[#4248f5] hover:bg-[#353bd6] text-white rounded-xl font-semibold disabled:opacity-50 inline-flex items-center gap-1">
            <Plus className="w-4 h-4" /> Create key
          </button>
        </form>

        <div className="glass-effect rounded-2xl p-5">
          {loading ? (
            <p className="text-gray-500 text-sm">Loading…</p>
          ) : keys.length === 0 ? (
            <p className="text-gray-500 text-sm">No API keys yet.</p>
          ) : (
            <ul className="divide-y divide-white/10">
              {keys.map((k) => (
                <li key={k.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-medium truncate">{k.label || 'Untitled key'}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      <code>{k.keyPrefix}…</code> · created {fmt(k.createdAt)} · last used {fmt(k.lastUsedAt)}
                    </p>
                  </div>
                  <button onClick={() => revoke(k.id)} className="p-2 rounded-lg text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
