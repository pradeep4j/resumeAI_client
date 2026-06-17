import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Briefcase, Plus, Trash2, ExternalLink, TrendingUp } from 'lucide-react';
import api from '../utils/api';
import toast from 'react-hot-toast';

const STATUSES = [
  { value: 'saved', label: 'Saved' },
  { value: 'applied', label: 'Applied' },
  { value: 'interview', label: 'Interview' },
  { value: 'offer', label: 'Offer' },
  { value: 'rejected', label: 'Rejected' },
];

const STATUS_CLS = {
  saved: 'bg-gray-500/15 text-gray-600 dark:text-gray-300',
  applied: 'bg-blue-500/15 text-blue-600 dark:text-blue-400',
  interview: 'bg-teal-500/15 text-teal-600 dark:text-teal-400',
  offer: 'bg-green-500/15 text-green-600 dark:text-green-400',
  rejected: 'bg-red-500/15 text-red-600 dark:text-red-400',
};

const inputClass =
  'w-full px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 input-surface';

const EMPTY = { company: '', role: '', status: 'applied', jobUrl: '', location: '', resumeId: '', notes: '' };

const Stat = ({ label, value }) => (
  <div className="glass-effect p-4 rounded-2xl text-center">
    <p className="text-3xl font-bold gradient-text">{value}</p>
    <p className="text-xs text-gray-600 dark:text-gray-300 mt-1">{label}</p>
  </div>
);

const Applications = () => {
  const [apps, setApps] = useState([]);
  const [stats, setStats] = useState(null);
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY);
  const [adding, setAdding] = useState(false);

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
    } catch (error) {
      toast.error('Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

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
    } catch (error) {
      toast.error('Failed to add application');
    } finally {
      setAdding(false);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/api/applications/${id}`, { status });
      await load();
    } catch (error) {
      toast.error('Failed to update');
    }
  };

  const remove = async (id) => {
    if (!confirm('Delete this application?')) return;
    try {
      await api.delete(`/api/applications/${id}`);
      toast.success('Deleted');
      await load();
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  const resumeLabel = (r) => `${r.personalInfo?.fullName || 'Untitled'} · ${r.templateId}`;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600 dark:border-teal-400"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-28 px-6 pb-20">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-teal-600 rounded-xl">
              <Briefcase className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-4xl font-bold gradient-text">Applications</h1>
          </div>
          <p className="text-gray-600 dark:text-gray-300">
            Track every application and learn which resume gets responses.
          </p>
        </motion.div>

        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-4">
            <Stat label="Total" value={stats.total} />
            <Stat label="Submitted" value={stats.submitted} />
            <Stat label="Interviews" value={stats.byStatus.interview} />
            <Stat label="Offers" value={stats.byStatus.offer} />
            <Stat label="Response rate" value={`${stats.responseRate}%`} />
          </div>
        )}

        {/* Learning-loop insight */}
        {stats?.bestTemplate && stats.bestTemplate.submitted > 0 && (
          <div className="glass-effect p-4 rounded-2xl mb-6 flex items-center gap-3">
            <TrendingUp className="w-5 h-5 text-teal-600 dark:text-teal-400 shrink-0" />
            <p className="text-sm text-gray-700 dark:text-gray-200">
              Best-performing template so far: <span className="font-semibold">{stats.bestTemplate.template}</span>{' '}
              — {stats.bestTemplate.rate}% interview/offer rate across {stats.bestTemplate.submitted} submitted.
            </p>
          </div>
        )}

        {/* Add form */}
        <div className="glass-effect p-5 rounded-2xl mb-6">
          <h3 className="font-bold mb-3">Add application</h3>
          <div className="grid md:grid-cols-2 gap-3">
            <input className={inputClass} placeholder="Company" value={form.company} onChange={(e) => setField('company', e.target.value)} />
            <input className={inputClass} placeholder="Role" value={form.role} onChange={(e) => setField('role', e.target.value)} />
            <input className={inputClass} placeholder="Location" value={form.location} onChange={(e) => setField('location', e.target.value)} />
            <input className={inputClass} placeholder="Job URL" value={form.jobUrl} onChange={(e) => setField('jobUrl', e.target.value)} />
            <select className={inputClass} value={form.status} onChange={(e) => setField('status', e.target.value)}>
              {STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
            <select className={inputClass} value={form.resumeId} onChange={(e) => setField('resumeId', e.target.value)}>
              <option value="">Link a resume (optional)</option>
              {resumes.map((r) => <option key={r._id} value={r._id}>{resumeLabel(r)}</option>)}
            </select>
          </div>
          <textarea className={`${inputClass} mt-3 min-h-[60px]`} placeholder="Notes" value={form.notes} onChange={(e) => setField('notes', e.target.value)} />
          <button
            onClick={addApp}
            disabled={adding}
            className="mt-3 px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-xl font-medium flex items-center gap-2 disabled:opacity-50 transition-colors"
          >
            <Plus className="w-4 h-4" /> {adding ? 'Adding…' : 'Add'}
          </button>
        </div>

        {/* List */}
        {apps.length === 0 ? (
          <div className="text-center py-16 text-gray-500 dark:text-gray-400">
            No applications yet. Add your first above.
          </div>
        ) : (
          <div className="space-y-3">
            {apps.map((a) => (
              <motion.div
                key={a._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-effect p-4 rounded-2xl flex flex-wrap items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold">{a.role || 'Role'}</span>
                    <span className="text-gray-500 dark:text-gray-400">@ {a.company || '—'}</span>
                    {a.jobUrl && (
                      <a href={a.jobUrl} target="_blank" rel="noreferrer" className="text-teal-600 dark:text-teal-400">
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {a.location && `${a.location} · `}
                    {a.templateId && `resume: ${a.templateId} · `}
                    updated {new Date(a.updatedAt).toLocaleDateString()}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={a.status}
                    onChange={(e) => updateStatus(a._id, e.target.value)}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium border-0 focus:outline-none focus:ring-2 focus:ring-teal-500 ${STATUS_CLS[a.status] || ''}`}
                  >
                    {STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                  </select>
                  <button
                    onClick={() => remove(a._id)}
                    className="p-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Applications;
