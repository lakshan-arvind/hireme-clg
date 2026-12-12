import React, { useMemo, useState } from 'react';
import { Sparkles, CheckCircle2, XCircle, Trophy } from 'lucide-react';
import { PageHeader, LoadingState, EmptyState, ErrorNote, StageBadge, Avatar } from './HiringUI';

/**
 * Applicants ranked by their AI assessment score, then by how well their resume
 * matched the posting. Only candidates who finished the assessment are ranked.
 */
export default function AiCandidateRecommendation({ hiring, setSelectedCandidate, setActiveTab }) {
  const { candidates, postings, loading, error, refresh, moveStage } = hiring;
  const [posting, setPosting] = useState('All');
  const [busy, setBusy] = useState('');
  const [actionError, setActionError] = useState('');

  const ranked = useMemo(() => candidates
    .filter((c) => c.assessment_completed && (posting === 'All' || String(c.opportunity_id) === posting))
    .sort((a, b) => (b.assessmentScore - a.assessmentScore) || (b.match_score - a.match_score)), [candidates, posting]);

  const pending = candidates.filter((c) => !c.assessment_completed && (posting === 'All' || String(c.opportunity_id) === posting)).length;

  const advance = async (c, stage) => {
    setBusy(c.id);
    setActionError('');
    try {
      await moveStage(c.id, stage);
    } catch (err) {
      setActionError(err.message || 'Could not update the candidate');
    } finally {
      setBusy('');
    }
  };

  if (loading) return <LoadingState label="Ranking candidates…" />;

  return (
    <div className="space-y-6 max-w-[1400px] mx-auto">
      <PageHeader
        icon={Sparkles}
        title="AI Match Engine"
        subtitle="Applicants ranked by AI assessment score and resume match for your postings."
        onRefresh={refresh}
      >
        <select value={posting} onChange={(e) => setPosting(e.target.value)} className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold">
          <option value="All">All postings</option>
          {postings.map((p) => <option key={p.id} value={String(p.id)}>{p.title}</option>)}
        </select>
      </PageHeader>
      <ErrorNote error={error || actionError} onRetry={error ? refresh : undefined} />

      {ranked.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title="No assessed candidates yet"
          action={candidates.length ? null : 'Post an opportunity'}
          onAction={() => setActiveTab?.('opportunities')}
        >
          {pending
            ? `${pending} applicant${pending === 1 ? ' is' : 's are'} still taking the AI assessment.`
            : 'Candidates are ranked here once they finish the AI assessment for one of your postings.'}
        </EmptyState>
      ) : (
        <div className="space-y-3">
          {ranked.map((c, i) => (
            <div key={c.id} className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center gap-4">
              <div className="flex items-center gap-3 lg:w-72 min-w-0">
                <span className="w-7 text-center text-sm font-bold text-slate-400">#{i + 1}</span>
                <Avatar name={c.name} />
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">{c.name}</h3>
                  <p className="text-[11px] text-slate-500 truncate">{c.appliedRole}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 lg:w-56 text-center">
                <div>
                  <p className="text-lg font-bold text-slate-900 dark:text-white">{c.assessmentScore}%</p>
                  <p className="text-[10px] text-slate-500">Assessment</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-slate-900 dark:text-white">{c.match_score}%</p>
                  <p className="text-[10px] text-slate-500">Resume match</p>
                </div>
              </div>

              <div className="flex-1 min-w-0 space-y-1.5 text-[11px]">
                {c.matched_skills.length > 0 && (
                  <p className="flex items-start gap-1 text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-px" /> {c.matched_skills.slice(0, 6).join(', ')}
                  </p>
                )}
                {c.missing_skills.length > 0 && (
                  <p className="flex items-start gap-1 text-rose-700 dark:text-rose-300">
                    <XCircle className="w-3.5 h-3.5 shrink-0 mt-px" /> {c.missing_skills.slice(0, 6).join(', ')}
                  </p>
                )}
                {c.recommendation && <p className="text-slate-500 line-clamp-2">{c.recommendation}</p>}
              </div>

              <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                {c.ai_shortlisted && (
                  <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-1"><Trophy className="w-3 h-3" /> AI shortlisted</span>
                )}
                <StageBadge stage={c.stage} />
                {!['Interview', 'Selected', 'Placed', 'Rejected'].includes(c.stage) && (
                  <button
                    type="button"
                    disabled={busy === c.id}
                    onClick={() => advance(c, c.stage === 'Shortlisted' ? 'Interview' : 'Shortlisted')}
                    className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white text-[11px] font-bold"
                  >
                    {c.stage === 'Shortlisted' ? 'Move to interview' : 'Shortlist'}
                  </button>
                )}
                <button type="button" onClick={() => setSelectedCandidate(c)} className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-bold">
                  Details
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
