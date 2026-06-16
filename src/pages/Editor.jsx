import { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Save, Download, Eye, EyeOff, Plus, Trash2 } from 'lucide-react';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import ModernTemplate from '../templates/ModernTemplate';
import ProfessionalTemplate from '../templates/ProfessionalTemplate';
import CreativeTemplate from '../templates/CreativeTemplate';
import PremiumTemplate1 from '../templates/PremiumTemplate1';
import PremiumTemplate2 from '../templates/PremiumTemplate2';
import PremiumTemplate3 from '../templates/PremiumTemplate3';
import PremiumTemplate4 from '../templates/PremiumTemplate4';

const stripePromise = loadStripe('pk_test_your_publishable_key'); // Replace with your key

// Blank rows used when adding a new entry to each section.
const BLANK = {
  experience: { company: '', position: '', location: '', startDate: '', endDate: '', current: false, description: '' },
  education: { institution: '', degree: '', field: '', location: '', startDate: '', endDate: '', gpa: '' },
  skills: { category: '', items: [] },
  projects: { name: '', description: '', technologies: [], link: '', startDate: '', endDate: '' },
  certifications: { name: '', issuer: '', date: '', credentialId: '' },
  languages: { language: '', proficiency: '' },
};

const Editor = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [showPreview, setShowPreview] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showPayment, setShowPayment] = useState(false);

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
    },
    experience: [],
    education: [],
    skills: [],
    projects: [],
    certifications: [],
    languages: [],
  });

  useEffect(() => {
    if (id) {
      fetchResume();
    }
    if (needsPurchase) {
      setShowPayment(true);
    }
  }, [id]);

  const fetchResume = async () => {
    try {
      const response = await api.get(`/api/resumes/${id}`);
      setResumeData(response.data);
    } catch (error) {
      toast.error('Failed to load resume');
    }
  };

  const saveResume = async () => {
    setSaving(true);
    try {
      if (id) {
        await api.put(`/api/resumes/${id}`, resumeData);
        toast.success('Resume saved');
      } else {
        const response = await api.post('/api/resumes', resumeData);
        navigate(`/editor/${response.data._id}`);
        toast.success('Resume created');
      }
    } catch (error) {
      toast.error('Failed to save resume');
    } finally {
      setSaving(false);
    }
  };

  const exportToPDF = async () => {
    const element = document.getElementById('resume-preview');
    if (!element) return;

    toast.loading('Generating PDF...');
    try {
      const canvas = await html2canvas(element, { scale: 2 });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`resume-${resumeData.personalInfo.fullName || 'download'}.pdf`);
      toast.dismiss();
      toast.success('PDF downloaded');
    } catch (error) {
      toast.dismiss();
      toast.error('PDF generation failed');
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

  const renderTemplate = () => {
    const props = { data: resumeData };
    switch (templateId) {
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
      <Elements stripe={stripePromise}>
        <PaymentModal
          templateId={templateId}
          onSuccess={() => {
            setShowPayment(false);
            toast.success('Purchase successful!');
          }}
          onCancel={() => navigate('/templates')}
        />
      </Elements>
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
              className="px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-xl font-medium flex items-center gap-2 disabled:opacity-50 transition-colors"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving...' : 'Save'}
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={exportToPDF}
              className="px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-xl font-medium flex items-center gap-2 transition-colors"
            >
              <Download className="w-4 h-4" />
              Export PDF
            </motion.button>
          </div>
        </div>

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
            />
          </div>

          {/* Preview Panel */}
          {showPreview && (
            <div className="sticky top-28">
              <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
                <div id="resume-preview" className="min-h-[1000px]">
                  {renderTemplate()}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ---- Small reusable field helpers -------------------------------------------------

const inputClass =
  'w-full px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 input-surface';

const Field = ({ label, ...props }) => (
  <div>
    {label && <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">{label}</label>}
    <input className={inputClass} {...props} />
  </div>
);

const SectionHeader = ({ title, onAdd }) => (
  <div className="flex items-center justify-between mb-4">
    <h3 className="text-xl font-bold">{title}</h3>
    <button
      onClick={onAdd}
      className="px-3 py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-xl text-sm font-medium flex items-center gap-1 transition-colors"
    >
      <Plus className="w-4 h-4" /> Add
    </button>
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

// ---- Editor Form ------------------------------------------------------------------

const EditorForm = ({ data, updatePersonalInfo, addItem, updateItem, removeItem, updateListField }) => {
  return (
    <div className="space-y-8">
      {/* Personal Info */}
      <section>
        <h3 className="text-xl font-bold mb-4">Personal Information</h3>
        <div className="grid gap-4">
          <Field
            placeholder="Full Name"
            value={data.personalInfo.fullName}
            onChange={(e) => updatePersonalInfo('fullName', e.target.value)}
          />
          <div className="grid grid-cols-2 gap-4">
            <Field
              type="email"
              placeholder="Email"
              value={data.personalInfo.email}
              onChange={(e) => updatePersonalInfo('email', e.target.value)}
            />
            <Field
              type="tel"
              placeholder="Phone"
              value={data.personalInfo.phone}
              onChange={(e) => updatePersonalInfo('phone', e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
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
          <div className="grid grid-cols-2 gap-4">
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
          <textarea
            placeholder="Professional Summary"
            value={data.personalInfo.summary}
            onChange={(e) => updatePersonalInfo('summary', e.target.value)}
            className="w-full px-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 input-surface min-h-[100px]"
          />
        </div>
      </section>

      {/* Experience */}
      <section>
        <SectionHeader title="Experience" onAdd={() => addItem('experience')} />
        {data.experience.map((exp, index) => (
          <Card key={index}>
            <div className="grid grid-cols-2 gap-2">
              <Field
                placeholder="Company"
                value={exp.company}
                onChange={(e) => updateItem('experience', index, 'company', e.target.value)}
              />
              <Field
                placeholder="Position"
                value={exp.position}
                onChange={(e) => updateItem('experience', index, 'position', e.target.value)}
              />
            </div>
            <Field
              placeholder="Location"
              value={exp.location}
              onChange={(e) => updateItem('experience', index, 'location', e.target.value)}
            />
            <div className="grid grid-cols-2 gap-2">
              <Field
                placeholder="Start Date (e.g. Jan 2022)"
                value={exp.startDate}
                onChange={(e) => updateItem('experience', index, 'startDate', e.target.value)}
              />
              <Field
                placeholder="End Date"
                value={exp.endDate}
                disabled={exp.current}
                onChange={(e) => updateItem('experience', index, 'endDate', e.target.value)}
              />
            </div>
            <label className="flex items-center gap-2 text-sm text-gray-600">
              <input
                type="checkbox"
                checked={!!exp.current}
                onChange={(e) => updateItem('experience', index, 'current', e.target.checked)}
              />
              I currently work here
            </label>
            <textarea
              placeholder="Description"
              value={exp.description}
              onChange={(e) => updateItem('experience', index, 'description', e.target.value)}
              className={`${inputClass} min-h-[80px]`}
            />
            <RemoveButton onClick={() => removeItem('experience', index)} />
          </Card>
        ))}
      </section>

      {/* Education */}
      <section>
        <SectionHeader title="Education" onAdd={() => addItem('education')} />
        {data.education.map((edu, index) => (
          <Card key={index}>
            <Field
              placeholder="Institution"
              value={edu.institution}
              onChange={(e) => updateItem('education', index, 'institution', e.target.value)}
            />
            <div className="grid grid-cols-2 gap-2">
              <Field
                placeholder="Degree (e.g. B.Sc.)"
                value={edu.degree}
                onChange={(e) => updateItem('education', index, 'degree', e.target.value)}
              />
              <Field
                placeholder="Field of Study"
                value={edu.field}
                onChange={(e) => updateItem('education', index, 'field', e.target.value)}
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <Field
                placeholder="Start Date"
                value={edu.startDate}
                onChange={(e) => updateItem('education', index, 'startDate', e.target.value)}
              />
              <Field
                placeholder="End Date"
                value={edu.endDate}
                onChange={(e) => updateItem('education', index, 'endDate', e.target.value)}
              />
              <Field
                placeholder="GPA"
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
        <SectionHeader title="Skills" onAdd={() => addItem('skills')} />
        {data.skills.map((skill, index) => (
          <Card key={index}>
            <Field
              placeholder="Category (e.g. Languages)"
              value={skill.category}
              onChange={(e) => updateItem('skills', index, 'category', e.target.value)}
            />
            <Field
              placeholder="Skills (comma separated, e.g. JavaScript, Python, SQL)"
              value={(skill.items || []).join(', ')}
              onChange={(e) => updateListField('skills', index, 'items', e.target.value)}
            />
            <RemoveButton onClick={() => removeItem('skills', index)} />
          </Card>
        ))}
      </section>

      {/* Projects */}
      <section>
        <SectionHeader title="Projects" onAdd={() => addItem('projects')} />
        {data.projects.map((project, index) => (
          <Card key={index}>
            <Field
              placeholder="Project Name"
              value={project.name}
              onChange={(e) => updateItem('projects', index, 'name', e.target.value)}
            />
            <textarea
              placeholder="Description"
              value={project.description}
              onChange={(e) => updateItem('projects', index, 'description', e.target.value)}
              className={`${inputClass} min-h-[70px]`}
            />
            <Field
              placeholder="Technologies (comma separated)"
              value={(project.technologies || []).join(', ')}
              onChange={(e) => updateListField('projects', index, 'technologies', e.target.value)}
            />
            <Field
              placeholder="Link"
              value={project.link}
              onChange={(e) => updateItem('projects', index, 'link', e.target.value)}
            />
            <div className="grid grid-cols-2 gap-2">
              <Field
                placeholder="Start Date"
                value={project.startDate}
                onChange={(e) => updateItem('projects', index, 'startDate', e.target.value)}
              />
              <Field
                placeholder="End Date"
                value={project.endDate}
                onChange={(e) => updateItem('projects', index, 'endDate', e.target.value)}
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
              <Field
                placeholder="Date"
                value={cert.date}
                onChange={(e) => updateItem('certifications', index, 'date', e.target.value)}
              />
              <Field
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
    </div>
  );
};

// Payment Modal Component
const PaymentModal = ({ templateId, onSuccess, onCancel }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [processing, setProcessing] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setProcessing(true);
    try {
      const { data } = await api.post('/api/payments/create-payment-intent', {
        templateId,
      });

      const { error, paymentIntent } = await stripe.confirmCardPayment(data.clientSecret, {
        payment_method: {
          card: elements.getElement(CardElement),
        },
      });

      if (error) {
        toast.error(error.message);
      } else {
        await api.post('/api/payments/confirm-purchase', {
          templateId,
          paymentIntentId: paymentIntent.id,
        });
        onSuccess();
      }
    } catch (error) {
      toast.error('Payment failed');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="glass-effect p-8 rounded-3xl max-w-md w-full">
        <h2 className="text-3xl font-bold mb-6 gradient-text">Complete Purchase</h2>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="p-4 bg-white/80 dark:bg-white/90 rounded-xl">
            <CardElement />
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 py-3 glass-effect text-gray-700 dark:text-gray-200 rounded-xl font-semibold hover:bg-white/70 dark:hover:bg-white/10 transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!stripe || processing}
              className="flex-1 py-3 bg-teal-600 hover:bg-teal-500 text-white rounded-xl font-semibold disabled:opacity-50 transition-colors"
            >
              {processing ? 'Processing...' : 'Pay Now'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Editor;
