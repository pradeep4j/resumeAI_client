import { Link } from 'react-router-dom';
import { FileText } from 'lucide-react';
import { LEGAL_PAGES, CONTACT_EMAIL, COMPANY } from '../config/legal';

const PRODUCT_LINKS = [
  { path: '/templates', label: 'Templates' },
  { path: '/pricing', label: 'Pricing' },
  { path: '/ai-resume-builder', label: 'AI Resume Builder' },
];

export default function Footer() {
  const legal = LEGAL_PAGES.filter((p) => p.enabled && p.showInFooter);
  const year = new Date().getFullYear();
  const linkCls = 'text-sm text-gray-500 dark:text-gray-400 hover:text-[#4248f5] dark:hover:text-[#4248f5] transition-colors';

  return (
    <footer className="glass-effect border-t border-white/20 dark:border-white/10 mt-10">
      <div className="max-w-7xl mx-auto px-6 py-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-2 mb-3">
              <div className="p-1.5 bg-[#4248f5] rounded-lg"><FileText className="w-4 h-4 text-white" /></div>
              <span className="text-lg font-bold gradient-text">{COMPANY}</span>
            </div>




            <p className="text-sm text-gray-500 dark:text-gray-400">AI resume builder — ATS-friendly resumes in minutes.</p>
          </div>

          <div>
            <h3 className="text-sm font-semibold mb-3">Product</h3>
            <ul className="space-y-2">
              {PRODUCT_LINKS.map((l) => (
                <li key={l.path}><Link to={l.path} className={linkCls}>{l.label}</Link></li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold mb-3">Legal</h3>
            <ul className="space-y-2">
              {legal.map((l) => (
                <li key={l.path}><Link to={l.path} className={linkCls}>{l.label}</Link></li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold mb-3">Contact</h3>
            <a href={`mailto:${CONTACT_EMAIL}`} className={linkCls}>{CONTACT_EMAIL}</a>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-white/10 text-sm text-gray-400 text-center">
          © {year} {COMPANY}. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
