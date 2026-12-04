import { Link } from 'react-router-dom';
import { FileText, Mail, ArrowUpRight, Sparkles } from 'lucide-react';
import { LEGAL_PAGES, CONTACT_EMAIL, COMPANY } from '../config/legal';

const PRODUCT_LINKS = [
  { path: '/features', label: 'Features' },
  { path: '/templates', label: 'Templates' },
  { path: '/pricing', label: 'Pricing' },
  { path: '/ai-resume-builder', label: 'AI Resume Builder' },
];

export default function Footer() {
  const legal = LEGAL_PAGES.filter((p) => p.enabled && p.showInFooter);
  const year = new Date().getFullYear();
  const linkCls =
    'inline-flex items-center gap-1 text-sm text-slate-600 dark:text-slate-400 hover:text-[#fc6203] dark:hover:text-[#ffa46b] transition-colors';

  return (
    <footer className="relative mt-16 border-t border-slate-200/80 dark:border-[#73462a]/40 bg-white/60 dark:bg-gradient-to-b dark:from-[#73462a]/25 dark:via-[#26160c]/90 dark:to-[#140b06]/95 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
          <div className="sm:col-span-2 md:col-span-1">
            <Link to="/" className="inline-flex items-center gap-2.5 mb-3 group">
              <div className="p-2 bg-gradient-to-br from-[#fc6203] to-orange-500 rounded-xl shadow-md shadow-[#fc6203]/20 group-hover:scale-105 transition-transform">
                <FileText className="w-4 h-4 text-white" />
              </div>
              <span className="text-lg font-extrabold font-display gradient-text">{COMPANY}</span>
            </Link>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-xs">
              AI-powered resume intelligence — build grounded, ATS-ready resumes and track applications in minutes.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium spatial-badge">
              <Sparkles className="w-3.5 h-3.5" />
              <span>ATS-Verified Templates</span>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-200 mb-3.5">
              Product
            </h3>
            <ul className="space-y-2.5">
              {PRODUCT_LINKS.map((l) => (
                <li key={l.path}>
                  <Link to={l.path} className={linkCls}>
                    <span>{l.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-200 mb-3.5">
              Legal & Info
            </h3>
            <ul className="space-y-2.5">
              {legal.map((l) => (
                <li key={l.path}>
                  <Link to={l.path} className={linkCls}>
                    <span>{l.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-200 mb-3.5">
              Contact
            </h3>
            <a href={`mailto:${CONTACT_EMAIL}`} className={`${linkCls} break-all`}>
              <Mail className="w-4 h-4 shrink-0" />
              <span>{CONTACT_EMAIL}</span>
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0 opacity-60" />
            </a>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-200/80 dark:border-white/[0.08] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <span>© {year} {COMPANY}. All rights reserved.</span>
          <span>Built with adaptable dark &amp; light mode · Mobile ready</span>
        </div>
      </div>
    </footer>
  );
}
