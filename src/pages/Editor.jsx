import { useState, useEffect, useRef } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Save, Download, Eye, EyeOff, Plus, Trash2, Sparkles, Share2, Palette, Github, ShieldCheck, CheckCircle2, AlertTriangle, XCircle, Target, User, UserPlus, Mail, Lock, X, AlertCircle } from 'lucide-react';

import api from '../utils/api';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import PasswordInput from '../components/PasswordInput';

import { compressImage } from '../utils/compressImage';
import { loadScript } from '../utils/loadScript';
import { track } from '../utils/analytics';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import CreatableSelect from 'react-select/creatable';
import ModernTemplate from '../templates/ModernTemplate';
import ProfessionalTemplate from '../templates/ProfessionalTemplate';
import CreativeTemplate from '../templates/CreativeTemplate';
import PremiumTemplate1 from '../templates/PremiumTemplate1';
import PremiumTemplate2 from '../templates/PremiumTemplate2';
import PremiumTemplate3 from '../templates/PremiumTemplate3';
import PremiumTemplate4 from '../templates/PremiumTemplate4';

// Blank rows used when adding a new entry to each section.
const BLANK = {
  experience: { company: '', position: '', location: '', startDate: '', endDate: '', current: false, description: '' },
  education: { institution: '', degree: '', field: '', location: '', startDate: '', endDate: '', gpa: '' },
  skills: { category: '', items: [] },
  projects: { name: '', description: '', technologies: [], link: '', startDate: '', endDate: '' },
  certifications: { name: '', issuer: '', date: '', credentialId: '' },
  languages: { language: '', proficiency: '' },
  achievements: { title: '', detail: '', metric: '', date: '' },
};

const Editor = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [showPreview, setShowPreview] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [showShare, setShowShare] = useState(false);
  const [showCustomize, setShowCustomize] = useState(false);
  const [showGithub, setShowGithub] = useState(false);
  const [showAts, setShowAts] = useState(false);
  const [showTailor, setShowTailor] = useState(false);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [pendingAction, setPendingAction] = useState(null); // 'save' | 'export'
  const { user, register } = useAuth();

  const templateId = searchParams.get('template') || 'modern';
  const needsPurchase = searchParams.get('purchase') === 'true';

  const [resumeData, setResumeData] = useState({
    templateId,
    personalInfo: {
      fullName: '',
      email: '',
      phone: '',
      location: '',
      website: '',
      linkedin: '',
      github: '',
      summary: '',
      photo: '',
    },
    experience: [],
    education: [],
    skills: [],
    projects: [],
    certifications: [],
    languages: [],
    achievements: [],
    customization: { accentColor: '', fontFamily: '' },
  });

  const [fieldErrors, setFieldErrors] = useState({});

  // The resume's real template (saved resumes carry their own; new ones use the URL param).

  const effectiveTemplateId = resumeData.templateId || templateId;
  const isPremium = (effectiveTemplateId || '').startsWith('premium-');
  const ownsTemplate = user?.purchasedTemplates?.includes(effectiveTemplateId);
  const canCustomize = isPremium && ownsTemplate;

  useEffect(() => {
    if (id) {
      fetchResume();
    } else if (searchParams.get('example')) {
      prefillFromExample(searchParams.get('example'));
    }
    if (needsPurchase) {
      setShowPayment(true);
    }
    setShowRegisterModal(false);
    setPendingAction(null);
  }, [id]);


  // New resume → seed the accent color from the user's brand kit (if set, and not already chosen).
  useEffect(() => {
    if (id) return;
    api.get('/api/account/brand-kit')
      .then(({ data }) => {
        const accent = data?.brandKit?.accentColor;
        if (accent) {
          setResumeData((prev) => ({
            ...prev,
            customization: { ...prev.customization, accentColor: prev.customization.accentColor || accent },
          }));
        }
      })
      .catch(() => {});
  }, [id]);

  // Auto-populate logged-in user details if empty
  useEffect(() => {
    if (user && (user.name || user.email)) {
      setResumeData((prev) => {
        const pInfo = prev.personalInfo || {};
        if (!pInfo.fullName && !pInfo.email) {
          return {
            ...prev,
            personalInfo: {
              ...pInfo,
              fullName: pInfo.fullName || user.name || '',
              email: pInfo.email || user.email || '',
            },
          };
        }
        return prev;
      });
    }
  }, [user]);

  // Pre-fill from a resume example WITHOUT saving — the user edits + Save writes it once.
  const prefillFromExample = async (exampleId) => {
    try {
      const { data } = await api.get(`/api/examples/${exampleId}`);
      const d = data.data || {};
      setResumeData((prev) => ({
        ...prev,
        templateId: data.templateId,
        personalInfo: { ...prev.personalInfo, ...(d.personalInfo || {}) },
        experience: d.experience || [],
        education: d.education || [],
        skills: d.skills || [],
        projects: d.projects || [],
        certifications: d.certifications || [],
        languages: d.languages || [],
        achievements: d.achievements || [],
      }));
    } catch (error) {
      toast.error('Failed to load example');
    }
  };

  const fetchResume = async () => {
    try {
      const response = await api.get(`/api/resumes/${id}`);
      setResumeData(response.data);
    } catch (error) {
      toast.error('Failed to load resume');
    }
  };

  const validate = () => {
    const errs = {};
    const pInfo = resumeData.personalInfo || {};

    if (!pInfo.fullName || !pInfo.fullName.trim()) {
      errs.fullName = 'Full Name is required';
    }
    if (!pInfo.email || !pInfo.email.trim()) {
      errs.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(pInfo.email.trim())) {
      errs.email = 'Please enter a valid email address';
    }
    if (!pInfo.summary || !pInfo.summary.trim()) {
      errs.summary = 'Career Summary is required';
    }

    if (!resumeData.experience || resumeData.experience.length === 0) {
      errs['sec-experience'] = 'At least one Experience entry is required';
    } else {
      resumeData.experience.forEach((exp, index) => {
        if (!exp.company || !exp.company.trim()) errs[`exp-${index}-company`] = 'Company is required';
        if (!exp.position || !exp.position.trim()) errs[`exp-${index}-position`] = 'Position is required';
        if (!exp.location || !exp.location.trim()) errs[`exp-${index}-location`] = 'Location is required';
        if (!exp.startDate || !exp.startDate.trim()) {
          errs[`exp-${index}-startDate`] = 'Start date is required';
        }
        if (!exp.current) {
          if (!exp.endDate || !exp.endDate.trim()) {
            errs[`exp-${index}-endDate`] = 'End date is required';
          } else if (exp.startDate && exp.endDate < exp.startDate) {
            errs[`exp-${index}-endDate`] = 'End date must be after start date';
          }
        }
        if (!exp.description || !exp.description.trim()) errs[`exp-${index}-description`] = 'Description is required';
      });
    }

    if (!resumeData.education || resumeData.education.length === 0) {
      errs['sec-education'] = 'At least one Education entry is required';
    } else {
      resumeData.education.forEach((edu, index) => {
        if (!edu.institution || !edu.institution.trim()) errs[`edu-${index}-institution`] = 'Institution is required';
        if (!edu.degree || !edu.degree.trim()) errs[`edu-${index}-degree`] = 'Degree is required';
        if (!edu.field || !edu.field.trim()) errs[`edu-${index}-field`] = 'Field of study is required';
        if (!edu.startDate || !edu.startDate.trim()) {
          errs[`edu-${index}-startDate`] = 'Start date is required';
        }
        if (!edu.endDate || !edu.endDate.trim()) {
          errs[`edu-${index}-endDate`] = 'End date is required';
        } else if (edu.startDate && edu.endDate < edu.startDate) {
          errs[`edu-${index}-endDate`] = 'End date must be after start date';
        }
      });
    }

    if (!resumeData.skills || resumeData.skills.length === 0) {
      errs['sec-skills'] = 'At least one Skill entry is required';
    } else {
      resumeData.skills.forEach((sk, index) => {
        if (!sk.category || !sk.category.trim()) errs[`sk-${index}-category`] = 'Skill category is required';
        if (!sk.items || sk.items.length === 0) errs[`sk-${index}-items`] = 'At least one skill is required';
      });
    }

    if (!resumeData.projects || resumeData.projects.length === 0) {
      errs['sec-projects'] = 'At least one Project entry is required';
    } else {
      resumeData.projects.forEach((proj, index) => {
        if (!proj.name || !proj.name.trim()) errs[`proj-${index}-name`] = 'Project name is required';
        if (!proj.description || !proj.description.trim()) errs[`proj-${index}-description`] = 'Description is required';
        if (!proj.technologies || proj.technologies.length === 0) errs[`proj-${index}-tech`] = 'At least one technology is required';
        if (!proj.link || !proj.link.trim()) errs[`proj-${index}-link`] = 'Project link is required';
        if (!proj.startDate || !proj.startDate.trim()) {
          errs[`proj-${index}-startDate`] = 'Start date is required';
        }
        if (!proj.endDate || !proj.endDate.trim()) {
          errs[`proj-${index}-endDate`] = 'End date is required';
        } else if (proj.startDate && proj.endDate < proj.startDate) {
          errs[`proj-${index}-endDate`] = 'End date must be after start date';
        }
      });
    }


    setFieldErrors(errs);


    const errKeys = Object.keys(errs);
    if (errKeys.length > 0) {
      const firstKey = errKeys[0];
      const targetId = firstKey === 'fullName' ? 'personal-info-fullName'
        : firstKey === 'email' ? 'personal-info-email'
        : firstKey === 'summary' ? 'personal-info-summary'
        : firstKey.startsWith('sec-') ? `sec-header-${firstKey.replace('sec-', '')}`
        : firstKey;
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        if (typeof el.focus === 'function') el.focus();
      }
      return false;
    }
    return true;
  };

  const saveResume = async (overrideUser = user) => {
    if (!validate()) return null;
    const hasToken = !!localStorage.getItem('token');
    const currentUser = (overrideUser && overrideUser._id) ? overrideUser : (user || (hasToken ? {} : null));
    if (!currentUser) {
      setPendingAction('save');
      setShowRegisterModal(true);
      return null;
    }
    setSaving(true);
    try {
      if (id) {
        await api.put(`/api/resumes/${id}`, resumeData);
        toast.success('Resume saved');
        return id;
      } else {
        const response = await api.post('/api/resumes', resumeData);
        navigate(`/editor/${response.data._id}`);
        toast.success('Resume created');
        track('resume_created', { templateId: effectiveTemplateId });
        return response.data._id;
      }
    } catch (error) {
      if (error.response?.data?.code === 'TEMPLATE_PURCHASE_REQUIRED') {
        toast.error('Unlock this premium template to save your resume');
        setShowPayment(true);
      } else {
        toast.error('Failed to save resume');
      }
      return null;
    } finally {
      setSaving(false);
    }
  };

  const runPdfDownload = async () => {
    const element = document.getElementById('resume-preview');
    if (!element) return;

    toast.loading('Generating PDF...');
    try {
      await loadScript('https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js');
      const opt = {
        margin:       [0, 0, 0, 0], // margins are handled by the template's padding
        filename:     `resume-${resumeData.personalInfo.fullName || 'download'}.pdf`,
        image:        { type: 'jpeg', quality: 0.98 },
        html2canvas:  { scale: 2, useCORS: true, backgroundColor: '#ffffff' },
        jsPDF:        { unit: 'in', format: 'a4', orientation: 'portrait' },
        pagebreak:    { mode: 'css', avoid: ['div', 'h2', 'h3', 'p', 'span'] }
      };

      await window.html2pdf().set(opt).from(element).save();
      
      track('resume_exported', { source: 'editor', templateId: effectiveTemplateId });
      toast.dismiss();
      toast.success('PDF downloaded');
    } catch (error) {
      console.error(error);
      toast.dismiss();
      toast.error('PDF generation failed');
    }
  };

  const exportToPDF = async (overrideUser = user) => {
    if (!validate()) return;
    const hasToken = !!localStorage.getItem('token');
    const currentUser = (overrideUser && overrideUser._id) ? overrideUser : (user || (hasToken ? {} : null));
    if (!currentUser) {
      setPendingAction('export');
      setShowRegisterModal(true);
      return;
    }
    await runPdfDownload();
  };


  const handleRegisterSuccess = async (newUser) => {
    setShowRegisterModal(false);
    const currentAction = pendingAction;
    setPendingAction(null);
    await saveResume(newUser);
    if (currentAction === 'export') {
      await runPdfDownload();
    }
  };



  const updatePersonalInfo = (field, value) => {
    setResumeData(prev => ({
      ...prev,
      personalInfo: { ...prev.personalInfo, [field]: value },
    }));
  };

  // Generic array-section handlers (experience, education, skills, projects, certifications, languages).
  const addItem = (section) => {
    setResumeData(prev => ({
      ...prev,
      [section]: [...prev[section], { ...BLANK[section] }],
    }));
    setFieldErrors(prev => ({ ...prev, [`sec-${section}`]: null }));
  };


  const updateItem = (section, index, field, value) => {
    setResumeData(prev => ({
      ...prev,
      [section]: prev[section].map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      ),
    }));
  };

  const removeItem = (section, index) => {
    setResumeData(prev => ({
      ...prev,
      [section]: prev[section].filter((_, i) => i !== index),
    }));
  };

  // Helper for fields stored as string arrays but edited as comma-separated text
  // (skills.items, projects.technologies).
  const updateListField = (section, index, field, rawValue) => {
    const list = rawValue.split(',').map(s => s.trim());
    updateItem(section, index, field, list);
  };

  const updateCustomization = (field, value) => {
    setResumeData((prev) => ({
      ...prev,
      customization: { ...(prev.customization || {}), [field]: value },
    }));
  };

  // Append imported GitHub repos to the resume's projects.
  const importProjects = (items) => {
    setResumeData((prev) => ({
      ...prev,
      projects: [
        ...prev.projects,
        ...items.map((p) => ({
          name: p.name || '',
          description: p.description || '',
          technologies: p.technologies || [],
          link: p.link || '',
          startDate: '',
          endDate: '',
        })),
      ],
    }));
  };

  const renderTemplate = () => {
    const props = { data: resumeData };
    switch (effectiveTemplateId) {
      case 'modern': return <ModernTemplate {...props} />;
      case 'professional': return <ProfessionalTemplate {...props} />;
      case 'creative': return <CreativeTemplate {...props} />;
      case 'premium-1': return <PremiumTemplate1 {...props} />;
      case 'premium-2': return <PremiumTemplate2 {...props} />;
      case 'premium-3': return <PremiumTemplate3 {...props} />;
      case 'premium-4': return <PremiumTemplate4 {...props} />;
      default: return <ModernTemplate {...props} />;
    }
  };

  if (showPayment) {
    return (
      <PaymentModal
        templateId={effectiveTemplateId}
        onSuccess={() => {
          setShowPayment(false);
          toast.success('Purchase successful!');
        }}
        onCancel={() => navigate('/templates')}
      />
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-6">
        {/* Toolbar */}
        <div className="glass-effect p-4 rounded-2xl mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold gradient-text">Resume Editor</h1>

          <div className="flex items-center gap-3">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowPreview(!showPreview)}
              className="px-4 py-2 glass-effect rounded-xl font-medium flex items-center gap-2"
            >
              {showPreview ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              {showPreview ? 'Hide' : 'Show'} Preview
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={saveResume}
              disabled={saving}
              className="px-4 py-2 bg-[#4248f5] hover:bg-[#4248f5] text-white rounded-xl font-medium flex items-center gap-2 disabled:opacity-50 transition-colors"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving...' : 'Save'}
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={exportToPDF}
              className="px-4 py-2 bg-[#4248f5] hover:bg-[#4248f5] text-white rounded-xl font-medium flex items-center gap-2 transition-colors"
            >
              <Download className="w-4 h-4" />
              Export PDF
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowAts((s) => !s)}
              className="px-4 py-2 glass-effect rounded-xl font-medium flex items-center gap-2"
            >
              <ShieldCheck className="w-4 h-4" />
              ATS Check
            </motion.button>

            {!isPremium && (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowTailor((s) => !s)}
                className="px-4 py-2 glass-effect rounded-xl font-medium flex items-center gap-2"
              >
                <Target className="w-4 h-4" />
                Tailor to Job
              </motion.button>
            )}

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowShare((s) => !s)}
              className="px-4 py-2 glass-effect rounded-xl font-medium flex items-center gap-2"
            >
              <Share2 className="w-4 h-4" />
              Share
            </motion.button>

            {canCustomize && (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowCustomize((s) => !s)}
                className="px-4 py-2 glass-effect rounded-xl font-medium flex items-center gap-2"
              >
                <Palette className="w-4 h-4" />
                Customize
              </motion.button>
            )}

            {canCustomize && (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowGithub((s) => !s)}
                className="px-4 py-2 glass-effect rounded-xl font-medium flex items-center gap-2"
              >
                <Github className="w-4 h-4" />
                GitHub
              </motion.button>
            )}
          </div>
        </div>

        {showAts && <AtsPanel resume={resumeData} />}
        {showTailor && <TailorPanel resume={resumeData} />}
        {showShare && <SharePanel resumeId={id} />}
        {showCustomize && canCustomize && (
          <CustomizePanel customization={resumeData.customization} onChange={updateCustomization} />
        )}
        {showGithub && canCustomize && <GithubImportPanel onImport={importProjects} />}

        {/* Editor Layout */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Editor Panel */}
          <div className="glass-effect p-6 rounded-3xl max-h-[800px] overflow-y-auto">
            <EditorForm
              data={resumeData}
              updatePersonalInfo={updatePersonalInfo}
              addItem={addItem}
              updateItem={updateItem}
              removeItem={removeItem}
              updateListField={updateListField}
              isPremium={isPremium}
              fieldErrors={fieldErrors}
              setFieldErrors={setFieldErrors}
            />

          </div>

          {/* Preview Panel */}
          {showPreview && (
            <div className="sticky top-28">
              <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
                <div id="resume-preview" className="bg-white">
                  {renderTemplate()}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <RegisterSaveModal
        isOpen={showRegisterModal}
        onClose={() => setShowRegisterModal(false)}
        onRegisterSuccess={handleRegisterSuccess}
        actionType={pendingAction}
        initialName={resumeData.personalInfo?.fullName || ''}
        initialEmail={resumeData.personalInfo?.email || ''}
      />
    </div>
  );
};

const RegisterSaveModal = ({ isOpen, onClose, onRegisterSuccess, actionType, initialName = '', initialEmail = '' }) => {
  const [name, setName] = useState(initialName);
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();

  useEffect(() => {
    if (isOpen) {
      setName(initialName || '');
      setEmail(initialEmail || '');
    }
  }, [isOpen, initialName, initialEmail]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;



  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const newUser = await register(name, email, password);
      onClose();
      await onRegisterSuccess(newUser);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Registration failed');
      setLoading(false);
    }
  };



  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md"
    >
      <motion.div
        onClick={(e) => e.stopPropagation()}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md glass-effect p-8 rounded-3xl relative border border-white/40 dark:border-white/10 shadow-2xl"
      >

        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-6">
          <div className="inline-flex p-3.5 bg-[#4248f5] rounded-2xl mb-3 shadow-lg shadow-[#4248f5]/20">
            <UserPlus className="w-6 h-6 text-white" />
          </div>
          <h2 className="text-2xl font-bold gradient-text">Create Free Account</h2>
          <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
            {actionType === 'export'
              ? 'Save your resume & download your ATS PDF'
              : 'Save your resume to your dashboard & unlock ATS features'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-200 mb-1">
              Full Name
            </label>
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full pl-11 pr-4 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4248f5] input-surface text-sm transition-all"
                placeholder="John Doe"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-200 mb-1">
              Email
            </label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-11 pr-4 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4248f5] input-surface text-sm transition-all"
                placeholder="you@example.com"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-200 mb-1">
              Password
            </label>
            <PasswordInput
              withLock
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              minLength={8}
            />
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-[#4248f5] hover:bg-[#353bd6] text-white rounded-xl font-semibold shadow-lg hover:shadow-[#4248f5]/30 transition-all disabled:opacity-50 text-sm mt-2"
          >
            {loading ? 'Creating account...' : actionType === 'export' ? 'Create Account & Export PDF' : 'Create Account & Save Resume'}
          </motion.button>
        </form>



      </motion.div>
    </div>
  );
};

// ---- Small reusable field helpers -------------------------------------------------

const inputClass =
  'w-full px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4248f5] input-surface';

const Field = ({ label, error, id, ...props }) => (
  <div>
    {label && <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">{label}</label>}
    <input id={id} className={`${inputClass} ${error ? 'border-red-500 ring-2 ring-red-500/50' : ''}`} {...props} />
    {error && (
      <p className="text-xs text-red-500 mt-1 flex items-center gap-1 font-medium">
        <AlertCircle className="w-3.5 h-3.5 shrink-0 text-red-500" />
        {error}
      </p>
    )}
  </div>
);


// Calendar full date picker (YYYY-MM-DD). Disables dates prior to min.
const MonthField = ({ label, error, id, min, ...props }) => (
  <div>
    {label && <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">{label}</label>}
    <input id={id} type="date" min={min} className={`${inputClass} ${error ? 'border-red-500 ring-2 ring-red-500/50' : ''}`} {...props} />
    {error && (
      <p className="text-xs text-red-500 mt-1 flex items-center gap-1 font-medium">
        <AlertCircle className="w-3.5 h-3.5 shrink-0 text-red-500" />
        {error}
      </p>
    )}
  </div>
);




const SectionHeader = ({ title, onAdd, error, sectionId }) => (
  <div className="mb-4" id={sectionId}>
    <div className="flex items-center justify-between">
      <h3 className="text-xl font-bold">{title}</h3>
      <button
        type="button"
        onClick={onAdd}
        className="px-3 py-2 bg-[#4248f5] hover:bg-[#353bd6] text-white rounded-xl text-sm font-medium flex items-center gap-1 transition-colors cursor-pointer"
      >
        <Plus className="w-4 h-4" /> Add
      </button>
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
    onClick={onClick}
    className="text-red-600 dark:text-red-400 text-sm font-medium flex items-center gap-1 mt-1"
  >
    <Trash2 className="w-4 h-4" /> Remove
  </button>
);

const Card = ({ children }) => (
  <div className="mb-4 p-4 bg-white/50 dark:bg-white/5 border border-white/40 dark:border-white/10 rounded-xl space-y-2">{children}</div>
);

// "Improve with AI" — grounded rewrite of a single field. Degrades gracefully until the
// AI key is configured server-side (shows a friendly "coming soon" message).
const AiEnhance = ({ field, text, context, onAccept, hidden }) => {
  if (hidden) return null;
  
  const [loading, setLoading] = useState(false);
  const [suggestion, setSuggestion] = useState(null);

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
        // Free-plan AI cap hit — the global UpgradeModal opens via the api.js 402 interceptor.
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
        className="inline-flex items-center gap-1 text-xs font-semibold text-[#4248f5] dark:text-[#4248f5] hover:text-[#4248f5] disabled:opacity-50 transition-colors"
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
              onClick={() => { onAccept(suggestion); setSuggestion(null); toast.success('Applied'); }}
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

// ---- Editor Form ------------------------------------------------------------------

const EditorForm = ({ data, updatePersonalInfo, addItem, updateItem, removeItem, updateListField, isPremium, fieldErrors, setFieldErrors }) => {
  return (
    <div className="space-y-8">
      {/* Personal Info */}
      <section>
        <h3 className="text-xl font-bold mb-4">Personal Information</h3>

        {/* Profile photo */}
        <div className="flex items-center gap-4 mb-4">
          <div className="w-20 h-20 rounded-full overflow-hidden bg-white/50 dark:bg-white/10 border border-white/40 dark:border-white/10 flex items-center justify-center shrink-0">
            {data.personalInfo.photo
              ? <img src={data.personalInfo.photo} alt="" className="w-full h-full object-cover" />
              : <User className="w-8 h-8 text-gray-400" />}
          </div>
          <div className="flex flex-wrap gap-2">
            <label className="px-3 py-2 text-sm glass-effect rounded-lg cursor-pointer hover:bg-white/70 dark:hover:bg-white/10 transition-colors">
              {data.personalInfo.photo ? 'Change photo' : 'Upload photo'}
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
                    updatePersonalInfo('photo', dataUrl);
                  } catch (err) {
                    toast.error('Could not process that image');
                  }
                  e.target.value = '';
                }}
              />
            </label>
            {data.personalInfo.photo && (
              <button
                type="button"
                onClick={() => updatePersonalInfo('photo', '')}
                className="px-3 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-colors"
              >
                Remove
              </button>
            )}
          </div>
        </div>

        <div className="grid gap-4">
          <Field
            id="personal-info-fullName"
            label="Full Name *"
            placeholder="e.g. John Doe"
            value={data.personalInfo.fullName}
            error={fieldErrors?.fullName}
            onChange={(e) => {
              updatePersonalInfo('fullName', e.target.value);
              if (fieldErrors?.fullName && setFieldErrors) setFieldErrors((prev) => ({ ...prev, fullName: null }));
            }}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field
              id="personal-info-email"
              type="email"
              label="Email *"
              placeholder="e.g. john@example.com"
              value={data.personalInfo.email}
              error={fieldErrors?.email}
              onChange={(e) => {
                updatePersonalInfo('email', e.target.value);
                if (fieldErrors?.email && setFieldErrors) setFieldErrors((prev) => ({ ...prev, email: null }));
              }}
            />
            <Field
              type="tel"
              label="Phone"
              placeholder="e.g. +1 234 567 8900"
              value={data.personalInfo.phone}
              onChange={(e) => updatePersonalInfo('phone', e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field
              placeholder="Location"
              value={data.personalInfo.location}
              onChange={(e) => updatePersonalInfo('location', e.target.value)}
            />
            <Field
              placeholder="Website"
              value={data.personalInfo.website}
              onChange={(e) => updatePersonalInfo('website', e.target.value)}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field
              placeholder="LinkedIn"
              value={data.personalInfo.linkedin}
              onChange={(e) => updatePersonalInfo('linkedin', e.target.value)}
            />
            <Field
              placeholder="GitHub"
              value={data.personalInfo.github}
              onChange={(e) => updatePersonalInfo('github', e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">Career Summary *</label>
            <textarea
              id="personal-info-summary"
              placeholder="Career Summary *"
              value={data.personalInfo.summary}
              onChange={(e) => {
                updatePersonalInfo('summary', e.target.value);
                if (fieldErrors?.summary && setFieldErrors) setFieldErrors((prev) => ({ ...prev, summary: null }));
              }}
              className={`w-full px-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4248f5] input-surface min-h-[100px] ${
                fieldErrors?.summary ? 'border-red-500 ring-2 ring-red-500/50' : ''
              }`}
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
            text={data.personalInfo.summary}
            context={data.experience?.[0]?.position || ''}
            onAccept={(v) => updatePersonalInfo('summary', v)}
            hidden={isPremium}
          />
        </div>
      </section>

      {/* Experience */}
      <section>
        <SectionHeader title="Experience *" onAdd={() => addItem('experience')} error={fieldErrors?.['sec-experience']} sectionId="sec-header-experience" />
        {data.experience.map((exp, index) => (
          <Card key={index}>
            <div className="grid grid-cols-2 gap-2">
              <Field
                id={`exp-${index}-company`}
                label="Company *"
                placeholder="Company *"
                value={exp.company}
                error={fieldErrors?.[`exp-${index}-company`]}
                onChange={(e) => {
                  updateItem('experience', index, 'company', e.target.value);
                  if (fieldErrors?.[`exp-${index}-company`] && setFieldErrors) setFieldErrors((prev) => ({ ...prev, [`exp-${index}-company`]: null }));
                }}
              />
              <Field
                id={`exp-${index}-position`}
                label="Position *"
                placeholder="Position / Job Title *"
                value={exp.position}
                error={fieldErrors?.[`exp-${index}-position`]}
                onChange={(e) => {
                  updateItem('experience', index, 'position', e.target.value);
                  if (fieldErrors?.[`exp-${index}-position`] && setFieldErrors) setFieldErrors((prev) => ({ ...prev, [`exp-${index}-position`]: null }));
                }}
              />
            </div>

            <Field
              id={`exp-${index}-location`}
              label="Location *"
              placeholder="Location *"
              value={exp.location}
              error={fieldErrors?.[`exp-${index}-location`]}
              onChange={(e) => {
                updateItem('experience', index, 'location', e.target.value);
                if (fieldErrors?.[`exp-${index}-location`] && setFieldErrors) setFieldErrors((prev) => ({ ...prev, [`exp-${index}-location`]: null }));
              }}
            />
            <div className="grid grid-cols-2 gap-2">
              <MonthField
                id={`exp-${index}-startDate`}
                label="Start date *"
                value={exp.startDate}
                error={fieldErrors?.[`exp-${index}-startDate`]}
                onChange={(e) => {
                  updateItem('experience', index, 'startDate', e.target.value);
                  if (fieldErrors?.[`exp-${index}-startDate`] && setFieldErrors) setFieldErrors((prev) => ({ ...prev, [`exp-${index}-startDate`]: null }));
                }}
              />
              <MonthField
                id={`exp-${index}-endDate`}
                label="End date *"
                value={exp.endDate}
                min={exp.startDate}
                disabled={exp.current}
                error={fieldErrors?.[`exp-${index}-endDate`]}
                onChange={(e) => {
                  updateItem('experience', index, 'endDate', e.target.value);
                  if (fieldErrors?.[`exp-${index}-endDate`] && setFieldErrors) setFieldErrors((prev) => ({ ...prev, [`exp-${index}-endDate`]: null }));
                }}
              />
            </div>
            <label className="flex items-center gap-2 text-sm text-gray-600">
              <input
                type="checkbox"
                checked={!!exp.current}
                onChange={(e) => {
                  updateItem('experience', index, 'current', e.target.checked);
                  if (e.target.checked && fieldErrors?.[`exp-${index}-endDate`] && setFieldErrors) {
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
                  updateItem('experience', index, 'description', e.target.value);
                  if (fieldErrors?.[`exp-${index}-description`] && setFieldErrors) setFieldErrors((prev) => ({ ...prev, [`exp-${index}-description`]: null }));
                }}
                className={`${inputClass} min-h-[80px] ${fieldErrors?.[`exp-${index}-description`] ? 'border-red-500 ring-2 ring-red-500/50' : ''}`}
              />
              {fieldErrors?.[`exp-${index}-description`] && (
                <p className="text-xs text-red-500 mt-1 flex items-center gap-1 font-medium">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0 text-red-500" />
                  {fieldErrors[`exp-${index}-description`]}
                </p>
              )}
            </div>

            <AiEnhance
              field="experience"
              text={exp.description}
              context={`${exp.position || ''}${exp.company ? ' at ' + exp.company : ''}`.trim()}
              onAccept={(v) => updateItem('experience', index, 'description', v)}
              hidden={isPremium}
            />
            <RemoveButton onClick={() => removeItem('experience', index)} />
          </Card>
        ))}
      </section>

      {/* Education */}
      <section>
        <SectionHeader title="Education *" onAdd={() => addItem('education')} error={fieldErrors?.['sec-education']} sectionId="sec-header-education" />
        {data.education.map((edu, index) => (
          <Card key={index}>
            <Field
              id={`edu-${index}-institution`}
              label="Institution *"
              placeholder="Institution / School *"
              value={edu.institution}
              error={fieldErrors?.[`edu-${index}-institution`]}
              onChange={(e) => {
                updateItem('education', index, 'institution', e.target.value);
                if (fieldErrors?.[`edu-${index}-institution`] && setFieldErrors) setFieldErrors((prev) => ({ ...prev, [`edu-${index}-institution`]: null }));
              }}
            />
            <div className="grid grid-cols-2 gap-2">
              <Field
                id={`edu-${index}-degree`}
                label="Degree *"
                placeholder="Degree (e.g. B.Sc.) *"
                value={edu.degree}
                error={fieldErrors?.[`edu-${index}-degree`]}
                onChange={(e) => {
                  updateItem('education', index, 'degree', e.target.value);
                  if (fieldErrors?.[`edu-${index}-degree`] && setFieldErrors) setFieldErrors((prev) => ({ ...prev, [`edu-${index}-degree`]: null }));
                }}
              />
              <Field
                id={`edu-${index}-field`}
                label="Field of Study *"
                placeholder="Field of Study *"
                value={edu.field}
                error={fieldErrors?.[`edu-${index}-field`]}
                onChange={(e) => {
                  updateItem('education', index, 'field', e.target.value);
                  if (fieldErrors?.[`edu-${index}-field`] && setFieldErrors) setFieldErrors((prev) => ({ ...prev, [`edu-${index}-field`]: null }));
                }}
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <MonthField
                id={`edu-${index}-startDate`}
                label="Start date *"
                value={edu.startDate}
                error={fieldErrors?.[`edu-${index}-startDate`]}
                onChange={(e) => {
                  updateItem('education', index, 'startDate', e.target.value);
                  if (fieldErrors?.[`edu-${index}-startDate`] && setFieldErrors) setFieldErrors((prev) => ({ ...prev, [`edu-${index}-startDate`]: null }));
                }}
              />
              <MonthField
                id={`edu-${index}-endDate`}
                label="End date *"
                value={edu.endDate}
                min={edu.startDate}
                error={fieldErrors?.[`edu-${index}-endDate`]}
                onChange={(e) => {
                  updateItem('education', index, 'endDate', e.target.value);
                  if (fieldErrors?.[`edu-${index}-endDate`] && setFieldErrors) setFieldErrors((prev) => ({ ...prev, [`edu-${index}-endDate`]: null }));
                }}
              />

              <Field
                label="GPA (Optional)"
                placeholder="e.g. 3.8"
                value={edu.gpa}
                onChange={(e) => updateItem('education', index, 'gpa', e.target.value)}
              />
            </div>

            <RemoveButton onClick={() => removeItem('education', index)} />
          </Card>
        ))}
      </section>

      {/* Skills */}
      <section>
        <SectionHeader title="Skills *" onAdd={() => addItem('skills')} error={fieldErrors?.['sec-skills']} sectionId="sec-header-skills" />
        {data.skills.map((skill, index) => (
          <Card key={index}>
            <Field
              id={`sk-${index}-category`}
              label="Skill Category *"
              placeholder="Category (e.g. Languages) *"
              value={skill.category}
              error={fieldErrors?.[`sk-${index}-category`]}
              onChange={(e) => {
                updateItem('skills', index, 'category', e.target.value);
                if (fieldErrors?.[`sk-${index}-category`] && setFieldErrors) setFieldErrors((prev) => ({ ...prev, [`sk-${index}-category`]: null }));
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
                    toast.error('Maximum 8 skills allowed per category');
                    return;
                  }
                  updateItem('skills', index, 'items', cleanedNew.slice(0, 8));
                  if (cleanedNew.length > 0 && fieldErrors?.[`sk-${index}-items`] && setFieldErrors) {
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

        {data.projects.map((project, index) => (
          <Card key={index}>
            <Field
              id={`proj-${index}-name`}
              label="Project Name *"
              placeholder="Project Name *"
              value={project.name}
              error={fieldErrors?.[`proj-${index}-name`]}
              onChange={(e) => {
                updateItem('projects', index, 'name', e.target.value);
                if (fieldErrors?.[`proj-${index}-name`] && setFieldErrors) setFieldErrors((prev) => ({ ...prev, [`proj-${index}-name`]: null }));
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
                  if (fieldErrors?.[`proj-${index}-description`] && setFieldErrors) setFieldErrors((prev) => ({ ...prev, [`proj-${index}-description`]: null }));
                }}
                className={`${inputClass} min-h-[70px] ${fieldErrors?.[`proj-${index}-description`] ? 'border-red-500 ring-2 ring-red-500/50' : ''}`}
              />
              {fieldErrors?.[`proj-${index}-description`] && (
                <p className="text-xs text-red-500 mt-1 flex items-center gap-1 font-medium">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0 text-red-500" />
                  {fieldErrors[`proj-${index}-description`]}
                </p>
              )}
            </div>
            <AiEnhance
              field="project"
              text={project.description}
              context={project.name || ''}
              onAccept={(v) => updateItem('projects', index, 'description', v)}
              hidden={isPremium}
            />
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
                    toast.error('Maximum 20 technologies allowed per project');
                    return;
                  }
                  updateItem('projects', index, 'technologies', cleanedNew.slice(0, 20));
                  if (cleanedNew.length > 0 && fieldErrors?.[`proj-${index}-tech`] && setFieldErrors) {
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
            <Field
              id={`proj-${index}-link`}
              label="Project Link *"
              placeholder="Project Link (e.g. https://github.com/user/project) *"
              value={project.link}
              error={fieldErrors?.[`proj-${index}-link`]}
              onChange={(e) => {
                updateItem('projects', index, 'link', e.target.value);
                if (fieldErrors?.[`proj-${index}-link`] && setFieldErrors) setFieldErrors((prev) => ({ ...prev, [`proj-${index}-link`]: null }));
              }}
            />
            <div className="grid grid-cols-2 gap-2">
              <MonthField
                id={`proj-${index}-startDate`}
                label="Start date *"
                value={project.startDate}
                error={fieldErrors?.[`proj-${index}-startDate`]}
                onChange={(e) => {
                  updateItem('projects', index, 'startDate', e.target.value);
                  if (fieldErrors?.[`proj-${index}-startDate`] && setFieldErrors) setFieldErrors((prev) => ({ ...prev, [`proj-${index}-startDate`]: null }));
                }}
              />
              <MonthField
                id={`proj-${index}-endDate`}
                label="End date *"
                value={project.endDate}
                error={fieldErrors?.[`proj-${index}-endDate`]}
                onChange={(e) => {
                  updateItem('projects', index, 'endDate', e.target.value);
                  if (fieldErrors?.[`proj-${index}-endDate`] && setFieldErrors) setFieldErrors((prev) => ({ ...prev, [`proj-${index}-endDate`]: null }));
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
        {data.certifications.map((cert, index) => (
          <Card key={index}>
            <div className="grid grid-cols-2 gap-2">
              <Field
                placeholder="Name"
                value={cert.name}
                onChange={(e) => updateItem('certifications', index, 'name', e.target.value)}
              />
              <Field
                placeholder="Issuer"
                value={cert.issuer}
                onChange={(e) => updateItem('certifications', index, 'issuer', e.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <MonthField
                label="Date"
                value={cert.date}
                onChange={(e) => updateItem('certifications', index, 'date', e.target.value)}
              />
              <Field
                label="Credential ID"
                placeholder="Credential ID"
                value={cert.credentialId}
                onChange={(e) => updateItem('certifications', index, 'credentialId', e.target.value)}
              />
            </div>
            <RemoveButton onClick={() => removeItem('certifications', index)} />
          </Card>
        ))}
      </section>

      {/* Languages */}
      <section>
        <SectionHeader title="Languages" onAdd={() => addItem('languages')} />
        {data.languages.map((lang, index) => (
          <Card key={index}>
            <div className="grid grid-cols-2 gap-2">
              <Field
                placeholder="Language"
                value={lang.language}
                onChange={(e) => updateItem('languages', index, 'language', e.target.value)}
              />
              <Field
                placeholder="Proficiency (e.g. Native, Fluent)"
                value={lang.proficiency}
                onChange={(e) => updateItem('languages', index, 'proficiency', e.target.value)}
              />
            </div>
            <RemoveButton onClick={() => removeItem('languages', index)} />
          </Card>
        ))}
      </section>

      {/* Achievements */}
      <section>
        <SectionHeader title="Achievements" onAdd={() => addItem('achievements')} />
        {data.achievements?.map((ach, index) => (
          <Card key={index}>
            <Field
              placeholder="Title (e.g. Employee of the Month)"
              value={ach.title}
              onChange={(e) => updateItem('achievements', index, 'title', e.target.value)}
            />
            <Field
              placeholder="Detail"
              value={ach.detail}
              onChange={(e) => updateItem('achievements', index, 'detail', e.target.value)}
            />

            <div className="grid grid-cols-2 gap-2">
              <Field
                placeholder="Metric (e.g. +20% Revenue)"
                value={ach.metric}
                onChange={(e) => updateItem('achievements', index, 'metric', e.target.value)}
              />
              <MonthField
                label="Date"
                value={ach.date}
                onChange={(e) => updateItem('achievements', index, 'date', e.target.value)}
              />
            </div>
            <RemoveButton onClick={() => removeItem('achievements', index)} />
          </Card>
        ))}
      </section>
    </div>
  );
};

// Premium customization — accent color + font. Applies live to the preview and is saved
// with the resume (so PDF export and the public link inherit it).
const ACCENT_PRESETS = ['#0d9488', '#2563eb', '#7c3aed', '#db2777', '#d97706', '#059669', '#dc2626', '#0f172a'];
const FONT_OPTIONS = [
  { label: 'Template default', value: '' },
  { label: 'Inter (sans)', value: 'Inter, sans-serif' },
  { label: 'Georgia (serif)', value: 'Georgia, serif' },
  { label: 'Times New Roman', value: '"Times New Roman", serif' },
  { label: 'Arial', value: 'Arial, sans-serif' },
  { label: 'Courier (mono)', value: '"Courier New", monospace' },
];

const CustomizePanel = ({ customization, onChange }) => {
  const c = customization || {};
  return (
    <div className="glass-effect p-5 rounded-2xl mb-6">
      <h3 className="font-bold flex items-center gap-2 mb-4">
        <Palette className="w-4 h-4 text-[#4248f5] dark:text-[#4248f5]" /> Premium Customization
      </h3>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Accent color */}
        <div>
          <p className="text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">Accent color</p>
          <div className="flex flex-wrap items-center gap-2">
            {ACCENT_PRESETS.map((hex) => (
              <button
                key={hex}
                type="button"
                onClick={() => onChange('accentColor', hex)}
                title={hex}
                className={`w-7 h-7 rounded-full border-2 transition-transform hover:scale-110 ${c.accentColor === hex ? 'border-gray-900 dark:border-white' : 'border-transparent'}`}
                style={{ background: hex }}
              />
            ))}
            <input
              type="color"
              value={c.accentColor || '#0d9488'}
              onChange={(e) => onChange('accentColor', e.target.value)}
              className="w-8 h-8 rounded cursor-pointer bg-transparent"
              title="Custom color"
            />
            {c.accentColor && (
              <button
                type="button"
                onClick={() => onChange('accentColor', '')}
                className="text-xs text-gray-500 dark:text-gray-400 hover:underline ml-1"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Font */}
        <div>
          <p className="text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">Font</p>
          <select
            value={c.fontFamily || ''}
            onChange={(e) => onChange('fontFamily', e.target.value)}
            className="w-full px-3 py-2 rounded-lg input-surface focus:outline-none focus:ring-2 focus:ring-[#4248f5]"
          >
            {FONT_OPTIONS.map((f) => (
              <option key={f.label} value={f.value}>{f.label}</option>
            ))}
          </select>
        </div>
      </div>

      <p className="text-xs text-gray-500 dark:text-gray-400 mt-4">
        Changes apply live to the preview and are saved with your resume (PDF export and your
        public link use them too).
      </p>
    </div>
  );
};

// Tailor to Job — deterministic keyword match (works now) + grounded AI tailoring
// (dormant until the AI key is added). Saves the AI result as a new tailored resume variant.
const TailorPanel = ({ resume }) => {
  const navigate = useNavigate();
  const [jd, setJd] = useState('');
  const [match, setMatch] = useState(null);
  const [aiResult, setAiResult] = useState(null);
  const [loadingMatch, setLoadingMatch] = useState(false);
  const [loadingAi, setLoadingAi] = useState(false);
  const [creating, setCreating] = useState(false);
  const resultRef = useRef(null);

  // Tailoring returns a NEW suggested version (not an in-place edit) — scroll to it so the
  // result isn't missed below the fold when it arrives.
  useEffect(() => {
    if (aiResult && resultRef.current) resultRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [aiResult]);

  const runMatch = async () => {
    if (!jd.trim()) { toast.error('Paste a job description first'); return; }
    setLoadingMatch(true);
    setMatch(null);
    try {
      const { data } = await api.post('/api/tailor/match', { resume, jobDescription: jd });
      setMatch(data);
    } catch (e) {
      toast.error(e.response?.data?.error || 'Match analysis failed');
    } finally {
      setLoadingMatch(false);
    }
  };

  const runAi = async () => {
    if (!jd.trim()) { toast.error('Paste a job description first'); return; }
    setLoadingAi(true);
    setAiResult(null);
    try {
      const { data } = await api.post('/api/tailor/ai', { resume, jobDescription: jd });
      setAiResult(data);
    } catch (e) {
      const code = e.response?.data?.code;
      if (code === 'AI_NOT_CONFIGURED') {
        toast('✨ AI tailoring goes live once the API key is added — coming soon!', { icon: '⏳' });
      } else if (code === 'AI_LIMIT_REACHED' || code === 'QUOTA_EXCEEDED') {
        // Free-plan AI cap hit — the global UpgradeModal opens via the api.js 402 interceptor.
      } else {
        toast.error(e.response?.data?.error || 'AI tailoring failed');
      }
    } finally {
      setLoadingAi(false);
    }
  };

  const createVariant = async () => {
    if (!aiResult) return;
    setCreating(true);
    try {
      const variant = {
        ...resume,
        personalInfo: { ...resume.personalInfo, summary: aiResult.tailoredSummary || resume.personalInfo?.summary },
        experience: (resume.experience || []).map((e, i) => {
          const t = (aiResult.tailoredExperience || []).find((x) => x.index === i);
          return t ? { ...e, description: t.description } : e;
        }),
      };
      delete variant._id;
      delete variant.share;
      const { data } = await api.post('/api/resumes', variant);
      toast.success('Tailored resume created');
      navigate(`/editor/${data._id}`);
    } catch (e) {
      toast.error('Failed to create tailored resume');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="glass-effect p-5 rounded-2xl mb-6">
      <h3 className="font-bold flex items-center gap-2 mb-3">
        <Target className="w-4 h-4 text-[#4248f5] dark:text-[#4248f5]" /> Tailor to Job
      </h3>

      <textarea
        value={jd}
        onChange={(e) => setJd(e.target.value)}
        placeholder="Paste the job description here…"
        className="w-full px-3 py-2 rounded-lg input-surface focus:outline-none focus:ring-2 focus:ring-[#4248f5] min-h-[110px] mb-3"
      />
      <div className="flex flex-wrap gap-2 mb-4">
        <button onClick={runMatch} disabled={loadingMatch} className="px-4 py-2 text-sm glass-effect rounded-lg disabled:opacity-50">
          {loadingMatch ? 'Analyzing…' : 'Analyze match'}
        </button>
        <button onClick={runAi} disabled={loadingAi} className="px-4 py-2 text-sm bg-[#4248f5] hover:bg-[#4248f5] text-white rounded-lg disabled:opacity-50 transition-colors flex items-center gap-1">
          <Sparkles className="w-4 h-4" /> {loadingAi ? 'Tailoring…' : 'Tailor with AI'}
        </button>
      </div>

      {/* Deterministic keyword match */}
      {match && (
        <div className="mb-4">
          <div className="flex justify-between text-sm mb-1">
            <span className="font-medium">Keyword match: {match.score}%</span>
            <span className="text-gray-500 dark:text-gray-400">{match.covered}/{match.total} keywords</span>
          </div>
          <div className="h-2 rounded-full bg-gray-200 dark:bg-white/10 overflow-hidden mb-3">
            <div className="h-2 rounded-full bg-[#4248f5]" style={{ width: `${match.score}%` }} />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {match.keywords.map((k, i) => (
              <span
                key={i}
                className={`text-xs px-2 py-0.5 rounded-full ${k.covered ? 'bg-[#4248f5]/15 text-[#4248f5] dark:text-[#4248f5]' : 'bg-gray-400/15 text-gray-500 dark:text-gray-400 line-through'}`}
              >
                {k.term}
              </span>
            ))}
          </div>
          {match.missing.length > 0 && (
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
              Missing keywords aren't in your resume — add them only if they're genuinely true for you.
            </p>
          )}
        </div>
      )}

      {/* AI tailoring result */}
      {aiResult && (
        <div ref={resultRef} className="border-t border-white/30 dark:border-white/10 pt-4">
          {aiResult.tailoredSummary && (
            <div className="mb-3">
              <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wide">Tailored summary</p>
              <p className="text-sm text-gray-700 dark:text-gray-200">{aiResult.tailoredSummary}</p>
            </div>
          )}
          <div className="grid md:grid-cols-2 gap-4 mb-4">
            <div>
              <p className="text-xs font-semibold text-[#4248f5] dark:text-[#4248f5] mb-1">Covered ({aiResult.matchReport?.covered?.length || 0})</p>
              <ul className="text-xs text-gray-600 dark:text-gray-300 space-y-1">
                {(aiResult.matchReport?.covered || []).map((c, i) => (
                  <li key={i}><span className="font-medium">{c.requirement}</span> — {c.evidence}</li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-xs font-semibold text-amber-600 dark:text-amber-400 mb-1">Missing ({aiResult.matchReport?.missing?.length || 0})</p>
              <ul className="text-xs text-gray-600 dark:text-gray-300 space-y-1">
                {(aiResult.matchReport?.missing || []).map((m, i) => (
                  <li key={i}><span className="font-medium">{m.requirement}</span> — {m.suggestion}</li>
                ))}
              </ul>
            </div>
          </div>
          <button onClick={createVariant} disabled={creating} className="px-4 py-2 text-sm bg-[#4248f5] hover:bg-[#4248f5] text-white rounded-lg disabled:opacity-50 transition-colors">
            {creating ? 'Creating…' : 'Save as tailored resume'}
          </button>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
            This creates a <span className="font-medium">new resume in your Dashboard</span> — your current resume is left unchanged.
          </p>
        </div>
      )}
    </div>
  );
};

// ATS Check — shows what an ATS extracts + concrete pass/warn/fail checks (no AI needed).
const ATS_STATUS = {
  pass: { color: 'text-green-600 dark:text-green-400', Icon: CheckCircle2 },
  warn: { color: 'text-amber-600 dark:text-amber-400', Icon: AlertTriangle },
  fail: { color: 'text-red-600 dark:text-red-400', Icon: XCircle },
};

const AtsPanel = ({ resume }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const run = async () => {
    setLoading(true);
    try {
      const res = await api.post('/api/ats/analyze', { resume });
      setData(res.data);
    } catch (e) {
      toast.error('ATS analysis failed');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { run(); }, []);

  if (loading) {
    return <div className="glass-effect p-4 rounded-2xl mb-6 text-sm text-gray-600 dark:text-gray-300">Analyzing resume…</div>;
  }
  if (!data) return null;

  const { summary, checks, extracted } = data;
  const pct = summary.total ? Math.round((summary.pass / summary.total) * 100) : 0;

  return (
    <div className="glass-effect p-5 rounded-2xl mb-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
        <h3 className="font-bold flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#4248f5] dark:text-[#4248f5]" /> ATS Check
        </h3>
        <button onClick={run} className="px-3 py-1.5 text-sm glass-effect rounded-lg">Re-run</button>
      </div>

      {/* Readiness */}
      <div className="mb-4">
        <div className="flex justify-between text-sm mb-1">
          <span className="font-medium">{summary.pass}/{summary.total} checks passed</span>
          <span className="text-gray-500 dark:text-gray-400">
            {summary.fail} fail · {summary.warn} warn · {summary.pass} pass
          </span>
        </div>
        <div className="h-2 rounded-full bg-gray-200 dark:bg-white/10 overflow-hidden">
          <div className="h-2 rounded-full bg-[#4248f5]" style={{ width: `${pct}%` }} />
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        {/* Checks */}
        <div>
          <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-2 uppercase tracking-wide">Checks</p>
          <ul className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {checks.map((c) => {
              const s = ATS_STATUS[c.status] || ATS_STATUS.warn;
              const Icon = s.Icon;
              return (
                <li key={c.id} className="flex items-start gap-2">
                  <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${s.color}`} />
                  <div className="min-w-0">
                    <p className="text-sm font-medium">{c.label}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{c.detail}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Extracted view */}
        <div>
          <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-2 uppercase tracking-wide">What the ATS extracts</p>
          <div className="text-sm space-y-1 text-gray-700 dark:text-gray-200">
            <p><span className="text-gray-500 dark:text-gray-400">Name:</span> {extracted.name || '—'}</p>
            <p><span className="text-gray-500 dark:text-gray-400">Email:</span> {extracted.email || '—'}</p>
            <p><span className="text-gray-500 dark:text-gray-400">Phone:</span> {extracted.phone || '—'}</p>
            <p><span className="text-gray-500 dark:text-gray-400">Location:</span> {extracted.location || '—'}</p>
            <p><span className="text-gray-500 dark:text-gray-400">Links:</span> {extracted.links.length ? extracted.links.join(', ') : '—'}</p>
            <p className="text-gray-500 dark:text-gray-400 mt-2">Positions ({extracted.positions.length}):</p>
            <ul className="list-disc list-inside">
              {extracted.positions.map((p, i) => (
                <li key={i} className="truncate">{p.title || '?'}{p.company ? ` @ ${p.company}` : ''} <span className="text-gray-400">({p.dates})</span></li>
              ))}
            </ul>
            <p><span className="text-gray-500 dark:text-gray-400">Skills parsed:</span> {extracted.skills.length}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

// GitHub proof-of-work import — pull public repos and add chosen ones as projects.
const GithubImportPanel = ({ onImport }) => {
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [projects, setProjects] = useState(null);
  const [selected, setSelected] = useState({});

  const fetchRepos = async () => {
    if (!username.trim()) { toast.error('Enter a GitHub username'); return; }
    setLoading(true);
    setProjects(null);
    setSelected({});
    try {
      const { data } = await api.get(`/api/github/${encodeURIComponent(username.trim())}/projects`);
      setProjects(data.projects);
      const sel = {};
      data.projects.forEach((_, i) => { sel[i] = true; });
      setSelected(sel);
      if (!data.projects.length) toast('No public repositories found', { icon: 'ℹ️' });
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to fetch from GitHub');
    } finally {
      setLoading(false);
    }
  };

  const toggle = (i) => setSelected((s) => ({ ...s, [i]: !s[i] }));

  const importSelected = () => {
    const items = (projects || []).filter((_, i) => selected[i]);
    if (!items.length) { toast.error('Select at least one repository'); return; }
    onImport(items);
    toast.success(`Imported ${items.length} project${items.length > 1 ? 's' : ''}`);
  };

  return (
    <div className="glass-effect p-5 rounded-2xl mb-6">
      <h3 className="font-bold flex items-center gap-2 mb-3">
        <Github className="w-4 h-4 text-[#4248f5] dark:text-[#4248f5]" /> Import from GitHub
      </h3>

      <div className="flex flex-wrap items-center gap-2 mb-4">
        <input
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && fetchRepos()}
          placeholder="GitHub username"
          className="flex-1 min-w-[180px] px-3 py-2 rounded-lg input-surface focus:outline-none focus:ring-2 focus:ring-[#4248f5]"
        />
        <button
          onClick={fetchRepos}
          disabled={loading}
          className="px-4 py-2 text-sm bg-[#4248f5] hover:bg-[#4248f5] text-white rounded-lg disabled:opacity-50 transition-colors"
        >
          {loading ? 'Fetching…' : 'Fetch repos'}
        </button>
      </div>

      {projects && projects.length > 0 && (
        <>
          <ul className="space-y-2 max-h-72 overflow-y-auto mb-4">
            {projects.map((p, i) => (
              <li key={i} className="flex items-start gap-3 p-3 rounded-lg bg-white/40 dark:bg-white/5 border border-white/40 dark:border-white/10">
                <input type="checkbox" checked={!!selected[i]} onChange={() => toggle(i)} className="mt-1" />
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold">{p.name}</span>
                    {p.stars > 0 && <span className="text-xs text-gray-500 dark:text-gray-400">★ {p.stars}</span>}
                    {(p.technologies || []).slice(0, 4).map((t, ti) => (
                      <span key={ti} className="text-xs px-2 py-0.5 rounded-full bg-[#4248f5]/10 text-[#4248f5] dark:text-[#4248f5]">{t}</span>
                    ))}
                  </div>
                  {p.description && <p className="text-sm text-gray-600 dark:text-gray-300 truncate">{p.description}</p>}
                </div>
              </li>
            ))}
          </ul>
          <button
            onClick={importSelected}
            className="px-4 py-2 text-sm bg-[#4248f5] hover:bg-[#4248f5] text-white rounded-lg transition-colors"
          >
            Add selected to projects
          </button>
        </>
      )}
    </div>
  );
};

// Share & Analytics panel — publish a public link and see recruiter view stats.
const SharePanel = ({ resumeId }) => {
  const [info, setInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const publicUrl = info?.slug ? `${window.location.origin}/r/${info.slug}` : '';

  const load = async () => {
    try {
      const { data } = await api.get(`/api/resumes/${resumeId}/analytics`);
      setInfo(data);
    } catch (e) {
      // leave info null
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (resumeId) load();
    else setLoading(false);
  }, [resumeId]);

  const publish = async () => {
    setBusy(true);
    try { await api.post(`/api/resumes/${resumeId}/publish`); await load(); track('hosted_link_published', {}); toast.success('Resume published'); }
    catch (e) { toast.error('Failed to publish'); }
    finally { setBusy(false); }
  };

  const unpublish = async () => {
    setBusy(true);
    try { await api.post(`/api/resumes/${resumeId}/unpublish`); await load(); toast.success('Public link disabled'); }
    catch (e) { toast.error('Failed to unpublish'); }
    finally { setBusy(false); }
  };

  const copy = async () => {
    if (!publicUrl) return;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(publicUrl);
      } else {
        const input = document.createElement('input');
        input.value = publicUrl;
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

  if (!resumeId) {
    return (
      <div className="glass-effect p-4 rounded-2xl mb-6 text-sm text-gray-600 dark:text-gray-300">
        Save your resume first to get a shareable link.
      </div>
    );
  }
  if (loading) {
    return <div className="glass-effect p-4 rounded-2xl mb-6 text-sm text-gray-600 dark:text-gray-300">Loading share info…</div>;
  }

  return (
    <div className="glass-effect p-5 rounded-2xl mb-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
        <h3 className="font-bold flex items-center gap-2">
          <Share2 className="w-4 h-4 text-[#4248f5] dark:text-[#4248f5]" /> Share &amp; Analytics
        </h3>
        {info?.published ? (
          <button onClick={unpublish} disabled={busy} className="px-3 py-1.5 text-sm glass-effect rounded-lg disabled:opacity-50">
            Unpublish
          </button>
        ) : (
          <button onClick={publish} disabled={busy} className="px-3 py-1.5 text-sm bg-[#4248f5] hover:bg-[#4248f5] text-white rounded-lg disabled:opacity-50 transition-colors">
            Publish public link
          </button>
        )}
      </div>

      {info?.published && (
        <>
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <input readOnly value={publicUrl} className="flex-1 min-w-[200px] px-3 py-2 rounded-lg input-surface text-sm" />
            <button onClick={copy} className="px-3 py-2 text-sm bg-[#4248f5] hover:bg-[#4248f5] text-white rounded-lg transition-colors">Copy</button>
            <a href={publicUrl} target="_blank" rel="noreferrer" className="px-3 py-2 text-sm glass-effect rounded-lg text-gray-700 dark:text-gray-200">Open</a>
          </div>
          <div className="grid grid-cols-2 gap-3 mb-3">
            <div className="p-3 rounded-xl bg-[#4248f5]/10 border border-[#4248f5]/20">
              <p className="text-2xl font-bold">{info.total}</p>
              <p className="text-xs text-gray-600 dark:text-gray-300">Total views</p>
            </div>
            <div className="p-3 rounded-xl bg-[#4248f5]/10 border border-[#4248f5]/20">
              <p className="text-2xl font-bold">{info.last7Days}</p>
              <p className="text-xs text-gray-600 dark:text-gray-300">Last 7 days</p>
            </div>
          </div>
          {info.recent?.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">Recent views</p>
              <ul className="text-xs text-gray-600 dark:text-gray-300 space-y-1 max-h-32 overflow-y-auto">
                {info.recent.map((v, i) => (
                  <li key={i} className="flex justify-between gap-2">
                    <span>{new Date(v.at).toLocaleString()}</span>
                    <span className="truncate text-gray-400 dark:text-gray-500">{v.referrer || 'direct'}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
    </div>
  );
};

// Payment Modal — dual gateway, one-time template purchase.
// India → Razorpay (INR hosted Checkout); International → PayPal (USD SDK buttons). User toggles.
const TEMPLATE_LABELS = {
  'premium-1': { name: 'Executive Pro', usd: '$9.99', inr: '₹799' },
  'premium-2': { name: 'Tech Innovator', usd: '$9.99', inr: '₹799' },
  'premium-3': { name: 'Designer Elite', usd: '$14.99', inr: '₹1,299' },
  'premium-4': { name: 'Academic Scholar', usd: '$14.99', inr: '₹1,299' },
};
const RAZORPAY_SRC = 'https://checkout.razorpay.com/v1/checkout.js';
const PAYPAL_SRC = (clientId) => `https://www.paypal.com/sdk/js?client-id=${clientId}&currency=USD`;

const PaymentModal = ({ templateId, onSuccess, onCancel }) => {
  const { user, updateUser } = useAuth();
  const [gateway, setGateway] = useState('razorpay'); // 'razorpay' (India) | 'paypal' (International)
  const [processing, setProcessing] = useState(false);
  const paypalRef = useRef(null);
  const info = TEMPLATE_LABELS[templateId] || { name: 'Premium template', usd: '', inr: '' };

  useEffect(() => {
    track('checkout_started', { kind: 'template', item: templateId });
  }, [templateId]);

  // India: Razorpay hosted Checkout (UPI / Card / Netbanking / Wallet).
  const payWithRazorpay = async () => {
    setProcessing(true);
    try {
      await loadScript(RAZORPAY_SRC);
      const { data } = await api.post('/api/payments/razorpay/order', { templateId });
      const rzp = new window.Razorpay({
        key: data.keyId,
        order_id: data.orderId,
        amount: data.amount,
        currency: data.currency,
        name: 'ResumeAI',
        description: info.name,
        prefill: { name: user?.name || '', email: user?.email || '' },
        theme: { color: '#0d9488' },
        handler: async (resp) => {
          try {
            const { data: verified } = await api.post('/api/payments/razorpay/verify', {
              razorpay_order_id: resp.razorpay_order_id,
              razorpay_payment_id: resp.razorpay_payment_id,
              razorpay_signature: resp.razorpay_signature,
            });
            updateUser({ purchasedTemplates: verified.purchasedTemplates });
            track('template_purchased', { templateId, gateway: 'razorpay', value: Number(String(info.inr).replace(/[^\d.]/g, '')) || undefined, currency: 'INR' });
            onSuccess();
          } catch {
            toast.error('Payment verification failed');
          } finally {
            setProcessing(false);
          }
        },
        modal: { ondismiss: () => setProcessing(false) },
      });
      rzp.on('payment.failed', () => {
        toast.error('Payment failed');
        setProcessing(false);
      });
      rzp.open();
    } catch {
      toast.error('Could not start Razorpay checkout');
      setProcessing(false);
    }
  };

  // International: PayPal JS SDK buttons, rendered when the PayPal tab is active.
  useEffect(() => {
    if (gateway !== 'paypal') return;
    const clientId = import.meta.env.VITE_PAYPAL_CLIENT_ID;
    if (!clientId) {
      toast.error('PayPal is not configured');
      return;
    }
    let cancelled = false;
    loadScript(PAYPAL_SRC(clientId))
      .then(() => {
        if (cancelled || !window.paypal || !paypalRef.current) return;
        paypalRef.current.innerHTML = '';
        window.paypal
          .Buttons({
            style: { color: 'gold', shape: 'pill', label: 'pay' },
            createOrder: async () => {
              const { data } = await api.post('/api/payments/paypal/order', { templateId });
              return data.orderId;
            },
            onApprove: async (approval) => {
              try {
                const { data: captured } = await api.post('/api/payments/paypal/capture', {
                  templateId,
                  orderId: approval.orderID,
                });
                updateUser({ purchasedTemplates: captured.purchasedTemplates });
                track('template_purchased', { templateId, gateway: 'paypal', value: Number(String(info.usd).replace(/[^\d.]/g, '')) || undefined, currency: 'USD' });
                onSuccess();
              } catch {
                toast.error('Payment capture failed');
              }
            },
            onError: () => toast.error('PayPal error'),
          })
          .render(paypalRef.current);
      })
      .catch(() => toast.error('Could not load PayPal'));
    return () => {
      cancelled = true;
    };
  }, [gateway, templateId]);

  return (
    <div className="min-h-screen flex items-center justify-center px-6 pt-24 pb-20">
      <div className="glass-effect p-8 rounded-3xl max-w-md w-full">
        <h2 className="text-3xl font-bold mb-2 gradient-text">Unlock {info.name}</h2>
        <p className="text-sm text-gray-600 dark:text-gray-300 mb-6">
          <span className="font-semibold">One-time</span> purchase of this template — yours forever, on
          every resume. This is <span className="font-semibold">not</span> the monthly Pro AI subscription.
        </p>

        {/* Gateway toggle */}
        <div className="flex gap-2 mb-6 p-1 glass-effect rounded-xl">
          <button
            type="button"
            onClick={() => setGateway('razorpay')}
            className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all ${
              gateway === 'razorpay'
                ? 'bg-[#4248f5] text-white'
                : 'text-gray-600 dark:text-gray-300 hover:bg-white/50 dark:hover:bg-white/10'
            }`}
          >
            🇮🇳 India · {info.inr}
          </button>
          <button
            type="button"
            onClick={() => setGateway('paypal')}
            className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all ${
              gateway === 'paypal'
                ? 'bg-[#4248f5] text-white'
                : 'text-gray-600 dark:text-gray-300 hover:bg-white/50 dark:hover:bg-white/10'
            }`}
          >
            🌍 International · {info.usd}
          </button>
        </div>

        {gateway === 'razorpay' ? (
          <button
            type="button"
            onClick={payWithRazorpay}
            disabled={processing}
            className="w-full py-3 bg-[#4248f5] hover:bg-[#4248f5] text-white rounded-xl font-semibold disabled:opacity-50 transition-colors"
          >
            {processing ? 'Processing…' : `Pay ${info.inr} with Razorpay`}
          </button>
        ) : (
          <div ref={paypalRef} className="min-h-[48px]" />
        )}

        <button
          type="button"
          onClick={onCancel}
          className="w-full mt-4 py-3 glass-effect text-gray-700 dark:text-gray-200 rounded-xl font-semibold hover:bg-white/70 dark:hover:bg-white/10 transition-all"
        >
          Cancel
        </button>
      </div>
    </div>
  );
};

export default Editor;
