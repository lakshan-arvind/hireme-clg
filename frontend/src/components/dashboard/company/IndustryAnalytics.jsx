import React, { useEffect, useMemo, useState } from 'react';
import { TrendingUp, BarChart3, Sparkles, ShieldAlert } from 'lucide-react';
import { PageHeader, LoadingState, EmptyState, ErrorNote, STAGE_TONE } from './HiringUI';
import { RECRUITMENT_STAGES } from '../../../hooks/useCompanyHiring';
import { getCompanyInsights } from '../../../services/applicationService';

function countBy(lists) {
  const counts = new Map();
  lists.flat().forEach((raw) => {
    const name = String(raw || '').trim();
    if (!name) return;
    const key = name.toLowerCase();
    const prev = counts.get(key);
    counts.set(key, { name: prev?.name || name, count: (prev?.count || 0) + 1 });
  });
  return [...counts.values()].sort((a, b) => b.count - a.count).slice(0, 8);
}

function Bar({ label, value, max, suffix = '', tone = 'bg-blue-500' }) {
  const pct = max ? Math.round((value / max) * 100) : 0;
  return (
    <div className="space-y-1">
      <div className="flex justify-between gap-2 text-xs">
        <span className="text-slate-700 dark:text-slate-300 truncate">{label}</span>
        <span className="font-bold text-slate-900 dark:text-white shrink-0">{value}{suffix}</span>
      </div>
      <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
        <div className={`h-full rounded-full ${tone} transition-all duration-500`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function Panel({ title, children, className = '' }) {
  return (
    <section className={`p-4 sm:p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4 min-w-0 ${className}`}>
      <h2 className="text-sm font-bold text-slate-900 dark:text-white">{title}</h2>
      {children}
    </section>
  );
}

/**
 * Hiring analytics computed live from the company's postings and applicants. It updates with every
 * candidate action (polled with the pipeline) and every stage the company sets.
 */
export default function IndustryAnalytics({ hiring, setActiveTab }) {
  const { candidates, postings, loading, error, refresh } = hiring;
  const [insights, setInsights] = useState(null);

  // Re-ask for AI suggestions whenever an applicant moves (theirs or the company's action).
  const signature = candidates.map((c) => `${c.id}:${c.stage}:${c.assessment_completed}`).join('|');
  useEffect(() => {
    let live = true;
    getCompanyInsights().then((d) => live && setInsights(d)).catch(() => live && setInsights(null));
    return () => { live = false; };
  }, [signature]);

  const stats = useMemo(() => {
    const assessed = candidates.filter((c) => c.assessment_completed);
    const inStages = (stages) => candidates.filter((c) => stages.includes(c.stage)).length;
    const funnel = [
      ['Visited (started)', candidates.length],
      ['Attended assessment', candidates.filter((c) => c.stage !== 'Visited').length],
      ['Completed assessment', assessed.length],
      ['Passed (screening or shortlisted)', inStages(['Screening', 'Shortlisted', 'Interview', 'Selected'])],
      ['Interview', inStages(['Interview', 'Selected'])],
      ['Selected', inStages(['Selected'])],
    ];
    const byStage = Object.fromEntries(RECRUITMENT_STAGES.map((s) => [s, inStages([s])]));
    const perPosting = postings.map((p) => {
      const apps = candidates.filter((c) => String(c.opportunity_id) === String(p.id));
      const scored = apps.filter((c) => c.assessment_completed);
      return {
        id: p.id,
        title: p.title,
        status: p.status,
        applicants: apps.length,
        byStage: Object.fromEntries(RECRUITMENT_STAGES.map((s) => [s, apps.filter((c) => c.stage === s).length])),
        avgScore: scored.length ? Math.round(scored.reduce((sum, c) => sum + c.assessmentScore, 0) / scored.length) : null,
      };
    }).sort((a, b) => b.applicants - a.applicants);
    return {
      funnel,
      byStage,
      perPosting,
      avgScore: assessed.length ? Math.round(assessed.reduce((s, c) => s + c.assessmentScore, 0) / assessed.length) : null,
      flagged: candidates.filter((c) => c.integrity?.flagged_for_review || c.terminated).length,
      lowMatch: candidates.filter((c) => c.resume_match?.low_match).length,
      topSkills: countBy(candidates.map((c) => c.skills || [])),
      missing: countBy(candidates.map((c) => c.resume_match?.missing || c.missing_skills || [])),
    };
  }, [candidates, postings]);

  if (loading) return <LoadingState label="Crunching your hiring data…" />;

  const maxApplicants = Math.max(1, ...stats.perPosting.map((p) => p.applicants));
  const suggestions = (insights?.jobs || []).filter((j) => j.suggestions?.length);

  return (
    <div className="space-y-5 sm:space-y-6 max-w-[1400px] mx-auto">
      <PageHeader icon={TrendingUp} title="Hiring Analytics" subtitle="Live from your postings, applicants and their assessments." onRefresh={refresh} />
      <ErrorNote error={error} onRetry={refresh} />

      {postings.length === 0 ? (
        <EmptyState icon={BarChart3} title="Nothing to analyse yet" action="Post an opportunity" onAction={() => setActiveTab?.('opportunities')}>
          Analytics appear once you have postings and applicants.
        </EmptyState>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {[
              ['Active postings', postings.filter((p) => p.status === 'Active').length],
              ['Applicants', candidates.length],
              ['Avg. assessment score', stats.avgScore == null ? '—' : `${stats.avgScore}%`],
              ['Need your review', stats.byStage.Screening],
            ].map(([label, value]) => (
              <div key={label} className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <p className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">{value}</p>
                <p className="text-[11px] sm:text-xs text-slate-500">{label}</p>
              </div>
            ))}
          </div>

          <Panel title="AI suggestions">
            {suggestions.length === 0 ? (
              <p className="text-xs text-slate-500">
                {insights ? 'No suggestions right now. They appear as candidates apply and finish the assessment.' : 'Loading suggestions…'}
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3" data-testid="ai-suggestions">
                {suggestions.map((j) => (
                  <div key={j.job_id} className="p-4 rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/20 border border-indigo-200 dark:border-indigo-800/60 space-y-2 min-w-0">
                    <p className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5 truncate">
                      <Sparkles className="w-3.5 h-3.5 text-indigo-500 shrink-0" /> {j.title}
                    </p>
                    <p className="text-[11px] text-slate-500">{j.headline}</p>
                    <ul className="space-y-1">
                      {j.suggestions.map((s) => <li key={s} className="text-xs text-slate-700 dark:text-slate-300">• {s}</li>)}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </Panel>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
            <Panel title="Hiring funnel">
              {stats.funnel.map(([label, value]) => (
                <Bar key={label} label={label} value={value} max={Math.max(1, stats.funnel[0][1])} />
              ))}
              <div className="flex flex-wrap gap-2 pt-2 text-[10px]">
                {stats.byStage.Failed > 0 && <span className={`px-2 py-0.5 rounded-full border ${STAGE_TONE.Failed}`}>Failed {stats.byStage.Failed}</span>}
                {stats.byStage.Rejected > 0 && <span className={`px-2 py-0.5 rounded-full border ${STAGE_TONE.Rejected}`}>Rejected {stats.byStage.Rejected}</span>}
                {stats.flagged > 0 && (
                  <span className="px-2 py-0.5 rounded-full border bg-amber-500/10 text-amber-700 border-amber-500/20 flex items-center gap-1">
                    <ShieldAlert className="w-3 h-3" /> Proctoring flags {stats.flagged}
                  </span>
                )}
                {stats.lowMatch > 0 && <span className="px-2 py-0.5 rounded-full border bg-slate-500/10 text-slate-600 border-slate-500/20">Low resume match {stats.lowMatch}</span>}
              </div>
            </Panel>

            <Panel title="Applicants per posting">
              {stats.perPosting.map((p) => (
                <div key={p.id} className="space-y-1.5">
                  <Bar label={`${p.title}${p.avgScore != null ? ` · avg ${p.avgScore}%` : ''}${p.status === 'Closed' ? ' · closed' : ''}`}
                    value={p.applicants} max={maxApplicants} />
                  {p.applicants > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {RECRUITMENT_STAGES.filter((s) => p.byStage[s]).map((s) => (
                        <span key={s} className={`px-1.5 py-0.5 rounded-full border text-[9px] font-semibold ${STAGE_TONE[s]}`}>{s} {p.byStage[s]}</span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </Panel>

            <Panel title="Most common applicant skills">
              {stats.topSkills.length === 0
                ? <p className="text-xs text-slate-500">No applicant skills recorded yet.</p>
                : stats.topSkills.map((s) => <Bar key={s.name} label={s.name} value={s.count} max={stats.topSkills[0].count} />)}
            </Panel>

            <Panel title="Requirements missing from resumes">
              {stats.missing.length === 0
                ? <p className="text-xs text-slate-500">No skill gaps found in analysed resumes yet.</p>
                : stats.missing.map((s) => <Bar key={s.name} label={s.name} value={s.count} max={stats.missing[0].count} tone="bg-rose-400" />)}
            </Panel>
          </div>
        </>
      )}
    </div>
  );
}
