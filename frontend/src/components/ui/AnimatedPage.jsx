import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { pageTransition, pageTransitionReduced } from './motionPresets';

/**
 * Page / tab content enter animation (dashboard routes, modals).
 */
export default function AnimatedPage({ children, className = '' }) {
  const reduced = useReducedMotion();
  const t = reduced ? pageTransitionReduced : pageTransition;

  return (
    <motion.div
      className={className}
      initial={t.initial}
      animate={t.animate}
      exit={t.exit}
      transition={t.transition}
    >
      {children}
    </motion.div>
  );
}
