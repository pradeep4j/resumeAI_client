import { Navigate } from 'react-router-dom';
import { useIsAdmin } from '../hooks/useIsAdmin';

// Gate for /admin: while checking, show a spinner; non-admins are redirected to the dashboard.
export default function AdminRoute({ children }) {
  const { isAdmin, loading } = useIsAdmin();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600 dark:border-teal-400"></div>
      </div>
    );
  }
  return isAdmin ? children : <Navigate to="/dashboard" replace />;
}
