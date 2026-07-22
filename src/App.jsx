import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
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
  <div className="min-h-screen flex items-center justify-center">
    <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600 dark:border-teal-400"></div>
  </div>
);

const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();
  // Wait for auth to hydrate from localStorage before deciding — otherwise the first render
  // (user still null) would wrongly redirect a logged-in user to /login. Carry ?next= so the
  // user returns to where they were headed after signing in.
  if (loading) return <Spinner />;
  return user ? children : <Navigate to={`/login?next=${encodeURIComponent(location.pathname + location.search)}`} replace />;
};

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <div className="min-h-screen">
            <Navbar />
            <SiteSeo />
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
                <Route path="/editor/:id?" element={<PrivateRoute><Editor /></PrivateRoute>} />
                <Route path="/account/api-keys" element={<PrivateRoute><ApiKeys /></PrivateRoute>} />
                <Route path="/account/brand-kit" element={<PrivateRoute><BrandKit /></PrivateRoute>} />
                <Route path="/account/settings" element={<PrivateRoute><Settings /></PrivateRoute>} />
                <Route path="/admin/*" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
              </Routes>
            </Suspense>
            <Footer />
            <UpgradeModal />
            <ConsentBanner />
            <ChatWidget />
            <PlanExpiryToast />
            <Toaster position="top-right" />
          </div>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
