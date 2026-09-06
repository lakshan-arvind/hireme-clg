import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getDashboardPath } from '../../services/mockAuth';

/**
 * ProtectedRoute — Guards routes that require authentication.
 * 
 * - Unauthenticated users are redirected to /auth (with return path saved)
 * - Optionally checks that the logged-in user's role matches `requiredRole`
 */
export default function ProtectedRoute({ children, requiredRole }) {
  const { isAuthenticated, isLoading, user } = useAuth();
  const location = useLocation();

  // While rehydrating from localStorage, show nothing (prevents flicker)
  if (isLoading) {
    return (
      <div className="min-h-screen bg-section-main flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-subtext text-sm">Verifying session…</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    // Save the attempted location so we can redirect back after login
    return <Navigate to="/auth" state={{ from: location }} replace />;
  }

  // Cross-role protection: if requiredRole is set and doesn't match
  if (requiredRole && user?.role !== requiredRole) {
    return (
      <Navigate
        to={getDashboardPath(user.role)}
        replace
      />
    );
  }

  return children;
}
