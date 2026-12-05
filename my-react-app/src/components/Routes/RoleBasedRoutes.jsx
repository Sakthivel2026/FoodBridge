import { Navigate, Outlet } from 'react-router-dom';
import Loader from '../common/Loader';
import useAuth from '../hooks/useAuth';
import { ROLE_DASHBOARD_PATHS } from '../utils/constant';

export default function RoleBasedRoutes({ allowedRoles = [] }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <Loader label="Checking permissions..." />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    const fallback = ROLE_DASHBOARD_PATHS[user.role] || '/';
    return <Navigate to={fallback} replace />;
  }

  return <Outlet />;
}
