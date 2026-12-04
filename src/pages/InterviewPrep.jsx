import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, Sparkles, Lightbulb, ChevronDown, Copy, Check } from 'lucide-react';
import api from '../utils/api';
import toast from 'react-hot-toast';

const CAT_CLS = {
  Behavioral: 'bg-teal-500/15 text-teal-700 dark:text-teal-300 border-teal-500/20',
  Technical: 'bg-[#fc6203]/15 text-[#fc6203] dark:text-[#ffa46b] border-[#fc6203]/25',
  'Role-specific': 'bg-orange-500/15 text-orange-700 dark:text-orange-300 border-orange-500/20',
  Gap: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/20',
};

const InterviewPrep = () => {
  const [resumes, setResumes] = useState([]);
  const [resumeId, setResumeId] = useState('');
  const [jd, setJd] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [openIdx, setOpenIdx] = useState(0);
  const [copiedIdx, setCopiedIdx] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get('/api/resumes');
        setResumes(data);
        if (data.length) setResumeId(data[0]._id);
      } catch {
        toast.error('Failed to load resumes');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const generate = async () => {
    const resume = resumes.find((r) => r._id === resumeId);
    if (!resume) {
      toast.error('Select a resume first');
      return;
    }
    setGenerating(true);
    setResult(null);
    try {
      const { data } = await api.post('/api/interview/generate', { resume, jobDescription: jd });
      setResult(data);
      setOpenIdx(0);
    } catch (err) {
      const code = err.response?.data?.code;
      if (code === 'AI_NOT_CONFIGURED') {
        toast('✨ Interview prep goes live once the API key is added — coming soon!', { icon: '⏳' });
      } else if (code === 'AI_LIMIT_REACHED' || code === 'QUOTA_EXCEEDED') {
        // Global UpgradeModal opens via api.js 402 interceptor.
      } else {
        toast.error(err.response?.data?.error || 'Failed to generate interview prep');
      }
    } finally {
      setGenerating(false);
    }
  };

  const copyAnswer = async (text, idx) => {
    try {
      await navigator.clipboard?.writeText(text);
      setCopiedIdx(idx);
      toast.success('Copied STAR answer');
      setTimeout(() => setCopiedIdx(null), 1500);
    } catch {
      toast.error('Could not copy');
    }
  };

  const resumeLabel = (r) => `${r.personalInfo?.fullName || 'Untitled'} · ${r.templateId}`;

  if (loading) {
    return (
      <div className="min-h-screen pt-24 sm:pt-28 px-4 sm:px-6 pb-20">
        <div className="max-w-3xl mx-auto space-y-4">
          <div className="h-10 w-60 rounded-xl skeleton-shimmer" />
          <div className="h-56 rounded-3xl skeleton-shimmer" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 sm:pt-28 px-4 sm:px-6 pb-20">
      <div className="max-w-3xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2.5 bg-gradient-to-br from-[#fc6203] to-orange-500 rounded-2xl shadow-lg shadow-[#fc6203]/25">
              <MessageSquare className="w-6 h-6 text-white" />
            </div>
            <h1 className="type-h1 gradient-text">Interview Prep</h1>
          </div>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
            Likely interview questions and STAR answer drafts grounded strictly in your resume and Career Memory.
          </p>
        </motion.div>

        {resumes.length === 0 ? (
          <div className="spatial-glass p-8 rounded-3xl text-center">
            <p className="text-slate-600 dark:text-slate-300 mb-4 text-sm sm:text-base">
              Create a resume first to generate tailored interview prep.
            </p>
            <Link to="/templates" className="btn-primary px-6 py-3 text-sm">
              Browse templates
            </Link>
          </div>
        ) : (
          <>
            {/* Controls */}
            <div className="spatial-glass p-5 sm:p-6 rounded-3xl mb-6 space-y-4">
              <div>
                <label className="block text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                  Target Resume
                </label>
                <select
                  value={resumeId}
                  onChange={(e) => setResumeId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl input-surface text-sm"
                >
                  {resumes.map((r) => (
                    <option key={r._id} value={r._id}>{resumeLabel(r)}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                  Job description (optional)
                </label>
                <textarea
                  value={jd}
                  onChange={(e) => setJd(e.target.value)}
                  placeholder="Paste a job description to focus questions on specific skills and gaps…"
                  className="w-full px-3.5 py-2.5 rounded-xl input-surface text-sm min-h-[100px]"
                />
              </div>

              <button type="button" onClick={generate} disabled={generating} className="btn-primary px-5 py-2.5 text-sm w-full sm:w-auto">
                <Sparkles className="w-4 h-4" /> {generating ? 'Generating questions…' : 'Generate questions'}
              </button>
            </div>

            {/* Generating skeleton */}
            {generating && (
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="spatial-glass p-5 rounded-2xl space-y-2.5">
                    <div className="h-4 w-24 rounded-full skeleton-shimmer" />
                    <div className="h-5 w-4/5 rounded skeleton-shimmer" />
                    <div className="h-14 w-full rounded-xl skeleton-shimmer" />
                  </div>
                ))}
              </div>
            )}

            {/* Results */}
            {result && !generating && (
              <div className="space-y-3">
                {(result.questions || []).map((q, i) => {
                  const isOpen = openIdx === i;
                  return (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.04 }}
                      className="spatial-glass rounded-2xl overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenIdx(isOpen ? null : i)}
                        className="w-full text-left p-5 flex items-start justify-between gap-3"
                      >
                        <div className="space-y-1.5">
                          <span
                            className={`inline-block text-[11px] px-2.5 py-0.5 rounded-full font-semibold border ${
                              CAT_CLS[q.category] || 'bg-slate-500/15 text-slate-600 dark:text-slate-300 border-slate-500/20'
                            }`}
                          >
                            {q.category || 'Question'}
                          </span>
                          <p className="font-bold text-sm sm:text-base text-slate-900 dark:text-white leading-snug">
                            {q.question}
                          </p>
                        </div>
                        <ChevronDown
                          className={`w-4 h-4 shrink-0 mt-1 text-[#fc6203] dark:text-[#ff8538] transition-transform ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>

                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="overflow-hidden"
                          >
                            <div className="px-5 pb-5 border-t border-slate-200/70 dark:border-white/[0.07] pt-3.5 space-y-3">
                              {q.starAnswer && (
                                <div className="p-3.5 rounded-xl bg-slate-50/90 dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/[0.08]">
                                  <div className="flex items-center justify-between gap-2 mb-1.5">
                                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#fc6203] dark:text-[#ffa46b]">
                                      STAR Answer Draft
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => copyAnswer(q.starAnswer, i)}
                                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-[#fc6203] dark:text-slate-400 dark:hover:text-[#ffa46b]"
                                    >
                                      {copiedIdx === i ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                                      {copiedIdx === i ? 'Copied' : 'Copy'}
                                    </button>
                                  </div>
                                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 whitespace-pre-wrap leading-relaxed">
                                    {q.starAnswer}
                                  </p>
                                </div>
                              )}
                              {q.tip && (
                                <p className="text-xs text-slate-600 dark:text-slate-300 flex items-start gap-2">
                                  <Lightbulb className="w-4 h-4 mt-0.5 shrink-0 text-amber-500" />
                                  <span>{q.tip}</span>
                                </p>
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  );
                })}

                {result.gaps && result.gaps.length > 0 && (
                  <div className="spatial-glass p-5 rounded-2xl border-amber-500/25">
                    <h3 className="font-bold text-slate-900 dark:text-white mb-2.5 flex items-center gap-2 text-sm sm:text-base">
                      <Lightbulb className="w-4 h-4 text-amber-500" /> Gaps to prepare for
                    </h3>
                    <ul className="list-disc list-inside text-xs sm:text-sm text-slate-600 dark:text-slate-300 space-y-1.5">
                      {result.gaps.map((g, i) => (
                        <li key={i}>{g}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default InterviewPrep;
