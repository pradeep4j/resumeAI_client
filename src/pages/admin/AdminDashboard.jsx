import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Users, Crown, FileText, Briefcase, Download, Globe, ShoppingBag, Search } from 'lucide-react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const limit = 25;

  useEffect(() => {
    api.get('/api/admin/stats').then(({ data }) => setStats(data)).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => {
      api
        .get('/api/admin/users', { params: { page, limit, q } })
        .then(({ data }) => {
          setUsers(data.users);
          setTotal(data.total);
        })
        .catch(() => {})
        .finally(() => setLoading(false));
    }, q ? 300 : 0);
    return () => clearTimeout(t);
  }, [page, q]);

  const exportLeads = async () => {
    setExporting(true);
    toast.loading('Preparing CSV export...');
    try {
      const res = await api.get('/api/admin/export-leads', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `resume_ai_leads_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.dismiss();
      toast.success('Leads CSV exported!');
    } catch {
      toast.dismiss();
      toast.error('Failed to export leads CSV');
    } finally {
      setExporting(false);
    }
  };

  const pages = Math.max(1, Math.ceil(total / limit));
  const fmt = (d) => {
    try {
      return new Date(d).toLocaleDateString();
    } catch {
      return '';
    }
  };

  const cards = stats
    ? [
        { label: 'Users', value: stats.users, icon: Users },
        { label: 'Pro AI', value: stats.proUsers, icon: Crown },
        { label: 'Resumes', value: stats.resumes, icon: FileText },
        { label: 'Applications', value: stats.applications, icon: Briefcase },
        { label: 'Published', value: stats.publishedResumes, icon: Globe },
        { label: 'Buyers', value: stats.purchasers, icon: ShoppingBag },
      ]
    : [];

  return (
    <div className="min-h-screen pt-24 sm:pt-28 px-4 sm:px-6 pb-20">
      <div className="max-w-6xl mx-auto">
        <motion.h1 initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="type-h1 mb-8 gradient-text">
          Admin Overview
        </motion.h1>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5 mb-8">
          {cards.map((c) => {
            const Icon = c.icon;
            return (
              <div key={c.label} className="card-interactive rounded-2xl p-4 sm:p-5">
                <Icon className="w-5 h-5 text-[#fc6203] dark:text-[#ff8538] mb-2" />
                <div className="text-2xl font-extrabold font-display text-slate-900 dark:text-white tabular-nums">
                  {c.value}
                </div>
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-0.5">{c.label}</div>
              </div>
            );
          })}
        </div>

        <div className="spatial-glass rounded-3xl p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-5 gap-3">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
              Users <span className="text-sm font-normal text-slate-500 tabular-nums">({total})</span>
            </h2>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  value={q}
                  onChange={(e) => {
                    setPage(1);
                    setQ(e.target.value);
                  }}
                  placeholder="Search email or name…"
                  className="w-full sm:w-56 pl-9 pr-3 py-2 rounded-xl input-surface text-sm"
                />
              </div>
              <button type="button" onClick={exportLeads} disabled={exporting} className="btn-primary px-4 py-2 text-xs sm:text-sm">
                <Download className="w-4 h-4" />
                <span>Export CSV</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm min-w-[600px]">
              <thead>
                <tr className="text-left text-slate-500 dark:text-slate-400 border-b border-slate-200/80 dark:border-white/10">
                  <th className="py-2.5 pr-4 font-semibold">Email</th>
                  <th className="py-2.5 pr-4 font-semibold">Name</th>
                  <th className="py-2.5 pr-4 font-semibold">Plan</th>
                  <th className="py-2.5 pr-4 font-semibold">Buys</th>
                  <th className="py-2.5 pr-4 font-semibold">AI Used</th>
                  <th className="py-2.5 pr-4 font-semibold">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-white/[0.06]">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-100/60 dark:hover:bg-white/[0.03] transition-colors">
                    <td className="py-3 pr-4 text-slate-800 dark:text-slate-200">
                      {u.email}
                      {u.isAdmin && <span className="ml-1.5 text-xs font-semibold text-[#fc6203] dark:text-[#ffa46b]">(admin)</span>}
                    </td>
                    <td className="py-3 pr-4 text-slate-700 dark:text-slate-300">{u.name}</td>
                    <td className="py-3 pr-4">
                      {u.plan === 'pro' ? (
                        <span className="px-2 py-0.5 rounded-full text-xs font-semibold spatial-badge">Pro</span>
                      ) : (
                        <span className="text-slate-500 dark:text-slate-400">Free</span>
                      )}
                    </td>
                    <td className="py-3 pr-4 tabular-nums">{u.purchasedCount}</td>
                    <td className="py-3 pr-4 tabular-nums">{u.aiUsed}</td>
                    <td className="py-3 pr-4 text-slate-500 dark:text-slate-400 tabular-nums">{fmt(u.createdAt)}</td>
                  </tr>
                ))}
                {!loading && users.length === 0 && (
                  <tr>
                    <td colSpan="6" className="py-8 text-center text-slate-500 dark:text-slate-400">
                      No users found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {pages > 1 && (
            <div className="flex items-center justify-center gap-3 mt-5">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="btn-secondary px-3.5 py-1.5 text-xs sm:text-sm"
              >
                Prev
              </button>
              <span className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                {page} / {pages}
              </span>
              <button
                type="button"
                onClick={() => setPage((p) => Math.min(pages, p + 1))}
                disabled={page >= pages}
                className="btn-secondary px-3.5 py-1.5 text-xs sm:text-sm"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
