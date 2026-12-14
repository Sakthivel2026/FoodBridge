import { Navigate, Route, Routes } from 'react-router-dom';
import DonateFoodPage from '../../Features/Public/Pages/DonateFoodPage';
import FindFoodPage from '../../Features/Public/Pages/FindFoodPage';
import JoinVolunteerPage from '../../Features/Public/Pages/JoinVolunteerPage';
import LandingPage from '../../Features/Public/Pages/LandingPage';
import Loader from '../common/Loader';
import AdminDashboard from '../Features/Auth/Admin/pages/AdminDashboard';
import ManageDonationations from '../Features/Auth/Admin/pages/ManageDonationations';
import ManageRequest from '../Features/Auth/Admin/pages/ManageRequest';
import ManageUsers from '../Features/Auth/Admin/pages/ManageUsers';
import UserDetails from '../Features/Auth/Admin/pages/UserDetails';
import CreateDonor from '../Features/Auth/Donor/pages/CreateDonor';
import DonationDetails from '../Features/Auth/Donor/pages/DonationDetails';
import DonorDashboard from '../Features/Auth/Donor/pages/DonorDashboard';
import MyDonations from '../Features/Auth/Donor/pages/MyDonations';
import AvailableFood from '../Features/Auth/ngo/pages/AvailableFood';
import FoodDetails from '../Features/Auth/ngo/pages/FoodDetails';
import MyRequest from '../Features/Auth/ngo/pages/MyRequest';
import NGODashboard from '../Features/Auth/ngo/pages/NGODashboard';
import RequestDetails from '../Features/Auth/ngo/pages/RequestDetails';
import Login from '../Features/Auth/Pages/Login';
import Profile from '../Features/Auth/Pages/Profile';
import Register from '../Features/Auth/Pages/Register';
import Settings from '../Features/Auth/Pages/Settings';
import MyTask from '../Features/Auth/Volunteer/pages/MyTask';
import TaskDetails from '../Features/Auth/Volunteer/pages/TaskDetails';
import FindDeliveries from '../Features/Auth/Volunteer/pages/FindDeliveries';
import VolunteerDashboad from '../Features/Auth/Volunteer/pages/VolunteerDashboad';
import VolunteerEarnings from '../Features/Auth/Volunteer/pages/VolunteerEarnings';
import useAuth from '../hooks/useAuth';
import { ROLE_DASHBOARD_PATHS, USER_ROLES } from '../utils/constant';
import ProductedRoute from './ProductedRoute';
import RoleBasedRoutes from './RoleBasedRoutes';

function GuestOnly({ children }) {
  const { user, isAuthenticated, loading } = useAuth();
  if (loading) return <Loader label="Loading..." />;
  if (isAuthenticated && user?.role) {
    return (
      <Navigate to={ROLE_DASHBOARD_PATHS[user.role] || '/'} replace />
    );
  }
  return children;
}

export default function AppRouts() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/donate" element={<DonateFoodPage />} />
      <Route path="/find-food" element={<FindFoodPage />} />
      <Route path="/join-volunteer" element={<JoinVolunteerPage />} />
      <Route
        path="/login"
        element={
          <GuestOnly>
            <Login />
          </GuestOnly>
        }
      />
      <Route
        path="/register"
        element={
          <GuestOnly>
            <Register />
          </GuestOnly>
        }
      />

      {/* Protected Routes */}
      <Route element={<ProductedRoute />}>
        <Route path="/profile" element={<Profile />} />
        <Route path="/settings" element={<Settings />} />

        {/* Donor Routes */}
        <Route element={<RoleBasedRoutes allowedRoles={[USER_ROLES.DONOR]} />}>
          <Route path="/donor/dashboard" element={<DonorDashboard />} />
          <Route path="/donor/create-donation" element={<CreateDonor />} />
          <Route path="/donor/my-donations" element={<MyDonations />} />
          <Route path="/donor/donations/:id" element={<DonationDetails />} />
        </Route>

        {/* NGO Routes */}
        <Route element={<RoleBasedRoutes allowedRoles={[USER_ROLES.NGO]} />}>
          <Route path="/ngo/dashboard" element={<NGODashboard />} />
          <Route path="/ngo/available-food" element={<AvailableFood />} />
          <Route path="/ngo/food/:id" element={<FoodDetails />} />
          <Route path="/ngo/my-requests" element={<MyRequest />} />
          <Route path="/ngo/requests/:id" element={<RequestDetails />} />
        </Route>

        {/* Volunteer Routes */}
        <Route
          element={<RoleBasedRoutes allowedRoles={[USER_ROLES.VOLUNTEER]} />}
        >
          <Route path="/volunteer/dashboard" element={<VolunteerDashboad />} />
          <Route path="/volunteer/find-deliveries" element={<FindDeliveries />} />
          <Route path="/volunteer/my-tasks" element={<MyTask />} />
          <Route path="/volunteer/earnings" element={<VolunteerEarnings />} />
          <Route path="/volunteer/tasks/:id" element={<TaskDetails />} />
        </Route>

        {/* Admin Routes */}
        <Route element={<RoleBasedRoutes allowedRoles={[USER_ROLES.ADMIN]} />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/users" element={<ManageUsers />} />
          <Route path="/admin/users/:id" element={<UserDetails />} />
          <Route path="/admin/donations" element={<ManageDonationations />} />
          <Route path="/admin/requests" element={<ManageRequest />} />
        </Route>
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
