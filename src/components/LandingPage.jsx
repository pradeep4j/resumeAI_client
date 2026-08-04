import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check, ArrowRight, Sparkles } from 'lucide-react';
import Seo from './Seo';
import JsonLd from './JsonLd';
import { SITE_NAME, canonical } from '../config/seo';

// Shared layout for keyword landing pages: Seo + BreadcrumbList/FAQPage JSON-LD + hero h1 +
// feature grid + dual CTAs (Register + Pricing) + a visible FAQ. Config-only per page.
export default function LandingPage({ slug, title, description, h1, subtitle, features = [], faqs = [] }) {
  const [open, setOpen] = useState(null);
  const path = `/${slug}`;

  const faqJsonLd = faqs.length
    ? {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqs.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      }
    : null;

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: canonical('/') },
      { '@type': 'ListItem', position: 2, name: h1, item: canonical(path) },
    ],
  };

  return (
    <div className="min-h-screen pb-24 selection:bg-[#4248f5]/30">
      <Seo title={title} description={description} path={path} />
      <JsonLd data={breadcrumbJsonLd} />
      {faqJsonLd && <JsonLd data={faqJsonLd} />}

      {/* Hero */}
      <div className="relative overflow-hidden pt-32 pb-12 px-6">
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute w-96 h-96 bg-[#4248f5]/20 rounded-full blur-3xl -top-10 left-1/4 animate-pulse" />
        </div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl mx-auto text-center">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-effect text-[#4248f5] dark:text-[#4248f5] text-sm font-medium mb-5 border border-[#4248f5]/30">
            <Sparkles className="w-4 h-4 text-[#4248f5]" /> {SITE_NAME}
          </span>
          <h1 className="text-4xl md:text-5xl font-bold mb-4 leading-tight">{h1}</h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 mb-8">{subtitle}</p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link to="/register">
              <button className="px-6 py-3 bg-[#4248f5] hover:bg-[#353bd6] text-white rounded-xl font-semibold shadow-lg transition-all inline-flex items-center gap-1">
                Get started free <ArrowRight className="w-4 h-4" />
              </button>
            </Link>
            <Link to="/pricing">
              <button className="px-6 py-3 glass-effect rounded-xl font-semibold">See pricing</button>
            </Link>
          </div>
        </motion.div>
      </div>

      {/* Features */}
      <div className="max-w-5xl mx-auto px-6">
        <div className="grid md:grid-cols-3 gap-6 mb-16">
          {features.map((f, i) => (
            <div key={i} className="glass-effect rounded-2xl p-6">
              <Check className="w-6 h-6 text-[#4248f5] mb-3" />
              <h3 className="text-lg font-bold mb-1">{f.title}</h3>
              <p className="text-sm text-gray-600 dark:text-gray-300">{f.body}</p>
            </div>
          ))}
        </div>

        {/* FAQ */}
        {faqs.length > 0 && (
          <div className="max-w-3xl mx-auto">
            <h2 className="text-3xl font-bold mb-6 text-center">Frequently asked</h2>
            <div className="space-y-3">
              {faqs.map((item, i) => (
                <div key={i} className="glass-effect rounded-2xl overflow-hidden">
                  <button onClick={() => setOpen(open === i ? null : i)} className="w-full text-left px-5 py-4 font-semibold flex items-center justify-between">
                    {item.q}
                    <span className="text-[#4248f5] dark:text-[#4248f5]">{open === i ? '−' : '+'}</span>
                  </button>
                  {open === i && <p className="px-5 pb-4 text-gray-600 dark:text-gray-300 text-sm">{item.a}</p>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Bottom CTA */}
        <div className="glass-effect rounded-3xl p-10 mt-16 text-center border border-[#4248f5]/30">
          <h2 className="text-2xl font-bold mb-2">Ready to build your resume?</h2>
          <p className="text-gray-600 dark:text-gray-300 mb-5">Free forever to start — no credit card required.</p>
          <Link to="/register">
            <button className="px-8 py-3 bg-[#4248f5] hover:bg-[#353bd6] text-white rounded-xl font-semibold">Create my resume</button>
          </Link>
        </div>
      </div>
    </div>
  );



}


