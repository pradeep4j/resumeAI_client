import { useState } from 'react';
import { motion, useMotionValue, useTransform, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  Zap,
  FileText,
  Download,
  Palette,
  Shield,
  ArrowRight,
  CheckCircle2,
  Cpu,
  Layers,
  MousePointerClick,
  Brain,
  Target,
  BarChart3,
  MessageSquare,
  Crown,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Seo from '../components/Seo';
import { TemplateThumb } from '../components/TemplatePreview';
import { sampleResume } from '../utils/sampleResume';

const MARQUEE_ITEMS = [
  'Greenhouse & Lever ATS Safe',
  'Single-Column Structured Headers',
  'Pinecone RAG Vector Tailoring',
  'Grounded AI Bullet Polish',
  'STAR Interview Prep',
  'Crisp Vector PDF Export',
  'Hosted Resume Link & Analytics',
  'Application CRM Loop',
];

const SHOWCASE_TABS = [
  {
    id: 'preview',
    label: 'Live ATS Resume',
    score: '98 / 100',
    badge: '100% ATS Safe',
    note: 'Quantified impact metrics & explicit TECHNOLOGIES: tags detected.',
  },
  {
    id: 'tailor',
    label: 'JD Keyword Match',
    score: '94% Match',
    badge: 'RAG Tailored',
    note: 'Matched 17/18 Senior Engineer requirements grounded in Career Memory.',
  },
  {
    id: 'ai',
    label: 'AI Bullet Polish',
    score: '+42% Impact',
    badge: 'Truthful AI',
    note: 'Transformed plain duties into measurable engineering outcomes without fabrication.',
  },
];

const FEATURED_TEMPLATES = [
  { id: 'modern', name: 'Modern', tag: 'Free', desc: 'Clean single-column layout built for tech & product roles.' },
  { id: 'professional', name: 'Professional', tag: 'Free', desc: 'Crisp editorial serif layout for corporate & finance.' },
  { id: 'creative', name: 'Creative', tag: 'Free', desc: 'Expressive accent blocks for designers & storytellers.' },
  { id: 'premium-1', name: 'Executive Pro', tag: '$9.99 once', desc: 'Two-column executive layout with custom colors & fonts.' },
];

const Home = () => {
  const { user } = useAuth();
  const startTo = user ? '/dashboard' : '/templates';
  const [activeTab, setActiveTab] = useState('preview');

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useTransform(y, [-300, 300], [7, -7]);
  const rotateY = useTransform(x, [-300, 300], [-7, 7]);

  const handleMouseMove = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    x.set(event.clientX - (rect.left + rect.width / 2));
    y.set(event.clientY - (rect.top + rect.height / 2));
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  const currentTab = SHOWCASE_TABS.find((t) => t.id === activeTab) || SHOWCASE_TABS[0];

  return (
    <div className="min-h-screen overflow-x-clip">
      <Seo
        path="/"
        description="ResumeAI is an AI resume builder — create an ATS-friendly resume in minutes with AI rewrites, JD tailoring and interview prep. Free to start."
      />

      {/* Hero Section */}
      <section className="relative pt-28 sm:pt-36 pb-16 sm:pb-24 px-4 sm:px-6 overflow-hidden">
        <div className="absolute inset-0 bg-grid-pattern opacity-70 pointer-events-none" />
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute w-[340px] sm:w-[520px] h-[340px] sm:h-[520px] bg-[#fc6203]/20 dark:bg-[#fc6203]/25 rounded-full blur-[120px] -top-24 -left-20 animate-aurora" />
          <div className="absolute w-[300px] sm:w-[460px] h-[300px] sm:h-[460px] bg-orange-400/18 dark:bg-orange-500/20 rounded-full blur-[120px] top-1/3 -right-24 animate-aurora-reverse" />
          <div className="absolute w-[260px] sm:w-[360px] h-[260px] sm:h-[360px] bg-amber-400/15 dark:bg-amber-500/15 rounded-full blur-[110px] bottom-0 left-1/3 animate-float-slow" />
        </div>

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: -14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full spatial-badge text-xs sm:text-sm font-semibold mb-6"
            >
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-pulse-ring absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
              </span>
              <span>AI Resume &amp; Career Intelligence 2.0</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.08 }}
              className="type-hero text-slate-900 dark:text-white mb-6"
            >
              Craft an <span className="gradient-text">ATS-Proof Resume</span>
              <br className="hidden sm:inline" /> That Gets Interviews
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.16 }}
              className="type-lead text-slate-600 dark:text-slate-300 mb-9 max-w-2xl mx-auto"
            >
              Grounded AI bullet polish, ATS parse inspection, and Pinecone RAG job tailoring — built to showcase your real impact.{' '}
              <span className="font-semibold text-slate-900 dark:text-white">3 templates free forever.</span>
            </motion.p>

            {/* CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.24 }}
              className="flex flex-col sm:flex-row gap-3.5 justify-center items-stretch sm:items-center mb-14 sm:mb-16 max-w-md sm:max-w-none mx-auto"
            >
              <Link to={startTo} className="btn-primary px-8 py-4 text-base sm:text-lg rounded-2xl">
                <span>{user ? 'Open Dashboard' : 'Start Building Free'}</span>
                <ArrowRight className="w-5 h-5 animate-bounce-subtle" />
              </Link>

              <Link to="/templates" className="btn-secondary px-7 py-4 text-base sm:text-lg rounded-2xl">
                <Layers className="w-5 h-5 text-[#fc6203] dark:text-[#ff8538]" />
                <span>Browse 7 Templates</span>
              </Link>
            </motion.div>
          </div>

          {/* Interactive 3D Spatial Showcase */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 28 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.3 }}
            className="perspective-1000 max-w-5xl mx-auto"
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
          >
            <motion.div
              style={{ rotateX, rotateY }}
              className="transform-style-3d spatial-glass rounded-3xl p-3 sm:p-6 md:p-8 relative transition-transform duration-200 ease-out"
            >
              {/* Floating Badges (desktop) */}
              <div className="absolute -top-5 left-8 z-20 animate-float-slow hidden md:block">
                <div className="spatial-glass px-4 py-2 rounded-2xl flex items-center gap-2.5 border-[#fc6203]/30">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-pulse-ring absolute inset-0 rounded-full bg-emerald-400" />
                    <span className="relative h-2.5 w-2.5 rounded-full bg-emerald-500" />
                  </span>
                  <span className="text-xs font-bold text-[#fc6203] dark:text-[#ffa46b] tabular-nums">
                    98% ATS Pass Score
                  </span>
                </div>
              </div>

              <div className="absolute -bottom-5 right-8 z-20 animate-float-reverse hidden md:block">
                <div className="spatial-glass px-4 py-2 rounded-2xl flex items-center gap-2 border-[#fc6203]/30">
                  <Cpu className="w-4 h-4 text-[#fc6203] dark:text-[#ffa46b]" />
                  <span className="text-xs font-bold text-[#fc6203] dark:text-[#ffa46b]">
                    Pinecone RAG Vector Match
                  </span>
                </div>
              </div>

              {/* Inner Warm Espresso Workspace Console */}
              <div className="bg-gradient-to-br from-[#73462a] via-[#3e2415] to-[#1b0f09] rounded-2xl p-4 sm:p-6 text-white overflow-hidden border border-[#73462a]/60 shadow-inner">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4 mb-5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                    </div>
                    <span className="text-[11px] sm:text-xs text-orange-100/70 font-mono truncate">
                      airesume.info/editor — Live Preview
                    </span>
                  </div>

                  {/* Interactive mode switcher */}
                  <div className="flex items-center gap-1 bg-[#1b0f09]/45 border border-white/10 p-1 rounded-xl overflow-x-auto no-scrollbar">
                    {SHOWCASE_TABS.map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveTab(tab.id)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-all ${
                          activeTab === tab.id
                            ? 'bg-[#fc6203] text-white shadow'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 text-left">
                  {/* Left: Resume Preview Skeleton */}
                  <div className="md:col-span-2 space-y-4 bg-gradient-to-br from-[#73462a]/50 via-[#3b2214]/65 to-[#22130b]/85 p-4 sm:p-5 rounded-xl border border-[#73462a]/55 shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                      <div>
                        <h4 className="text-base sm:text-lg font-bold text-[#ff8538] font-display">ALEX MORGAN</h4>
                        <p className="text-xs text-slate-300">Senior Full-Stack Engineer · San Francisco, CA</p>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-[#fc6203]/25 text-[#ffc7a8] text-[10px] font-bold border border-[#fc6203]/40">
                        {currentTab.badge}
                      </span>
                    </div>

                    <div>
                      <p className="text-[10px] font-bold tracking-widest text-[#ff8538] uppercase mb-1.5 font-mono">
                        EXPERIENCE
                      </p>
                      <div className="text-xs space-y-1.5">
                        <div className="flex flex-wrap justify-between gap-1 font-semibold text-white">
                          <span>Senior Software Engineer — TechCorp</span>
                          <span className="text-slate-400 text-[11px] font-mono">2023 – Present</span>
                        </div>
                        <p className="text-[11px] sm:text-xs text-slate-300 leading-relaxed">
                          • Engineered low-latency Node.js &amp; MongoDB APIs cutting p95 response latency by 42% for 120k+ MAU.
                        </p>
                        <p className="text-[11px] sm:text-xs text-slate-300 leading-relaxed">
                          • Built Pinecone RAG semantic retrieval matching career history to live job descriptions.
                        </p>
                      </div>
                    </div>

                    <div>
                      <p className="text-[10px] font-bold tracking-widest text-[#ff8538] uppercase mb-1 font-mono">
                        TECHNOLOGIES:
                      </p>
                      <p className="text-[11px] sm:text-xs text-slate-300 font-mono">
                        React, Node.js, Express, MongoDB, Tailwind CSS, Pinecone, Docker, AWS
                      </p>
                    </div>
                  </div>

                  {/* Right: Dynamic Real-Time Analysis */}
                  <div className="space-y-3.5 flex flex-col justify-between">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={currentTab.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.2 }}
                        className="bg-gradient-to-br from-[#fc6203]/25 to-orange-600/15 border border-[#fc6203]/40 p-4 rounded-xl"
                      >
                        <div className="flex items-center gap-2 mb-1.5 text-[#ffa46b] text-[11px] font-bold uppercase tracking-wider">
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>{currentTab.label}</span>
                        </div>
                        <div className="text-2xl sm:text-3xl font-extrabold text-white font-display tabular-nums">
                          {currentTab.score}
                        </div>
                        <p className="text-[11px] sm:text-xs text-orange-100/85 mt-1.5 leading-relaxed">
                          {currentTab.note}
                        </p>
                      </motion.div>
                    </AnimatePresence>

                    <div className="bg-gradient-to-br from-[#73462a]/50 via-[#3b2214]/65 to-[#22130b]/85 border border-[#73462a]/55 p-4 rounded-xl">
                      <div className="text-xs font-semibold text-orange-100/90 mb-2.5 flex items-center gap-1.5">
                        <MousePointerClick className="w-3.5 h-3.5 text-[#ff8538]" />
                        <span>1-Click Actions</span>
                      </div>
                      <div className="space-y-2 text-xs">
                        {['ATS Parse Check', 'Tailor to Job JD', 'Export Vector PDF'].map((action) => (
                          <div
                            key={action}
                            className="px-2.5 py-2 rounded-lg bg-[#73462a]/35 border border-[#73462a]/35 text-orange-50 flex justify-between items-center"
                          >
                            <span>{action}</span>
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>

          {/* Metrics Strip */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 max-w-4xl mx-auto mt-12 sm:mt-16"
          >
            {[
              { num: '10,000+', label: 'Resumes Generated' },
              { num: '98%', label: 'ATS Parse Readiness' },
              { num: '7', label: 'Crafted Templates' },
              { num: '$0', label: 'Forever Free Core' },
            ].map((stat, i) => (
              <div key={i} className="card-interactive p-4 sm:p-5 rounded-2xl text-center">
                <div className="text-2xl sm:text-3xl font-extrabold font-display gradient-text tabular-nums mb-1">
                  {stat.num}
                </div>
                <div className="text-xs font-medium text-slate-600 dark:text-slate-300">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Infinite Tailwind Marquee Capabilities Strip */}
      <div className="border-y border-slate-200/80 dark:border-white/[0.07] bg-white/50 dark:bg-white/[0.02] py-4 overflow-hidden marquee-group">
        <div className="flex w-max animate-marquee gap-4">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium bg-white/90 dark:bg-gradient-to-r dark:from-[#73462a]/55 dark:to-[#2b1a10]/90 border border-slate-200/80 dark:border-[#73462a]/45 text-slate-700 dark:text-orange-50 whitespace-nowrap shadow-sm"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-[#fc6203] dark:text-[#ff8538]" />
              {item}
            </span>
          ))}
        </div>
      </div>

      {/* 3-Step Workflow */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center max-w-2xl mx-auto mb-12"
        >
          <span className="px-3.5 py-1 rounded-full spatial-badge text-xs font-bold uppercase tracking-wider mb-3 inline-block">
            Fast Workflow
          </span>
          <h2 className="type-h2 text-slate-900 dark:text-white mb-3">
            From blank screen to <span className="gradient-text">interview-ready</span>
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
            Designed to feel effortless on both desktop and mobile screens.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
          {[
            {
              step: '01',
              title: 'Pick a template or role sample',
              body: 'Start clean with 3 forever-free ATS templates or import real role examples and GitHub repos in one click.',
              icon: Layers,
            },
            {
              step: '02',
              title: 'Polish & tailor with grounded AI',
              body: 'Upgrade weak bullets, check what an ATS extracts, and tailor specifically to any job description without hallucinations.',
              icon: Sparkles,
            },
            {
              step: '03',
              title: 'Export vector PDF & track views',
              body: 'Download watermark-free A4 PDFs, publish your live link /r/slug with recruiter view stats, and prep STAR interviews.',
              icon: Download,
            },
          ].map((item, i) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="card-interactive rounded-3xl p-6 sm:p-7 relative overflow-hidden group"
              >
                <span className="absolute right-5 top-4 text-5xl font-black font-display text-slate-900/[0.04] dark:text-white/[0.04] select-none tabular-nums">
                  {item.step}
                </span>
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#fc6203]/15 to-amber-500/15 border border-[#fc6203]/25 text-[#fc6203] dark:text-[#ff8538] grid place-items-center mb-5 group-hover:scale-110 transition-transform">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mb-2">{item.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{item.body}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Bento Feature Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16 sm:pb-24">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center max-w-3xl mx-auto mb-12"
        >
          <span className="px-3.5 py-1 rounded-full spatial-badge text-xs font-bold uppercase tracking-wider mb-3 inline-block">
            Engineered for Success
          </span>
          <h2 className="type-h2 text-slate-900 dark:text-white">
            Why Top Job Seekers Choose <span className="gradient-text">ResumeAI</span>
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-6 gap-5">
          {[
            {
              span: 'md:col-span-3',
              icon: Brain,
              title: 'Career Memory + Pinecone RAG',
              description:
                'Store every achievement, project, and metric once. Generate tailored resumes backed by semantic vector retrieval—never invented facts.',
              badge: 'Moat Feature',
            },
            {
              span: 'md:col-span-3',
              icon: Target,
              title: 'Explainable JD Tailoring & ATS Parse View',
              description:
                'See exactly what Workday, Greenhouse, and Lever parse from your resume plus covered vs. missing job description keywords.',
              badge: '98% Accuracy',
            },
            {
              span: 'md:col-span-2',
              icon: Zap,
              title: 'Real-time Live Preview',
              description: 'Instant WYSIWYG rendering with auto-scaled mobile A4 preview and dark/light comfort.',
            },
            {
              span: 'md:col-span-2',
              icon: MessageSquare,
              title: 'STAR Interview Prep',
              description: 'Role-tailored behavioral and technical questions with grounded STAR draft answers.',
            },
            {
              span: 'md:col-span-2',
              icon: BarChart3,
              title: 'Hosted Link & CRM Analytics',
              description: 'Track recruiter views on your public resume link and learn which template wins interviews.',
            },
            {
              span: 'md:col-span-3',
              icon: Palette,
              title: '7 Crafted Templates + Brand Kit',
              description: '3 professional single-column templates free forever, plus 4 one-time premium executive designs with custom fonts and colors.',
            },
            {
              span: 'md:col-span-3',
              icon: Shield,
              title: 'Private, Encrypted & Watermark-Free',
              description: 'Clean vector PDF exports with zero watermarks, strict access walls, and full privacy controls.',
            },
          ].map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: Math.min(index * 0.05, 0.3) }}
                className={`${feature.span} card-interactive p-6 sm:p-7 rounded-3xl group`}
              >
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="inline-flex p-3.5 rounded-2xl bg-[#fc6203]/12 border border-[#fc6203]/20 text-[#fc6203] dark:text-[#ff8538] group-hover:scale-110 transition-transform duration-300">
                    <Icon className="w-6 h-6" />
                  </div>
                  {feature.badge && (
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold spatial-badge">
                      {feature.badge}
                    </span>
                  )}
                </div>
                <h3 className="text-lg sm:text-xl font-bold mb-2 text-slate-900 dark:text-white">{feature.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{feature.description}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Template Preview Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16 sm:pb-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="px-3 py-1 rounded-full spatial-badge text-xs font-bold uppercase tracking-wider mb-3 inline-block">
              Template Gallery
            </span>
            <h2 className="type-h2 text-slate-900 dark:text-white">
              Recruiter-tested <span className="gradient-text">designs</span>
            </h2>
          </div>
          <Link to="/templates" className="btn-secondary px-5 py-2.5 text-sm self-start sm:self-auto">
            <span>View all templates</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {FEATURED_TEMPLATES.map((t, i) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06 }}
              className="group card-interactive rounded-3xl overflow-hidden flex flex-col"
            >
              <div className="relative border-b border-slate-200/80 dark:border-white/10 overflow-hidden">
                <TemplateThumb templateId={t.id} data={sampleResume} />
                <span
                  className={`absolute top-3 right-3 text-[11px] px-2.5 py-1 rounded-full font-semibold shadow-sm ${
                    t.tag === 'Free'
                      ? 'bg-emerald-500 text-white'
                      : 'bg-gradient-to-r from-[#73462a] to-[#3b2214] text-amber-200 border border-[#73462a]/60 backdrop-blur-sm'
                  }`}
                >
                  {t.tag}
                </span>
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <h3 className="font-bold text-lg text-slate-900 dark:text-white mb-1">{t.name}</h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mb-4 flex-1">{t.desc}</p>
                <Link
                  to={t.tag === 'Free' ? `/editor?template=${t.id}` : `/pricing`}
                  className="btn-secondary w-full py-2.5 text-xs sm:text-sm group-hover:border-[#fc6203]/45"
                >
                  {t.tag === 'Free' ? 'Use Free Template' : (
                    <>
                      <Crown className="w-3.5 h-3.5 text-amber-500" />
                      <span>Preview Premium</span>
                    </>
                  )}
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-16">
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="spatial-glass p-8 sm:p-14 rounded-3xl text-center relative overflow-hidden border-[#fc6203]/30"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-[#fc6203]/12 via-orange-500/12 to-amber-500/12 pointer-events-none" />
          <div className="relative z-10 max-w-2xl mx-auto">
            <h2 className="type-h2 mb-4 text-slate-900 dark:text-white">
              Ready to Land Your Next Role?
            </h2>
            <p className="text-sm sm:text-lg text-slate-600 dark:text-slate-300 mb-8 leading-relaxed">
              Join thousands of engineers and professionals accelerating their job search with grounded AI and clean ATS resumes.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link to={startTo} className="btn-primary px-9 py-4 text-base sm:text-lg rounded-2xl">
                <FileText className="w-5 h-5" />
                <span>Create Your Resume Now</span>
              </Link>
              <Link to="/features" className="btn-secondary px-7 py-4 text-base sm:text-lg rounded-2xl">
                Explore All Features
              </Link>
            </div>
          </div>
        </motion.div>
      </section>
    </div>
  );
};

export default Home;
