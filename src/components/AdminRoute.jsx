import { useAuth } from '../context/AuthContext';
import { useIsAdmin } from '../hooks/useIsAdmin';
import AdminLogin from '../pages/admin/AdminLogin';

// Gate for /admin: while checking, show a spinner.
// If not authenticated as admin -> render dedicated AdminLogin directly on /admin
export default function AdminRoute({ children }) {
  const { loading: authLoading } = useAuth();
  const { isAdmin, loading: adminLoading } = useIsAdmin();

  if (authLoading || adminLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600 dark:border-teal-400"></div>
      </div>
    );
  }

  return isAdmin ? children : <AdminLogin />;
}
