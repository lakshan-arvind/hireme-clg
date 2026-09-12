import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import AnimatedPage from './AnimatedPage';

/** Animated wrapper for React Router `<Outlet />` (institution / admin portals). */
export default function AnimatedRouteOutlet({ className = '' }) {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <AnimatedPage key={location.pathname} className={className}>
        <Outlet />
      </AnimatedPage>
    </AnimatePresence>
  );
}
