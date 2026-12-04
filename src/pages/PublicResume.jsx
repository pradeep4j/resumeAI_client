import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Download, FileText, Sparkles } from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { renderTemplate } from '../components/TemplatePreview';
import ScaledResumeFrame from '../components/ScaledResumeFrame';
import Seo from '../components/Seo';
import { track } from '../utils/analytics';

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
        if (!tracked.current) {
          tracked.current = true;
          api.post(`/api/public/resume/${slug}/view`).catch(() => {});
        }
      } catch {
        if (active) setNotFound(true);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [slug]);

  const exportToPDF = async () => {
    const element = document.getElementById('public-resume-export') || document.getElementById('public-resume');
    if (!element) return;
    toast.loading('Generating PDF...');
    try {
      const canvas = await html2canvas(element, { scale: 2, useCORS: true, backgroundColor: '#ffffff' });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`resume-${data?.personalInfo?.fullName || 'download'}.pdf`);
      track('resume_exported', { source: 'public' });
      toast.dismiss();
      toast.success('PDF downloaded');
    } catch {
      toast.dismiss();
      toast.error('PDF generation failed');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-24 pb-16 px-4">
        <div className="max-w-4xl mx-auto space-y-4">
          <div className="h-12 w-48 ml-auto rounded-xl skeleton-shimmer" />
          <div className="h-[680px] rounded-3xl skeleton-shimmer" />
        </div>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-center px-6 pt-20">
        <div className="p-4 rounded-2xl spatial-glass mb-4">
          <FileText className="w-14 h-14 text-slate-400 dark:text-slate-500" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Resume not available</h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 mb-6 max-w-sm">
          This link is invalid or the resume has been unpublished by its owner.
        </p>
        <Link to="/" className="btn-primary px-5 py-2.5 text-sm">
          Explore ResumeAI
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-16 px-3 sm:px-6">
      <Seo
        title={data?.personalInfo?.fullName ? `${data.personalInfo.fullName} — Resume` : 'Resume'}
        description={data?.personalInfo?.summary || 'A resume hosted on ResumeAI.'}
        noindex
      />
      <div className="max-w-4xl mx-auto">
        <div className="spatial-glass rounded-2xl p-3 sm:p-4 mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="font-bold text-sm sm:text-base text-slate-900 dark:text-white truncate">
              {data?.personalInfo?.fullName || 'Resume'}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">Hosted on ResumeAI · ATS-Verified</p>
          </div>
          <button type="button" onClick={exportToPDF} className="btn-primary px-4 py-2 text-xs sm:text-sm">
            <Download className="w-4 h-4" /> Download PDF
          </button>
        </div>

        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-200/80 dark:border-white/10">
          <ScaledResumeFrame id="public-resume">
            {renderTemplate(data.templateId, data)}
          </ScaledResumeFrame>
        </div>

        <div className="text-center mt-6">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-[#fc6203] dark:hover:text-[#ffa46b] transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" /> Built with ResumeAI
          </Link>
        </div>
      </div>

      {/* Off-screen unscaled A4 copy for crisp PDF export on <=768px screens */}
      <div aria-hidden="true" className="fixed left-[-99999px] top-0 w-[794px] bg-white pointer-events-none">
        <div id="public-resume-export" className="bg-white w-[794px]">
          {renderTemplate(data.templateId, data)}
        </div>
      </div>
    </div>
  );
};

export default PublicResume;
