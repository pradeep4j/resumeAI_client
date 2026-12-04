import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, ArrowRight, Sparkles, ChevronDown } from 'lucide-react';
import Seo from './Seo';
import JsonLd from './JsonLd';
import { SITE_NAME, canonical } from '../config/seo';

export default function LandingPage({ slug, title, description, h1, subtitle, features = [], faqs = [] }) {
  const [open, setOpen] = useState(0);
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
    <div className="min-h-screen pb-20">
      <Seo title={title} description={description} path={path} />
      <JsonLd data={breadcrumbJsonLd} />
      {faqJsonLd && <JsonLd data={faqJsonLd} />}

      {/* Hero */}
      <div className="relative overflow-hidden pt-28 sm:pt-32 pb-12 px-4 sm:px-6">
        <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none">
          <div className="absolute w-96 h-96 bg-[#fc6203]/20 dark:bg-[#fc6203]/25 rounded-full blur-[110px] -top-16 left-1/4 animate-aurora" />
          <div className="absolute w-80 h-80 bg-amber-400/15 dark:bg-orange-500/20 rounded-full blur-[100px] top-10 right-1/4 animate-aurora-reverse" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          className="max-w-3xl mx-auto text-center"
        >
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full spatial-badge text-xs sm:text-sm font-semibold mb-5">
            <Sparkles className="w-4 h-4" /> {SITE_NAME}
          </span>
          <h1 className="type-h1 text-slate-900 dark:text-white mb-4">{h1}</h1>
          <p className="type-lead text-slate-600 dark:text-slate-300 mb-8 max-w-2xl mx-auto">{subtitle}</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/register" className="btn-primary px-6 py-3.5 text-sm sm:text-base">
              <span>Get started free</span>
              <ArrowRight className="w-4 h-4 animate-bounce-subtle" />
            </Link>
            <Link to="/pricing" className="btn-secondary px-6 py-3.5 text-sm sm:text-base">
              See pricing
            </Link>
          </div>
        </motion.div>
      </div>

      {/* Features */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-16">
          {features.map((f, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: Math.min(i * 0.05, 0.3) }}
              className="card-interactive rounded-3xl p-6 group"
            >
              <div className="w-10 h-10 rounded-xl bg-[#fc6203]/12 text-[#fc6203] dark:text-[#ff8538] border border-[#fc6203]/20 grid place-items-center mb-4 group-hover:scale-110 transition-transform">
                <Check className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1.5">{f.title}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{f.body}</p>
            </motion.div>
          ))}
        </div>

        {/* FAQ */}
        {faqs.length > 0 && (
          <div className="max-w-3xl mx-auto">
            <h2 className="type-h2 text-slate-900 dark:text-white mb-6 text-center">Frequently asked</h2>
            <div className="space-y-3">
              {faqs.map((item, i) => {
                const isOpen = open === i;
                return (
                  <div key={i} className="spatial-glass rounded-2xl overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setOpen(isOpen ? null : i)}
                      className="w-full text-left px-5 py-4 font-semibold text-sm sm:text-base text-slate-900 dark:text-white flex items-center justify-between gap-4"
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        className={`w-4 h-4 shrink-0 text-[#fc6203] dark:text-[#ff8538] transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <p className="px-5 pb-4 text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
                            {item.a}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Bottom CTA */}
        <div className="spatial-glass rounded-3xl p-8 sm:p-12 mt-16 text-center relative overflow-hidden border-[#fc6203]/25">
          <div className="absolute inset-0 bg-gradient-to-r from-[#fc6203]/10 via-orange-500/10 to-amber-500/10 pointer-events-none" />
          <div className="relative z-10 max-w-xl mx-auto">
            <h2 className="type-h2 text-slate-900 dark:text-white mb-2">Ready to build your resume?</h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mb-6">
              Free forever to start — no credit card required.
            </p>
            <Link to="/register" className="btn-primary px-8 py-3.5 text-sm sm:text-base">
              <span>Create my resume</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
