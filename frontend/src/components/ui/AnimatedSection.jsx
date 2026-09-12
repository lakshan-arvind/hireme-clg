import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { fadeInView, fadeInViewReduced } from './motionPresets';

/**
 * Scroll-reveal section for landing and marketing blocks.
 */
export default function AnimatedSection({ children, className = '', delay = 0 }) {
  const reduced = useReducedMotion();
  const props = reduced ? fadeInViewReduced : fadeInView;

  return (
    <motion.section
      className={className}
      initial={props.initial}
      whileInView={props.whileInView}
      viewport={reduced ? undefined : fadeInView.viewport}
      transition={{ ...fadeInView.transition, delay }}
    >
      {children}
    </motion.section>
  );
}
