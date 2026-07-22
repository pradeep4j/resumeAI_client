import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MessageSquare, Sparkles, Lightbulb } from 'lucide-react';
import api from '../utils/api';
import toast from 'react-hot-toast';

const CAT_CLS = {
  Behavioral: 'bg-blue-500/15 text-blue-600 dark:text-blue-400',
  Technical: 'bg-teal-500/15 text-teal-600 dark:text-teal-400',
  'Role-specific': 'bg-purple-500/15 text-purple-600 dark:text-purple-400',
  Gap: 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
};

const inputClass =
  'w-full px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 input-surface';

const InterviewPrep = () => {
  const [resumes, setResumes] = useState([]);
  const [resumeId, setResumeId] = useState('');
  const [jd, setJd] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get('/api/resumes');
        setResumes(data);
        if (data.length) setResumeId(data[0]._id);
      } catch (error) {
        toast.error('Failed to load resumes', {
          style: { background: '#fee2e2', color: '#991b1b', border: '1px solid #f87171' }
        });
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const generate = async () => {
    const resume = resumes.find((r) => r._id === resumeId);
    if (!resume) { 
      toast.error('Select a resume first', {
        style: { background: '#fee2e2', color: '#991b1b', border: '1px solid #f87171' }
      }); 
      return; 
    }
    setGenerating(true);
    setResult(null);
    try {
      const { data } = await api.post('/api/interview/generate', { resume, jobDescription: jd });
      setResult(data);
    } catch (err) {
      const code = err.response?.data?.code;
      if (code === 'AI_NOT_CONFIGURED') {
        toast('✨ Interview prep goes live once the API key is added — coming soon!', { icon: '⏳' });
      } else if (code === 'AI_LIMIT_REACHED' || code === 'QUOTA_EXCEEDED') {
        // Free-plan AI cap hit — the global UpgradeModal opens via the api.js 402 interceptor.
      } else {
        toast.error(err.response?.data?.error || 'Failed to generate interview prep', {
          style: { background: '#fee2e2', color: '#991b1b', border: '1px solid #f87171' }
        });
      }
    } finally {
      setGenerating(false);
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
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-teal-600 rounded-xl">
              <MessageSquare className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-4xl font-bold gradient-text">Interview Prep</h1>
          </div>
          <p className="text-gray-600 dark:text-gray-300">
            Likely questions and STAR answer drafts grounded in your resume — never fabricated.
          </p>
        </motion.div>

        {resumes.length === 0 ? (
          <div className="glass-effect p-8 rounded-3xl text-center">
            <p className="text-gray-600 dark:text-gray-300 mb-4">Create a resume first to generate interview prep.</p>
            <Link to="/templates">
              <button className="px-6 py-3 bg-teal-600 hover:bg-teal-500 text-white rounded-xl font-semibold transition-colors">
                Browse templates
              </button>
            </Link>
          </div>
        ) : (
          <>
            {/* Controls */}
            <div className="glass-effect p-5 rounded-2xl mb-6">
              <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">Resume</label>
              <select value={resumeId} onChange={(e) => setResumeId(e.target.value)} className={`${inputClass} mb-3`}>
                {resumes.map((r) => <option key={r._id} value={r._id} className='text-black'>{resumeLabel(r)}</option>)}
              </select>

              <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">Job description (optional)</label>
              <textarea
                value={jd}
                onChange={(e) => setJd(e.target.value)}
                placeholder="Paste a job description to bias questions toward it…"
                className={`${inputClass} min-h-[90px] mb-3`}
              />

              <button
                onClick={generate}
                disabled={generating}
                className="px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-xl font-medium flex items-center gap-2 disabled:opacity-50 transition-colors"
              >
                <Sparkles className="w-4 h-4" /> {generating ? 'Generating…' : 'Generate questions'}
              </button>
            </div>

            {/* Results */}
            {result && (
              <div className="space-y-4">
                {(result.questions || []).map((q, i) => (
                  <div key={i} className="glass-effect p-5 rounded-2xl">
                    <div className="flex items-center gap-2 mb-2">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${CAT_CLS[q.category] || 'bg-gray-500/15 text-gray-600 dark:text-gray-300'}`}>
                        {q.category || 'Question'}
                      </span>
                    </div>
                    <p className="font-semibold mb-2">{q.question}</p>
                    {q.starAnswer && (
                      <p className="text-sm text-gray-700 dark:text-gray-200 whitespace-pre-wrap mb-2">{q.starAnswer}</p>
                    )}
                    {q.tip && (
                      <p className="text-xs text-gray-500 dark:text-gray-400 flex items-start gap-1">
                        <Lightbulb className="w-3.5 h-3.5 mt-0.5 shrink-0 text-amber-500" /> {q.tip}
                      </p>
                    )}
                  </div>
                ))}

                {result.gaps && result.gaps.length > 0 && (
                  <div className="glass-effect p-5 rounded-2xl">
                    <h3 className="font-bold mb-2 flex items-center gap-2">
                      <Lightbulb className="w-4 h-4 text-amber-500" /> Gaps to prepare for
                    </h3>
                    <ul className="list-disc list-inside text-sm text-gray-600 dark:text-gray-300 space-y-1">
                      {result.gaps.map((g, i) => <li key={i}>{g}</li>)}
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
