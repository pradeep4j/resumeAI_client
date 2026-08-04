import { useEffect, useState } from 'react';
import api from '../../utils/api';
import { Users, Crown, FileText, Briefcase, Download } from 'lucide-react';
import toast from 'react-hot-toast';

// Read-only admin overview: stat cards + a searchable, paginated users table (SAFE fields only).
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
      api.get('/api/admin/users', { params: { page, limit, q } })
        .then(({ data }) => { setUsers(data.users); setTotal(data.total); })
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
    } catch (e) {
      toast.dismiss();
      toast.error('Failed to export leads CSV');
    } finally {
      setExporting(false);
    }
  };

  const pages = Math.max(1, Math.ceil(total / limit));
  const fmt = (d) => { try { return new Date(d).toLocaleDateString(); } catch { return ''; } };

  const cards = stats
    ? [
        { label: 'Users', value: stats.users, icon: Users },
        { label: 'Pro AI', value: stats.proUsers, icon: Crown },
        { label: 'Resumes', value: stats.resumes, icon: FileText },
        { label: 'Applications', value: stats.applications, icon: Briefcase },
      ]
    : [];

  return (
    <div className="min-h-screen pt-28 px-6 pb-20">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold mb-8 gradient-text">Admin</h1>

        <div className="grid grid-cols-2 md:grid-cols-6 gap-4 mb-10">
          {cards.map((c) => (
            <div key={c.label} className="glass-effect rounded-2xl p-5">
              <c.icon className="w-6 h-6 text-[#4248f5] dark:text-[#4248f5] mb-2" />
              <div className="text-2xl font-bold">{c.value}</div>
              <div className="text-sm text-gray-500 dark:text-gray-400">{c.label}</div>
            </div>
          ))}
          {stats && (
            <div className="glass-effect rounded-2xl p-5">
              <div className="text-2xl font-bold">{stats.publishedResumes}</div>
              <div className="text-sm text-gray-500 dark:text-gray-400">Published</div>
            </div>
          )}
          {stats && (
            <div className="glass-effect rounded-2xl p-5">
              <div className="text-2xl font-bold">{stats.purchasers}</div>
              <div className="text-sm text-gray-500 dark:text-gray-400">Buyers</div>
            </div>
          )}
        </div>

        <div className="glass-effect rounded-2xl p-5">
          <div className="flex flex-wrap items-center justify-between mb-4 gap-3">
            <h2 className="text-xl font-bold">
              Users <span className="text-sm font-normal text-gray-500">({total})</span>
            </h2>
            <div className="flex items-center gap-3">
              <input
                value={q}
                onChange={(e) => { setPage(1); setQ(e.target.value); }}
                placeholder="Search email or name…"
                className="px-3 py-2 rounded-xl glass-effect text-sm w-56 max-w-full"
              />
              <button
                type="button"
                onClick={exportLeads}
                disabled={exporting}
                className="px-4 py-2 bg-[#4248f5] hover:bg-[#353bd6] text-white rounded-xl text-sm font-semibold flex items-center gap-2 transition-colors disabled:opacity-50"
              >
                <Download className="w-4 h-4" />
                Export CSV
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500 dark:text-gray-400 border-b border-white/10">
                  <th className="py-2 pr-4">Email</th>
                  <th className="py-2 pr-4">Name</th>
                  <th className="py-2 pr-4">Plan</th>
                  <th className="py-2 pr-4">Buys</th>
                  <th className="py-2 pr-4">AI</th>
                  <th className="py-2 pr-4">Joined</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b border-white/5">
                    <td className="py-2 pr-4">
                      {u.email}
                      {u.isAdmin && <span className="ml-1 text-xs text-[#4248f5] dark:text-[#4248f5]">(admin)</span>}
                    </td>
                    <td className="py-2 pr-4">{u.name}</td>
                    <td className="py-2 pr-4">
                      {u.plan === 'pro' ? <span className="text-[#4248f5] dark:text-[#4248f5] font-semibold">Pro</span> : 'Free'}
                    </td>
                    <td className="py-2 pr-4">{u.purchasedCount}</td>
                    <td className="py-2 pr-4">{u.aiUsed}</td>
                    <td className="py-2 pr-4">{fmt(u.createdAt)}</td>
                  </tr>
                ))}
                {!loading && users.length === 0 && (
                  <tr><td colSpan="6" className="py-6 text-center text-gray-500">No users found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
          {pages > 1 && (
            <div className="flex items-center justify-center gap-3 mt-4">
              <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1} className="px-3 py-1.5 glass-effect rounded-lg text-sm disabled:opacity-40">Prev</button>
              <span className="text-sm text-gray-500">{page} / {pages}</span>
              <button onClick={() => setPage((p) => Math.min(pages, p + 1))} disabled={page >= pages} className="px-3 py-1.5 glass-effect rounded-lg text-sm disabled:opacity-40">Next</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
