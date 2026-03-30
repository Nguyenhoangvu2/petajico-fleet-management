import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/common/ProtectedRoute';
import DashboardLayout from './layouts/DashboardLayout';
import LoginPage from './pages/auth/LoginPage';
import DashboardPage from './pages/dashboard/DashboardPage';
import UsersPage from './pages/users/UsersPage';
import VehiclesPage from './pages/vehicles/VehiclesPage';
import VehicleDetailPage from './pages/vehicles/VehicleDetailPage';
// import VehicleEditPage from './pages/vehicles/VehicleEditPage';
// import VehicleCreatePage from './pages/vehicles/VehicleCreatePage';
import MaintenancePage from './pages/maintenance/MaintenancePage';
// import MaintenanceDetailPage from './pages/maintenance/MaintenanceDetailPage';
import PartsPage from './pages/parts/PartsPage';
// import PartDetailPage from './pages/parts/PartDetailPage';
import AssignmentsPage from './pages/assignments/AssignmentsPage';
// import AssignmentDetailPage from './pages/assignments/AssignmentDetailPage';
import LogsPage from './pages/logs/LogsPage';
import ProfilePage from './pages/profile/ProfilePage';
import NotFoundPage from './pages/NotFoundPage';
// import UnauthorizedPage from './pages/UnauthorizedPage';
import { useAuth } from './hooks/useAuth';

export default function App() {
  const { isAuthenticated, isAdmin } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <LoginPage />} />
      
      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/vehicles" element={<VehiclesPage />} />
          <Route path="/vehicles/:id" element={<VehicleDetailPage />} />
          <Route path="/maintenance" element={<MaintenancePage />} />
          <Route path="/parts" element={<PartsPage />} />
          <Route path="/assignments" element={<AssignmentsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route element={<ProtectedRoute adminOnly />}>
            <Route path="/users" element={<UsersPage />} />
            <Route path="/logs" element={<LogsPage />} />
          </Route>
        </Route>
      </Route>
      
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}