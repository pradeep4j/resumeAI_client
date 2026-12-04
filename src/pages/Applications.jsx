import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Briefcase, Plus, Trash2, ExternalLink, TrendingUp, ChevronDown } from 'lucide-react';
import api from '../utils/api';
import toast from 'react-hot-toast';
import ConfirmModal from '../components/ConfirmModal';

const STATUSES = [
  { value: 'saved', label: 'Saved' },
  { value: 'applied', label: 'Applied' },
  { value: 'interview', label: 'Interview' },
  { value: 'offer', label: 'Offer' },
  { value: 'rejected', label: 'Rejected' },
];

const STATUS_CLS = {
  saved: 'bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-400/25',
  applied: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/25',
  interview: 'bg-[#fc6203]/15 text-[#fc6203] dark:text-[#ffa46b] border-[#fc6203]/30',
  offer: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/25',
  rejected: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/25',
};

const EMPTY = { company: '', role: '', status: 'applied', jobUrl: '', location: '', resumeId: '', notes: '' };

const Stat = ({ label, value }) => (
  <div className="card-interactive p-4 rounded-2xl text-center">
    <p className="text-2xl sm:text-3xl font-extrabold font-display gradient-text tabular-nums">{value}</p>
    <p className="text-xs font-medium text-slate-600 dark:text-slate-300 mt-1">{label}</p>
  </div>
);

const Applications = () => {
  const [apps, setApps] = useState([]);
  const [stats, setStats] = useState(null);
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY);
  const [adding, setAdding] = useState(false);
  const [formOpen, setFormOpen] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    try {
      const [a, s, r] = await Promise.all([
        api.get('/api/applications'),
        api.get('/api/applications/stats'),
        api.get('/api/resumes'),
      ]);
      setApps(a.data);
      setStats(s.data);
      setResumes(r.data);
    } catch {
      toast.error('Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const setField = (field, value) => setForm((f) => ({ ...f, [field]: value }));

  const addApp = async () => {
    if (!form.company.trim() && !form.role.trim()) {
      toast.error('Add at least a company or role');
      return;
    }
    setAdding(true);
    try {
      await api.post('/api/applications', form);
      setForm(EMPTY);
      toast.success('Application added');
      await load();
    } catch {
      toast.error('Failed to add application');
    } finally {
      setAdding(false);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/api/applications/${id}`, { status });
      await load();
    } catch {
      toast.error('Failed to update');
    }
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await api.delete(`/api/applications/${deleteId}`);
      toast.success('Application deleted');
      setDeleteId(null);
      await load();
    } catch {
      toast.error('Failed to delete');
    } finally {
      setDeleting(false);
    }
  };

  const filteredApps = useMemo(
    () => (filterStatus === 'all' ? apps : apps.filter((a) => a.status === filterStatus)),
    [apps, filterStatus]
  );

  const resumeLabel = (r) => `${r.personalInfo?.fullName || 'Untitled'} · ${r.templateId}`;

  if (loading) {
    return (
      <div className="min-h-screen pt-24 sm:pt-28 px-4 sm:px-6 pb-20">
        <div className="max-w-5xl mx-auto space-y-5">
          <div className="h-10 w-56 rounded-xl skeleton-shimmer" />
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-24 rounded-2xl skeleton-shimmer" />
            ))}
          </div>
          <div className="h-56 rounded-3xl skeleton-shimmer" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 sm:pt-28 px-4 sm:px-6 pb-20">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2.5 bg-gradient-to-br from-[#fc6203] to-orange-500 rounded-2xl shadow-lg shadow-[#fc6203]/25">
              <Briefcase className="w-6 h-6 text-white" />
            </div>
            <h1 className="type-h1 gradient-text">Applications</h1>
          </div>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
            Track every job application and see which resume template converts into interviews.
          </p>
        </motion.div>

        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 mb-5">
            <Stat label="Total" value={stats.total} />
            <Stat label="Submitted" value={stats.submitted} />
            <Stat label="Interviews" value={stats.byStatus.interview} />
            <Stat label="Offers" value={stats.byStatus.offer} />
            <div className="col-span-2 sm:col-span-1">
              <Stat label="Response rate" value={`${stats.responseRate}%`} />
            </div>
          </div>
        )}

        {/* Learning-loop insight */}
        {stats?.bestTemplate && stats.bestTemplate.submitted > 0 && (
          <div className="spatial-glass p-4 rounded-2xl mb-6 flex items-start sm:items-center gap-3 border-[#fc6203]/25">
            <TrendingUp className="w-5 h-5 text-[#fc6203] dark:text-[#ff8538] shrink-0 mt-0.5 sm:mt-0" />
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              Best-performing template: <span className="font-bold text-slate-900 dark:text-white">{stats.bestTemplate.template}</span>{' '}
              — <span className="font-semibold tabular-nums">{stats.bestTemplate.rate}%</span> interview/offer rate across{' '}
              <span className="tabular-nums">{stats.bestTemplate.submitted}</span> submitted.
            </p>
          </div>
        )}

        {/* Add form */}
        <div className="spatial-glass rounded-3xl mb-6 overflow-hidden">
          <button
            type="button"
            onClick={() => setFormOpen((o) => !o)}
            className="w-full px-5 py-4 flex items-center justify-between text-left font-bold text-slate-900 dark:text-white"
          >
            <span className="flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#fc6203] dark:text-[#ff8538]" /> Add application
            </span>
            <ChevronDown className={`w-4 h-4 transition-transform ${formOpen ? 'rotate-180' : ''}`} />
          </button>

          <AnimatePresence initial={false}>
            {formOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="px-5 pb-5 border-t border-slate-200/70 dark:border-white/[0.07] pt-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input className="w-full px-3.5 py-2.5 rounded-xl input-surface text-sm" placeholder="Company" value={form.company} onChange={(e) => setField('company', e.target.value)} />
                    <input className="w-full px-3.5 py-2.5 rounded-xl input-surface text-sm" placeholder="Role" value={form.role} onChange={(e) => setField('role', e.target.value)} />
                    <input className="w-full px-3.5 py-2.5 rounded-xl input-surface text-sm" placeholder="Location" value={form.location} onChange={(e) => setField('location', e.target.value)} />
                    <input className="w-full px-3.5 py-2.5 rounded-xl input-surface text-sm" placeholder="Job URL" value={form.jobUrl} onChange={(e) => setField('jobUrl', e.target.value)} />
                    <select className="w-full px-3.5 py-2.5 rounded-xl input-surface text-sm" value={form.status} onChange={(e) => setField('status', e.target.value)}>
                      {STATUSES.map((s) => (
                        <option key={s.value} value={s.value}>{s.label}</option>
                      ))}
                    </select>
                    <select className="w-full px-3.5 py-2.5 rounded-xl input-surface text-sm" value={form.resumeId} onChange={(e) => setField('resumeId', e.target.value)}>
                      <option value="">Link a resume (optional)</option>
                      {resumes.map((r) => (
                        <option key={r._id} value={r._id}>{resumeLabel(r)}</option>
                      ))}
                    </select>
                  </div>
                  <textarea
                    className="w-full px-3.5 py-2.5 rounded-xl input-surface text-sm mt-3 min-h-[68px]"
                    placeholder="Notes (recruiter name, referral, follow-up date…)"
                    value={form.notes}
                    onChange={(e) => setField('notes', e.target.value)}
                  />
                  <button type="button" onClick={addApp} disabled={adding} className="btn-primary mt-3 px-5 py-2.5 text-sm">
                    <Plus className="w-4 h-4" /> {adding ? 'Adding…' : 'Add application'}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Status filter pills */}
        {apps.length > 0 && (
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-2 mb-4">
            {[{ value: 'all', label: `All (${apps.length})` }, ...STATUSES].map((tab) => {
              const active = filterStatus === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => setFilterStatus(tab.value)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                    active
                      ? 'bg-[#fc6203] text-white shadow-md shadow-[#fc6203]/25'
                      : 'btn-secondary py-1.5 px-3.5 text-xs'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        )}

        {/* List */}
        {filteredApps.length === 0 ? (
          <div className="spatial-glass rounded-3xl text-center py-14 px-4 text-sm text-slate-500 dark:text-slate-400">
            {apps.length === 0 ? 'No applications yet. Add your first above.' : 'No applications match this status filter.'}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredApps.map((a, idx) => (
              <motion.div
                key={a._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(idx * 0.03, 0.25) }}
                className="card-interactive p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-slate-900 dark:text-white">{a.role || 'Role'}</span>
                    <span className="text-sm text-slate-500 dark:text-slate-400">@ {a.company || '—'}</span>
                    {a.jobUrl && (
                      <a
                        href={a.jobUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[#fc6203] dark:text-[#ff8538] hover:opacity-80"
                        title="Open job link"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {a.location && `${a.location} · `}
                    {a.templateId && `resume: ${a.templateId} · `}
                    updated {new Date(a.updatedAt).toLocaleDateString()}
                  </p>
                  {a.notes && (
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 line-clamp-2">{a.notes}</p>
                  )}
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                  <select
                    value={a.status}
                    onChange={(e) => updateStatus(a._id, e.target.value)}
                    className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold border focus:outline-none focus:ring-2 focus:ring-[#fc6203] ${STATUS_CLS[a.status] || ''}`}
                  >
                    {STATUSES.map((s) => (
                      <option key={s.value} value={s.value}>{s.label}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => setDeleteId(a._id)}
                    className="p-2 text-red-600 dark:text-red-400 hover:bg-red-500/10 rounded-xl transition-colors"
                    aria-label="Delete application"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <ConfirmModal
        open={!!deleteId}
        title="Delete application?"
        message="This application entry will be removed from your tracker."
        confirmText="Delete"
        loading={deleting}
        onConfirm={confirmDelete}
        onClose={() => setDeleteId(null)}
      />
    </div>
  );
};

export default Applications;
