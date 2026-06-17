import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Check, Lock, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Templates = () => {
  const { user } = useAuth();

  const templates = [
    // FREE TEMPLATES
    {
      id: 'modern',
      name: 'Modern',
      description: 'Clean and contemporary design perfect for tech roles',
      price: 'Free',
      free: true,
      image: '/templates/modern.png',
      color: 'from-blue-500 to-cyan-500',
    },
    {
      id: 'professional',
      name: 'Professional',
      description: 'Traditional layout ideal for corporate positions',
      price: 'Free',
      free: true,
      image: '/templates/professional.png',
      color: 'from-gray-600 to-slate-600',
    },
    {
      id: 'creative',
      name: 'Creative',
      description: 'Bold and artistic design for creative industries',
      price: 'Free',
      free: true,
      image: '/templates/creative.png',
      color: 'from-purple-500 to-pink-500',
    },

    // PREMIUM TEMPLATES
    {
      id: 'premium-1',
      name: 'Executive Pro',
      description: 'Sophisticated design for C-suite and senior positions',
      price: '$9.99',
      free: false,
      image: '/templates/premium-1.png',
      color: 'from-amber-500 to-orange-500',
      features: ['Custom colors & fonts', 'Two-column executive layout', 'Sidebar profile & skills'],
    },
    {
      id: 'premium-2',
      name: 'Tech Innovator',
      description: 'Futuristic template for tech pioneers and innovators',
      price: '$9.99',
      free: false,
      image: '/templates/premium-2.png',
      color: 'from-green-500 to-teal-500',
      features: ['Custom colors & fonts', 'Terminal / code aesthetic', 'GitHub project import'],
    },
    {
      id: 'premium-3',
      name: 'Designer Elite',
      description: 'Stunning visual design for designers and artists',
      price: '$14.99',
      free: false,
      image: '/templates/premium-3.png',
      color: 'from-rose-500 to-red-500',
      features: ['Custom colors & fonts', 'Portfolio showcase grid', 'Bold visual layout'],
    },
    {
      id: 'premium-4',
      name: 'Academic Scholar',
      description: 'Academic-focused template for researchers and educators',
      price: '$14.99',
      free: false,
      image: '/templates/premium-4.png',
      color: 'from-indigo-500 to-purple-500',
      features: ['Custom colors & fonts', 'Publications & research', 'Citations formatting'],
    },
  ];

  const isPurchased = (templateId) => {
    return user?.purchasedTemplates?.includes(templateId);
  };

  return (
    <div className="min-h-screen pt-32 px-6 pb-20">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <h1 className="text-5xl font-bold mb-4 gradient-text">
            Choose Your Template
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300">
            3 professional templates free forever. Premium designs for serious professionals.
          </p>
        </motion.div>

        {/* Free Templates */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold mb-8 flex items-center gap-3">
            <Sparkles className="w-8 h-8 text-teal-600 dark:text-teal-400" />
            Free Templates
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            {templates.filter(t => t.free).map((template, index) => (
              <TemplateCard
                key={template.id}
                template={template}
                index={index}
                user={user}
                isPurchased={isPurchased}
              />
            ))}
          </div>
        </div>

        {/* Premium Templates */}
        <div>
          <h2 className="text-3xl font-bold mb-8 flex items-center gap-3">
            <Lock className="w-8 h-8 text-teal-600 dark:text-teal-400" />
            Premium Templates
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {templates.filter(t => !t.free).map((template, index) => (
              <TemplateCard
                key={template.id}
                template={template}
                index={index}
                user={user}
                isPurchased={isPurchased}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const TemplateCard = ({ template, index, user, isPurchased }) => {
  const canUse = template.free || isPurchased(template.id);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      whileHover={{ y: -10 }}
      className="glass-effect rounded-3xl overflow-hidden group"
    >
      {/* Template Preview */}
      <div className="h-64 bg-teal-500/15 dark:bg-teal-500/10 backdrop-blur-sm flex items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 bg-white/10 dark:bg-white/5" />
        <div className="relative z-10 text-teal-600/40 dark:text-teal-400/40 text-7xl font-black">
          {template.name[0]}
        </div>
        {!template.free && !canUse && (
          <div className="absolute top-4 right-4 bg-black/30 backdrop-blur-sm px-3 py-1 rounded-full text-white text-sm font-medium">
            {template.price}
          </div>
        )}
        {canUse && (
          <div className="absolute top-4 right-4 bg-green-500 p-2 rounded-full">
            <Check className="w-5 h-5 text-white" />
          </div>
        )}
      </div>

      {/* Template Info */}
      <div className="p-6">
        <h3 className="text-2xl font-bold mb-2">{template.name}</h3>
        <p className="text-gray-600 dark:text-gray-300 mb-4">{template.description}</p>

        {template.features && (
          <ul className="space-y-2 mb-4">
            {template.features.map((feature, i) => (
              <li key={i} className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                <Check className="w-4 h-4 text-green-500" />
                {feature}
              </li>
            ))}
          </ul>
        )}

        {user ? (
          canUse ? (
            <Link to={`/editor?template=${template.id}`}>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="w-full py-3 bg-teal-600 hover:bg-teal-500 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl hover:shadow-teal-500/30 transition-all"
              >
                Use Template
              </motion.button>
            </Link>
          ) : (
            <Link to={`/editor?template=${template.id}&purchase=true`}>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="w-full py-3 bg-teal-600 hover:bg-teal-500 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl hover:shadow-teal-500/30 transition-all flex items-center justify-center gap-2"
              >
                <Lock className="w-4 h-4" />
                Purchase {template.price}
              </motion.button>
            </Link>
          )
        ) : (
          <Link to="/register">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="w-full py-3 glass-effect text-gray-700 dark:text-gray-200 rounded-xl font-semibold hover:bg-white/70 dark:hover:bg-white/10 transition-all"
            >
              Sign up to use
            </motion.button>
          </Link>
        )}
      </div>
    </motion.div>
  );
};

export default Templates;
