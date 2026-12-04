import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { Sparkles, LayoutTemplate, Eye, X, ArrowRight, FileText, Crown, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { categoryImage, CATEGORY_FALLBACK } from '../utils/categoryImages';
import { renderTemplate, TemplateThumb } from '../components/TemplatePreview';
import ScaledResumeFrame from '../components/ScaledResumeFrame';
import { sampleResume } from '../utils/sampleResume';
import Seo from '../components/Seo';

const freeTemplates = [
  { id: 'modern', name: 'Modern', badge: 'Most Popular', description: 'Clean single-column contemporary design perfect for tech roles' },
  { id: 'professional', name: 'Professional', badge: 'ATS Classic', description: 'Traditional serif layout ideal for corporate & leadership positions' },
  { id: 'creative', name: 'Creative', badge: 'Visual Accent', description: 'Bold modern card styling crafted for creative industries' },
];

const ExampleImage = ({ category, title }) => {
  const [failed, setFailed] = useState(false);
  const src = categoryImage(category);
  if (!src || failed) {
    return (
      <div className={`w-full h-full bg-gradient-to-br ${CATEGORY_FALLBACK} flex items-center justify-center`}>
        <FileText className="w-10 h-10 text-[#fc6203]/40" />
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={`${title} resume`}
      onError={() => setFailed(true)}
      loading="lazy"
      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
    />
  );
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
      } catch {
        // examples optional
      } finally {
        setLoadingEx(false);
      }
    })();
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setPreview(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const cats = Array.from(new Set(examples.map((e) => e.category)));
  const categories = ['All', ...cats];
  const filtered = activeCat === 'All' ? examples : examples.filter((e) => e.category === activeCat);

  const applyExample = (ex) => {
    if (!user) {
      toast('Sign up free to use this example', { icon: '✨' });
      navigate('/register');
      return;
    }
    navigate(`/editor?example=${ex.id}`);
  };

  return (
    <div className="min-h-screen pb-24">
      <Seo
        title="Resume Templates"
        description="Browse free and premium resume templates — clean, ATS-friendly designs you can customize and export to PDF."
        path="/templates"
      />

      {/* Hero */}
      <div className="relative overflow-hidden pt-28 sm:pt-32 pb-10 px-4 sm:px-6">
        <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none">
          <div className="absolute w-96 h-96 bg-[#fc6203]/20 rounded-full blur-[110px] -top-12 left-1/4 animate-aurora" />
          <div className="absolute w-80 h-80 bg-amber-400/15 rounded-full blur-[110px] top-12 right-1/4 animate-aurora-reverse" />
        </div>
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl mx-auto text-center">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full spatial-badge text-xs sm:text-sm font-semibold mb-5">
            <Sparkles className="w-4 h-4" /> 3 Free Forever · {examples.length || 'Role'} Examples
          </span>
          <h1 className="type-h1 text-slate-900 dark:text-white mb-4">
            Pick a <span className="gradient-text">template</span>
          </h1>
          <p className="type-lead text-slate-600 dark:text-slate-300">
            Start from a clean ATS-safe layout, or load a curated role resume in one click.
          </p>
        </motion.div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Free templates */}
        <section className="mb-16 sm:mb-20">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-7">
            <h2 className="type-h2 text-slate-900 dark:text-white flex items-center gap-2.5">
              <LayoutTemplate className="w-6 h-6 sm:w-7 sm:h-7 text-[#fc6203] dark:text-[#ff8538]" />
              <span>Free templates</span>
            </h2>
            <Link
              to="/pricing"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#fc6203] dark:text-[#ffa46b] hover:underline self-start sm:self-auto"
            >
              <Crown className="w-4 h-4 text-amber-500" /> See 4 premium designs <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {freeTemplates.map((template, index) => (
              <TemplateCard
                key={template.id}
                template={template}
                index={index}
                onPreview={() =>
                  setPreview({
                    templateId: template.id,
                    title: template.name,
                    category: 'Free Template',
                    data: sampleResume,
                  })
                }
              />
            ))}
          </div>
        </section>

        {/* Resume Examples */}
        <section>
          <div className="mb-6">
            <h2 className="type-h2 text-slate-900 dark:text-white mb-1.5 flex items-center gap-2.5">
              <FileText className="w-6 h-6 sm:w-7 sm:h-7 text-[#fc6203] dark:text-[#ff8538]" />
              <span>Resume examples</span>
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
              Real role samples — preview full A4 layout or clone straight into the editor.
            </p>
          </div>

          {cats.length > 0 && (
            <div className="spatial-glass rounded-2xl p-2 flex gap-1.5 overflow-x-auto no-scrollbar mb-8">
              {categories.map((c) => {
                const active = activeCat === c;
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setActiveCat(c)}
                    className={`relative px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${
                      active
                        ? 'text-white'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-white/10'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="templates-cat-pill"
                        transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                        className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#fc6203] to-orange-500 shadow-md shadow-[#fc6203]/25"
                      />
                    )}
                    <span className="relative z-10">{c}</span>
                  </button>
                );
              })}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {loadingEx
              ? Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="rounded-3xl overflow-hidden spatial-glass">
                    <div className="h-44 skeleton-shimmer" />
                    <div className="p-4 space-y-2">
                      <div className="h-4 w-2/3 rounded skeleton-shimmer" />
                      <div className="h-3 w-1/3 rounded skeleton-shimmer" />
                    </div>
                  </div>
                ))
              : filtered.map((ex, index) => (
                  <motion.div
                    key={ex.id}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(index * 0.04, 0.3) }}
                    className="group card-interactive rounded-3xl overflow-hidden"
                  >
                    <button type="button" onClick={() => setPreview(ex)} className="block w-full text-left relative h-44 overflow-hidden">
                      <ExampleImage category={ex.category} title={ex.title} />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#2b1a10]/85 via-[#2b1a10]/25 to-transparent" />
                      <span className="absolute bottom-3 left-4 right-4 text-white font-bold text-sm sm:text-base drop-shadow">
                        {ex.title}
                      </span>
                      <span className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-[#2b1a10]/30">
                        <span className="px-3.5 py-1.5 bg-white text-slate-900 rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-lg">
                          <Eye className="w-3.5 h-3.5" /> Preview
                        </span>
                      </span>
                    </button>
                    <div className="p-4 flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full spatial-badge truncate">
                        {ex.category}
                      </span>
                      <button
                        type="button"
                        onClick={() => applyExample(ex)}
                        className="text-xs sm:text-sm font-semibold text-[#fc6203] dark:text-[#ffa46b] hover:underline inline-flex items-center gap-1 shrink-0"
                      >
                        Use sample <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </motion.div>
                ))}
          </div>
        </section>
      </div>

      {/* Responsive Preview Modal */}
      <AnimatePresence>
        {preview && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[75] bg-[#140b06]/80 backdrop-blur-sm flex items-start justify-center overflow-y-auto p-3 sm:p-6 md:p-8"
            onClick={() => setPreview(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 18, scale: 0.97 }}
              className="max-w-3xl w-full my-2 sm:my-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-3 gap-3 bg-gradient-to-r from-[#73462a]/90 via-[#3b2214]/95 to-[#22130b]/95 border border-[#73462a]/60 rounded-2xl p-3.5 sm:px-5 text-white">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base sm:text-xl font-bold font-display">{preview.title}</h3>
                    <p className="text-xs text-slate-400">{preview.category} · A4 layout</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPreview(null)}
                    className="sm:hidden p-2 bg-white/10 hover:bg-white/20 text-white rounded-xl"
                    aria-label="Close preview"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {preview.data && preview.id && (
                    <button
                      type="button"
                      onClick={() => applyExample(preview)}
                      className="flex-1 sm:flex-initial btn-primary px-4 py-2 text-xs sm:text-sm"
                    >
                      Use this sample <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                  <Link
                    to={`/editor?template=${preview.templateId}`}
                    className="flex-1 sm:flex-initial btn-primary px-4 py-2 text-xs sm:text-sm"
                  >
                    Use template <ArrowRight className="w-4 h-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setPreview(null)}
                    className="hidden sm:inline-flex p-2 bg-white/10 hover:bg-white/20 text-white rounded-xl transition-colors"
                    title="Close (Esc)"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="rounded-2xl shadow-2xl overflow-hidden bg-white">
                <ScaledResumeFrame>
                  {renderTemplate(preview.templateId, preview.data)}
                </ScaledResumeFrame>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const TemplateCard = ({ template, index, onPreview }) => (
  <motion.div
    initial={{ opacity: 0, y: 18 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: index * 0.08 }}
    className="group card-interactive rounded-3xl overflow-hidden flex flex-col"
  >
    <button type="button" onClick={onPreview} className="block w-full relative border-b border-slate-200/80 dark:border-white/10">
      <TemplateThumb templateId={template.id} data={sampleResume} />
      <span className="absolute inset-0 flex items-center justify-center bg-[#2b1a10]/0 group-hover:bg-[#2b1a10]/30 opacity-0 group-hover:opacity-100 transition-all">
        <span className="px-3.5 py-2 bg-white text-slate-900 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-1.5 shadow-xl">
          <Eye className="w-4 h-4" /> Preview A4
        </span>
      </span>
      <span className="absolute top-3 left-3 text-[11px] px-2.5 py-1 rounded-full bg-emerald-500 text-white font-semibold shadow-sm inline-flex items-center gap-1">
        <CheckCircle2 className="w-3 h-3" /> Free
      </span>
      <span className="absolute top-3 right-3 text-[11px] px-2.5 py-1 rounded-full bg-gradient-to-r from-[#73462a] to-[#3b2214] border border-[#73462a]/60 text-white font-medium backdrop-blur-sm">
        {template.badge}
      </span>
    </button>
    <div className="p-5 flex-1 flex flex-col">
      <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mb-1">{template.name}</h3>
      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mb-5 flex-1 leading-relaxed">
        {template.description}
      </p>
      <Link to={`/editor?template=${template.id}`} className="btn-primary w-full py-2.5 text-sm">
        <span>Use Template</span>
        <ArrowRight className="w-4 h-4" />
      </Link>
    </div>
  </motion.div>
);

export default Templates;
