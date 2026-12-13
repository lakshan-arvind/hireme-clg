import React from 'react';
import { MessageSquareQuote } from 'lucide-react';

const TONE = {
  strong: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
  some: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
  none: 'bg-slate-500/10 text-subtext border-slate-400/30',
};

/** P1: what the practice interview found for each requirement, with the candidate's own words. */
export default function InterviewCoverageCard({ coverage }) {
  if (!coverage?.length) return null;
  return (
    <div data-testid="interview-coverage" className="glass-card p-6 rounded-2xl border border-slate-200 dark:border-white/10 space-y-3">
      <h3 className="text-sm font-extrabold text-heading flex items-center gap-2">
        <MessageSquareQuote className="w-4 h-4 text-blue-500" /> What the interview found
      </h3>
      <p className="text-xs text-subtext">
        Aria kept asking until each of these had evidence. Topics marked &ldquo;Not enough evidence&rdquo; were not
        reached or not answered; they are not counted as a low score.
      </p>
      <ul className="space-y-2.5">
        {coverage.map((c) => (
          <li key={c.id} data-testid={`coverage-${c.id}`} className="p-3 rounded-xl border border-slate-200 dark:border-white/10 space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-bold text-heading">{c.label}</span>
              <span className="flex items-center gap-2">
                {c.score != null && <span className="text-xs font-bold text-heading">{c.score}%</span>}
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${TONE[c.level] || TONE.none}`}>{c.status}</span>
              </span>
            </div>
            {c.quote && <p className="text-xs text-subtext italic">&ldquo;{c.quote}&rdquo;</p>}
          </li>
        ))}
      </ul>
    </div>
  );
}
