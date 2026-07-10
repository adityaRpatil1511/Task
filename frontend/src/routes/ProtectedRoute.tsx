import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { DashboardSkeleton } from '../components/Skeleton';

interface ProtectedRouteProps {
  children: React.ReactElement;
  requireAdmin?: boolean;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, requireAdmin = false }) => {
  const { accessToken, user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="w-full min-h-screen flex items-center justify-center p-8 bg-slate-50 dark:bg-slate-950">
        <DashboardSkeleton />
      </div>
    );
  }

  // Redirect to login if user is not authenticated
  if (!accessToken) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Redirect to dashboard if route requires admin access but user is an employee
  if (requireAdmin && user?.role !== 'ADMIN') {
    return <Navigate to="/" replace />;
  }

  return children;
};
