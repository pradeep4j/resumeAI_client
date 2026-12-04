import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Save, Plus, Trash2, Brain, FileDown, User, Sparkles, AlertCircle } from 'lucide-react';

import api from '../utils/api';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { compressImage } from '../utils/compressImage';
import TagSelectField from '../components/TagSelectField';

const BLANK = {
  experiences: { company: '', position: '', location: '', startDate: '', endDate: '', current: false, description: '', highlights: [] },
  education: { institution: '', degree: '', field: '', location: '', startDate: '', endDate: '', gpa: '' },
  skills: { category: '', items: [] },
  projects: { name: '', description: '', technologies: [], link: '', startDate: '', endDate: '', highlights: [] },
  certifications: { name: '', issuer: '', date: '', credentialId: '' },
  languages: { language: '', proficiency: '' },
  achievements: { title: '', detail: '', metric: '', date: '', tags: [] },
};

const EMPTY_MEMORY = {
  headline: '',
  summary: '',
  contact: { fullName: '', email: '', phone: '', location: '', website: '', linkedin: '', github: '', photo: '' },
  experiences: [],
  education: [],
  skills: [],
  projects: [],
  certifications: [],
  languages: [],
  achievements: [],
};

const SECTION_LINKS = [
  { id: 'sec-header-profile', label: 'Profile' },
  { id: 'sec-header-contact', label: 'Contact' },
  { id: 'sec-header-experiences', label: 'Experience' },
  { id: 'sec-header-education', label: 'Education' },
  { id: 'sec-header-skills', label: 'Skills' },
  { id: 'sec-header-projects', label: 'Projects' },
  { id: 'sec-header-certifications', label: 'Certs' },
  { id: 'sec-header-achievements', label: 'Achievements' },
  { id: 'sec-header-languages', label: 'Languages' },
];

const inputClass = 'w-full px-3.5 py-2.5 rounded-xl input-surface text-sm';

const Field = ({ label, error, id, ...props }) => (
  <div>
    {label && <label className="block text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1">{label}</label>}
    <input id={id} type="text" className={`${inputClass} ${error ? '!border-red-500 ring-2 ring-red-500/30' : ''}`} {...props} />
    {error && (
      <p className="text-xs text-red-500 mt-1 flex items-center gap-1 font-medium">
        <AlertCircle className="w-3.5 h-3.5 shrink-0 text-red-500" />
        {error}
      </p>
    )}
  </div>
);

const formatMinDate = (dateVal) => {
  if (!dateVal || typeof dateVal !== 'string') return undefined;
  const trimmed = dateVal.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
  if (/^\d{4}-\d{2}$/.test(trimmed)) return `${trimmed}-01`;
  return undefined;
};

const MonthField = ({ label, error, id, min, value, ...props }) => {
  const minISO = formatMinDate(min);
  const valISO = formatMinDate(value) || '';
  return (
    <div>
      {label && <label className="block text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1">{label}</label>}
      <input id={id} type="date" min={minISO} value={valISO} className={`${inputClass} ${error ? '!border-red-500 ring-2 ring-red-500/30' : ''}`} {...props} />
      {error && (
        <p className="text-xs text-red-500 mt-1 flex items-center gap-1 font-medium">
          <AlertCircle className="w-3.5 h-3.5 shrink-0 text-red-500" />
          {error}
        </p>
      )}
    </div>
  );
};

const SectionHeader = ({ title, hint, onAdd, error, sectionId }) => (
  <div className="mb-3.5 scroll-mt-28" id={sectionId}>
    <div className="flex items-center justify-between gap-2">
      <div>
        <h3 className="text-lg sm:text-xl font-bold font-display text-slate-900 dark:text-white">{title}</h3>
        {hint && <p className="text-xs text-slate-500 dark:text-slate-400">{hint}</p>}
      </div>
      {onAdd && (
        <button type="button" onClick={onAdd} className="btn-primary px-3 py-1.5 text-xs sm:text-sm shrink-0">
          <Plus className="w-4 h-4" /> Add
        </button>
      )}
    </div>
    {error && (
      <p className="text-xs text-red-500 mt-1.5 flex items-center gap-1 font-medium">
        <AlertCircle className="w-3.5 h-3.5 shrink-0 text-red-500" />
        {error}
      </p>
    )}
  </div>
);

const RemoveButton = ({ onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="text-red-600 dark:text-red-400 hover:bg-red-500/10 px-2.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 mt-1 transition-colors"
  >
    <Trash2 className="w-3.5 h-3.5" /> Remove
  </button>
);

const Card = ({ children }) => (
  <div className="mb-4 p-4 rounded-2xl bg-slate-50/90 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/[0.08] space-y-3">
    {children}
  </div>
);

const AiEnhance = ({ field, text, context, onAccept, hidden }) => {
  const [loading, setLoading] = useState(false);
  const [suggestion, setSuggestion] = useState(null);

  if (hidden) return null;

  const run = async () => {
    if (!text || !text.trim()) {
      toast.error('Write something first, then improve it with AI');
      return;
    }
    setLoading(true);
    setSuggestion(null);
    try {
      const { data } = await api.post('/api/ai/enhance', { field, text, context });
      setSuggestion(data.result);
    } catch (err) {
      const code = err.response?.data?.code;
      if (code === 'AI_NOT_CONFIGURED') {
        toast('✨ AI assistant goes live once the API key is added — coming soon!', { icon: '⏳' });
      } else if (code === 'AI_LIMIT_REACHED' || code === 'QUOTA_EXCEEDED') {
        // Global UpgradeModal opens via api.js 402 interceptor.
      } else {
        toast.error(err.response?.data?.error || 'AI request failed');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <button
        type="button"
        onClick={run}
        disabled={loading}
        className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-[#fc6203]/10 text-[#fc6203] dark:text-[#ffa46b] hover:bg-[#fc6203]/20 disabled:opacity-50 transition-colors mt-1"
      >
        <Sparkles className="w-3.5 h-3.5" />
        {loading ? 'Polishing with AI…' : 'Improve with AI'}
      </button>

      {suggestion && (
        <div className="mt-2.5 p-3.5 rounded-xl border border-[#fc6203]/30 bg-[#fc6203]/[0.06]">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#fc6203] dark:text-[#ffa46b] mb-1">
            AI suggestion
          </p>
          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 whitespace-pre-wrap leading-relaxed">
            {suggestion}
          </p>
          <div className="flex gap-2 mt-2.5">
            <button
              type="button"
              onClick={() => {
                onAccept(suggestion);
                setSuggestion(null);
                toast.success('Applied');
              }}
              className="btn-primary px-3 py-1.5 text-xs"
            >
              Accept
            </button>
            <button type="button" onClick={() => setSuggestion(null)} className="btn-secondary px-3 py-1.5 text-xs">
              Discard
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const CareerMemory = () => {
  const navigate = useNavigate();
  const [memory, setMemory] = useState(EMPTY_MEMORY);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [templateId, setTemplateId] = useState('modern');
  const { user } = useAuth();
  const [subscription, setSubscription] = useState(user?.subscription || null);
  const [fieldErrors, setFieldErrors] = useState({});

  const checkProStatus = (sub) => {
    if (!sub || sub.plan !== 'pro') return false;
    const notExpired = !sub.currentPeriodEnd || new Date(sub.currentPeriodEnd).getTime() > Date.now();
    const usable = ['ACTIVE', 'CANCELLED', 'PAST_DUE'].includes(sub.status);
    return notExpired && usable;
  };

  const isPro = checkProStatus(subscription || user?.subscription);

  useEffect(() => {
    let alive = true;
    api
      .get('/api/billing/me')
      .then(({ data }) => {
        if (alive && data?.subscription) setSubscription(data.subscription);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    fetchMemory();
  }, []);

  const fetchMemory = async () => {
    try {
      const { data } = await api.get('/api/career-memory');
      setMemory({
        ...EMPTY_MEMORY,
        ...data,
        contact: { ...EMPTY_MEMORY.contact, ...(data.contact || {}) },
      });
    } catch {
      toast.error('Failed to load career memory');
    } finally {
      setLoading(false);
    }
  };

  const updateTop = (field, value) => setMemory((m) => ({ ...m, [field]: value }));
  const updateContact = (field, value) =>
    setMemory((m) => ({ ...m, contact: { ...m.contact, [field]: value } }));

  const addItem = (section) => {
    setMemory((m) => ({ ...m, [section]: [...m[section], { ...BLANK[section] }] }));
    setFieldErrors((prev) => ({ ...prev, [`sec-${section}`]: null }));
  };

  const updateItem = (section, index, field, value) =>
    setMemory((m) => ({
      ...m,
      [section]: m[section].map((it, i) => (i === index ? { ...it, [field]: value } : it)),
    }));

  const removeItem = (section, index) =>
    setMemory((m) => ({ ...m, [section]: m[section].filter((_, i) => i !== index) }));

  const updateListField = (section, index, field, raw) =>
    updateItem(section, index, field, raw.split(',').map((s) => s.trim()));

  const updateLinesField = (section, index, field, raw) =>
    updateItem(section, index, field, raw.split('\n'));

  const isBlank = (val) => !val || typeof val !== 'string' || !val.trim();
  const hasDate = (val) => typeof val === 'string' && val.trim().length > 0;

  const validate = () => {
    const errs = {};

    if (isBlank(memory.headline)) {
      errs.headline = 'Headline / Role (e.g. Frontend, Fullstack) is required';
    }
    if (isBlank(memory.summary)) {
      errs.summary = 'Career Summary is required';
    }

    if (!memory.experiences || memory.experiences.length === 0) {
      errs['sec-experiences'] = 'At least one Experience entry is required';
    } else {
      memory.experiences.forEach((exp, index) => {
        if (isBlank(exp.company)) errs[`exp-${index}-company`] = 'Company is required';
        if (isBlank(exp.position)) errs[`exp-${index}-position`] = 'Position / Role is required';
        if (!hasDate(exp.startDate)) {
          errs[`exp-${index}-startDate`] = 'Start date is required';
        }
        if (!exp.current) {
          if (!hasDate(exp.endDate)) {
            errs[`exp-${index}-endDate`] = 'End date is required';
          } else if (hasDate(exp.startDate) && hasDate(exp.endDate)) {
            const s = formatMinDate(exp.startDate);
            const e = formatMinDate(exp.endDate);
            if (s && e && e < s) errs[`exp-${index}-endDate`] = 'End date must be after start date';
          }
        }
        if (isBlank(exp.description)) errs[`exp-${index}-description`] = 'Description is required';
      });
    }

    if (!memory.education || memory.education.length === 0) {
      errs['sec-education'] = 'At least one Education entry is required';
    } else {
      memory.education.forEach((edu, index) => {
        if (isBlank(edu.institution)) errs[`edu-${index}-institution`] = 'Institution is required';
        if (isBlank(edu.degree)) errs[`edu-${index}-degree`] = 'Degree is required';
        if (isBlank(edu.field)) errs[`edu-${index}-field`] = 'Field of study is required';
        if (!hasDate(edu.startDate)) errs[`edu-${index}-startDate`] = 'Start date is required';
        if (!hasDate(edu.endDate)) {
          errs[`edu-${index}-endDate`] = 'End date is required';
        } else if (hasDate(edu.startDate) && hasDate(edu.endDate)) {
          const s = formatMinDate(edu.startDate);
          const e = formatMinDate(edu.endDate);
          if (s && e && e < s) errs[`edu-${index}-endDate`] = 'End date must be after start date';
        }
      });
    }

    if (!memory.skills || memory.skills.length === 0) {
      errs['sec-skills'] = 'At least one Skill entry is required';
    } else {
      memory.skills.forEach((sk, index) => {
        if (isBlank(sk.category)) errs[`sk-${index}-category`] = 'Skill category is required';
        if (!sk.items || sk.items.length === 0) errs[`sk-${index}-items`] = 'At least one skill tag is required';
      });
    }

    if (!memory.projects || memory.projects.length === 0) {
      errs['sec-projects'] = 'At least one Project entry is required';
    } else {
      memory.projects.forEach((proj, index) => {
        if (isBlank(proj.name)) errs[`proj-${index}-name`] = 'Project name is required';
        if (isBlank(proj.description)) errs[`proj-${index}-description`] = 'Description is required';
        if (!proj.technologies || proj.technologies.length === 0) errs[`proj-${index}-tech`] = 'At least one technology tag is required';
        if (!hasDate(proj.startDate)) errs[`proj-${index}-startDate`] = 'Start date is required';
        if (!hasDate(proj.endDate)) {
          errs[`proj-${index}-endDate`] = 'End date is required';
        } else if (hasDate(proj.startDate) && hasDate(proj.endDate)) {
          const s = formatMinDate(proj.startDate);
          const e = formatMinDate(proj.endDate);
          if (s && e && e < s) errs[`proj-${index}-endDate`] = 'End date must be after start date';
        }
      });
    }

    setFieldErrors(errs);

    const errKeys = Object.keys(errs);
    if (errKeys.length > 0) {
      const firstKey = errKeys[0];
      const targetId =
        firstKey === 'headline'
          ? 'mem-headline'
          : firstKey === 'summary'
          ? 'mem-summary'
          : firstKey.startsWith('sec-')
          ? `sec-header-${firstKey.replace('sec-', '')}`
          : firstKey;
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setTimeout(() => {
          try {
            el.focus();
          } catch {
            // ignore non-focusable
          }
        }, 150);
      }
      return false;
    }
    return true;
  };

  const save = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      const { data } = await api.put('/api/career-memory', memory);
      setMemory({ ...EMPTY_MEMORY, ...data, contact: { ...EMPTY_MEMORY.contact, ...(data.contact || {}) } });
      toast.success('Career memory saved');
    } catch {
      toast.error('Failed to save career memory');
    } finally {
      setSaving(false);
    }
  };

  const generateResume = async () => {
    if (!validate()) return;
    if (!isPro) {
      toast.error('AI Resume Generation requires a Pro subscription');
      navigate('/pricing');
      return;
    }
    setGenerating(true);
    try {
      await api.put('/api/career-memory', memory);
      const { data } = await api.post('/api/career-memory/generate-resume', { templateId });
      toast.success('Resume generated from your career memory');
      navigate(`/editor/${data._id}`);
    } catch {
      toast.error('Failed to generate resume');
    } finally {
      setGenerating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-24 sm:pt-28 px-4 sm:px-6 pb-20">
        <div className="max-w-4xl mx-auto space-y-5">
          <div className="h-10 w-60 rounded-xl skeleton-shimmer" />
          <div className="h-16 rounded-2xl skeleton-shimmer" />
          <div className="h-96 rounded-3xl skeleton-shimmer" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 sm:pt-28 px-4 sm:px-6 pb-20">
      <div className="max-w-4xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2.5 bg-gradient-to-br from-[#fc6203] to-orange-500 rounded-2xl shadow-lg shadow-[#fc6203]/25">
              <Brain className="w-6 h-6 text-white" />
            </div>
            <h1 className="type-h1 gradient-text">Career Memory</h1>
          </div>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
            Your living career fact base. Record everything once, then generate truthful tailored resumes anytime.
          </p>
        </motion.div>

        {/* Responsive Toolbar */}
        <div className="spatial-glass p-4 rounded-2xl mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <label className="text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 shrink-0">
              Template
            </label>
            <select
              value={templateId}
              onChange={(e) => setTemplateId(e.target.value)}
              className="flex-1 sm:flex-initial px-3 py-2 rounded-xl input-surface text-sm"
            >
              <option value="modern">Modern</option>
              <option value="professional">Professional</option>
              <option value="creative">Creative</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button type="button" onClick={save} disabled={saving} className="btn-secondary flex-1 sm:flex-initial px-4 py-2 text-xs sm:text-sm">
              <Save className="w-4 h-4" /> {saving ? 'Saving…' : 'Save Memory'}
            </button>
            {isPro && (
              <button
                type="button"
                onClick={generateResume}
                disabled={generating}
                className="flex-1 sm:flex-initial px-4 py-2 text-white rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 shadow-lg shadow-amber-500/25 disabled:opacity-50"
              >
                <FileDown className="w-4 h-4" />
                <span>{generating ? 'Generating…' : 'Generate Resume'}</span>
                <span className="text-[10px] bg-white/25 px-1.5 py-0.5 rounded font-bold">PRO</span>
              </button>
            )}
          </div>
        </div>

        {/* Section Quick-Jump Pills */}
        <div className="spatial-glass rounded-2xl p-2 mb-6 flex gap-1.5 overflow-x-auto no-scrollbar">
          {SECTION_LINKS.map((sec) => (
            <button
              key={sec.id}
              type="button"
              onClick={() => document.getElementById(sec.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap text-slate-600 dark:text-slate-300 hover:bg-[#fc6203]/12 hover:text-[#fc6203] dark:hover:text-[#ffa46b] transition-colors"
            >
              {sec.label}
            </button>
          ))}
        </div>

        {/* Form */}
        <div className="spatial-glass p-4 sm:p-6 rounded-3xl space-y-8">
          {/* Profile */}
          <section id="sec-header-profile" className="scroll-mt-28">
            <h3 className="text-lg sm:text-xl font-bold font-display text-slate-900 dark:text-white mb-3">Profile</h3>
            <div className="space-y-3.5">
              <Field
                id="mem-headline"
                label="Headline / Role *"
                placeholder="Headline (e.g. Senior Frontend Engineer)"
                value={memory.headline}
                error={fieldErrors?.headline}
                onChange={(e) => {
                  updateTop('headline', e.target.value);
                  if (fieldErrors?.headline) setFieldErrors((prev) => ({ ...prev, headline: null }));
                }}
              />
              <div>
                <label className="block text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1">
                  Career Summary *
                </label>
                <textarea
                  id="mem-summary"
                  placeholder="Career summary / about you *"
                  value={memory.summary}
                  onChange={(e) => {
                    updateTop('summary', e.target.value);
                    if (fieldErrors?.summary) setFieldErrors((prev) => ({ ...prev, summary: null }));
                  }}
                  className={`${inputClass} min-h-[95px] ${fieldErrors?.summary ? '!border-red-500 ring-2 ring-red-500/30' : ''}`}
                />
                {fieldErrors?.summary && (
                  <p className="text-xs text-red-500 mt-1 flex items-center gap-1 font-medium">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0 text-red-500" />
                    {fieldErrors.summary}
                  </p>
                )}
              </div>

              <AiEnhance
                field="summary"
                text={memory.summary}
                context={memory.headline || ''}
                onAccept={(v) => updateTop('summary', v)}
                hidden={!isPro}
              />
            </div>
          </section>

          {/* Contact */}
          <section id="sec-header-contact" className="scroll-mt-28">
            <h3 className="text-lg sm:text-xl font-bold font-display text-slate-900 dark:text-white mb-3">Contact</h3>

            <div className="flex items-center gap-4 mb-4">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden bg-slate-100 dark:bg-white/10 border border-slate-200 dark:border-white/15 flex items-center justify-center shrink-0">
                {memory.contact.photo ? (
                  <img src={memory.contact.photo} alt="" className="w-full h-full object-cover" />
                ) : (
                  <User className="w-7 h-7 text-slate-400" />
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                <label className="btn-secondary px-3.5 py-2 text-xs sm:text-sm cursor-pointer">
                  {memory.contact.photo ? 'Change photo' : 'Upload photo'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      if (!file.type.startsWith('image/')) {
                        toast.error('Please choose an image file');
                        e.target.value = '';
                        return;
                      }
                      try {
                        const dataUrl = await compressImage(file);
                        updateContact('photo', dataUrl);
                      } catch {
                        toast.error('Could not process that image');
                      }
                      e.target.value = '';
                    }}
                  />
                </label>
                {memory.contact.photo && (
                  <button
                    type="button"
                    onClick={() => updateContact('photo', '')}
                    className="px-3 py-2 text-xs sm:text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-500/10 rounded-xl transition-colors"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>

            <div className="grid gap-3.5">
              <Field label="Full Name" placeholder="Full Name" value={memory.contact.fullName} onChange={(e) => updateContact('fullName', e.target.value)} />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <Field label="Email" type="email" placeholder="Email" value={memory.contact.email} onChange={(e) => updateContact('email', e.target.value)} />
                <Field label="Phone" placeholder="Phone" value={memory.contact.phone} onChange={(e) => updateContact('phone', e.target.value)} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <Field label="Location" placeholder="Location" value={memory.contact.location} onChange={(e) => updateContact('location', e.target.value)} />
                <Field label="Website" placeholder="Website" value={memory.contact.website} onChange={(e) => updateContact('website', e.target.value)} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <Field label="LinkedIn" placeholder="LinkedIn" value={memory.contact.linkedin} onChange={(e) => updateContact('linkedin', e.target.value)} />
                <Field label="GitHub" placeholder="GitHub" value={memory.contact.github} onChange={(e) => updateContact('github', e.target.value)} />
              </div>
            </div>
          </section>

          {/* Experience */}
          <section>
            <SectionHeader title="Experience *" onAdd={() => addItem('experiences')} error={fieldErrors?.['sec-experiences']} sectionId="sec-header-experiences" />
            {memory.experiences.map((exp, index) => (
              <Card key={index}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Field
                    id={`exp-${index}-company`}
                    label="Company *"
                    placeholder="Company *"
                    value={exp.company}
                    error={fieldErrors?.[`exp-${index}-company`]}
                    onChange={(e) => {
                      updateItem('experiences', index, 'company', e.target.value);
                      if (fieldErrors?.[`exp-${index}-company`]) setFieldErrors((prev) => ({ ...prev, [`exp-${index}-company`]: null }));
                    }}
                  />
                  <Field
                    id={`exp-${index}-position`}
                    label="Position / Role *"
                    placeholder="Position *"
                    value={exp.position}
                    error={fieldErrors?.[`exp-${index}-position`]}
                    onChange={(e) => {
                      updateItem('experiences', index, 'position', e.target.value);
                      if (fieldErrors?.[`exp-${index}-position`]) setFieldErrors((prev) => ({ ...prev, [`exp-${index}-position`]: null }));
                    }}
                  />
                </div>
                <Field label="Location" placeholder="Location" value={exp.location} onChange={(e) => updateItem('experiences', index, 'location', e.target.value)} />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <MonthField
                    id={`exp-${index}-startDate`}
                    label="Start Date *"
                    value={exp.startDate}
                    error={fieldErrors?.[`exp-${index}-startDate`]}
                    onChange={(e) => {
                      updateItem('experiences', index, 'startDate', e.target.value);
                      if (fieldErrors?.[`exp-${index}-startDate`]) setFieldErrors((prev) => ({ ...prev, [`exp-${index}-startDate`]: null }));
                    }}
                  />
                  <MonthField
                    id={`exp-${index}-endDate`}
                    label="End Date *"
                    value={exp.endDate}
                    min={exp.startDate}
                    disabled={exp.current}
                    error={fieldErrors?.[`exp-${index}-endDate`]}
                    onChange={(e) => {
                      updateItem('experiences', index, 'endDate', e.target.value);
                      if (fieldErrors?.[`exp-${index}-endDate`]) setFieldErrors((prev) => ({ ...prev, [`exp-${index}-endDate`]: null }));
                    }}
                  />
                </div>
                <label className="flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={!!exp.current}
                    onChange={(e) => {
                      updateItem('experiences', index, 'current', e.target.checked);
                      if (e.target.checked && fieldErrors?.[`exp-${index}-endDate`]) {
                        setFieldErrors((prev) => ({ ...prev, [`exp-${index}-endDate`]: null }));
                      }
                    }}
                  />
                  I currently work here
                </label>
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1">Description *</label>
                  <textarea
                    id={`exp-${index}-description`}
                    placeholder="Description *"
                    value={exp.description}
                    onChange={(e) => {
                      updateItem('experiences', index, 'description', e.target.value);
                      if (fieldErrors?.[`exp-${index}-description`]) setFieldErrors((prev) => ({ ...prev, [`exp-${index}-description`]: null }));
                    }}
                    className={`${inputClass} min-h-[70px] ${fieldErrors?.[`exp-${index}-description`] ? '!border-red-500 ring-2 ring-red-500/30' : ''}`}
                  />
                  {fieldErrors?.[`exp-${index}-description`] && (
                    <p className="text-xs text-red-500 mt-1 flex items-center gap-1 font-medium">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0 text-red-500" />
                      {fieldErrors[`exp-${index}-description`]}
                    </p>
                  )}
                </div>
                <textarea
                  placeholder="Highlights — one bullet per line"
                  value={(exp.highlights || []).join('\n')}
                  onChange={(e) => updateLinesField('experiences', index, 'highlights', e.target.value)}
                  className={`${inputClass} min-h-[65px]`}
                />
                <RemoveButton onClick={() => removeItem('experiences', index)} />
              </Card>
            ))}
          </section>

          {/* Education */}
          <section>
            <SectionHeader title="Education *" onAdd={() => addItem('education')} error={fieldErrors?.['sec-education']} sectionId="sec-header-education" />
            {memory.education.map((edu, index) => (
              <Card key={index}>
                <Field
                  id={`edu-${index}-institution`}
                  label="Institution *"
                  placeholder="Institution *"
                  value={edu.institution}
                  error={fieldErrors?.[`edu-${index}-institution`]}
                  onChange={(e) => {
                    updateItem('education', index, 'institution', e.target.value);
                    if (fieldErrors?.[`edu-${index}-institution`]) setFieldErrors((prev) => ({ ...prev, [`edu-${index}-institution`]: null }));
                  }}
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Field
                    id={`edu-${index}-degree`}
                    label="Degree *"
                    placeholder="Degree *"
                    value={edu.degree}
                    error={fieldErrors?.[`edu-${index}-degree`]}
                    onChange={(e) => {
                      updateItem('education', index, 'degree', e.target.value);
                      if (fieldErrors?.[`edu-${index}-degree`]) setFieldErrors((prev) => ({ ...prev, [`edu-${index}-degree`]: null }));
                    }}
                  />
                  <Field
                    id={`edu-${index}-field`}
                    label="Field of Study *"
                    placeholder="Field *"
                    value={edu.field}
                    error={fieldErrors?.[`edu-${index}-field`]}
                    onChange={(e) => {
                      updateItem('education', index, 'field', e.target.value);
                      if (fieldErrors?.[`edu-${index}-field`]) setFieldErrors((prev) => ({ ...prev, [`edu-${index}-field`]: null }));
                    }}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <MonthField
                    id={`edu-${index}-startDate`}
                    label="Start Date *"
                    value={edu.startDate}
                    error={fieldErrors?.[`edu-${index}-startDate`]}
                    onChange={(e) => {
                      updateItem('education', index, 'startDate', e.target.value);
                      if (fieldErrors?.[`edu-${index}-startDate`]) setFieldErrors((prev) => ({ ...prev, [`edu-${index}-startDate`]: null }));
                    }}
                  />
                  <MonthField
                    id={`edu-${index}-endDate`}
                    label="End Date *"
                    value={edu.endDate}
                    min={edu.startDate}
                    error={fieldErrors?.[`edu-${index}-endDate`]}
                    onChange={(e) => {
                      updateItem('education', index, 'endDate', e.target.value);
                      if (fieldErrors?.[`edu-${index}-endDate`]) setFieldErrors((prev) => ({ ...prev, [`edu-${index}-endDate`]: null }));
                    }}
                  />
                  <Field label="GPA (Optional)" placeholder="GPA (Optional)" value={edu.gpa} onChange={(e) => updateItem('education', index, 'gpa', e.target.value)} />
                </div>
                <RemoveButton onClick={() => removeItem('education', index)} />
              </Card>
            ))}
          </section>

          {/* Skills */}
          <section>
            <SectionHeader title="Skills *" onAdd={() => addItem('skills')} error={fieldErrors?.['sec-skills']} sectionId="sec-header-skills" />
            {memory.skills.map((skill, index) => (
              <Card key={index}>
                <Field
                  id={`sk-${index}-category`}
                  label="Skill Category *"
                  placeholder="Category (e.g. Frontend) *"
                  value={skill.category}
                  error={fieldErrors?.[`sk-${index}-category`]}
                  onChange={(e) => {
                    updateItem('skills', index, 'category', e.target.value);
                    if (fieldErrors?.[`sk-${index}-category`]) setFieldErrors((prev) => ({ ...prev, [`sk-${index}-category`]: null }));
                  }}
                />
                <TagSelectField
                  id={`sk-${index}-items`}
                  label="Skills (max 8) *"
                  items={skill.items}
                  max={8}
                  maxMessage="Maximum 8 skills allowed per category"
                  placeholder="Type a skill and press Enter..."
                  error={fieldErrors?.[`sk-${index}-items`]}
                  onChangeItems={(nextItems) => {
                    updateItem('skills', index, 'items', nextItems);
                    if (nextItems.length > 0 && fieldErrors?.[`sk-${index}-items`]) {
                      setFieldErrors((prev) => ({ ...prev, [`sk-${index}-items`]: null }));
                    }
                  }}
                />
                <RemoveButton onClick={() => removeItem('skills', index)} />
              </Card>
            ))}
          </section>

          {/* Projects */}
          <section>
            <SectionHeader title="Projects *" onAdd={() => addItem('projects')} error={fieldErrors?.['sec-projects']} sectionId="sec-header-projects" />
            {memory.projects.map((project, index) => (
              <Card key={index}>
                <Field
                  id={`proj-${index}-name`}
                  label="Project Name *"
                  placeholder="Project Name *"
                  value={project.name}
                  error={fieldErrors?.[`proj-${index}-name`]}
                  onChange={(e) => {
                    updateItem('projects', index, 'name', e.target.value);
                    if (fieldErrors?.[`proj-${index}-name`]) setFieldErrors((prev) => ({ ...prev, [`proj-${index}-name`]: null }));
                  }}
                />
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1">Description *</label>
                  <textarea
                    id={`proj-${index}-description`}
                    placeholder="Description *"
                    value={project.description}
                    onChange={(e) => {
                      updateItem('projects', index, 'description', e.target.value);
                      if (fieldErrors?.[`proj-${index}-description`]) setFieldErrors((prev) => ({ ...prev, [`proj-${index}-description`]: null }));
                    }}
                    className={`${inputClass} min-h-[70px] ${fieldErrors?.[`proj-${index}-description`] ? '!border-red-500 ring-2 ring-red-500/30' : ''}`}
                  />
                  {fieldErrors?.[`proj-${index}-description`] && (
                    <p className="text-xs text-red-500 mt-1 flex items-center gap-1 font-medium">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0 text-red-500" />
                      {fieldErrors[`proj-${index}-description`]}
                    </p>
                  )}
                </div>
                <TagSelectField
                  id={`proj-${index}-tech`}
                  label="Technologies (max 20) *"
                  items={project.technologies}
                  max={20}
                  maxMessage="Maximum 20 technologies allowed per project"
                  placeholder="Type a technology and press Enter..."
                  error={fieldErrors?.[`proj-${index}-tech`]}
                  onChangeItems={(nextTechs) => {
                    updateItem('projects', index, 'technologies', nextTechs);
                    if (nextTechs.length > 0 && fieldErrors?.[`proj-${index}-tech`]) {
                      setFieldErrors((prev) => ({ ...prev, [`proj-${index}-tech`]: null }));
                    }
                  }}
                />
                <Field label="Link" placeholder="Link" value={project.link} onChange={(e) => updateItem('projects', index, 'link', e.target.value)} />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <MonthField
                    id={`proj-${index}-startDate`}
                    label="Start Date *"
                    value={project.startDate}
                    error={fieldErrors?.[`proj-${index}-startDate`]}
                    onChange={(e) => {
                      updateItem('projects', index, 'startDate', e.target.value);
                      if (fieldErrors?.[`proj-${index}-startDate`]) setFieldErrors((prev) => ({ ...prev, [`proj-${index}-startDate`]: null }));
                    }}
                  />
                  <MonthField
                    id={`proj-${index}-endDate`}
                    label="End Date *"
                    value={project.endDate}
                    min={project.startDate}
                    error={fieldErrors?.[`proj-${index}-endDate`]}
                    onChange={(e) => {
                      updateItem('projects', index, 'endDate', e.target.value);
                      if (fieldErrors?.[`proj-${index}-endDate`]) setFieldErrors((prev) => ({ ...prev, [`proj-${index}-endDate`]: null }));
                    }}
                  />
                </div>
                <RemoveButton onClick={() => removeItem('projects', index)} />
              </Card>
            ))}
          </section>

          {/* Certifications */}
          <section>
            <SectionHeader title="Certifications" onAdd={() => addItem('certifications')} sectionId="sec-header-certifications" />
            {memory.certifications.map((cert, index) => (
              <Card key={index}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Field label="Name" placeholder="Name" value={cert.name} onChange={(e) => updateItem('certifications', index, 'name', e.target.value)} />
                  <Field label="Issuer" placeholder="Issuer" value={cert.issuer} onChange={(e) => updateItem('certifications', index, 'issuer', e.target.value)} />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <MonthField label="Date" value={cert.date} onChange={(e) => updateItem('certifications', index, 'date', e.target.value)} />
                  <Field label="Credential ID" placeholder="Credential ID" value={cert.credentialId} onChange={(e) => updateItem('certifications', index, 'credentialId', e.target.value)} />
                </div>
                <RemoveButton onClick={() => removeItem('certifications', index)} />
              </Card>
            ))}
          </section>

          {/* Achievements */}
          <section>
            <SectionHeader
              title="Achievements"
              hint="Your brag bank: measurable wins you can reuse in any resume."
              onAdd={() => addItem('achievements')}
              sectionId="sec-header-achievements"
            />
            {memory.achievements.map((a, index) => (
              <Card key={index}>
                <Field label="Title" placeholder="Title (e.g. Cut API latency)" value={a.title} onChange={(e) => updateItem('achievements', index, 'title', e.target.value)} />
                <textarea
                  placeholder="Detail — what you did and the context"
                  value={a.detail}
                  onChange={(e) => updateItem('achievements', index, 'detail', e.target.value)}
                  className={`${inputClass} min-h-[65px]`}
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Field label="Metric" placeholder="Metric (e.g. -40% p95)" value={a.metric} onChange={(e) => updateItem('achievements', index, 'metric', e.target.value)} />
                  <MonthField label="Date" value={a.date} onChange={(e) => updateItem('achievements', index, 'date', e.target.value)} />
                </div>
                <Field label="Tags" placeholder="Tags (comma separated)" value={(a.tags || []).join(', ')} onChange={(e) => updateListField('achievements', index, 'tags', e.target.value)} />
                <RemoveButton onClick={() => removeItem('achievements', index)} />
              </Card>
            ))}
          </section>

          {/* Languages */}
          <section>
            <SectionHeader title="Languages" onAdd={() => addItem('languages')} sectionId="sec-header-languages" />
            {memory.languages.map((lang, index) => (
              <Card key={index}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Field label="Language" placeholder="Language" value={lang.language} onChange={(e) => updateItem('languages', index, 'language', e.target.value)} />
                  <Field label="Proficiency" placeholder="Proficiency" value={lang.proficiency} onChange={(e) => updateItem('languages', index, 'proficiency', e.target.value)} />
                </div>
                <RemoveButton onClick={() => removeItem('languages', index)} />
              </Card>
            ))}
          </section>
        </div>
      </div>
    </div>
  );
};

export default CareerMemory;
