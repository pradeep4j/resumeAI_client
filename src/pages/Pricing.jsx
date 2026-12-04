import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Crown, Check, Eye, X, ArrowRight, Sparkles, ChevronDown, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { renderTemplate, TemplateThumb } from '../components/TemplatePreview';
import ScaledResumeFrame from '../components/ScaledResumeFrame';
import { sampleResume } from '../utils/sampleResume';
import RazorpaySubscribeButton from '../components/RazorpaySubscribeButton';
import PayPalSubscribeButton from '../components/PayPalSubscribeButton';
import api from '../utils/api';
import Seo from '../components/Seo';

const premium = [
  { id: 'premium-1', name: 'Executive Pro', price: '$9.99', description: 'Sophisticated two-column design for C-suite and senior positions', features: ['Custom colors & fonts', 'Two-column executive layout', 'Sidebar profile & skills'] },
  { id: 'premium-2', name: 'Tech Innovator', price: '$9.99', description: 'Futuristic terminal aesthetic crafted for software pioneers', features: ['Custom colors & fonts', 'Terminal / code aesthetic', 'GitHub project import'] },
  { id: 'premium-3', name: 'Designer Elite', price: '$14.99', description: 'Stunning editorial layout for designers and creative leads', features: ['Custom colors & fonts', 'Portfolio showcase grid', 'Bold visual layout'] },
  { id: 'premium-4', name: 'Academic Scholar', price: '$14.99', description: 'Academic-focused layout for researchers, PhDs, and educators', features: ['Custom colors & fonts', 'Publications & research', 'Citations formatting'] },
];

const tiers = [
  { price: '$9.99', blurb: 'Polished executive & engineering templates — buy once, keep forever.', items: premium.filter((p) => p.price === '$9.99') },
  { price: '$14.99', blurb: 'Our most distinctive, design-forward & academic templates.', items: premium.filter((p) => p.price === '$14.99') },
];

const FAQ = [
  { q: 'Is it a one-time purchase?', a: 'Yes — buy a premium template once and use it on as many resumes as you like, forever.' },
  { q: 'Are the free templates really free?', a: 'Absolutely. The three free templates are free forever, with full editing and PDF export.' },
  { q: 'What do premium templates add?', a: 'Custom accent colors and fonts, plus template-specific perks like GitHub project import.' },
];

const PlanCard = ({ p, user, owns, onPreview }) => (
  <motion.div
    initial={{ opacity: 0, y: 18 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    className="group card-interactive rounded-3xl overflow-hidden flex flex-col"
  >
    <button type="button" onClick={onPreview} className="block w-full relative border-b border-slate-200/80 dark:border-white/10">
      <TemplateThumb templateId={p.id} data={sampleResume} />
      <span className="absolute inset-0 flex items-center justify-center bg-[#2b1a10]/0 group-hover:bg-[#2b1a10]/30 opacity-0 group-hover:opacity-100 transition-all">
        <span className="px-3.5 py-2 bg-white text-slate-900 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-1.5 shadow-xl">
          <Eye className="w-4 h-4" /> Preview A4
        </span>
      </span>
      <span className="absolute top-3 right-3 text-xs px-3 py-1 rounded-full bg-gradient-to-r from-[#73462a] to-[#3b2214] border border-[#73462a]/60 backdrop-blur-sm text-white font-semibold tabular-nums">
        {p.price} once
      </span>
      {owns(p.id) && (
        <span className="absolute top-3 left-3 text-xs px-2.5 py-1 rounded-full bg-emerald-500 text-white font-semibold flex items-center gap-1 shadow-sm">
          <Check className="w-3 h-3" /> Owned
        </span>
      )}
    </button>

    <div className="p-5 flex flex-col flex-1">
      <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mb-1">{p.name}</h3>
      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mb-4 leading-relaxed">{p.description}</p>
      <ul className="space-y-2 mb-5">
        {p.features.map((f, i) => (
          <li key={i} className="flex items-center gap-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            <Check className="w-4 h-4 text-[#fc6203] dark:text-[#ff8538] shrink-0" />
            <span>{f}</span>
          </li>
        ))}
      </ul>
      <div className="mt-auto">
        {owns(p.id) ? (
          <Link to={`/editor?template=${p.id}`} className="btn-secondary w-full py-2.5 text-sm">
            Use Template
          </Link>
        ) : (
          <Link
            to={
              user
                ? `/editor?template=${p.id}&purchase=true`
                : `/register?next=${encodeURIComponent(`/editor?template=${p.id}&purchase=true`)}`
            }
            className="btn-primary w-full py-2.5 text-sm"
          >
            Get {p.name} · {p.price}
          </Link>
        )}
      </div>
    </div>
  </motion.div>
);

const PRO_FEATURES = [
  'Unlimited Improve-with-AI rewrites',
  'Unlimited JD tailoring + keyword match reports',
  'Unlimited STAR interview prep via Pinecone RAG',
  'Everything in Free forever included',
];

const ProAISection = () => {
  const { user } = useAuth();
  const [gateway, setGateway] = useState('razorpay');
  const [plan, setPlan] = useState(null);

  useEffect(() => {
    if (!user) return undefined;
    let alive = true;
    api
      .get('/api/billing/me')
      .then(({ data }) => {
        if (alive) setPlan(data?.subscription?.plan || 'free');
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [user]);

  const isPro = plan === 'pro' || user?.subscription?.plan === 'pro';

  return (
    <div className="spatial-glass rounded-3xl p-6 sm:p-8 mb-14 border-[#fc6203]/35 relative overflow-hidden">
      <div className="absolute -top-24 -right-24 w-64 h-64 bg-[#fc6203]/15 rounded-full blur-3xl pointer-events-none" />
      <div className="flex flex-col md:flex-row md:items-center gap-8 relative z-10">
        <div className="flex-1">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full spatial-badge text-xs font-semibold mb-3">
            <Sparkles className="w-3.5 h-3.5" /> Pro AI · Monthly Subscription
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold font-display mb-1.5 flex flex-wrap items-baseline gap-2">
            <span className="gradient-text tabular-nums">$9</span>
            <span className="text-base sm:text-lg font-medium text-slate-500 dark:text-slate-400">/mo</span>
            <span className="text-sm sm:text-base font-medium text-slate-500 dark:text-slate-400 tabular-nums">· ₹749/mo</span>
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mb-5">
            Unlimited AI intelligence across Career Memory, JD Tailoring, and Interview Prep. Cancel anytime.
          </p>
          <ul className="grid sm:grid-cols-2 gap-2.5">
            {PRO_FEATURES.map((f, i) => (
              <li key={i} className="flex items-center gap-2 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                <Check className="w-4 h-4 text-[#fc6203] dark:text-[#ff8538] shrink-0" />
                <span>{f}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="w-full md:w-80 shrink-0">
          {!user ? (
            <Link to="/register" className="btn-primary w-full py-3.5 text-sm sm:text-base">
              <span>Create account to subscribe</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          ) : isPro ? (
            <div className="text-center rounded-2xl p-6 bg-emerald-500/10 border border-emerald-500/25">
              <Crown className="w-8 h-8 text-[#fc6203] dark:text-[#ff8538] mx-auto mb-2" />
              <p className="font-bold text-slate-900 dark:text-white">You're on Pro AI</p>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
                Unlimited AI is active across your workspace.
              </p>
            </div>
          ) : (
            <div className="space-y-3 p-4 rounded-2xl bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/[0.08]">
              <div className="flex gap-1.5 p-1 bg-white dark:bg-[#1e110a]/80 rounded-xl border border-slate-200/80 dark:border-[#73462a]/45">
                <button
                  type="button"
                  onClick={() => setGateway('razorpay')}
                  className={`flex-1 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                    gateway === 'razorpay'
                      ? 'bg-[#fc6203] text-white shadow'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  🇮🇳 India
                </button>
                <button
                  type="button"
                  onClick={() => setGateway('paypal')}
                  className={`flex-1 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                    gateway === 'paypal'
                      ? 'bg-[#fc6203] text-white shadow'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  🌍 International
                </button>
              </div>
              {gateway === 'razorpay' ? <RazorpaySubscribeButton /> : <PayPalSubscribeButton />}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const Pricing = () => {
  const { user } = useAuth();
  const [preview, setPreview] = useState(null);
  const [openFaq, setOpenFaq] = useState(0);

  const owns = (id) => user?.purchasedTemplates?.includes(id);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setPreview(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="min-h-screen pb-24">
      <Seo
        title="Pricing"
        description="Simple, one-time pricing — free templates, one-time premium unlocks, and an optional Pro AI subscription for unlimited AI."
        path="/pricing"
      />

      {/* Hero */}
      <div className="relative overflow-hidden pt-28 sm:pt-32 pb-10 px-4 sm:px-6">
        <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none">
          <div className="absolute w-96 h-96 bg-[#fc6203]/20 rounded-full blur-[110px] -top-12 left-1/4 animate-aurora" />
          <div className="absolute w-80 h-80 bg-amber-400/15 rounded-full blur-[110px] top-12 right-1/4 animate-aurora-reverse" />
        </div>
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl mx-auto text-center">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full spatial-badge text-xs sm:text-sm font-semibold mb-5">
            <Crown className="w-4 h-4" /> Transparent Pricing
          </span>
          <h1 className="type-h1 text-slate-900 dark:text-white mb-4">
            Simple, <span className="gradient-text">honest</span> pricing
          </h1>
          <p className="type-lead text-slate-600 dark:text-slate-300">
            Build free forever, unlock a premium template <span className="font-semibold text-slate-900 dark:text-white">once</span>, or add unlimited AI with Pro.
          </p>
        </motion.div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Free tier */}
        <div className="spatial-glass rounded-3xl p-5 sm:p-6 mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Check className="w-5 h-5 text-emerald-500" /> Free · $0 forever
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              3 ATS-safe templates, full editor, crisp PDF export, hosted resume link &amp; view analytics.
            </p>
          </div>
          <Link to="/templates" className="btn-secondary px-5 py-2.5 text-sm shrink-0 self-start sm:self-auto">
            Browse free templates
          </Link>
        </div>

        {/* Comparison clarity */}
        <div className="spatial-glass rounded-3xl p-5 sm:p-6 mb-10">
          <h2 className="text-base sm:text-lg font-bold text-center text-slate-900 dark:text-white mb-4">
            Two independent options — pick only what you need
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 sm:p-5 rounded-2xl border border-[#fc6203]/20 bg-[#fc6203]/[0.05]">
              <span className="inline-block text-[11px] font-bold tracking-wider text-[#fc6203] dark:text-[#ffa46b] mb-1">
                ONE-TIME · PER DESIGN
              </span>
              <p className="font-bold text-slate-900 dark:text-white">Premium templates — $9.99 / $14.99 once</p>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
                Pay once for a premium design (custom colors &amp; fonts, template perks). Yours forever — zero recurring fee.
              </p>
            </div>
            <div className="p-4 sm:p-5 rounded-2xl border border-[#fc6203]/20 bg-[#fc6203]/[0.05]">
              <span className="inline-block text-[11px] font-bold tracking-wider text-[#fc6203] dark:text-[#ffa46b] mb-1">
                MONTHLY · UNLIMITED AI
              </span>
              <p className="font-bold text-slate-900 dark:text-white">Pro AI — $9/mo (₹749/mo)</p>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
                Unlocks <span className="font-semibold text-amber-600 dark:text-amber-400">Unlimited AI RAG Power (Career Memory, JD Tailoring, Interviews)</span> across every template. Cancel anytime.
              </p>
            </div>
          </div>
          <p className="text-center text-xs text-slate-500 dark:text-slate-400 mt-3">
            A template purchase is <span className="font-semibold">never</span> a subscription.
          </p>
        </div>

        <ProAISection />

        {/* Paid tiers */}
        {tiers.map((tier) => (
          <div key={tier.price} className="mb-14">
            <div className="mb-6">
              <h2 className="text-2xl sm:text-3xl font-extrabold font-display text-slate-900 dark:text-white tabular-nums">
                {tier.price}{' '}
                <span className="text-sm sm:text-base font-medium text-slate-500 dark:text-slate-400">
                  · one-time, yours forever
                </span>
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mt-1">{tier.blurb}</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-4xl mx-auto">
              {tier.items.map((p) => (
                <PlanCard key={p.id} p={p} user={user} owns={owns} onPreview={() => setPreview(p)} />
              ))}
            </div>
          </div>
        ))}

        {/* Value callout */}
        <div className="spatial-glass rounded-3xl p-8 sm:p-10 mt-6 text-center">
          <ShieldCheck className="w-8 h-8 text-[#fc6203] dark:text-[#ff8538] mx-auto mb-3" />
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mb-2">
            Everything in free, plus custom styling
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
            Premium unlocks custom accent colors &amp; fonts and signature template perks — pay once, use across unlimited resumes.
          </p>
        </div>

        {/* FAQ */}
        <div className="max-w-3xl mx-auto mt-14 sm:mt-16">
          <h2 className="type-h2 text-slate-900 dark:text-white mb-6 text-center">Questions</h2>
          <div className="space-y-3">
            {FAQ.map((item, i) => {
              const isOpen = openFaq === i;
              return (
                <div key={i} className="spatial-glass rounded-2xl overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : i)}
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
      </div>

      {/* Preview Modal */}
      <AnimatePresence>
        {preview && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[75] bg-[#140b06]/80 backdrop-blur-sm flex items-start justify-center overflow-y-auto p-3 sm:p-6 md:p-8"
            onClick={() => setPreview(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 18, scale: 0.97 }}
              className="max-w-3xl w-full my-2 sm:my-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-3 gap-3 bg-gradient-to-r from-[#73462a]/90 via-[#3b2214]/95 to-[#22130b]/95 border border-[#73462a]/60 rounded-2xl p-3.5 sm:px-5 text-white">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base sm:text-xl font-bold font-display">{preview.name}</h3>
                    <p className="text-xs text-slate-400">{preview.price} · one-time premium template</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPreview(null)}
                    className="sm:hidden p-2 bg-white/10 hover:bg-white/20 text-white rounded-xl"
                    aria-label="Close preview"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    to={
                      owns(preview.id)
                        ? `/editor?template=${preview.id}`
                        : user
                        ? `/editor?template=${preview.id}&purchase=true`
                        : `/register?next=${encodeURIComponent(`/editor?template=${preview.id}&purchase=true`)}`
                    }
                    className="flex-1 sm:flex-initial btn-primary px-4 py-2 text-xs sm:text-sm"
                  >
                    {owns(preview.id) ? 'Use template' : `Unlock · ${preview.price}`} <ArrowRight className="w-4 h-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setPreview(null)}
                    className="hidden sm:inline-flex p-2 bg-white/10 hover:bg-white/20 text-white rounded-xl transition-colors"
                    title="Close (Esc)"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="rounded-2xl shadow-2xl overflow-hidden bg-white">
                <ScaledResumeFrame>{renderTemplate(preview.id, sampleResume)}</ScaledResumeFrame>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Pricing;
