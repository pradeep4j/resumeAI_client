import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useIsAdmin } from '../hooks/useIsAdmin';
import AdminLogin from '../pages/admin/AdminLogin';

// Gate for /admin:
// 1. If logged-in as non-admin -> STRICT SECURITY BLOCK -> redirect to /dashboard
// 2. If unauthenticated -> render dedicated AdminLogin form on /admin
// 3. If authenticated as admin -> render Admin children
export default function AdminRoute({ children }) {
  const { user, loading: authLoading } = useAuth();
  const { isAdmin, loading: adminLoading } = useIsAdmin();

  if (authLoading || (user && user.isAdmin === undefined && adminLoading)) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600 dark:border-teal-400"></div>
      </div>
    );
  }

  const effectiveAdmin = !!(user?.isAdmin || isAdmin);

  // Security Wall: Regular logged-in users cannot access /admin
  if (user && !effectiveAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  // Unauthenticated visitors see the dedicated Admin Portal login screen
  if (!user) {
    return <AdminLogin />;
  }

  return children;
}
