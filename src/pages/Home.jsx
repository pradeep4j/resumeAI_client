import { useState } from 'react';
import { motion, useMotionValue, useTransform } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Sparkles, Zap, FileText, Download, Palette, Shield, ArrowRight, CheckCircle2, Star, Cpu, Layers, MousePointerClick } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Seo from '../components/Seo';

const Home = () => {
  const { user } = useAuth();
  const startTo = user ? '/dashboard' : '/templates';



  // 3D Motion tilt values for Vision Pro Spatial Hero Card
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const rotateX = useTransform(y, [-300, 300], [10, -10]);
  const rotateY = useTransform(x, [-300, 300], [-10, 10]);

  const handleMouseMove = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    x.set(event.clientX - centerX);
    y.set(event.clientY - centerY);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <div className="min-h-screen overflow-x-hidden selection:bg-[#4248f5]/30">
      <Seo path="/" description="ResumeAI is an AI resume builder — create an ATS-friendly resume in minutes with AI rewrites, JD tailoring and interview prep. Free to start." />
      
      {/* Hero Section */}
      <div className="relative pt-28 pb-20 px-4 sm:px-6">
        {/* Spatial Light Orbs (Background Glow) */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
          <div className="absolute w-[500px] h-[500px] bg-[#4248f5]/20 dark:bg-[#4248f5]/25 rounded-full blur-[120px] -top-20 -left-20 animate-pulse" />
          <div className="absolute w-[450px] h-[450px] bg-indigo-400/20 dark:bg-indigo-500/20 rounded-full blur-[120px] top-1/2 -right-20 animate-pulse" style={{ animationDelay: '2s' }} />
          <div className="absolute w-[350px] h-[350px] bg-blue-400/15 dark:bg-blue-500/15 rounded-full blur-[100px] bottom-10 left-1/3 animate-pulse" style={{ animationDelay: '4s' }} />
        </div>

        <div className="max-w-7xl mx-auto relative z-10">
          {/* Main Hero Header */}
          <div className="text-center max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="inline-block mb-6"
            >
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full spatial-badge text-sm font-semibold tracking-wide border border-[#4248f5]/30">
                <Sparkles className="w-4 h-4 text-[#4248f5] dark:text-[#4248f5] animate-spin" style={{ animationDuration: '8s' }} />
                Next-Gen AI Resume & Career Intelligence 2.0
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.1 }}
              className="text-5xl sm:text-6xl md:text-7xl font-extrabold mb-6 leading-[1.15] tracking-tight"
            >
              Craft an <span className="gradient-text">ATS-Proof Resume</span> <br className="hidden sm:inline" />
              That Gets Interviews
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="text-lg sm:text-xl text-gray-600 dark:text-gray-300 mb-10 max-w-2xl mx-auto leading-relaxed"
            >
              AI-driven bullet polish, single-column ATS layouts, and Pinecone RAG vector tailoring.
              <span className="font-semibold text-gray-800 dark:text-gray-100"> 3 templates free forever.</span>
            </motion.p>

            {/* CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16"
            >
              <Link to={startTo} className="w-full sm:w-auto">
                <motion.button
                  whileHover={{ scale: 1.05, boxShadow: '0 0 35px rgba(66, 72, 245, 0.5)' }}
                  whileTap={{ scale: 0.95 }}
                  className="w-full sm:w-auto px-8 py-4 bg-[#4248f5] hover:bg-[#353bd6] text-white rounded-2xl font-bold text-lg shadow-xl flex items-center justify-center gap-3 transition-all duration-300"
                >
                  <span>Start Building Free</span>
                  <ArrowRight className="w-5 h-5" />
                </motion.button>
              </Link>

              <Link to="/templates" className="w-full sm:w-auto">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="w-full sm:w-auto px-8 py-4 spatial-glass rounded-2xl font-semibold text-lg text-gray-800 dark:text-gray-100 hover:bg-white/80 dark:hover:bg-slate-800/80 transition-all duration-300 flex items-center justify-center gap-2"
                >
                  <Layers className="w-5 h-5 text-[#4248f5] dark:text-[#4248f5]" />
                  <span>Browse 7 Templates</span>
                </motion.button>
              </Link>
            </motion.div>
          </div>

          {/* Vision Pro 3D Interactive Spatial Showcase Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.4 }}
            className="perspective-1000 max-w-5xl mx-auto mt-4 px-2"
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
          >
            <motion.div
              style={{ rotateX, rotateY }}
              className="transform-style-3d spatial-glass rounded-3xl p-4 sm:p-8 relative border border-white/60 dark:border-white/10 shadow-2xl transition-transform duration-200 ease-out"
            >
              {/* Floating Spatial Badges */}
              <div className="absolute -top-5 left-6 sm:left-10 z-20 animate-float-slow hidden sm:block">
                <div className="spatial-glass px-4 py-2 rounded-2xl shadow-xl flex items-center gap-2.5 border border-[#4248f5]/30">
                  <div className="w-3 h-3 rounded-full bg-emerald-500 animate-ping" />
                  <span className="text-xs font-bold text-[#4248f5] dark:text-[#4248f5]">98% ATS Pass Score</span>
                </div>
              </div>

              <div className="absolute -bottom-5 right-6 sm:right-10 z-20 animate-float-reverse hidden sm:block">
                <div className="spatial-glass px-4 py-2 rounded-2xl shadow-xl flex items-center gap-2.5 border border-[#4248f5]/30">
                  <Cpu className="w-4 h-4 text-[#4248f5] dark:text-[#4248f5]" />
                  <span className="text-xs font-bold text-[#4248f5] dark:text-[#4248f5]">Pinecone RAG AI Vector Match</span>
                </div>
              </div>

              {/* Showcase Card Inner Layout */}
              <div className="bg-slate-900/90 dark:bg-slate-950/90 rounded-2xl p-4 sm:p-6 text-white overflow-hidden shadow-inner">
                <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full bg-red-500" />
                    <div className="w-3 h-3 rounded-full bg-yellow-500" />
                    <div className="w-3 h-3 rounded-full bg-green-500" />
                    <span className="text-xs text-gray-400 font-mono ml-2">airesume.info — Live Preview</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-medium text-[#4248f5]">
                    <CheckCircle2 className="w-4 h-4" />
                    Single-Column ATS Verified
                  </div>
                </div>

                <div className="grid md:grid-cols-3 gap-6 text-left">
                  {/* Left Column - Resume Preview Skeleton */}
                  <div className="md:col-span-2 space-y-4 bg-white/5 p-4 sm:p-6 rounded-xl border border-white/10">
                    <div className="flex items-center justify-between border-b border-white/10 pb-3">
                      <div>
                        <h4 className="text-lg font-bold text-[#4248f5]">ALEX MORGAN</h4>
                        <p className="text-xs text-gray-300">Senior Full-Stack Engineer • San Francisco, CA</p>
                      </div>
                      <span className="px-2.5 py-1 rounded bg-[#4248f5]/20 text-[#4248f5] text-[10px] font-bold">100% ATS Safe</span>
                    </div>

                    <div>
                      <p className="text-[11px] font-bold tracking-wider text-[#4248f5] uppercase mb-1">EXPERIENCE</p>
                      <div className="space-y-2">
                        <div className="text-xs">
                          <div className="flex justify-between font-semibold">
                            <span>Senior Software Engineer — TechCorp Inc.</span>
                            <span className="text-gray-400 text-[11px]">2023 - Present</span>
                          </div>
                          <p className="text-[11px] text-gray-300 mt-1">
                            • Engineered high-scale REST APIs reducing database response times by 42% for 100k+ active users.
                          </p>
                          <p className="text-[11px] text-gray-300 mt-0.5">
                            • Architected Pinecone RAG vector search engine for real-time document retrieval.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div>
                      <p className="text-[11px] font-bold tracking-wider text-[#4248f5] uppercase mb-1">TECHNOLOGIES:</p>
                      <p className="text-[11px] text-gray-300">
                        React.js, Node.js, Express, MongoDB, Tailwind CSS, Python, Pinecone, Redis, AWS, Docker
                      </p>
                    </div>
                  </div>

                  {/* Right Column - AI Real-Time Analysis */}
                  <div className="space-y-4 flex flex-col justify-between">
                    <div className="bg-[#4248f5]/10 border border-[#4248f5]/30 p-4 rounded-xl">
                      <div className="flex items-center gap-2 mb-2 text-[#4248f5] text-xs font-bold uppercase">
                        <Sparkles className="w-4 h-4" />
                        AI Real-Time Score
                      </div>
                      <div className="text-3xl font-extrabold text-white">98 / 100</div>
                      <p className="text-[11px] text-indigo-200 mt-1">Quantified metrics & explicit section headers detected.</p>
                    </div>

                    <div className="bg-white/5 border border-white/10 p-4 rounded-xl">
                      <div className="text-xs font-semibold text-gray-300 mb-2 flex items-center gap-1.5">
                        <MousePointerClick className="w-3.5 h-3.5 text-[#4248f5]" />
                        1-Click Actions
                      </div>
                      <div className="space-y-2 text-xs">
                        <div className="p-2 rounded bg-white/5 text-gray-200 flex justify-between items-center">
                          <span>Format Single Column</span>
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#4248f5]" />
                        </div>
                        <div className="p-2 rounded bg-white/5 text-gray-200 flex justify-between items-center">
                          <span>Export Vector PDF</span>
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#4248f5]" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>

          {/* Social Proof & Metrics Bar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto mt-16 text-center"
          >
            {[
              { num: '10,000+', label: 'Resumes Generated' },
              { num: '98%', label: 'ATS Screening Pass Rate' },
              { num: '7', label: 'Professional Templates' },
              { num: '100%', label: 'Free to Start' },
            ].map((stat, i) => (
              <div key={i} className="spatial-glass p-5 rounded-2xl border border-white/40 dark:border-white/10">
                <div className="text-3xl font-extrabold text-[#4248f5] dark:text-[#4248f5] mb-1">{stat.num}</div>
                <div className="text-xs font-medium text-gray-600 dark:text-gray-300">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center max-w-3xl mx-auto mb-16"
        >
          <span className="px-3 py-1 rounded-full spatial-badge text-xs font-bold uppercase tracking-wider mb-4 inline-block">
            Engineered for Success
          </span>
          <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight">
            Why Top Job Seekers Choose <span className="gradient-text">Resume AI</span>
          </h2>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8">
          {[
            {
              icon: <Palette className="w-8 h-8" />,
              title: '7 Crafted Templates',
              description: '3 professional single-column templates free forever, 4 premium designs for executive roles.',
            },
            {
              icon: <Zap className="w-8 h-8" />,
              title: 'Real-time Live Preview',
              description: 'Edit your work history with instant WYSIWYG live rendering across light and dark themes.',
            },
            {
              icon: <Download className="w-8 h-8" />,
              title: 'High-Quality Vector PDF',
              description: 'Download crisp, high-resolution PDFs ready for ATS submission without watermarks.',
            },
            {
              icon: <FileText className="w-8 h-8" />,
              title: '100% ATS-Friendly',
              description: 'Structured headers, single-column layouts, and explicit TECHNOLOGIES: tags for Greenhouse & Lever.',
            },
            {
              icon: <Shield className="w-8 h-8" />,
              title: 'Encrypted & Private',
              description: 'Your career memory and resume data are encrypted locally with total privacy controls.',
            },
            {
              icon: <Sparkles className="w-8 h-8" />,
              title: 'AI Bullet Polish',
              description: 'Grounded AI suggestions transform basic job descriptions into quantified impact metrics.',
            },
          ].map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -8 }}
              className="spatial-glass p-8 rounded-3xl border border-white/50 dark:border-white/10 hover:border-[#4248f5]/50 transition-all duration-300 group"
            >
              <div className="inline-flex p-4 rounded-2xl bg-[#4248f5]/15 border border-[#4248f5]/20 text-[#4248f5] dark:text-[#4248f5] mb-6 group-hover:scale-110 transition-transform duration-300">
                {feature.icon}
              </div>
              <h3 className="text-xl font-bold mb-3 text-gray-900 dark:text-white">{feature.title}</h3>
              <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* CTA Section */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-20">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="spatial-glass p-10 sm:p-16 rounded-3xl text-center relative overflow-hidden border border-[#4248f5]/30"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-[#4248f5]/10 via-indigo-500/10 to-[#4248f5]/10 animate-pulse" />
          <div className="relative z-10 max-w-2xl mx-auto">
            <h2 className="text-3xl sm:text-4xl font-extrabold mb-4 text-gray-900 dark:text-white">
              Ready to Land Your Dream Job?
            </h2>
            <p className="text-base sm:text-lg text-gray-600 dark:text-gray-300 mb-8 leading-relaxed">
              Join thousands of software engineers and professionals who accelerated their career with Resume AI.
            </p>
            <Link to={startTo}>
              <motion.button
                whileHover={{ scale: 1.05, boxShadow: '0 0 35px rgba(66, 72, 245, 0.5)' }}
                whileTap={{ scale: 0.95 }}
                className="px-10 py-5 bg-[#4248f5] hover:bg-[#353bd6] text-white rounded-2xl font-bold text-lg shadow-2xl transition-all duration-300"
              >
                Create Your Resume Now
              </motion.button>
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );



};

export default Home;



