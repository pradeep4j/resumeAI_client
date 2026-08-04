import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, FileText, Trash2, Edit, Share2, Copy, ExternalLink, X } from 'lucide-react';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { TemplateThumb } from '../components/TemplatePreview';
import { templateMeta } from '../utils/templateMeta';
import PlanStatusCard from '../components/PlanStatusCard';

const Dashboard = () => {
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sharingResume, setSharingResume] = useState(null);
  const [publishing, setPublishing] = useState(false);

  useEffect(() => {
    fetchResumes();
  }, []);

  const fetchResumes = async () => {
    try {
      const response = await api.get('/api/resumes');
      setResumes(response.data);
    } catch (error) {
      toast.error('Failed to load resumes');
    } finally {
      setLoading(false);
    }
  };

  const deleteResume = async (id) => {
    if (!confirm('Are you sure you want to delete this resume?')) return;

    try {
      await api.delete(`/api/resumes/${id}`);
      toast.success('Resume deleted');
      fetchResumes();
    } catch (error) {
      toast.error('Failed to delete resume');
    }
  };

  const handlePublish = async (resumeId) => {
    setPublishing(true);
    try {
      const { data } = await api.post(`/api/resumes/${resumeId}/publish`);
      toast.success('Resume published!');
      fetchResumes();
      setSharingResume((prev) => prev ? { ...prev, share: { ...prev.share, published: true, slug: data.slug } } : null);
    } catch (error) {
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
      setSharingResume((prev) => prev ? { ...prev, share: { ...prev.share, published: false } } : null);
    } catch (error) {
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
    } catch (err) {
      toast.error('Failed to copy link');
    }
  };

  return (
    <div className="min-h-screen pt-32 px-6 pb-20 selection:bg-[#4248f5]/30">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <h1 className="text-5xl font-extrabold mb-4 gradient-text">
            My Resumes
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300">
            Manage and create your professional resumes
          </p>
        </motion.div>

        <PlanStatusCard />

        {loading ? (
          <div className="text-center py-20">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-[#4248f5]"></div>
          </div>
        ) : (
          <div className="flex flex-wrap justify-center gap-8">
            {/* Create New Resume Card */}
            <Link to="/templates">
              <motion.div
                whileHover={{ scale: 1.03, y: -6 }}
                className="spatial-glass rounded-3xl border-2 border-dashed border-[#4248f5]/60 hover:border-[#4248f5] transition-all cursor-pointer flex flex-col items-center justify-center shadow-xl"
                style={{ width: 300, minHeight: 360 }}
              >
                <div className="p-6 bg-[#4248f5] rounded-full mb-4 shadow-lg shadow-[#4248f5]/30">
                  <Plus className="w-12 h-12 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-700 dark:text-gray-100">Create New</h3>
                <p className="text-gray-500 dark:text-gray-400 mt-2">Start from a template</p>
              </motion.div>
            </Link>

            {/* Existing Resumes */}
            {resumes.map((resume, index) => {
              const meta = templateMeta(resume.templateId);
              return (
                <motion.div
                  key={resume._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(index * 0.06, 0.4) }}
                  whileHover={{ y: -8 }}
                  className="group spatial-glass rounded-3xl overflow-hidden border border-white/50 dark:border-white/10 hover:border-[#4248f5]/50 transition-all duration-300 shadow-xl"
                  style={{ width: 300 }}
                >
                  <div className="h-52 overflow-hidden bg-white relative border-b border-white/40 dark:border-white/10">
                    <TemplateThumb templateId={resume.templateId} data={resume} width={300} />
                    <span className={`absolute top-3 right-3 text-xs px-2.5 py-1 rounded-full font-medium ${meta.free ? 'bg-emerald-500 text-white' : 'bg-amber-500 text-white'}`}>
                      {meta.free ? 'Free' : meta.price}
                    </span>
                  </div>

                  <div className="p-5">
                    <h3 className="text-lg font-bold truncate">
                      {resume.personalInfo?.fullName || 'Untitled Resume'}
                    </h3>
                    <p className="text-gray-500 dark:text-gray-400 text-sm mb-4">
                      {meta.name} · {new Date(resume.updatedAt).toLocaleDateString()}
                    </p>

                    <div className="flex gap-2">
                      <Link to={`/editor/${resume._id}`} className="flex-1">
                        <motion.button
                          whileHover={{ scale: 1.04 }}
                          whileTap={{ scale: 0.96 }}
                          className="w-full py-2 bg-[#4248f5] hover:bg-[#353bd6] text-white rounded-xl font-semibold flex items-center justify-center gap-2 transition-colors shadow-md"
                        >
                          <Edit className="w-4 h-4" /> Edit
                        </motion.button>
                      </Link>

                      <motion.button
                        whileHover={{ scale: 1.04 }}
                        whileTap={{ scale: 0.96 }}
                        onClick={() => setSharingResume(resume)}
                        className="p-2 bg-[#4248f5]/10 text-[#4248f5] dark:text-[#4248f5] rounded-xl hover:bg-[#4248f5]/20 transition-colors"
                        title="Share Resume"
                      >
                        <Share2 className="w-5 h-5" />
                      </motion.button>

                      <motion.button
                        whileHover={{ scale: 1.04 }}
                        whileTap={{ scale: 0.96 }}
                        onClick={() => deleteResume(resume._id)}
                        className="p-2 bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 rounded-xl hover:bg-red-100 dark:hover:bg-red-500/20 transition-colors"
                      >
                        <Trash2 className="w-5 h-5" />
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Share Modal */}
        <AnimatePresence>
          {sharingResume && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
              onClick={() => setSharingResume(null)}
            >
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-md w-full shadow-2xl border border-[#4248f5]/20"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-bold flex items-center gap-2">
                    <Share2 className="w-5 h-5 text-[#4248f5]" /> Share Resume
                  </h3>
                  <button onClick={() => setSharingResume(null)} className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
                  {sharingResume.personalInfo?.fullName || 'Untitled Resume'}
                </p>

                {sharingResume.share?.published ? (
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <input
                        readOnly
                        value={`${window.location.origin}/r/${sharingResume.share.slug}`}
                        className="flex-1 px-3 py-2 rounded-xl input-surface text-sm border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800"
                      />
                      <button
                        onClick={() => copyShareLink(sharingResume.share.slug)}
                        className="p-2.5 bg-[#4248f5] hover:bg-[#353bd6] text-white rounded-xl transition-colors"
                        title="Copy Link"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                      <a
                        href={`${window.location.origin}/r/${sharingResume.share.slug}`}
                        target="_blank"
                        rel="noreferrer"
                        className="p-2.5 glass-effect rounded-xl text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800"
                        title="Open Link"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    </div>
                    <button
                      onClick={() => handleUnpublish(sharingResume._id)}
                      disabled={publishing}
                      className="w-full py-2.5 text-sm glass-effect rounded-xl text-red-600 dark:text-red-400 font-medium hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
                    >
                      Disable Public Link
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4 text-center">
                    <p className="text-sm text-gray-500">This resume is currently private. Publish it to get a public link.</p>
                    <button
                      onClick={() => handlePublish(sharingResume._id)}
                      disabled={publishing}
                      className="w-full py-3 bg-[#4248f5] hover:bg-[#353bd6] text-white rounded-xl font-semibold transition-colors disabled:opacity-50 shadow-md"
                    >
                      {publishing ? 'Publishing...' : 'Publish Public Link'}
                    </button>
                  </div>
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {!loading && resumes.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20"
          >
            <FileText className="w-24 h-24 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-gray-400 dark:text-gray-500 mb-2">No resumes yet</h3>
            <p className="text-gray-500 dark:text-gray-400 mb-6">Create your first resume to get started</p>
            <Link to="/templates">
              <motion.button
                whileHover={{ scale: 1.05 }}
                className="px-8 py-3 bg-[#4248f5] hover:bg-[#353bd6] text-white rounded-xl font-semibold transition-colors shadow-lg"
              >
                Browse Templates
              </motion.button>
            </Link>
          </motion.div>
        )}
      </div>
    </div>
  );
};




export default Dashboard;


