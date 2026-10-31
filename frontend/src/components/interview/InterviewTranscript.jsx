import React from 'react';
import { INTERVIEWER, stageLabel } from './interviewer';

/** Read-only Q&A transcript of an interview with Aria, with per-answer scores. */
export default function InterviewTranscript({ items = [], candidateName = 'Candidate', title = `Interview with ${INTERVIEWER.name}` }) {
  const rows = items.filter((t) => t && (t.question || t.answer));
  if (!rows.length) return null;
  return (
    <div className="space-y-3" data-testid="interview-transcript">
      <div className="flex items-center gap-2">
        <img src={INTERVIEWER.photo} alt="" className="w-7 h-7 rounded-full object-cover object-top" />
        <h4 className="text-sm font-bold text-heading">{title}</h4>
      </div>
      <ol className="space-y-3">
        {rows.map((t, i) => (
          <li key={i} className="p-3 sm:p-4 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] space-y-2">
            <div className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-wide">
              <span className="text-blue-700 dark:text-blue-300">{stageLabel(t.stage) || `Question ${i + 1}`}</span>
              {t.score != null && (
                <span className={`px-2 py-0.5 rounded-full ${t.score >= 70 ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'}`}>
                  {t.score}/100
                </span>
              )}
            </div>
            <p className="text-sm text-heading"><span className="font-bold">{INTERVIEWER.name.split(' ')[0]}:</span> {t.question}</p>
            {t.answer && (
              <p className="text-sm text-subtext whitespace-pre-wrap"><span className="font-bold text-heading">{candidateName}:</span> {t.answer}</p>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
