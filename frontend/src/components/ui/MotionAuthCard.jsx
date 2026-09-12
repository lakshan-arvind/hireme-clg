import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { scaleIn } from './motionPresets';

/** Entrance animation for login / register cards. */
export default function MotionAuthCard({ children, className = '' }) {
  const reduced = useReducedMotion();
  if (reduced) {
    return <div className={className}>{children}</div>;
  }
  return (
    <motion.div
      className={className}
      initial={scaleIn.initial}
      animate={scaleIn.animate}
      transition={scaleIn.transition}
    >
      {children}
    </motion.div>
  );
}
