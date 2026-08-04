import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Save, Plus, Trash2, Brain, FileDown, User, Sparkles, AlertCircle } from 'lucide-react';

import api from '../utils/api';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { compressImage } from '../utils/compressImage';
import CreatableSelect from 'react-select/creatable';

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

const inputClass =
  'w-full px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4248f5] input-surface';

const Field = ({ label, error, id, ...props }) => (
  <div>
    {label && <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">{label}</label>}
    <input id={id} type="text" className={`${inputClass} ${error ? 'border-red-500 ring-2 ring-red-500/50' : ''}`} {...props} />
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
      {label && <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">{label}</label>}
      <input id={id} type="date" min={minISO} value={valISO} className={`${inputClass} ${error ? 'border-red-500 ring-2 ring-red-500/50' : ''}`} {...props} />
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
  <div className="mb-3" id={sectionId}>
    <div className="flex items-center justify-between">
      <div>
        <h3 className="text-xl font-bold">{title}</h3>
        {hint && <p className="text-xs text-gray-500 dark:text-gray-400">{hint}</p>}
      </div>
      {onAdd && (
        <button
          type="button"
          onClick={onAdd}
          className="px-3 py-2 bg-[#4248f5] hover:bg-[#353bd6] text-white rounded-xl text-sm font-medium flex items-center gap-1 transition-colors cursor-pointer"
        >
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
  <button onClick={onClick} className="text-red-600 dark:text-red-400 text-sm font-medium flex items-center gap-1 mt-1">
    <Trash2 className="w-4 h-4" /> Remove
  </button>
);

const Card = ({ children }) => (
  <div className="mb-4 p-4 bg-white/50 dark:bg-white/5 border border-white/40 dark:border-white/10 rounded-xl space-y-2">{children}  </div>
);

// "Improve with AI" — grounded rewrite of a single field. Degrades gracefully until the
// AI key is configured server-side (shows a friendly "coming soon" message).
const AiEnhance = ({ field, text, context, onAccept, hidden }) => {
  if (hidden) return null;
  
  const [loading, setLoading] = useState(false);
  const [suggestion, setSuggestion] = useState(null);

  const run = async () => {
    if (!text || !text.trim()) {
      toast.error('Write something first, then improve it with AI', {
        style: { background: '#fee2e2', color: '#991b1b', border: '1px solid #f87171' }
      });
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
        // Free-plan AI cap hit — the global UpgradeModal opens via the api.js 402 interceptor.
      } else {
        toast.error(err.response?.data?.error || 'AI request failed', {
          style: { background: '#fee2e2', color: '#991b1b', border: '1px solid #f87171' }
        });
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
        className="inline-flex items-center gap-1 text-xs font-semibold text-[#4248f5] dark:text-[#4248f5] hover:text-[#4248f5] disabled:opacity-50 transition-colors mt-2"
      >
        <Sparkles className="w-3.5 h-3.5" />
        {loading ? 'Thinking…' : 'Improve with AI'}
      </button>

      {suggestion && (
        <div className="mt-2 p-3 rounded-lg border border-[#4248f5]/30 bg-[#4248f5]/5">
          <p className="text-xs font-semibold text-[#4248f5] dark:text-[#4248f5] mb-1">AI suggestion</p>
          <p className="text-sm text-gray-700 dark:text-gray-200 whitespace-pre-wrap">{suggestion}</p>
          <div className="flex gap-2 mt-2">
            <button
              type="button"
              onClick={() => { onAccept(suggestion); setSuggestion(null); toast.success('Applied', { style: { background: '#dcfce3', color: '#166534', border: '1px solid #4ade80' } }); }}
              className="px-3 py-1 text-xs bg-[#4248f5] hover:bg-[#4248f5] text-white rounded-md transition-colors"
            >
              Accept
            </button>
            <button
              type="button"
              onClick={() => setSuggestion(null)}
              className="px-3 py-1 text-xs glass-effect rounded-md text-gray-700 dark:text-gray-200"
            >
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

  const checkProStatus = (sub) => {
    if (!sub || sub.plan !== 'pro') return false;
    const notExpired = !sub.currentPeriodEnd || new Date(sub.currentPeriodEnd).getTime() > Date.now();
    const usable = ['ACTIVE', 'CANCELLED', 'PAST_DUE'].includes(sub.status);
    return notExpired && usable;
  };

  const isPro = checkProStatus(subscription || user?.subscription);

  useEffect(() => {
    let alive = true;
    api.get('/api/billing/me')
      .then(({ data }) => { if (alive && data?.subscription) setSubscription(data.subscription); })
      .catch(() => {});
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    fetchMemory();
  }, []);

  const fetchMemory = async () => {
    try {
      const { data } = await api.get('/api/career-memory');
      // Merge into the empty shape so all sections/fields exist even on a fresh record.
      setMemory({
        ...EMPTY_MEMORY,
        ...data,
        contact: { ...EMPTY_MEMORY.contact, ...(data.contact || {}) },
      });
    } catch (error) {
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

  const [fieldErrors, setFieldErrors] = useState({});


  const isBlank = (val) => !val || typeof val !== 'string' || !val.trim();
  const str = (val) => (typeof val === 'string' ? val.trim() : '');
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
            if (s && e && e < s) {
              errs[`exp-${index}-endDate`] = 'End date must be after start date';
            }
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
        if (!hasDate(edu.startDate)) {
          errs[`edu-${index}-startDate`] = 'Start date is required';
        }
        if (!hasDate(edu.endDate)) {
          errs[`edu-${index}-endDate`] = 'End date is required';
        } else if (hasDate(edu.startDate) && hasDate(edu.endDate)) {
          const s = formatMinDate(edu.startDate);
          const e = formatMinDate(edu.endDate);
          if (s && e && e < s) {
            errs[`edu-${index}-endDate`] = 'End date must be after start date';
          }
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
        if (!hasDate(proj.startDate)) {
          errs[`proj-${index}-startDate`] = 'Start date is required';
        }
        if (!hasDate(proj.endDate)) {
          errs[`proj-${index}-endDate`] = 'End date is required';
        } else if (hasDate(proj.startDate) && hasDate(proj.endDate)) {
          const s = formatMinDate(proj.startDate);
          const e = formatMinDate(proj.endDate);
          if (s && e && e < s) {
            errs[`proj-${index}-endDate`] = 'End date must be after start date';
          }
        }
      });
    }




    setFieldErrors(errs);

    const errKeys = Object.keys(errs);
    if (errKeys.length > 0) {
      const firstKey = errKeys[0];
      const targetId = firstKey === 'headline' ? 'mem-headline'
        : firstKey === 'summary' ? 'mem-summary'
        : firstKey.startsWith('sec-') ? `sec-header-${firstKey.replace('sec-', '')}`
        : firstKey;
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setTimeout(() => {
          try { el.focus(); } catch (e) {}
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
      toast.success('Career memory saved', {
        style: { background: '#dcfce3', color: '#166534', border: '1px solid #4ade80' }
      });
    } catch (error) {
      toast.error('Failed to save career memory', {
        style: { background: '#fee2e2', color: '#991b1b', border: '1px solid #f87171' }
      });
    } finally {
      setSaving(false);
    }
  };

  const generateResume = async () => {
    if (!validate()) return;
    if (!isPro) {
      toast.error('AI Resume Generation requires a Pro subscription', {
        style: { background: '#fee2e2', color: '#991b1b', border: '1px solid #f87171' }
      });
      navigate('/pricing');
      return;
    }
    setGenerating(true);
    try {
      await api.put('/api/career-memory', memory); // persist latest before generating
      const { data } = await api.post('/api/career-memory/generate-resume', { templateId });
      toast.success('Resume generated from your career memory', {
        style: { background: '#dcfce3', color: '#166534', border: '1px solid #4ade80' }
      });
      navigate(`/editor/${data._id}`);
    } catch (error) {
      toast.error('Failed to generate resume', {
        style: { background: '#fee2e2', color: '#991b1b', border: '1px solid #f87171' }
      });
    } finally {
      setGenerating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-[#4248f5]"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-28 px-6 pb-20">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-[#4248f5] rounded-xl">
              <Brain className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-4xl font-bold gradient-text">Career Memory</h1>
          </div>
          <p className="text-gray-600 dark:text-gray-300">
            Your living career fact base. Keep it up to date, then generate tailored resumes
            from it anytime. Everything stays truthful — resumes are built from what you record here.
          </p>
        </motion.div>

        {/* Toolbar */}
        <div className="glass-effect p-4 rounded-2xl mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <label className="text-sm text-gray-600 dark:text-gray-300">Template</label>
            <select
              value={templateId}
              onChange={(e) => setTemplateId(e.target.value)}
              className="px-3 py-2 rounded-lg input-surface focus:outline-none focus:ring-2 focus:ring-[#4248f5]"
            >
              <option value="modern" className='text-black'>Modern</option>
              <option value="professional" className='text-black'>Professional</option>
              <option value="creative" className='text-black'>Creative</option>
            </select>
          </div>
          <div className="flex items-center gap-3">
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              onClick={save}
              disabled={saving}
              className="px-4 py-2 glass-effect rounded-xl font-medium flex items-center gap-2 disabled:opacity-50"
            >
              <Save className="w-4 h-4" /> {saving ? 'Saving…' : 'Save'}
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              onClick={generateResume}
              disabled={generating}
              className={`px-4 py-2 text-white rounded-xl font-medium flex items-center gap-2 transition-colors bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 disabled:opacity-50`}
            >
              <FileDown className="w-4 h-4" /> 
              {generating ? 'Generating…' : 'Generate Resume'}
              <span className="text-xs bg-white/20 px-1.5 py-0.5 rounded-md ml-1">PRO</span>
            </motion.button>
          </div>
        </div>

        {/* Form */}
        <div className="glass-effect p-6 rounded-3xl space-y-8">
          {/* Profile */}
          <section>
            <h3 className="text-xl font-bold mb-3">Profile</h3>
            <div className="space-y-3">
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
                <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">Career Summary *</label>
                <textarea
                  id="mem-summary"
                  placeholder="Career summary / about you *"
                  value={memory.summary}
                  onChange={(e) => {
                    updateTop('summary', e.target.value);
                    if (fieldErrors?.summary) setFieldErrors((prev) => ({ ...prev, summary: null }));
                  }}
                  className={`${inputClass} min-h-[90px] ${fieldErrors?.summary ? 'border-red-500 ring-2 ring-red-500/50' : ''}`}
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
          <section>
            <h3 className="text-xl font-bold mb-3">Contact</h3>

            {/* Profile photo */}
            <div className="flex items-center gap-4 mb-4">
              <div className="w-20 h-20 rounded-full overflow-hidden bg-white/50 dark:bg-white/10 border border-white/40 dark:border-white/10 flex items-center justify-center shrink-0">
                {memory.contact.photo
                  ? <img src={memory.contact.photo} alt="" className="w-full h-full object-cover" />
                  : <User className="w-8 h-8 text-gray-400" />}
              </div>
              <div className="flex flex-wrap gap-2">
                <label className="px-3 py-2 text-sm glass-effect rounded-lg cursor-pointer hover:bg-white/70 dark:hover:bg-white/10 transition-colors">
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
                      } catch (err) {
                        toast.error('Could not process that image');
                      }
                      e.target.value = '';
                    }}
                  />
                </label>
                {memory.contact.photo && (
                  <button type="button" onClick={() => updateContact('photo', '')} className="px-3 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-colors">
                    Remove
                  </button>
                )}
              </div>
            </div>

            <div className="grid gap-3">
              <Field placeholder="Full Name" value={memory.contact.fullName} onChange={(e) => updateContact('fullName', e.target.value)} />
              <div className="grid grid-cols-2 gap-3">
                <Field type="email" placeholder="Email" value={memory.contact.email} onChange={(e) => updateContact('email', e.target.value)} />
                <Field placeholder="Phone" value={memory.contact.phone} onChange={(e) => updateContact('phone', e.target.value)} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Field placeholder="Location" value={memory.contact.location} onChange={(e) => updateContact('location', e.target.value)} />
                <Field placeholder="Website" value={memory.contact.website} onChange={(e) => updateContact('website', e.target.value)} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Field placeholder="LinkedIn" value={memory.contact.linkedin} onChange={(e) => updateContact('linkedin', e.target.value)} />
                <Field placeholder="GitHub" value={memory.contact.github} onChange={(e) => updateContact('github', e.target.value)} />
              </div>
            </div>
          </section>

          {/* Experience */}
          <section>
            <SectionHeader title="Experience *" onAdd={() => addItem('experiences')} error={fieldErrors?.['sec-experiences']} sectionId="sec-header-experiences" />
            {memory.experiences.map((exp, index) => (
              <Card key={index}>
                <div className="grid grid-cols-2 gap-2">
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
                <Field placeholder="Location" value={exp.location} onChange={(e) => updateItem('experiences', index, 'location', e.target.value)} />
                <div className="grid grid-cols-2 gap-2">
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
                <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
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
                  <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">Description *</label>
                  <textarea
                    id={`exp-${index}-description`}
                    placeholder="Description *"
                    value={exp.description}
                    onChange={(e) => {
                      updateItem('experiences', index, 'description', e.target.value);
                      if (fieldErrors?.[`exp-${index}-description`]) setFieldErrors((prev) => ({ ...prev, [`exp-${index}-description`]: null }));
                    }}
                    className={`${inputClass} min-h-[60px] ${fieldErrors?.[`exp-${index}-description`] ? 'border-red-500 ring-2 ring-red-500/50' : ''}`}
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
                  className={`${inputClass} min-h-[60px]`}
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
                <div className="grid grid-cols-2 gap-2">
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
                <div className="grid grid-cols-3 gap-2">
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
                  <Field placeholder="GPA (Optional)" value={edu.gpa} onChange={(e) => updateItem('education', index, 'gpa', e.target.value)} />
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
                <div className="mt-2" id={`sk-${index}-items`}>
                  <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">Skills (max 8) *</label>
                  <CreatableSelect
                    isMulti
                    noOptionsMessage={() => null}
                    formatCreateLabel={(val) => `Add "${val}"`}
                    value={(skill.items || [])
                      .flatMap(s => (typeof s === 'string' ? s.split(/[•,]/) : []))
                      .map(s => s.trim())
                      .filter(Boolean)
                      .slice(0, 8)
                      .map(s => ({ label: s, value: s }))}
                    onChange={(newValue) => {
                      const cleanedNew = (newValue || []).map(item => (typeof item.value === 'string' ? item.value.trim() : '')).filter(Boolean);
                      const currentItems = (skill.items || [])
                        .flatMap(s => (typeof s === 'string' ? s.split(/[•,]/) : []))
                        .map(s => s.trim())
                        .filter(Boolean)
                        .slice(0, 8);
                      if (cleanedNew.length > currentItems.length && cleanedNew.length > 8) {
                        toast.error('Maximum 8 skills allowed per category', {
                          style: { background: '#fee2e2', color: '#991b1b', border: '1px solid #f87171' }
                        });
                        return;
                      }
                      updateItem('skills', index, 'items', cleanedNew.slice(0, 8));
                      if (cleanedNew.length > 0 && fieldErrors?.[`sk-${index}-items`]) {
                        setFieldErrors((prev) => ({ ...prev, [`sk-${index}-items`]: null }));
                      }
                    }}
                    placeholder="Type a skill and press Enter..."
                    className="text-sm text-gray-900"
                    styles={{
                      menuPortal: (base) => ({ ...base, zIndex: 9999 }),
                      control: (baseStyles) => ({
                        ...baseStyles,
                        backgroundColor: 'transparent',
                        borderColor: fieldErrors?.[`sk-${index}-items`] ? '#ef4444' : 'rgba(156, 163, 175, 0.3)',
                        borderRadius: '0.75rem',
                        padding: '2px',
                        boxShadow: 'none',
                      })
                    }}
                  />
                  {fieldErrors?.[`sk-${index}-items`] && (
                    <p className="text-xs text-red-500 mt-1 flex items-center gap-1 font-medium">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0 text-red-500" />
                      {fieldErrors[`sk-${index}-items`]}
                    </p>
                  )}
                </div>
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
                  <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">Description *</label>
                  <textarea
                    id={`proj-${index}-description`}
                    placeholder="Description *"
                    value={project.description}
                    onChange={(e) => {
                      updateItem('projects', index, 'description', e.target.value);
                      if (fieldErrors?.[`proj-${index}-description`]) setFieldErrors((prev) => ({ ...prev, [`proj-${index}-description`]: null }));
                    }}
                    className={`${inputClass} min-h-[60px] ${fieldErrors?.[`proj-${index}-description`] ? 'border-red-500 ring-2 ring-red-500/50' : ''}`}
                  />
                  {fieldErrors?.[`proj-${index}-description`] && (
                    <p className="text-xs text-red-500 mt-1 flex items-center gap-1 font-medium">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0 text-red-500" />
                      {fieldErrors[`proj-${index}-description`]}
                    </p>
                  )}
                </div>
                <div className="mt-2" id={`proj-${index}-tech`}>
                  <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">Technologies (max 20) *</label>
                  <CreatableSelect
                    isMulti
                    noOptionsMessage={() => null}
                    formatCreateLabel={(val) => `Add "${val}"`}
                    value={(project.technologies || [])
                      .flatMap(t => (typeof t === 'string' ? t.split(/[•,]/) : []))
                      .map(t => t.trim())
                      .filter(Boolean)
                      .slice(0, 20)
                      .map(t => ({ label: t, value: t }))}
                    onChange={(newValue) => {
                      const cleanedNew = (newValue || []).map(item => (typeof item.value === 'string' ? item.value.trim() : '')).filter(Boolean);
                      const currentTechs = (project.technologies || [])
                        .flatMap(t => (typeof t === 'string' ? t.split(/[•,]/) : []))
                        .map(t => t.trim())
                        .filter(Boolean)
                        .slice(0, 20);
                      if (cleanedNew.length > currentTechs.length && cleanedNew.length > 20) {
                        toast.error('Maximum 20 technologies allowed per project', {
                          style: { background: '#fee2e2', color: '#991b1b', border: '1px solid #f87171' }
                        });
                        return;
                      }
                      updateItem('projects', index, 'technologies', cleanedNew.slice(0, 20));
                      if (cleanedNew.length > 0 && fieldErrors?.[`proj-${index}-tech`]) {
                        setFieldErrors((prev) => ({ ...prev, [`proj-${index}-tech`]: null }));
                      }
                    }}
                    placeholder="Type a technology and press Enter..."
                    className="text-sm text-gray-900"
                    styles={{
                      menuPortal: (base) => ({ ...base, zIndex: 9999 }),
                      control: (baseStyles) => ({
                        ...baseStyles,
                        backgroundColor: 'transparent',
                        borderColor: fieldErrors?.[`proj-${index}-tech`] ? '#ef4444' : 'rgba(156, 163, 175, 0.3)',
                        borderRadius: '0.75rem',
                        padding: '2px',
                        boxShadow: 'none',
                      })
                    }}
                  />
                  {fieldErrors?.[`proj-${index}-tech`] && (
                    <p className="text-xs text-red-500 mt-1 flex items-center gap-1 font-medium">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0 text-red-500" />
                      {fieldErrors[`proj-${index}-tech`]}
                    </p>
                  )}
                </div>

                <Field placeholder="Link" value={project.link} onChange={(e) => updateItem('projects', index, 'link', e.target.value)} />
                <div className="grid grid-cols-2 gap-2">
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
            <SectionHeader title="Certifications" onAdd={() => addItem('certifications')} />
            {memory.certifications.map((cert, index) => (
              <Card key={index}>
                <div className="grid grid-cols-2 gap-2">
                  <Field placeholder="Name" value={cert.name} onChange={(e) => updateItem('certifications', index, 'name', e.target.value)} />
                  <Field placeholder="Issuer" value={cert.issuer} onChange={(e) => updateItem('certifications', index, 'issuer', e.target.value)} />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <MonthField label="Date" value={cert.date} onChange={(e) => updateItem('certifications', index, 'date', e.target.value)} />
                  <Field placeholder="Credential ID" value={cert.credentialId} onChange={(e) => updateItem('certifications', index, 'credentialId', e.target.value)} />
                </div>
                <RemoveButton onClick={() => removeItem('certifications', index)} />
              </Card>
            ))}
          </section>

          {/* Achievements — the brag bank */}
          <section>
            <SectionHeader
              title="Achievements"
              hint="Your brag bank: measurable wins you can reuse in any resume."
              onAdd={() => addItem('achievements')}
            />
            {memory.achievements.map((a, index) => (
              <Card key={index}>
                <Field placeholder="Title (e.g. Cut API latency)" value={a.title} onChange={(e) => updateItem('achievements', index, 'title', e.target.value)} />
                <textarea
                  placeholder="Detail — what you did and the context"
                  value={a.detail}
                  onChange={(e) => updateItem('achievements', index, 'detail', e.target.value)}
                  className={`${inputClass} min-h-[60px]`}
                />
                <div className="grid grid-cols-2 gap-2">
                  <Field placeholder="Metric (e.g. -40% p95)" value={a.metric} onChange={(e) => updateItem('achievements', index, 'metric', e.target.value)} />
                  <MonthField label="Date" value={a.date} onChange={(e) => updateItem('achievements', index, 'date', e.target.value)} />
                </div>
                <Field placeholder="Tags (comma separated)" value={(a.tags || []).join(', ')} onChange={(e) => updateListField('achievements', index, 'tags', e.target.value)} />
                <RemoveButton onClick={() => removeItem('achievements', index)} />
              </Card>
            ))}
          </section>


          {/* Languages */}
          <section>
            <SectionHeader title="Languages" onAdd={() => addItem('languages')} />
            {memory.languages.map((lang, index) => (
              <Card key={index}>
                <div className="grid grid-cols-2 gap-2">
                  <Field placeholder="Language" value={lang.language} onChange={(e) => updateItem('languages', index, 'language', e.target.value)} />
                  <Field placeholder="Proficiency" value={lang.proficiency} onChange={(e) => updateItem('languages', index, 'proficiency', e.target.value)} />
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
