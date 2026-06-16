import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus, FileText, Trash2, Edit } from 'lucide-react';
import api from '../utils/api';
import toast from 'react-hot-toast';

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

        {loading ? (
          <div className="text-center py-20">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600 dark:border-teal-400"></div>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Create New Resume Card */}
            <Link to="/templates">
              <motion.div
                whileHover={{ scale: 1.05, y: -10 }}
                className="glass-effect p-12 rounded-3xl border-2 border-dashed border-teal-400/60 hover:border-teal-500 transition-all cursor-pointer h-full flex flex-col items-center justify-center"
              >
                <div className="p-6 bg-teal-600 rounded-full mb-4">
                  <Plus className="w-12 h-12 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-700 dark:text-gray-100">Create New Resume</h3>
                <p className="text-gray-500 dark:text-gray-400 mt-2">Start from a template</p>
              </motion.div>
            </Link>

            {/* Existing Resumes */}
            {resumes.map((resume, index) => (
              <motion.div
                key={resume._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -10 }}
                className="glass-effect rounded-3xl overflow-hidden group"
              >
                <div className="h-48 bg-teal-500/15 dark:bg-teal-500/10 backdrop-blur-sm flex items-center justify-center relative">
                  <FileText className="w-20 h-20 text-teal-600/40 dark:text-teal-400/40" />
                  <div className="absolute top-4 right-4 glass-effect px-3 py-1 rounded-full text-gray-700 dark:text-gray-200 text-sm">
                    {resume.templateId}
                  </div>
                </div>

                <div className="p-6">
                  <h3 className="text-xl font-bold mb-2">
                    {resume.personalInfo?.fullName || 'Untitled Resume'}
                  </h3>
                  <p className="text-gray-500 dark:text-gray-400 text-sm mb-4">
                    Updated {new Date(resume.updatedAt).toLocaleDateString()}
                  </p>

                  <div className="flex gap-2">
                    <Link to={`/editor/${resume._id}`} className="flex-1">
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="w-full py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-xl font-semibold flex items-center justify-center gap-2 transition-colors"
                      >
                        <Edit className="w-4 h-4" />
                        Edit
                      </motion.button>
                    </Link>

                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => deleteResume(resume._id)}
                      className="p-2 bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 rounded-xl hover:bg-red-100 dark:hover:bg-red-500/20 transition-colors"
                    >
                      <Trash2 className="w-5 h-5" />
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            ))}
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
