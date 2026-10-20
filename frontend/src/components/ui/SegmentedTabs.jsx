import React from 'react';
import { motion } from 'framer-motion';

/**
 * Pill tab bar with an animated sliding indicator. Ink-on-light / white-on-dark so the
 * active tab is always high-contrast regardless of theme.
 * items: [{ id, label, icon? }]
 */
export default function SegmentedTabs({ items, value, onChange, layoutId = 'segmented-tab', className = '', stretch = false }) {
  return (
    <div
      role="tablist"
      className={`inline-flex flex-wrap justify-center gap-1 p-1.5 rounded-2xl bg-white/80 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 backdrop-blur shadow-sm ${className}`}
    >
      {items.map((item) => {
        const active = item.id === value;
        const Icon = item.icon;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.id)}
            className={`relative px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors duration-200 ${
              stretch ? 'flex-1 min-w-[110px]' : ''
            } ${active ? 'keep-dark text-white dark:text-slate-900' :'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'}`}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                className="absolute inset-0 rounded-xl bg-slate-900 dark:bg-white shadow-md"
                transition={{ type: 'spring', stiffness: 380, damping: 32 }}
              />
            )}
            <span className="relative z-10 inline-flex items-center justify-center gap-2">
              {Icon && <Icon className="w-4 h-4 flex-shrink-0" />}
              <span className="truncate">{item.label}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
