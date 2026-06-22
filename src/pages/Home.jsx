import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Sparkles, Zap, FileText, Download, Palette, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Seo from '../components/Seo';

const Home = () => {
  const { user } = useAuth();
  // Logged-in users start the create flow; logged-out users sign up first.
  const startTo = user ? '/templates' : '/register';

  return (
    <div className="min-h-screen overflow-hidden">
      <Seo path="/" description="ResumeAI is an AI resume builder — create an ATS-friendly resume in minutes with AI rewrites, JD tailoring and interview prep. Free to start." />
      {/* Hero Section */}
      <div className="relative pt-32 pb-20 px-6">
        {/* Animated Background */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute w-96 h-96 bg-teal-400/25 rounded-full blur-3xl top-20 left-10 animate-float" />
          <div className="absolute w-96 h-96 bg-cyan-400/20 rounded-full blur-3xl bottom-20 right-10 animate-float" style={{ animationDelay: '2s' }} />
        </div>

        {/* Hero Content */}
        <div className="max-w-6xl mx-auto relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring' }}
              className="inline-block mb-6"
            >
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-effect text-teal-600 dark:text-teal-400 font-medium">
                <Sparkles className="w-4 h-4" />
                AI-Powered Resume Builder
              </span>
            </motion.div>

            <h1 className="text-6xl md:text-7xl font-bold mb-6 leading-tight">
              Create Your{' '}
              <span className="gradient-text">
                Dream Resume
              </span>
              <br />
              in Minutes
            </h1>

            <p className="text-xl text-gray-600 dark:text-gray-300 mb-10 max-w-2xl mx-auto">
              Choose from stunning templates, customize with ease, and land your dream job.
              3 templates free forever. Premium templates for the ambitious.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to={startTo}>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-8 py-4 bg-teal-600 hover:bg-teal-500 text-white rounded-2xl font-semibold text-lg shadow-2xl hover:shadow-teal-500/50 transition-all duration-300 animate-glow"
                >
                  Start Building Free
                </motion.button>
              </Link>

              <Link to="/templates">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-8 py-4 glass-effect rounded-2xl font-semibold text-lg text-gray-700 dark:text-gray-200 hover:bg-white/60 dark:hover:bg-white/10 transition-all duration-300"
                >
                  Browse Templates
                </motion.button>
              </Link>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-6xl mx-auto px-6 py-20">
        <motion.h2
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          className="text-4xl font-bold text-center mb-16 gradient-text"
        >
          Why Choose Our Platform?
        </motion.h2>

        <div className="grid md:grid-cols-3 gap-8">
          {[
            {
              icon: <Palette className="w-10 h-10" />,
              title: '7 Beautiful Templates',
              description: '3 professional templates free forever, 4 premium designs for $9.99-$14.99',
              color: 'from-pink-500 to-rose-500',
            },
            {
              icon: <Zap className="w-10 h-10" />,
              title: 'Real-time Preview',
              description: 'See changes instantly as you edit. What you see is what you get.',
              color: 'from-yellow-500 to-orange-500',
            },
            {
              icon: <Download className="w-10 h-10" />,
              title: 'Export to PDF',
              description: 'Download high-quality PDFs ready to send to employers.',
              color: 'from-green-500 to-emerald-500',
            },
            {
              icon: <FileText className="w-10 h-10" />,
              title: 'ATS-Friendly',
              description: 'All templates are optimized for Applicant Tracking Systems.',
              color: 'from-blue-500 to-cyan-500',
            },
            {
              icon: <Shield className="w-10 h-10" />,
              title: 'Secure & Private',
              description: 'Your data is encrypted and never shared with third parties.',
              color: 'from-purple-500 to-indigo-500',
            },
            {
              icon: <Sparkles className="w-10 h-10" />,
              title: 'Easy Customization',
              description: 'Drag, drop, and edit. No design skills needed.',
              color: 'from-red-500 to-pink-500',
            },
          ].map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -10 }}
              className="glass-effect p-8 rounded-3xl hover:shadow-2xl transition-all duration-300"
            >
              <div className="inline-flex p-4 rounded-2xl bg-teal-500/15 border border-teal-500/20 text-teal-600 dark:text-teal-400 mb-4">
                {feature.icon}
              </div>
              <h3 className="text-2xl font-bold mb-3">{feature.title}</h3>
              <p className="text-gray-600 dark:text-gray-300">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* CTA Section */}
      <div className="max-w-4xl mx-auto px-6 py-20">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          className="glass-effect p-12 rounded-3xl text-center relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-teal-500/10" />
          <div className="relative z-10">
            <h2 className="text-4xl font-bold mb-4">Ready to Get Started?</h2>
            <p className="text-xl text-gray-600 dark:text-gray-300 mb-8">
              Join thousands of professionals who built their career with our platform
            </p>
            <Link to="/register">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-10 py-5 bg-teal-600 hover:bg-teal-500 text-white rounded-2xl font-semibold text-xl shadow-2xl hover:shadow-teal-500/50 transition-all duration-300"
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
