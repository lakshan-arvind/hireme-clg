import React from 'react';
import { motion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';

const HIGHLIGHT_TEXT = {
  blue:  'text-blue-700 dark:text-blue-300 hover:bg-blue-500/10',
  red:   'text-rose-700 dark:text-rose-300 hover:bg-rose-500/10',
  green: 'text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/10',
  amber: 'text-amber-700 dark:text-amber-300 hover:bg-amber-500/10',
};

const ACCENT_DOT = {
  blue: 'bg-blue-500', red: 'bg-rose-500', green: 'bg-emerald-500', amber: 'bg-amber-500',
};

/**
 * Portal sidebar link. The active item gets an ink pill (white in dark mode) that slides
 * between items via a shared layoutId; featured items carry one of the RGB accents.
 */
export default function SidebarNavItem({
  icon: Icon, label, active, onClick, badge, highlight, accent = 'blue', layoutId = 'sidebar-active',
}) {
  const idle = highlight
    ? HIGHLIGHT_TEXT[accent] || HIGHLIGHT_TEXT.blue
    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5';

  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      className={`relative w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold transition-colors group ${
        active ? 'keep-dark text-white dark:text-slate-900' : idle
      }`}
    >
      {active && (
        <motion.span
          layoutId={layoutId}
          className="absolute inset-0 rounded-xl bg-slate-900 dark:bg-white shadow-md"
          transition={{ type: 'spring', stiffness: 420, damping: 34 }}
        />
      )}
      {active && <span className={`absolute left-1 top-2 bottom-2 w-1 rounded-full ${ACCENT_DOT[accent] || ACCENT_DOT.blue} z-10`} />}
      <Icon className="relative z-10 w-4 h-4 flex-shrink-0 transition-transform group-hover:scale-110" />
      <span className="relative z-10 flex-1 text-left truncate">{label}</span>
      {badge ? (
        <span className="relative z-10 text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-rose-500 text-white">
          {badge}
        </span>
      ) : null}
      {highlight && !active && <ChevronRight className="relative z-10 w-3 h-3 opacity-60" />}
    </button>
  );
}
