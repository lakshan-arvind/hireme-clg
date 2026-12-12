import React from 'react';
import { Cpu } from 'lucide-react';

const k = (n) => (n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n));

/** M10: how much AI this test used, against the measured baseline, and what ran without AI. */
export default function AiUsageLine({ usage }) {
  if (!usage) return null;
  const quizTotal = (usage.questions_from_bank || 0) + (usage.questions_generated || 0);
  const parts = [
    `${usage.calls} AI call${usage.calls === 1 ? '' : 's'}`,
    `${k(usage.total_tokens)} tokens`,
    quizTotal ? `${usage.questions_from_bank} of ${quizTotal} quiz questions reused` : null,
  ].filter(Boolean);
  return (
    <div data-testid="ai-usage" className="rounded-2xl border border-slate-200 dark:border-white/10 p-4 space-y-2">
      <p className="text-xs font-bold text-heading flex items-center gap-1.5">
        <Cpu className="w-4 h-4 text-blue-500" /> AI used in this test: {parts.join(' · ')}
      </p>
      {usage.baseline && (
        <p className="text-[11px] text-subtext">
          Before the agents, the same test used {usage.baseline.calls} calls and {usage.baseline.total_tokens.toLocaleString()} tokens.
        </p>
      )}
      {usage.agents_without_ai?.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] text-subtext">Done without AI:</span>
          {usage.agents_without_ai.map((a) => (
            <span key={a} className="text-[10px] font-bold px-2 py-0.5 rounded-md border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">{a}</span>
          ))}
        </div>
      )}
    </div>
  );
}
