import React, { useState } from 'react';
import { Users } from 'lucide-react';
import { RECRUITMENT_STAGES } from '../../../hooks/useCompanyHiring';
import { PageHeader, LoadingState, ErrorNote, ScorePill } from './HiringUI';

/** Every applicant, by hiring stage. Moving a card updates the student's tracker live. */
export default function RecruitmentPipelineKanban({ hiring, setSelectedCandidate }) {
  const { candidates, loading, error, refresh, moveStage } = hiring;
  const [moveError, setMoveError] = useState('');

  const changeStage = async (id, stage) => {
    setMoveError('');
    try {
      await moveStage(id, stage);
    } catch (err) {
      setMoveError(err.message || 'Could not update the stage');
    }
  };

  if (loading) return <LoadingState label="Loading recruitment pipeline…" />;

  // Stages the AI flow sets (e.g. "Not Shortlisted") are shown with the closest board column.
  const columnOf = (stage) => {
    if (RECRUITMENT_STAGES.includes(stage)) return stage;
    if (stage === 'Not Shortlisted') return 'Rejected';
    if (stage === 'Assessment Passed') return 'Screening';
    return 'Applied';
  };

  return (
    <div className="space-y-6 max-w-[1400px] mx-auto">
      <PageHeader
        icon={Users}
        title="Recruitment Pipeline"
        subtitle="Move applicants through the stages. Each change notifies the student and appears in their tracker."
        onRefresh={refresh}
      >
        <span className="text-xs font-semibold text-slate-500">{candidates.length} applicant{candidates.length === 1 ? '' : 's'}</span>
      </PageHeader>

      <ErrorNote error={error || moveError} onRetry={error ? refresh : undefined} />

      <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-7 gap-4 overflow-x-auto pb-4">
        {RECRUITMENT_STAGES.map((stageName) => {
          const stageCandidates = candidates.filter((c) => columnOf(c.stage) === stageName);
          return (
            <div key={stageName} className="rounded-3xl bg-slate-100/80 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 p-3 space-y-3 min-w-[200px]">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
                <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">{stageName}</h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/10 text-blue-700 dark:text-blue-300">
                  {stageCandidates.length}
                </span>
              </div>

              {stageCandidates.map((cand) => (
                <div key={cand.id} className="p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white break-words">{cand.name}</h4>
                    <ScorePill candidate={cand} />
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">{cand.appliedRole}</p>
                  <div className="flex items-center justify-between text-[10px] text-slate-400">
                    <span className="truncate">{cand.college}</span>
                    <button type="button" onClick={() => setSelectedCandidate(cand)} className="text-blue-600 dark:text-blue-400 font-bold hover:underline shrink-0">
                      Details
                    </button>
                  </div>
                  <select
                    value={columnOf(cand.stage)}
                    onChange={(e) => changeStage(cand.id, e.target.value)}
                    aria-label={`Stage for ${cand.name}`}
                    className="w-full px-2 py-1 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[10px] font-semibold text-slate-700 dark:text-slate-300"
                  >
                    {RECRUITMENT_STAGES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              ))}

              {stageCandidates.length === 0 && (
                <p className="p-3 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-center text-slate-400 text-[11px]">Empty</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
