import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Key, Plus, Trash2, Copy, Check } from 'lucide-react';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import ConfirmModal from '../../components/ConfirmModal';

export default function ApiKeys() {
  const [keys, setKeys] = useState([]);
  const [label, setLabel] = useState('');
  const [creating, setCreating] = useState(false);
  const [newKey, setNewKey] = useState(null);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);
  const [revokeId, setRevokeId] = useState(null);
  const [revoking, setRevoking] = useState(false);

  const load = () => {
    api
      .get('/api/account/api-keys')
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
      toast.success('API key created');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Could not create key');
    } finally {
      setCreating(false);
    }
  };

  const confirmRevoke = async () => {
    if (!revokeId) return;
    setRevoking(true);
    try {
      await api.delete(`/api/account/api-keys/${revokeId}`);
      setRevokeId(null);
      load();
      toast.success('Key revoked');
    } catch {
      toast.error('Could not revoke key');
    } finally {
      setRevoking(false);
    }
  };

  const copy = () => {
    navigator.clipboard?.writeText(newKey);
    setCopied(true);
    toast.success('Copied API key');
    setTimeout(() => setCopied(false), 1500);
  };

  const fmt = (d) => {
    try {
      return d ? new Date(d).toLocaleDateString() : '—';
    } catch {
      return '—';
    }
  };

  return (
    <div className="min-h-screen pt-24 sm:pt-28 px-4 sm:px-6 pb-20">
      <div className="max-w-3xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2.5 bg-gradient-to-br from-[#fc6203] to-orange-500 rounded-2xl shadow-lg shadow-[#fc6203]/25">
              <Key className="w-6 h-6 text-white" />
            </div>
            <h1 className="type-h1 gradient-text">API Keys</h1>
          </div>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
            Authenticate programmatic requests with{' '}
            <code className="px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-white/10 font-mono text-xs">
              Authorization: Bearer rsk_…
            </code>
            . Keys are shown only once.
          </p>
        </motion.div>

        {newKey && (
          <div className="spatial-glass rounded-2xl p-5 mb-6 border-[#fc6203]/40">
            <p className="text-xs font-bold uppercase tracking-wider text-[#fc6203] dark:text-[#ffa46b] mb-2">
              Save this key now — it won't be shown again
            </p>
            <div className="flex items-center gap-2 font-mono text-xs sm:text-sm bg-slate-100 dark:bg-[#1e110a]/80 border border-slate-200/80 dark:border-[#73462a]/45 p-3 rounded-xl">
              <span className="flex-1 truncate text-slate-900 dark:text-slate-100">{newKey}</span>
              <button type="button" onClick={copy} className="btn-primary p-2">
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
            <button
              type="button"
              onClick={() => setNewKey(null)}
              className="mt-3 text-xs font-semibold text-slate-500 hover:text-[#fc6203] dark:hover:text-[#ffa46b]"
            >
              Done
            </button>
          </div>
        )}

        <form onSubmit={create} className="flex flex-col sm:flex-row gap-3 mb-6">
          <input
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="Key description (e.g. Portfolio Sync Script)"
            className="flex-1 px-4 py-2.5 rounded-xl input-surface text-sm"
          />
          <button type="submit" disabled={creating} className="btn-primary px-5 py-2.5 text-sm shrink-0">
            <Plus className="w-4 h-4" /> {creating ? 'Creating…' : 'Create key'}
          </button>
        </form>

        <div className="spatial-glass rounded-3xl p-5">
          {loading ? (
            <div className="space-y-3">
              <div className="h-12 rounded-xl skeleton-shimmer" />
              <div className="h-12 rounded-xl skeleton-shimmer" />
            </div>
          ) : keys.length === 0 ? (
            <p className="text-slate-500 dark:text-slate-400 text-sm text-center py-6">No API keys yet.</p>
          ) : (
            <ul className="divide-y divide-slate-200/70 dark:divide-white/10">
              {keys.map((k) => (
                <li key={k.id} className="py-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-sm sm:text-base text-slate-900 dark:text-white truncate">
                      {k.label || 'Untitled key'}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      <code className="font-mono">{k.keyPrefix}…</code> · created {fmt(k.createdAt)} · last used {fmt(k.lastUsedAt)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setRevokeId(k.id)}
                    className="p-2 rounded-xl text-red-600 dark:text-red-400 hover:bg-red-500/10 transition-colors shrink-0"
                    aria-label="Revoke key"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <ConfirmModal
        open={!!revokeId}
        title="Revoke this API key?"
        message="Any script or application using this key will immediately lose access."
        confirmText="Revoke Key"
        loading={revoking}
        onConfirm={confirmRevoke}
        onClose={() => setRevokeId(null)}
      />
    </div>
  );
}
