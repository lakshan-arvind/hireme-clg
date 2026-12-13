import React, { useMemo, useState } from 'react';
import { Search, Users, X } from 'lucide-react';
import { RECRUITMENT_STAGES } from '../../../hooks/useCompanyHiring';
import {
  PageHeader, LoadingState, EmptyState, ErrorNote, StageBadge, ScorePill, Avatar,
} from './HiringUI';

/** Search everyone who applied to the company's postings by name, skill, college or role. */
export default function CandidateSearch({ hiring, setSelectedCandidate, setActiveTab }) {
  const { candidates, postings, loading, error, refresh } = hiring;
  const [query, setQuery] = useState('');
  const [posting, setPosting] = useState('All');
  const [stage, setStage] = useState('All');
  const [minScore, setMinScore] = useState(0);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return candidates.filter((c) => {
      const hay = [c.name, c.email, c.college, c.appliedRole, ...(c.skills || [])].join(' ').toLowerCase();
      return (!q || hay.includes(q))
        && (posting === 'All' || String(c.opportunity_id) === posting)
        && (stage === 'All' || c.stage === stage)
        && (!minScore || (c.assessment_completed && c.assessmentScore >= minScore));
    });
  }, [candidates, query, posting, stage, minScore]);

  if (loading) return <LoadingState label="Loading applicants…" />;

  const clear = () => { setQuery(''); setPosting('All'); setStage('All'); setMinScore(0); };

  return (
    <div className="space-y-6 max-w-[1400px] mx-auto">
      <PageHeader
        icon={Users}
        title="Candidate Search"
        subtitle="Everyone who applied to your postings. Search by name, skill, college or role."
        onRefresh={refresh}
      />
      <ErrorNote error={error} onRetry={refresh} />

      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row gap-3">
        <div className="flex items-center gap-2 flex-1 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Name, skill, college or role…"
            className="bg-transparent text-xs w-full focus:outline-none text-slate-900 dark:text-white"
          />
          {query && <button type="button" onClick={() => setQuery('')} aria-label="Clear search"><X className="w-3.5 h-3.5 text-slate-400" /></button>}
        </div>
        <select value={posting} onChange={(e) => setPosting(e.target.value)} className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold">
          <option value="All">All postings</option>
          {postings.map((p) => <option key={p.id} value={String(p.id)}>{p.title}</option>)}
        </select>
        <select value={stage} onChange={(e) => setStage(e.target.value)} className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold">
          <option value="All">All stages</option>
          {RECRUITMENT_STAGES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={minScore} onChange={(e) => setMinScore(Number(e.target.value))} className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold">
          <option value={0}>Any score</option>
          {[50, 60, 70, 80, 90].map((n) => <option key={n} value={n}>Score ≥ {n}%</option>)}
        </select>
      </div>

      {candidates.length === 0 ? (
        <EmptyState icon={Users} title="No applicants yet" action="Post an opportunity" onAction={() => setActiveTab?.('opportunities')}>
          Candidates appear here as soon as employees apply to your postings.
        </EmptyState>
      ) : results.length === 0 ? (
        <EmptyState icon={Search} title="No candidates match" action="Clear filters" onAction={clear} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {results.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setSelectedCandidate(c)}
              className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500/40 text-left space-y-3 transition-all"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar name={c.name} />
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">{c.name}</h3>
                    <p className="text-[11px] text-slate-500 truncate">{c.college || c.email}</p>
                  </div>
                </div>
                <ScorePill candidate={c} />
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 truncate">Applied for <strong>{c.appliedRole}</strong></p>
              {(c.skills || []).length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {c.skills.slice(0, 5).map((s) => (
                    <span key={s} className="text-[10px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">{s}</span>
                  ))}
                </div>
              )}
              <div className="flex items-center justify-between text-[10px] text-slate-400">
                <StageBadge stage={c.stage} />
                <span>{c.applied_date}</span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
