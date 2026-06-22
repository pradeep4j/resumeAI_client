import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus, FileText, Trash2, Edit } from 'lucide-react';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { TemplateThumb } from '../components/TemplatePreview';
import { templateMeta } from '../utils/templateMeta';
import PlanStatusCard from '../components/PlanStatusCard';

const Dashboard = () => {
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);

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

  return (
    <div className="min-h-screen pt-32 px-6 pb-20">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <h1 className="text-5xl font-bold mb-4 gradient-text">
            My Resumes
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300">
            Manage and create your professional resumes
          </p>
        </motion.div>

        <PlanStatusCard />

        {loading ? (
          <div className="text-center py-20">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600 dark:border-teal-400"></div>
          </div>
        ) : (
          <div className="flex flex-wrap justify-center gap-8">
            {/* Create New Resume Card */}
            <Link to="/templates">
              <motion.div
                whileHover={{ scale: 1.03, y: -6 }}
                className="glass-effect rounded-3xl border-2 border-dashed border-teal-400/60 hover:border-teal-500 transition-all cursor-pointer flex flex-col items-center justify-center"
                style={{ width: 300, minHeight: 360 }}
              >
                <div className="p-6 bg-teal-600 rounded-full mb-4">
                  <Plus className="w-12 h-12 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-700 dark:text-gray-100">Create New</h3>
                <p className="text-gray-500 dark:text-gray-400 mt-2">Start from a template</p>
              </motion.div>
            </Link>

            {/* Existing Resumes — live preview (with photo) + Free/price badge */}
            {resumes.map((resume, index) => {
              const meta = templateMeta(resume.templateId);
              return (
                <motion.div
                  key={resume._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(index * 0.06, 0.4) }}
                  whileHover={{ y: -8 }}
                  className="group glass-effect rounded-3xl overflow-hidden"
                  style={{ width: 300 }}
                >
                  <div className="h-52 overflow-hidden bg-white relative border-b border-white/40 dark:border-white/10">
                    <TemplateThumb templateId={resume.templateId} data={resume} width={300} />
                    <span className={`absolute top-3 right-3 text-xs px-2.5 py-1 rounded-full font-medium ${meta.free ? 'bg-green-500 text-white' : 'bg-amber-500 text-white'}`}>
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
                          className="w-full py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-xl font-semibold flex items-center justify-center gap-2 transition-colors"
                        >
                          <Edit className="w-4 h-4" /> Edit
                        </motion.button>
                      </Link>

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
                className="px-8 py-3 bg-teal-600 hover:bg-teal-500 text-white rounded-xl font-semibold transition-colors"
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
