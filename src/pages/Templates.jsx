import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { Sparkles, LayoutTemplate, Eye, X, ArrowRight, FileText, Crown } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { categoryImage, CATEGORY_FALLBACK } from '../utils/categoryImages';
import { renderTemplate, TemplateThumb } from '../components/TemplatePreview';
import { sampleResume } from '../utils/sampleResume';
import Seo from '../components/Seo';

const freeTemplates = [
  { id: 'modern', name: 'Modern', description: 'Clean and contemporary design perfect for tech roles' },
  { id: 'professional', name: 'Professional', description: 'Traditional layout ideal for corporate positions' },
  { id: 'creative', name: 'Creative', description: 'Bold and artistic design for creative industries' },
];

const ExampleImage = ({ category, title }) => {
  const [failed, setFailed] = useState(false);
  const src = categoryImage(category);
  if (!src || failed) {
    return (
      <div className={`w-full h-full bg-gradient-to-br ${CATEGORY_FALLBACK} flex items-center justify-center`}>
        <FileText className="w-10 h-10 text-teal-700/40 dark:text-teal-300/40" />
      </div>
    );
  }
  return <img src={src} alt={`${title} resume`} onError={() => setFailed(true)} loading="lazy" className="w-full h-full object-cover" />;
};

const Templates = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [examples, setExamples] = useState([]);
  const [loadingEx, setLoadingEx] = useState(true);
  const [activeCat, setActiveCat] = useState('All');
  const [preview, setPreview] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get('/api/examples');
        setExamples(data);
      } catch (err) {
        // examples optional
      } finally {
        setLoadingEx(false);
      }
    })();
  }, []);

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') setPreview(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const cats = Array.from(new Set(examples.map((e) => e.category)));
  const categories = ['All', ...cats];
  const filtered = activeCat === 'All' ? examples : examples.filter((e) => e.category === activeCat);

  // Open the editor PRE-FILLED with the example — nothing is written to the DB until the
  // user reviews/edits (incl. uploading a photo) and clicks Save. (Same one-write behavior
  // as free templates.)
  const useExample = (ex) => {
    if (!user) {
      toast('Sign up free to use this example', { icon: '✨' });
      navigate('/register');
      return;
    }
    navigate(`/editor?example=${ex.id}`);
  };

  return (
    <div className="min-h-screen pb-24">
      <Seo title="Resume Templates" description="Browse free and premium resume templates — clean, ATS-friendly designs you can customize and export to PDF." path="/templates" />
      {/* Hero */}
      <div className="relative overflow-hidden pt-32 pb-12 px-6">
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute w-96 h-96 bg-teal-400/20 rounded-full blur-3xl -top-10 left-1/4 animate-float" />
          <div className="absolute w-80 h-80 bg-cyan-400/15 rounded-full blur-3xl top-10 right-1/4 animate-float" style={{ animationDelay: '2s' }} />
        </div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl mx-auto text-center">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-effect text-teal-600 dark:text-teal-400 text-sm font-medium mb-5">
            <Sparkles className="w-4 h-4" /> Free templates · {examples.length || ''} examples
          </span>
          <h1 className="text-5xl md:text-6xl font-bold mb-4 leading-tight">
            Pick a <span className="gradient-text">template</span>
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300">
            Start from a clean free template, or build from a real resume example for your role.
          </p>
        </motion.div>
      </div>

      <div className="max-w-7xl mx-auto px-6">
        {/* ---- Free templates ---- */}
        <section className="mb-8">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
            <h2 className="text-3xl font-bold flex items-center gap-3">
              <LayoutTemplate className="w-7 h-7 text-teal-600 dark:text-teal-400" /> Free templates
            </h2>
            <Link to="/pricing" className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-600 dark:text-teal-400 hover:text-teal-500">
              <Crown className="w-4 h-4" /> See premium designs <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="flex flex-wrap justify-center gap-8">
            {freeTemplates.map((template, index) => (
              <TemplateCard key={template.id} template={template} index={index} user={user} onPreview={() => setPreview({ templateId: template.id, title: template.name, category: 'Template', data: sampleResume })} />
            ))}
          </div>
        </section>

        {/* ---- Examples ---- */}
        <section className="mt-24">
          <h2 className="text-3xl font-bold mb-2 flex items-center gap-3">
            <FileText className="w-7 h-7 text-teal-600 dark:text-teal-400" /> Resume examples
          </h2>
          <p className="text-gray-600 dark:text-gray-300 mb-6">Real samples by role — preview, then build yours in a click.</p>

          {cats.length > 0 && (
            <div className="glass-effect rounded-2xl p-2 flex gap-2 overflow-x-auto mb-8">
              {categories.map((c) => (
                <button
                  key={c}
                  onClick={() => setActiveCat(c)}
                  className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors ${
                    activeCat === c ? 'bg-teal-600 text-white shadow-lg shadow-teal-500/20'
                      : 'text-gray-600 dark:text-gray-300 hover:bg-black/5 dark:hover:bg-white/10'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          )}

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {loadingEx
              ? Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="rounded-3xl overflow-hidden glass-effect animate-pulse">
                  <div className="h-44 bg-gray-200 dark:bg-white/10" />
                  <div className="p-4 h-16" />
                </div>
              ))
              : filtered.map((ex, index) => (
                <motion.div
                  key={ex.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(index * 0.05, 0.3) }}
                  whileHover={{ y: -6 }}
                  className="group rounded-3xl overflow-hidden glass-effect hover:shadow-2xl hover:shadow-teal-500/10 transition-shadow"
                >
                  <button onClick={() => setPreview(ex)} className="block w-full text-left relative h-44">
                    <ExampleImage category={ex.category} title={ex.title} />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/55 to-transparent" />
                    <span className="absolute bottom-3 left-4 right-4 text-white font-bold drop-shadow">{ex.title}</span>
                    <span className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <span className="px-3 py-1.5 bg-white/95 text-gray-900 rounded-lg text-sm font-medium flex items-center gap-1.5">
                        <Eye className="w-4 h-4" /> Preview
                      </span>
                    </span>
                  </button>
                  <div className="p-4 flex items-center justify-between gap-2">
                    <span className="text-xs px-2.5 py-1 rounded-full bg-teal-500/10 text-teal-700 dark:text-teal-300">{ex.category}</span>
                    <button onClick={() => useExample(ex)} className="text-sm font-semibold text-teal-600 dark:text-teal-400 hover:text-teal-500 flex items-center gap-1">
                      Use <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              ))}
          </div>
        </section>
      </div>

      {/* Preview modal */}
      {preview && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-start justify-center overflow-y-auto p-4 sm:p-8" onClick={() => setPreview(null)}>
          <motion.div initial={{ opacity: 0, y: 20, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} className="max-w-3xl w-full my-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-3 gap-3">
              <div>
                <h3 className="text-xl font-bold text-white">{preview.title}</h3>
                <p className="text-sm text-white/60">{preview.category} · sample resume</p>
              </div>
              <div className="flex items-center gap-2">
                {preview.data && preview.id && (
                  <button onClick={() => useExample(preview)} className="px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-xl text-sm font-medium flex items-center gap-2 transition-colors">
                    Use this sample <ArrowRight className="w-4 h-4" />
                  </button>
                )}
                {!preview.id && (
                  <Link to={user ? `/editor?template=${preview.templateId}` : `/register?next=${encodeURIComponent(`/editor?template=${preview.templateId}`)}`} className="px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-xl text-sm font-medium flex items-center gap-2 transition-colors">
                    Use template <ArrowRight className="w-4 h-4" />
                  </Link>
                )}
                <button onClick={() => setPreview(null)} className="p-2 bg-white/10 hover:bg-white/20 text-white rounded-xl transition-colors" title="Close (Esc)">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
              {renderTemplate(preview.templateId, preview.data)}
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

const TemplateCard = ({ template, index, user, onPreview }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: index * 0.1 }}
    whileHover={{ y: -8 }}
    className="group glass-effect rounded-3xl overflow-hidden"
    style={{ width: 300 }}
  >
    <button onClick={onPreview} className="block w-full relative">
      <TemplateThumb templateId={template.id} data={sampleResume} width={300} />
      <span className="absolute inset-0 flex items-center justify-center bg-black/0 group-hover:bg-black/20 opacity-0 group-hover:opacity-100 transition-all">
        <span className="px-3 py-1.5 bg-white/95 text-gray-900 rounded-lg text-sm font-medium flex items-center gap-1.5">
          <Eye className="w-4 h-4" /> Preview
        </span>
      </span>
      <span className="absolute top-3 left-3 text-xs px-2.5 py-1 rounded-full bg-white/90 text-gray-800 font-medium">Free</span>
    </button>
    <div className="p-5">
      <h3 className="text-xl font-bold mb-1">{template.name}</h3>
      <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">{template.description}</p>
      <Link to={user ? `/editor?template=${template.id}` : `/register?next=${encodeURIComponent(`/editor?template=${template.id}`)}`}>
        <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }} className="w-full py-2.5 bg-teal-600 hover:bg-teal-500 text-white rounded-xl font-semibold transition-colors">
          {user ? 'Use Template' : 'Sign up to use'}
        </motion.button>
      </Link>
    </div>
  </motion.div>
);

export default Templates;
