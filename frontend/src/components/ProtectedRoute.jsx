import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { PageLoader } from './ui';

/**
 * Guards a route. Unauthenticated visitors are sent to /login (remembering
 * where they were headed); authenticated non-admins hitting an `adminOnly`
 * route get /unauthorized rather than a silent redirect, so the block is
 * visible instead of confusing.
 *
 * This is a convenience layer only — the API enforces the same rules server
 * side, so editing localStorage cannot unlock admin data.
 */
const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  const location = useLocation();

  if (loading) return <PageLoader label="Checking your session…" />;

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (adminOnly && !isAdmin) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};

export default ProtectedRoute;
