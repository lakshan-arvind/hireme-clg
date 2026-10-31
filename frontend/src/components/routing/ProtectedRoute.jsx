'use client';

import React, { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { motion, useReducedMotion } from 'framer-motion';
import { pageTransition, pageTransitionReduced } from '../ui/motionPresets';
import { useAuth } from '../../context/AuthContext';
import { getDashboardPath } from '../../services/roles';

function SessionSpinner() {
  return (
    <div className="min-h-screen bg-section-main flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-subtext text-sm">Verifying session…</p>
      </div>
    </div>
  );
}

/**
 * Guards a portal: unauthenticated visitors go to sign-in (and come back after),
 * and a user signed in with the other role is sent to their own dashboard.
 * The API enforces the same rules on every request; this only shapes navigation.
 */
export default function ProtectedRoute({ children, requiredRole }) {
  const { isAuthenticated, isLoading, user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const reduced = useReducedMotion();
  const fade = reduced ? pageTransitionReduced : pageTransition;
  const roleMismatch = Boolean(requiredRole && user && user.role !== requiredRole);

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated) {
      const params = new URLSearchParams({ next: pathname || '/' });
      if (requiredRole) params.set('role', requiredRole);
      router.replace(`/auth?${params}`);
    } else if (roleMismatch) {
      router.replace(getDashboardPath(user.role));
    }
  }, [isLoading, isAuthenticated, roleMismatch, user?.role, pathname, requiredRole, router]);

  if (isLoading || !isAuthenticated || roleMismatch) return <SessionSpinner />;

  return (
    <motion.div initial={fade.initial} animate={fade.animate} transition={fade.transition} className="min-h-0">
      {children}
    </motion.div>
  );
}
