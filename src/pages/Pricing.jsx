import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Crown, Check, Eye, X, ArrowRight, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { renderTemplate, TemplateThumb } from '../components/TemplatePreview';
import { sampleResume } from '../utils/sampleResume';
import RazorpaySubscribeButton from '../components/RazorpaySubscribeButton';
import PayPalSubscribeButton from '../components/PayPalSubscribeButton';
import api from '../utils/api';
import Seo from '../components/Seo';

const premium = [
  { id: 'premium-1', name: 'Executive Pro', price: '$9.99', description: 'Sophisticated design for C-suite and senior positions', features: ['Custom colors & fonts', 'Two-column executive layout', 'Sidebar profile & skills'] },
  { id: 'premium-2', name: 'Tech Innovator', price: '$9.99', description: 'Futuristic template for tech pioneers and innovators', features: ['Custom colors & fonts', 'Terminal / code aesthetic', 'GitHub project import'] },
  { id: 'premium-3', name: 'Designer Elite', price: '$14.99', description: 'Stunning visual design for designers and artists', features: ['Custom colors & fonts', 'Portfolio showcase grid', 'Bold visual layout'] },
  { id: 'premium-4', name: 'Academic Scholar', price: '$14.99', description: 'Academic-focused template for researchers and educators', features: ['Custom colors & fonts', 'Publications & research', 'Citations formatting'] },
];

const tiers = [
  { price: '$9.99', blurb: 'Polished premium designs for senior professionals and developers.', items: premium.filter((p) => p.price === '$9.99') },
  { price: '$14.99', blurb: 'Our most advanced, design-forward templates.', items: premium.filter((p) => p.price === '$14.99') },
];

const FAQ = [
  { q: 'Is it a one-time purchase?', a: 'Yes — buy a premium template once and use it on as many resumes as you like, forever.' },
  { q: 'Are the free templates really free?', a: 'Absolutely. The three free templates are free forever, with full editing and PDF export.' },
  { q: 'What do premium templates add?', a: 'Custom accent colors and fonts, plus the template-specific perks listed on each plan (e.g. GitHub import).' },
];

const PlanCard = ({ p, user, owns, onPreview }) => (
  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} whileHover={{ y: -8 }} className="group glass-effect rounded-3xl overflow-hidden flex flex-col" style={{ width: 300 }}>
    <button onClick={onPreview} className="block w-full relative">
      <TemplateThumb templateId={p.id} data={sampleResume} width={300} />
      <span className="absolute inset-0 flex items-center justify-center bg-black/0 group-hover:bg-black/20 opacity-0 group-hover:opacity-100 transition-all">
        <span className="px-3 py-1.5 bg-white/95 text-gray-900 rounded-lg text-sm font-medium flex items-center gap-1.5"><Eye className="w-4 h-4" /> Preview</span>
      </span>
      <span className="absolute top-3 right-3 text-sm px-3 py-1 rounded-full bg-black/40 backdrop-blur-sm text-white font-semibold">{p.price} once</span>
      {owns(p.id) && (
        <span className="absolute top-3 left-3 text-xs px-2.5 py-1 rounded-full bg-green-500 text-white font-medium flex items-center gap-1"><Check className="w-3 h-3" /> Owned</span>
      )}
    </button>
    <div className="p-5 flex flex-col flex-1">
      <h3 className="text-xl font-bold mb-1">{p.name}</h3>
      <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">{p.description}</p>
      <ul className="space-y-2 mb-5">
        {p.features.map((f, i) => (
          <li key={i} className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
            <Check className="w-4 h-4 text-teal-500 shrink-0" /> {f}
          </li>
        ))}
      </ul>
      <div className="mt-auto">
        {owns(p.id) ? (
          <Link to={`/editor?template=${p.id}`}>
            <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }} className="w-full py-2.5 glass-effect text-gray-700 dark:text-gray-200 rounded-xl font-semibold transition-colors">Use Template</motion.button>
          </Link>
        ) : (
          <Link to={user ? `/editor?template=${p.id}&purchase=true` : `/register?next=${encodeURIComponent(`/editor?template=${p.id}&purchase=true`)}`}>
            <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }} className="w-full py-2.5 bg-teal-600 hover:bg-teal-500 text-white rounded-xl font-semibold shadow-lg hover:shadow-teal-500/30 transition-all">Get {p.name} · {p.price}</motion.button>
          </Link>
        )}
      </div>
    </div>
  </motion.div>
);

const PRO_FEATURES = [
  'Unlimited Improve-with-AI rewrites',
  'Unlimited JD tailoring + match reports',
  'Unlimited STAR interview prep',
  'Everything in Free',
];

// The 5th option — recurring Pro AI subscription (monthly). India → Razorpay, International → PayPal.
const ProAISection = () => {
  const { user } = useAuth();
  const [gateway, setGateway] = useState('razorpay');
  const [plan, setPlan] = useState(null);

  useEffect(() => {
    if (!user) return undefined;
    let alive = true;
    api.get('/api/billing/me')
      .then(({ data }) => { if (alive) setPlan(data?.subscription?.plan || 'free'); })
      .catch(() => {});
    return () => { alive = false; };
  }, [user]);

  const isPro = plan === 'pro' || user?.subscription?.plan === 'pro';

  return (
    <div className="glass-effect rounded-3xl p-8 mb-14 border border-teal-500/30">
      <div className="flex flex-col md:flex-row md:items-center gap-8">
        <div className="flex-1">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-600/10 text-teal-600 dark:text-teal-400 text-xs font-semibold mb-3">
            <Sparkles className="w-4 h-4" /> Pro AI · monthly subscription
          </span>
          <h2 className="text-3xl font-bold mb-1">
            <span className="gradient-text">$9</span>
            <span className="text-lg font-normal text-gray-500 dark:text-gray-400">/mo</span>
            <span className="text-base font-normal text-gray-500 dark:text-gray-400"> · ₹749/mo</span>
          </h2>
          <p className="text-gray-600 dark:text-gray-300 mb-4">Unlimited AI across the whole app. Cancel anytime.</p>
          <ul className="space-y-2">
            {PRO_FEATURES.map((f, i) => (
              <li key={i} className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                <Check className="w-4 h-4 text-teal-500 shrink-0" /> {f}
              </li>
            ))}
          </ul>
        </div>
        <div className="w-full md:w-72 shrink-0">
          {!user ? (
            <Link to="/register">
              <button className="w-full py-3 bg-teal-600 hover:bg-teal-500 text-white rounded-xl font-semibold transition-colors">Create account to subscribe</button>
            </Link>
          ) : isPro ? (
            <div className="text-center glass-effect rounded-2xl p-5">
              <Crown className="w-7 h-7 text-teal-600 dark:text-teal-400 mx-auto mb-2" />
              <p className="font-semibold">You're on Pro AI</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Unlimited AI is active.</p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex gap-2 p-1 glass-effect rounded-xl">
                <button type="button" onClick={() => setGateway('razorpay')} className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all ${gateway === 'razorpay' ? 'bg-teal-600 text-white' : 'text-gray-600 dark:text-gray-300'}`}>🇮🇳 India</button>
                <button type="button" onClick={() => setGateway('paypal')} className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all ${gateway === 'paypal' ? 'bg-teal-600 text-white' : 'text-gray-600 dark:text-gray-300'}`}>🌍 International</button>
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
  const [openFaq, setOpenFaq] = useState(null);

  const owns = (id) => user?.purchasedTemplates?.includes(id);

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') setPreview(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="min-h-screen pb-24">
      <Seo title="Pricing" description="Simple, one-time pricing — free templates, one-time premium unlocks, and an optional Pro AI subscription for unlimited AI." path="/pricing" />
      {/* Hero */}
      <div className="relative overflow-hidden pt-32 pb-12 px-6">
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute w-96 h-96 bg-teal-400/20 rounded-full blur-3xl -top-10 left-1/4 animate-float" />
          <div className="absolute w-80 h-80 bg-cyan-400/15 rounded-full blur-3xl top-10 right-1/4 animate-float" style={{ animationDelay: '2s' }} />
        </div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl mx-auto text-center">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-effect text-teal-600 dark:text-teal-400 text-sm font-medium mb-5">
            <Crown className="w-4 h-4" /> Pricing
          </span>
          <h1 className="text-5xl md:text-6xl font-bold mb-4 leading-tight">
            Simple, <span className="gradient-text">honest</span> pricing
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300">
            Build free forever, buy a premium design <span className="font-semibold">once</span>, or add
            unlimited AI with a <span className="font-semibold">monthly</span> Pro plan.
          </p>
        </motion.div>
      </div>

      <div className="max-w-7xl mx-auto px-6">
        {/* Free tier */}
        <div className="glass-effect rounded-3xl p-6 mb-14 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold flex items-center gap-2"><Check className="w-5 h-5 text-green-500" /> Free · $0</h2>
            <p className="text-gray-600 dark:text-gray-300">3 templates, full editor, PDF export, hosted link &amp; view analytics.</p>
          </div>
          <Link to="/templates">
            <motion.button whileHover={{ scale: 1.04 }} className="px-6 py-3 glass-effect rounded-xl font-semibold">Browse free templates</motion.button>
          </Link>
        </div>

        {/* Two different things — one-time template vs monthly subscription (removes the confusion) */}
        <div className="glass-effect rounded-3xl p-6 mb-8">
          <h2 className="text-lg font-bold text-center mb-4">Two different things — pick what you need</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl border border-teal-500/20 bg-teal-500/5">
              <span className="inline-block text-[11px] font-bold tracking-wider text-teal-600 dark:text-teal-400 mb-1">ONE-TIME · PER DESIGN</span>
              <p className="font-semibold">Premium templates — $9.99/$14.99 once</p>
              <p className="text-sm text-gray-600 dark:text-gray-300">Pay once for a premium design (custom colors &amp; fonts, template perks). Yours forever — no recurring charge.</p>
            </div>
            <div className="p-4 rounded-2xl border border-teal-500/20 bg-teal-500/5">
              <span className="inline-block text-[11px] font-bold tracking-wider text-teal-600 dark:text-teal-400 mb-1">MONTHLY · UNLIMITED AI</span>
              <p className="font-semibold">Pro AI — $9/mo</p>
              <p className="text-sm text-gray-600 dark:text-gray-300">A monthly subscription that unlocks <span className="font-medium text-amber-600 dark:text-amber-500">Unlimited AI RAG Power (Career Memory, Interviews)</span> across every single template. Cancel anytime.</p>
            </div>
          </div>
          <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-3">They're independent — buy either, both, or neither. A template purchase is <span className="font-medium">not</span> a subscription.</p>
        </div>

        <ProAISection />

        {/* Paid tiers grouped by price */}
        {tiers.map((tier) => (
          <div key={tier.price} className="mb-14">
            <h2 className="text-2xl font-bold mb-1">
              {tier.price} <span className="text-base font-normal text-gray-500 dark:text-gray-400">· one-time, yours forever</span>
            </h2>
            <p className="text-gray-600 dark:text-gray-300 mb-6">{tier.blurb}</p>
            <div className="flex flex-wrap justify-center gap-8">
              {tier.items.map((p) => (
                <PlanCard key={p.id} p={p} user={user} owns={owns} onPreview={() => setPreview(p)} />
              ))}
            </div>
          </div>
        ))}

        {/* Why premium */}
        <div className="glass-effect rounded-3xl p-10 mt-6 text-center">
          <Sparkles className="w-8 h-8 text-teal-600 dark:text-teal-400 mx-auto mb-3" />
          <h2 className="text-2xl font-bold mb-2">Everything in free, plus more</h2>
          <p className="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Premium unlocks custom accent colors &amp; fonts and each template's signature perks — pay once, use across all your resumes.
          </p>
        </div>

        {/* FAQ */}
        <div className="max-w-3xl mx-auto mt-16">
          <h2 className="text-3xl font-bold mb-6 text-center">Questions</h2>
          <div className="space-y-3">
            {FAQ.map((item, i) => (
              <div key={i} className="glass-effect rounded-2xl overflow-hidden">
                <button onClick={() => setOpenFaq(openFaq === i ? null : i)} className="w-full text-left px-5 py-4 font-semibold flex items-center justify-between">
                  {item.q}
                  <span className="text-teal-600 dark:text-teal-400">{openFaq === i ? '−' : '+'}</span>
                </button>
                {openFaq === i && <p className="px-5 pb-4 text-gray-600 dark:text-gray-300 text-sm">{item.a}</p>}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Preview modal */}
      {preview && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-start justify-center overflow-y-auto p-4 sm:p-8" onClick={() => setPreview(null)}>
          <motion.div initial={{ opacity: 0, y: 20, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} className="max-w-3xl w-full my-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-3 gap-3">
              <div>
                <h3 className="text-xl font-bold text-white">{preview.name}</h3>
                <p className="text-sm text-white/60">{preview.price} · premium template</p>
              </div>
              <div className="flex items-center gap-2">
                <Link to={owns(preview.id) ? `/editor?template=${preview.id}` : (user ? `/editor?template=${preview.id}&purchase=true` : `/register?next=${encodeURIComponent(`/editor?template=${preview.id}&purchase=true`)}`)} className="px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-xl text-sm font-medium flex items-center gap-2 transition-colors">
                  {owns(preview.id) ? 'Use template' : `Get · ${preview.price}`} <ArrowRight className="w-4 h-4" />
                </Link>
                <button onClick={() => setPreview(null)} className="p-2 bg-white/10 hover:bg-white/20 text-white rounded-xl transition-colors" title="Close (Esc)">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
              {renderTemplate(preview.id, sampleResume)}
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default Pricing;
