import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  FileText,
  Trash2,
  Edit,
  Share2,
  Copy,
  ExternalLink,
  X,
  Search,
  Globe,
  Sparkles,
} from 'lucide-react';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { TemplateThumb } from '../components/TemplatePreview';
import { templateMeta } from '../utils/templateMeta';
import PlanStatusCard from '../components/PlanStatusCard';
import ConfirmModal from '../components/ConfirmModal';

const Dashboard = () => {
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sharingResume, setSharingResume] = useState(null);
  const [publishing, setPublishing] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    fetchResumes();
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setSharingResume(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const fetchResumes = async () => {
    try {
      const response = await api.get('/api/resumes');
      setResumes(response.data);
    } catch {
      toast.error('Failed to load resumes');
    } finally {
      setLoading(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/api/resumes/${deleteTarget._id}`);
      toast.success('Resume deleted');
      setDeleteTarget(null);
      fetchResumes();
    } catch {
      toast.error('Failed to delete resume');
    } finally {
      setDeleting(false);
    }
  };

  const handlePublish = async (resumeId) => {
    setPublishing(true);
    try {
      const { data } = await api.post(`/api/resumes/${resumeId}/publish`);
      toast.success('Resume published!');
      fetchResumes();
      setSharingResume((prev) =>
        prev ? { ...prev, share: { ...prev.share, published: true, slug: data.slug } } : null
      );
    } catch {
      toast.error('Failed to publish resume');
    } finally {
      setPublishing(false);
    }
  };

  const handleUnpublish = async (resumeId) => {
    setPublishing(true);
    try {
      await api.post(`/api/resumes/${resumeId}/unpublish`);
      toast.success('Public link disabled');
      fetchResumes();
      setSharingResume((prev) =>
        prev ? { ...prev, share: { ...prev.share, published: false } } : null
      );
    } catch {
      toast.error('Failed to unpublish resume');
    } finally {
      setPublishing(false);
    }
  };

  const copyShareLink = async (slug) => {
    const url = `${window.location.origin}/r/${slug}`;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(url);
      } else {
        const input = document.createElement('input');
        input.value = url;
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
      }
      toast.success('Link copied to clipboard!');
    } catch {
      toast.error('Failed to copy link');
    }
  };

  const filteredResumes = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return resumes;
    return resumes.filter((r) => {
      const name = (r.personalInfo?.fullName || 'Untitled Resume').toLowerCase();
      const tpl = templateMeta(r.templateId).name.toLowerCase();
      return name.includes(q) || tpl.includes(q);
    });
  }, [resumes, query]);

  const publishedCount = resumes.filter((r) => r.share?.published).length;

  return (
    <div className="min-h-screen pt-24 sm:pt-28 px-4 sm:px-6 pb-20">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8"
        >
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full spatial-badge text-xs font-semibold mb-3">
              <Sparkles className="w-3.5 h-3.5" /> Workspace
            </span>
            <h1 className="type-h1 gradient-text mb-1.5">My Resumes</h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
              Create, customize, share, and export ATS-verified resumes.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {!loading && resumes.length > 0 && (
              <div className="flex items-center gap-2 text-xs font-semibold px-3 py-2 rounded-xl spatial-glass tabular-nums">
                <span className="text-slate-600 dark:text-slate-300">{resumes.length} total</span>
                <span className="text-slate-300 dark:text-white/20">·</span>
                <span className="text-emerald-600 dark:text-emerald-400">{publishedCount} live</span>
              </div>
            )}
            <Link to="/templates" className="btn-primary px-4 py-2.5 text-sm">
              <Plus className="w-4 h-4" />
              <span>New Resume</span>
            </Link>
          </div>
        </motion.div>

        <PlanStatusCard />

        {/* Search bar (when resumes exist) */}
        {!loading && resumes.length > 1 && (
          <div className="mb-6 max-w-md relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name or template…"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl input-surface text-sm"
            />
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="spatial-glass rounded-3xl overflow-hidden">
                <div className="h-56 skeleton-shimmer" />
                <div className="p-5 space-y-3">
                  <div className="h-5 w-2/3 rounded skeleton-shimmer" />
                  <div className="h-3.5 w-1/2 rounded skeleton-shimmer" />
                  <div className="h-9 w-full rounded-xl skeleton-shimmer" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {/* Create New Card */}
            <Link to="/templates" className="group">
              <motion.div
                whileHover={{ y: -4 }}
                className="h-full min-h-[320px] spatial-glass rounded-3xl border-2 border-dashed border-[#fc6203]/45 hover:border-[#fc6203] transition-all cursor-pointer flex flex-col items-center justify-center p-6 text-center"
              >
                <div className="p-5 bg-gradient-to-br from-[#fc6203] to-orange-500 rounded-2xl mb-4 shadow-xl shadow-[#fc6203]/30 group-hover:scale-110 transition-transform duration-300">
                  <Plus className="w-9 h-9 text-white" />
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">Create New Resume</h3>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1.5 max-w-[200px]">
                  Pick from 7 free &amp; premium ATS templates
                </p>
              </motion.div>
            </Link>

            {/* Existing Resumes */}
            {filteredResumes.map((resume, index) => {
              const meta = templateMeta(resume.templateId);
              return (
                <motion.div
                  key={resume._id}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(index * 0.05, 0.35) }}
                  className="group card-interactive rounded-3xl overflow-hidden flex flex-col"
                >
                  <Link
                    to={`/editor/${resume._id}`}
                    className="block h-56 overflow-hidden bg-white relative border-b border-slate-200/80 dark:border-white/10"
                  >
                    <TemplateThumb templateId={resume.templateId} data={resume} />
                    <div className="absolute top-3 right-3 flex items-center gap-1.5">
                      {resume.share?.published && (
                        <span className="text-[11px] px-2.5 py-1 rounded-full bg-[#fc6203] text-white font-semibold inline-flex items-center gap-1 shadow">
                          <Globe className="w-3 h-3" /> Live
                        </span>
                      )}
                      <span
                        className={`text-[11px] px-2.5 py-1 rounded-full font-semibold shadow ${
                          meta.free ? 'bg-emerald-500 text-white' : 'bg-amber-500 text-white'
                        }`}
                      >
                        {meta.free ? 'Free' : meta.price}
                      </span>
                    </div>
                  </Link>

                  <div className="p-5 flex-1 flex flex-col">
                    <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white truncate">
                      {resume.personalInfo?.fullName || 'Untitled Resume'}
                    </h3>
                    <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mb-4">
                      {meta.name} · {new Date(resume.updatedAt).toLocaleDateString()}
                    </p>

                    <div className="flex gap-2 mt-auto">
                      <Link to={`/editor/${resume._id}`} className="btn-primary flex-1 py-2 text-xs sm:text-sm">
                        <Edit className="w-4 h-4" /> Edit
                      </Link>

                      <button
                        type="button"
                        onClick={() => setSharingResume(resume)}
                        className="p-2.5 bg-[#fc6203]/10 text-[#fc6203] dark:text-[#ffa46b] rounded-xl hover:bg-[#fc6203]/20 transition-colors"
                        title="Share Resume"
                        aria-label="Share Resume"
                      >
                        <Share2 className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeleteTarget(resume)}
                        className="p-2.5 bg-red-500/10 text-red-600 dark:text-red-400 rounded-xl hover:bg-red-500/20 transition-colors"
                        title="Delete Resume"
                        aria-label="Delete Resume"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        {!loading && resumes.length === 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-12">
            <FileText className="w-16 h-16 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
            <h3 className="text-xl font-bold text-slate-700 dark:text-slate-300 mb-1">No saved resumes yet</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-5">
              Pick any template above or click below to start building.
            </p>
            <Link to="/templates" className="btn-primary px-6 py-3 text-sm">
              Browse Templates
            </Link>
          </motion.div>
        )}
      </div>

      {/* Share Modal */}
      <AnimatePresence>
        {sharingResume && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[75] bg-[#140b06]/75 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setSharingResume(null)}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0, y: 12 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.94, opacity: 0, y: 12 }}
              className="spatial-glass rounded-3xl p-6 max-w-md w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Share2 className="w-5 h-5 text-[#fc6203] dark:text-[#ff8538]" /> Share Resume
                </h3>
                <button
                  type="button"
                  onClick={() => setSharingResume(null)}
                  className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-white/10 text-slate-500 dark:text-slate-400"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <p className="text-sm font-medium text-slate-700 dark:text-slate-200 mb-4">
                {sharingResume.personalInfo?.fullName || 'Untitled Resume'}
              </p>

              {sharingResume.share?.published ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <input
                      readOnly
                      value={`${window.location.origin}/r/${sharingResume.share.slug}`}
                      className="flex-1 px-3 py-2.5 rounded-xl input-surface text-xs sm:text-sm font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => copyShareLink(sharingResume.share.slug)}
                      className="btn-primary p-2.5"
                      title="Copy Link"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                    <a
                      href={`${window.location.origin}/r/${sharingResume.share.slug}`}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-secondary p-2.5"
                      title="Open Link"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleUnpublish(sharingResume._id)}
                    disabled={publishing}
                    className="w-full py-2.5 text-sm rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-400 font-semibold transition-colors disabled:opacity-50"
                  >
                    {publishing ? 'Updating…' : 'Disable Public Link'}
                  </button>
                </div>
              ) : (
                <div className="space-y-4 text-center">
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    This resume is private. Publish it to generate a hosted link with view analytics.
                  </p>
                  <button
                    type="button"
                    onClick={() => handlePublish(sharingResume._id)}
                    disabled={publishing}
                    className="btn-primary w-full py-3 text-sm"
                  >
                    {publishing ? 'Publishing…' : 'Publish Public Link'}
                  </button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        open={!!deleteTarget}
        title="Delete resume?"
        message={`"${deleteTarget?.personalInfo?.fullName || 'Untitled Resume'}" will be permanently removed.`}
        confirmText="Delete"
        loading={deleting}
        onConfirm={confirmDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export default Dashboard;
