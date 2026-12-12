import React from 'react';
import { Loader2, RefreshCw } from 'lucide-react';

/** Shared building blocks for the company portal pages. */

export function PageHeader({ icon: Icon, title, subtitle, children, onRefresh, loading }) {
  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
          {Icon && <Icon className="w-7 h-7 text-blue-500 shrink-0" />} {title}
        </h1>
        {subtitle && <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{subtitle}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {children}
        {onRefresh && (
          <button
            type="button"
            onClick={onRefresh}
            className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-white"
            aria-label="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        )}
      </div>
    </div>
  );
}

export function LoadingState({ label = 'Loading…' }) {
  return (
    <div className="p-20 flex items-center justify-center gap-2 text-sm text-slate-500">
      <Loader2 className="w-5 h-5 animate-spin" /> {label}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, children, action, onAction }) {
  return (
    <div className="p-10 rounded-3xl border border-dashed border-slate-300 dark:border-slate-700 text-center space-y-2">
      {Icon && <Icon className="w-10 h-10 text-slate-400 mx-auto" />}
      <h3 className="text-sm font-bold text-slate-900 dark:text-white">{title}</h3>
      {children && <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">{children}</p>}
      {action && (
        <button type="button" onClick={onAction} className="mt-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold">
          {action}
        </button>
      )}
    </div>
  );
}

export function ErrorNote({ error, onRetry }) {
  if (!error) return null;
  return (
    <div className="flex items-center justify-between gap-3 p-3 rounded-xl border border-amber-500/30 bg-amber-500/10 text-xs text-amber-700 dark:text-amber-300">
      <span>{error}</span>
      {onRetry && <button type="button" onClick={onRetry} className="font-bold underline">Retry</button>}
    </div>
  );
}

const STAGE_TONE = {
  Applied: 'bg-slate-500/10 text-slate-600 dark:text-slate-300 border-slate-500/20',
  Screening: 'bg-slate-500/10 text-slate-600 dark:text-slate-300 border-slate-500/20',
  'Assessment Passed': 'bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/20',
  Shortlisted: 'bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/20',
  Interview: 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20',
  Selected: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20',
  Placed: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20',
  Rejected: 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/20',
  'Not Shortlisted': 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/20',
};

export function StageBadge({ stage }) {
  const s = stage || 'Applied';
  return (
    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${STAGE_TONE[s] || STAGE_TONE.Applied}`}>{s}</span>
  );
}

/** AI assessment score, or a note that the candidate hasn't taken it yet. */
export function ScorePill({ candidate }) {
  if (!candidate.assessment_completed) {
    return <span className="text-[10px] font-semibold text-slate-400">Assessment pending</span>;
  }
  return (
    <span className="text-xs font-bold px-2 py-0.5 rounded-lg bg-blue-500/10 text-blue-700 dark:text-blue-300">
      {candidate.assessmentScore}%
    </span>
  );
}

export function initialsOf(name) {
  return (name || '?').split(/\s+/).filter(Boolean).slice(0, 2).map((n) => n[0]).join('').toUpperCase();
}

export function Avatar({ name }) {
  return (
    <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold text-sm shrink-0">
      {initialsOf(name)}
    </div>
  );
}
