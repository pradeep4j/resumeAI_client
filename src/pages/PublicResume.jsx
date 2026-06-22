import { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { Download, FileText } from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import api from '../utils/api';
import toast from 'react-hot-toast';
import ModernTemplate from '../templates/ModernTemplate';
import ProfessionalTemplate from '../templates/ProfessionalTemplate';
import CreativeTemplate from '../templates/CreativeTemplate';
import PremiumTemplate1 from '../templates/PremiumTemplate1';
import PremiumTemplate2 from '../templates/PremiumTemplate2';
import PremiumTemplate3 from '../templates/PremiumTemplate3';
import PremiumTemplate4 from '../templates/PremiumTemplate4';
import Seo from '../components/Seo';
import { track } from '../utils/analytics';

const renderTemplate = (templateId, data) => {
  const props = { data };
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

const PublicResume = () => {
  const { slug } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const tracked = useRef(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await api.get(`/api/public/resume/${slug}`);
        if (!active) return;
        setData(res.data);
        // Record a single view (guarded against StrictMode double-mount).
        if (!tracked.current) {
          tracked.current = true;
          api.post(`/api/public/resume/${slug}/view`).catch(() => {});
        }
      } catch (error) {
        if (active) setNotFound(true);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [slug]);

  const exportToPDF = async () => {
    const element = document.getElementById('public-resume');
    if (!element) return;
    toast.loading('Generating PDF...');
    try {
      const canvas = await html2canvas(element, { scale: 2, useCORS: true });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`resume-${data?.personalInfo?.fullName || 'download'}.pdf`);
      track('resume_exported', { source: 'public' });
      toast.dismiss();
      toast.success('PDF downloaded');
    } catch (error) {
      toast.dismiss();
      toast.error('PDF generation failed');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600 dark:border-teal-400"></div>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-center px-6">
        <FileText className="w-20 h-20 text-gray-300 dark:text-gray-600 mb-4" />
        <h1 className="text-2xl font-bold mb-2">Resume not available</h1>
        <p className="text-gray-600 dark:text-gray-300">This link is invalid or the resume is no longer published.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-16 px-4">
      <Seo
        title={data?.personalInfo?.fullName ? `${data.personalInfo.fullName} — Resume` : 'Resume'}
        description={data?.personalInfo?.summary || 'A resume hosted on ResumeAI.'}
        noindex
      />
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-end mb-4">
          <button
            onClick={exportToPDF}
            className="px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-xl font-medium flex items-center gap-2 transition-colors"
          >
            <Download className="w-4 h-4" /> Download PDF
          </button>
        </div>

        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
          <div id="public-resume" className="min-h-[1000px]">
            {renderTemplate(data.templateId, data)}
          </div>
        </div>

        <p className="text-center text-xs text-gray-400 dark:text-gray-500 mt-6">
          Built with ResumeAI
        </p>
      </div>
    </div>
  );
};

export default PublicResume;
