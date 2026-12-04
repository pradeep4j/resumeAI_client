import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { Sparkles } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import SiteSeo from './components/SiteSeo';
import UpgradeModal from './components/UpgradeModal';
import ConsentBanner from './components/ConsentBanner';
import ChatWidget from './components/ChatWidget';
import PlanExpiryToast from './components/PlanExpiryToast';
import AdminRoute from './components/AdminRoute';
import Home from './pages/Home'; // eager for LCP
import { LEGAL_PAGES } from './config/legal';

// Route-level code-splitting — everything but Home loads on demand.
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/ResetPassword'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Editor = lazy(() => import('./pages/Editor'));
const Templates = lazy(() => import('./pages/Templates'));
const CareerMemory = lazy(() => import('./pages/CareerMemory'));
const Applications = lazy(() => import('./pages/Applications'));
const InterviewPrep = lazy(() => import('./pages/InterviewPrep'));
const Pricing = lazy(() => import('./pages/Pricing'));
const PublicResume = lazy(() => import('./pages/PublicResume'));
const Features = lazy(() => import('./pages/Features'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const ApiKeys = lazy(() => import('./pages/account/ApiKeys'));
const BrandKit = lazy(() => import('./pages/account/BrandKit'));
const Settings = lazy(() => import('./pages/account/Settings'));
const AiResumeBuilder = lazy(() => import('./pages/landing/AiResumeBuilder'));
const AtsFriendlyTemplates = lazy(() => import('./pages/landing/AtsFriendlyTemplates'));
const ResumeBuilderAiSuggestions = lazy(() => import('./pages/landing/ResumeBuilderAiSuggestions'));
const Terms = lazy(() => import('./pages/legal/Terms'));
const Privacy = lazy(() => import('./pages/legal/Privacy'));
const Refund = lazy(() => import('./pages/legal/Refund'));
const Contact = lazy(() => import('./pages/legal/Contact'));
const About = lazy(() => import('./pages/legal/About'));

const LEGAL_COMPONENTS = { '/terms': Terms, '/privacy': Privacy, '/refund': Refund, '/contact': Contact, '/about': About };

const Spinner = () => (
  <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-4">
    <div className="relative flex items-center justify-center">
      <div className="w-14 h-14 rounded-2xl bg-[#fc6203]/15 dark:bg-[#fc6203]/25 animate-ping absolute" />
      <div className="relative w-14 h-14 rounded-2xl bg-gradient-to-br from-[#fc6203] to-orange-500 flex items-center justify-center shadow-lg shadow-[#fc6203]/30">
        <Sparkles className="w-6 h-6 text-white animate-pulse" />
      </div>
    </div>
    <div className="w-32 h-1.5 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
      <div className="h-full w-1/2 rounded-full bg-gradient-to-r from-[#fc6203] to-amber-400 animate-shimmer" />
    </div>
  </div>
);

const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <Spinner />;

  if (!user) {
    return <Navigate to={`/login?next=${encodeURIComponent(location.pathname + location.search)}`} replace />;
  }

  // Security Wall: Admin accounts are confined to /admin and cannot access user app routes
  if (user.isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  return children;
};

const ThemedToaster = () => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 3800,
        style: {
          background: isDark ? 'linear-gradient(135deg, rgba(115, 70, 42, 0.94), rgba(38, 22, 12, 0.96))' : 'rgba(255, 255, 255, 0.96)',
          color: isDark ? '#faf5f0' : '#0f172a',
          border: isDark ? '1px solid rgba(252, 98, 3, 0.25)' : '1px solid rgba(148, 163, 184, 0.35)',
          backdropFilter: 'blur(16px)',
          borderRadius: '14px',
          fontSize: '0.875rem',
          fontWeight: 500,
          boxShadow: isDark
            ? '0 18px 40px -12px rgba(0, 0, 0, 0.65)'
            : '0 18px 40px -12px rgba(15, 23, 42, 0.14)',
        },
      }}
    />
  );
};

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <div className="min-h-screen flex flex-col relative overflow-x-clip">
            <Navbar />
            <SiteSeo />
            <main className="flex-1">
              <Suspense fallback={<Spinner />}>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  <Route path="/forgot-password" element={<ForgotPassword />} />
                  <Route path="/reset-password" element={<ResetPassword />} />
                  <Route path="/templates" element={<Templates />} />
                  <Route path="/pricing" element={<Pricing />} />
                  <Route path="/features" element={<Features />} />
                  <Route path="/ai-resume-builder" element={<AiResumeBuilder />} />
                  <Route path="/ats-friendly-resume-templates" element={<AtsFriendlyTemplates />} />
                  <Route path="/resume-builder-with-ai-suggestions" element={<ResumeBuilderAiSuggestions />} />
                  {LEGAL_PAGES.filter((p) => p.enabled).map((p) => {
                    const C = LEGAL_COMPONENTS[p.path];
                    return <Route key={p.path} path={p.path} element={<C />} />;
                  })}
                  {/* Examples merged into Templates — keep old links working */}
                  <Route path="/resume-examples" element={<Navigate to="/templates" replace />} />
                  <Route path="/r/:slug" element={<PublicResume />} />
                  <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
                  <Route path="/career-memory" element={<PrivateRoute><CareerMemory /></PrivateRoute>} />
                  <Route path="/applications" element={<PrivateRoute><Applications /></PrivateRoute>} />
                  <Route path="/interview-prep" element={<PrivateRoute><InterviewPrep /></PrivateRoute>} />
                  <Route path="/editor/:id?" element={<Editor />} />

                  <Route path="/account/api-keys" element={<PrivateRoute><ApiKeys /></PrivateRoute>} />
                  <Route path="/account/brand-kit" element={<PrivateRoute><BrandKit /></PrivateRoute>} />
                  <Route path="/account/settings" element={<PrivateRoute><Settings /></PrivateRoute>} />
                  <Route path="/admin/*" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
                </Routes>
              </Suspense>
            </main>
            <Footer />
            <UpgradeModal />
            <ConsentBanner />
            <ChatWidget />
            <PlanExpiryToast />
            <ThemedToaster />
          </div>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
