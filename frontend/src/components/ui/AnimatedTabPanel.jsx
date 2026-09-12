import React from 'react';
import { AnimatePresence } from 'framer-motion';
import AnimatedPage from './AnimatedPage';

/** Cross-fade between dashboard tabs keyed by `activeKey`. */
export default function AnimatedTabPanel({ activeKey, children, className = '' }) {
  return (
    <AnimatePresence mode="wait">
      <AnimatedPage key={activeKey} className={className}>
        {children}
      </AnimatedPage>
    </AnimatePresence>
  );
}
