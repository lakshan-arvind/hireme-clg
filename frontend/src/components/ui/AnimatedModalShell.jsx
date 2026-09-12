import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { modalBackdrop, modalPanel } from './motionPresets';

/**
 * Full-screen modal overlay with backdrop + panel motion.
 * `panelClassName` is applied to the centered panel (glass-card, max-w, etc.).
 */
export default function AnimatedModalShell({ children, panelClassName = '' }) {
  const reduced = useReducedMotion();

  const backdropProps = reduced
    ? { initial: { opacity: 1 }, animate: { opacity: 1 }, transition: { duration: 0 } }
    : modalBackdrop;

  const panelProps = reduced
    ? { initial: { opacity: 1, scale: 1, y: 0 }, animate: { opacity: 1, scale: 1, y: 0 }, transition: { duration: 0 } }
    : modalPanel;

  return (
    <motion.div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
      initial={backdropProps.initial}
      animate={backdropProps.animate}
      exit={backdropProps.exit}
      transition={backdropProps.transition}
    >
      <motion.div
        className={panelClassName}
        initial={panelProps.initial}
        animate={panelProps.animate}
        exit={panelProps.exit}
        transition={panelProps.transition}
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}
