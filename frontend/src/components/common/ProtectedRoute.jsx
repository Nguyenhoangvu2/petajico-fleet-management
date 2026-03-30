import { Navigate, Outlet } from 'react-router-dom';
import { useEffect, useState } from 'react';
import useAuth from '../../hooks/useAuth';

export default function ProtectedRoute({ adminOnly = false, redirectTo = '/login' }) {
  const { isAuthenticated, isAdmin, loading, initialized } = useAuth();
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    if (initialized) {
      setIsChecking(false);
    }
  }, [initialized]);

  if (loading || isChecking) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Đang tải...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  if (adminOnly && !isAdmin) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <Outlet />;
}

// Admin only route wrapper
export const AdminRoute = ({ children }) => {
  const { isAuthenticated, isAdmin, loading } = useAuth();

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Đang tải...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (!isAdmin) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children || <Outlet />;
};