import React from 'react';
import { ShieldCheck, ShieldAlert } from 'lucide-react';

const LEVEL_STYLE = {
  High: 'text-emerald-600 dark:text-emerald-400 border-emerald-500/30 bg-emerald-500/10',
  Medium: 'text-amber-600 dark:text-amber-400 border-amber-500/30 bg-amber-500/10',
  Low: 'text-red-600 dark:text-red-400 border-red-500/30 bg-red-500/10',
};

const time = (at) => {
  const d = new Date(at);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
};

/** Proctoring Agent result: integrity score, level and a timeline of what was flagged. */
export default function IntegrityCard({ integrity }) {
  if (!integrity) return null;
  const Icon = integrity.flagged_for_review ? ShieldAlert : ShieldCheck;
  const timeline = integrity.timeline || [];
  return (
    <div data-testid="integrity-card" className="glass-card p-6 rounded-2xl border border-slate-200 dark:border-white/10 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h4 className="font-bold text-heading flex items-center gap-2">
          <Icon className={`w-5 h-5 ${integrity.flagged_for_review ? 'text-amber-500' : 'text-emerald-500'}`} /> Test integrity
        </h4>
        <span className={`text-xs font-bold px-3 py-1 rounded-full border ${LEVEL_STYLE[integrity.level] || LEVEL_STYLE.Medium}`}>
          {integrity.score}/100 · {integrity.level}
        </span>
      </div>
      <p className="text-sm text-subtext">
        {integrity.flagged_for_review
          ? 'Some events were flagged during your test, and a person will review them.'
          : 'No significant issues were found during your test.'}
      </p>
      {integrity.identity && (
        <p data-testid="integrity-identity" className="text-xs text-subtext">
          <span className="font-bold text-heading">Identity check:</span> {integrity.identity.status}
          {integrity.identity.mismatches > 0 && ` (${integrity.identity.mismatches} mismatch${integrity.identity.mismatches > 1 ? 'es' : ''})`}
        </p>
      )}
      {timeline.length > 0 ? (
        <ol className="space-y-1.5 max-h-48 overflow-y-auto">
          {timeline.map((e, i) => (
            <li key={`${e.at}-${i}`} className="flex items-center gap-2 text-xs">
              <span className="font-mono text-subtext w-20 flex-shrink-0">{time(e.at)}</span>
              <span className="text-heading flex-1">{e.label}</span>
              <span className={`font-bold ${e.action === 'terminate' ? 'text-red-500' : e.action === 'warn' ? 'text-amber-500' : 'text-subtext'}`}>
                {e.action === 'terminate' ? 'Ended test' : e.action === 'warn' ? 'Warning' : 'Noted'}
              </span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="text-xs text-subtext">Timeline: nothing was flagged.</p>
      )}
      <p className="text-[11px] text-subtext italic">{integrity.note}</p>
    </div>
  );
}
