import { Navigate, Outlet, useLocation } from 'react-router-dom';
import Loader from '../common/Loader';
import useAuth from '../hooks/useAuth';

export default function ProductedRoute() {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <Loader label="Verifying your session..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
}
