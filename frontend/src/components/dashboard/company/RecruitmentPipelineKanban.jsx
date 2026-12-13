import React, { useMemo, useState } from 'react';
import {
  AlertTriangle, ArrowRight, Bot, Search, ShieldAlert, UserCheck, Users,
} from 'lucide-react';
import {
  AUTO_STAGES, DECISION_STAGES, RECRUITMENT_STAGES, STAGE_HELP,
} from '../../../hooks/useCompanyHiring';
import { PageHeader, LoadingState, ErrorNote, ScorePill, StageBadge, STAGE_TONE } from './HiringUI';

function StageChip({ stage, count, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      data-testid={`stage-${stage}`}
      className={`text-left p-3 rounded-2xl border transition-all min-w-0 ${active
        ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-600/20'
        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-indigo-400'}`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className={`text-[11px] font-bold uppercase tracking-wide truncate ${active ? 'text-white' : 'text-slate-700 dark:text-slate-200'}`}>{stage}</span>
        <span className={`text-lg font-black leading-none ${active ? 'text-white' : 'text-slate-900 dark:text-white'}`}>{count}</span>
      </div>
      <p className={`mt-1 text-[10px] leading-snug line-clamp-2 ${active ? 'text-indigo-100' : 'text-slate-500 dark:text-slate-400'}`}>{STAGE_HELP[stage]}</p>
    </button>
  );
}

function CandidateRow({ cand, onOpen, onMove }) {
  const match = cand.resume_match || {};
  const flagged = cand.integrity?.flagged_for_review || cand.terminated;
  const reason = cand.stage === 'Failed'
    ? (cand.not_shortlisted_reason || cand.decision?.reason)
    : cand.decision?.reasons?.[0];
  const notOnResume = Object.keys(cand.missing_answers || {});
  return (
    <article
      data-testid="pipeline-candidate"
      className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3 min-w-0"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate">{cand.name}</h4>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{cand.appliedRole}{cand.college ? ` · ${cand.college}` : ''}</p>
        </div>
        <StageBadge stage={cand.stage} />
      </div>

      <div className="flex flex-wrap items-center gap-2 text-[10px]">
        <ScorePill candidate={cand} />
        {typeof match.score === 'number' && (
          <span className={`px-2 py-0.5 rounded-lg font-bold ${match.low_match
            ? 'bg-rose-500/10 text-rose-700 dark:text-rose-300' : 'bg-slate-500/10 text-slate-700 dark:text-slate-300'}`}>
            Resume match {match.score}%
          </span>
        )}
        {flagged && (
          <span className="px-2 py-0.5 rounded-lg font-bold bg-amber-500/10 text-amber-700 dark:text-amber-300 flex items-center gap-1">
            <ShieldAlert className="w-3 h-3" /> {cand.terminated ? 'Ended early' : 'Proctoring flags'}
          </span>
        )}
        {notOnResume.length > 0 && (
          <span className="px-2 py-0.5 rounded-lg font-semibold bg-sky-500/10 text-sky-700 dark:text-sky-300"
            title={notOnResume.join(', ')}>
            {notOnResume.length} skill{notOnResume.length === 1 ? '' : 's'} not on resume
          </span>
        )}
      </div>

      {reason && <p className="text-[11px] text-slate-600 dark:text-slate-300 line-clamp-2">{reason}</p>}

      <div className="flex flex-col sm:flex-row gap-2">
        <button
          type="button"
          onClick={() => onOpen(cand)}
          className="flex-1 px-3 py-2 rounded-xl text-[11px] font-bold bg-indigo-600 hover:bg-indigo-500 text-white flex items-center justify-center gap-1"
        >
          Full report <ArrowRight className="w-3.5 h-3.5" />
        </button>
        <select
          value={cand.stage}
          onChange={(e) => onMove(cand.id, e.target.value)}
          aria-label={`Stage for ${cand.name}`}
          className="flex-1 px-2 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-300"
        >
          {RECRUITMENT_STAGES.map((s) => <option key={s} value={s}>Move to: {s}</option>)}
        </select>
      </div>
    </article>
  );
}

/**
 * Everyone who approached a posting, by stage. The AI moves candidates through the first five stages
 * (Visited → Attended → Screening / Shortlisted / Failed); the company makes the last decisions.
 * Click a stage to see who is in it; every change notifies the student.
 */
export default function RecruitmentPipelineKanban({ hiring, setSelectedCandidate }) {
  const { candidates, postings, loading, error, refresh, moveStage } = hiring;
  const [moveError, setMoveError] = useState('');
  const [stage, setStage] = useState('All');
  const [job, setJob] = useState('all');
  const [query, setQuery] = useState('');

  const inJob = useMemo(() => candidates.filter((c) => job === 'all' || String(c.opportunity_id) === job), [candidates, job]);
  const counts = useMemo(() => Object.fromEntries(RECRUITMENT_STAGES.map((s) => [s, inJob.filter((c) => c.stage === s).length])), [inJob]);
  const shown = inJob
    .filter((c) => stage === 'All' || c.stage === stage)
    .filter((c) => !query || `${c.name} ${c.email} ${c.college}`.toLowerCase().includes(query.toLowerCase()));
  const order = Object.fromEntries(RECRUITMENT_STAGES.map((s, i) => [s, i]));
  const urgent = { Screening: 0, Shortlisted: 1 };
  shown.sort((a, b) => (urgent[a.stage] ?? 9) - (urgent[b.stage] ?? 9) || order[a.stage] - order[b.stage]
    || b.assessmentScore - a.assessmentScore);

  const changeStage = async (id, next) => {
    setMoveError('');
    try {
      await moveStage(id, next);
    } catch (err) {
      setMoveError(err.message || 'Could not update the stage');
    }
  };

  if (loading) return <LoadingState label="Loading recruitment pipeline…" />;

  return (
    <div className="space-y-5 max-w-[1400px] mx-auto">
      <PageHeader
        icon={Users}
        title="Recruitment Pipeline"
        subtitle="Everyone who approached your postings. The AI moves them through the assessment; you make the final call."
        onRefresh={refresh}
      >
        <span className="text-xs font-semibold text-slate-500">{inJob.length} applicant{inJob.length === 1 ? '' : 's'}</span>
      </PageHeader>

      <ErrorNote error={error || moveError} onRetry={error ? refresh : undefined} />

      <div className="flex flex-col md:flex-row gap-3">
        <label className="relative flex-1">
          <span className="sr-only">Search applicants</span>
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, email or college"
            className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs"
          />
        </label>
        <select
          value={job}
          onChange={(e) => setJob(e.target.value)}
          aria-label="Filter by posting"
          className="md:w-72 px-3 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold"
        >
          <option value="all">All postings</option>
          {postings.map((p) => <option key={p.id} value={String(p.id)}>{p.title}</option>)}
        </select>
      </div>

      <section aria-label="Stages" className="space-y-3">
        <div>
          <h3 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5 mb-2">
            <Bot className="w-3.5 h-3.5" /> Set by the AI assessment
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
            {AUTO_STAGES.map((s) => (
              <StageChip key={s} stage={s} count={counts[s]} active={stage === s} onClick={() => setStage(stage === s ? 'All' : s)} />
            ))}
          </div>
        </div>
        <div>
          <h3 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5 mb-2">
            <UserCheck className="w-3.5 h-3.5" /> Your decisions
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
            {DECISION_STAGES.map((s) => (
              <StageChip key={s} stage={s} count={counts[s]} active={stage === s} onClick={() => setStage(stage === s ? 'All' : s)} />
            ))}
            <button
              type="button"
              onClick={() => setStage('All')}
              aria-pressed={stage === 'All'}
              className={`p-3 rounded-2xl border text-left ${stage === 'All'
                ? 'bg-slate-900 dark:bg-white border-slate-900 text-white dark:text-slate-900'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200'}`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase">All</span>
                <span className="text-lg font-black leading-none">{inJob.length}</span>
              </div>
              <p className="mt-1 text-[10px] opacity-70">Everyone, needing review first</p>
            </button>
          </div>
        </div>
      </section>

      {counts.Screening > 0 && stage !== 'Screening' && (
        <button
          type="button"
          onClick={() => setStage('Screening')}
          className="w-full p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-left text-xs text-amber-800 dark:text-amber-300 flex items-center gap-2"
        >
          <AlertTriangle className="w-4 h-4 shrink-0" />
          {counts.Screening} candidate{counts.Screening === 1 ? '' : 's'} passed but need{counts.Screening === 1 ? 's' : ''} a person to check
          (proctoring flags, a borderline score or claims the test did not support). Review them →
        </button>
      )}

      <section aria-label={stage === 'All' ? 'All applicants' : `${stage} applicants`}>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            {stage === 'All' ? 'All applicants' : stage}
            {stage !== 'All' && <span className={`px-2 py-0.5 rounded-full text-[10px] border ${STAGE_TONE[stage]}`}>{shown.length}</span>}
          </h3>
          {stage !== 'All' && (
            <button type="button" onClick={() => setStage('All')} className="text-xs text-indigo-600 hover:underline">Show all</button>
          )}
        </div>
        {shown.length === 0 ? (
          <p className="p-8 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-center text-xs text-slate-500">
            {inJob.length === 0 ? 'Nobody has approached this posting yet.' : 'No applicants in this stage.'}
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {shown.map((cand) => (
              <CandidateRow key={cand.id} cand={cand} onOpen={setSelectedCandidate} onMove={changeStage} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
