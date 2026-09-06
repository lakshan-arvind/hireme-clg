import React from 'react';
import { CheckCircle2, Circle, Clock } from 'lucide-react';

export default function ApplicationTimeline({ timeline = [], currentStatus }) {
  const completedStatuses = new Set(timeline.map((t) => t.status));

  return (
    <div className="relative pl-6 space-y-0">
      {timeline.map((step, idx) => {
        const isLast = idx === timeline.length - 1;
        const isCurrent = step.status === currentStatus;
        const isComplete = completedStatuses.has(step.status) && !isCurrent;
        const isRejected = step.status === 'Rejected' || step.status === 'Withdrawn';

        return (
          <div key={idx} className="relative pb-6 last:pb-0">
            {!isLast && (
              <div className={`absolute left-[-17px] top-5 w-0.5 h-full ${isComplete || isCurrent ? 'bg-blue-500' : 'bg-slate-200 dark:bg-white/10'}`} />
            )}
            <div className="absolute left-[-22px] top-1">
              {isComplete ? (
                <CheckCircle2 className={`w-4 h-4 ${isRejected ? 'text-rose-500' : 'text-emerald-500'}`} />
              ) : isCurrent ? (
                <div className="w-4 h-4 rounded-full bg-blue-500 ring-4 ring-blue-500/20 animate-pulse" />
              ) : (
                <Circle className="w-4 h-4 text-slate-300 dark:text-white/20" />
              )}
            </div>
            <div className={`p-3 rounded-xl border ${isCurrent ? 'border-blue-500/40 bg-blue-500/5' : 'border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5'}`}>
              <div className="flex items-center justify-between gap-2">
                <p className={`text-xs font-bold ${isCurrent ? 'text-blue-500' : isRejected ? 'text-rose-500' : 'text-heading'}`}>{step.status}</p>
                <span className="text-[10px] text-subtext flex items-center gap-1"><Clock className="w-3 h-3" />{step.date}</span>
              </div>
              {step.note && <p className="text-[11px] text-subtext mt-1">{step.note}</p>}
            </div>
          </div>
        );
      })}
    </div>
  );
}
