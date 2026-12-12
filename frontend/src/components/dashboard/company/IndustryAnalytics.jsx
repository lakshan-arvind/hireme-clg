import React, { useMemo } from 'react';
import { TrendingUp, BarChart3 } from 'lucide-react';
import { PageHeader, LoadingState, EmptyState, ErrorNote } from './HiringUI';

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

function Bar({ label, value, max, suffix = '' }) {
  const pct = max ? Math.round((value / max) * 100) : 0;
  return (
    <div className="space-y-1">
      <div className="flex justify-between gap-2 text-xs">
        <span className="text-slate-700 dark:text-slate-300 truncate">{label}</span>
        <span className="font-bold text-slate-900 dark:text-white shrink-0">{value}{suffix}</span>
      </div>
      <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
        <div className="h-full rounded-full bg-blue-500" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function Panel({ title, children }) {
  return (
    <section className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
      <h2 className="text-sm font-bold text-slate-900 dark:text-white">{title}</h2>
      {children}
    </section>
  );
}

/** Hiring analytics computed from the company's own postings and applicants. */
export default function IndustryAnalytics({ hiring, setActiveTab }) {
  const { candidates, postings, loading, error, refresh } = hiring;

  const stats = useMemo(() => {
    const assessed = candidates.filter((c) => c.assessment_completed);
    const reached = (stages) => candidates.filter((c) => stages.includes(c.stage)).length;
    const funnel = [
      ['Applied', candidates.length],
      ['Completed assessment', assessed.length],
      ['Shortlisted', candidates.filter((c) => c.ai_shortlisted || ['Shortlisted', 'Interview', 'Selected', 'Placed'].includes(c.stage)).length],
      ['Interviewed', reached(['Interview', 'Selected', 'Placed'])],
      ['Selected / placed', reached(['Selected', 'Placed'])],
    ];
    const perPosting = postings.map((p) => {
      const apps = candidates.filter((c) => String(c.opportunity_id) === String(p.id));
      const scored = apps.filter((c) => c.assessment_completed);
      return {
        id: p.id,
        title: p.title,
        applicants: apps.length,
        avgScore: scored.length ? Math.round(scored.reduce((sum, c) => sum + c.assessmentScore, 0) / scored.length) : null,
      };
    }).sort((a, b) => b.applicants - a.applicants);
    return {
      funnel,
      perPosting,
      avgScore: assessed.length ? Math.round(assessed.reduce((s, c) => s + c.assessmentScore, 0) / assessed.length) : null,
      topSkills: countBy(candidates.map((c) => c.skills || [])),
      missing: countBy(candidates.map((c) => c.missing_skills || [])),
    };
  }, [candidates, postings]);

  if (loading) return <LoadingState label="Crunching your hiring data…" />;

  const maxApplicants = Math.max(1, ...stats.perPosting.map((p) => p.applicants));

  return (
    <div className="space-y-6 max-w-[1400px] mx-auto">
      <PageHeader icon={TrendingUp} title="Hiring Analytics" subtitle="Computed live from your postings and applicants." onRefresh={refresh} />
      <ErrorNote error={error} onRetry={refresh} />

      {postings.length === 0 ? (
        <EmptyState icon={BarChart3} title="Nothing to analyse yet" action="Post an opportunity" onAction={() => setActiveTab?.('opportunities')}>
          Analytics appear once you have postings and applicants.
        </EmptyState>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              ['Active postings', postings.filter((p) => p.status === 'Active').length],
              ['Total applicants', candidates.length],
              ['Avg. assessment score', stats.avgScore == null ? '—' : `${stats.avgScore}%`],
              ['Selected / placed', stats.funnel[4][1]],
            ].map(([label, value]) => (
              <div key={label} className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{value}</p>
                <p className="text-xs text-slate-500">{label}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Panel title="Hiring funnel">
              {stats.funnel.map(([label, value]) => (
                <Bar key={label} label={label} value={value} max={Math.max(1, stats.funnel[0][1])} />
              ))}
            </Panel>

            <Panel title="Applicants per posting">
              {stats.perPosting.map((p) => (
                <Bar
                  key={p.id}
                  label={`${p.title}${p.avgScore != null ? ` · avg ${p.avgScore}%` : ''}`}
                  value={p.applicants}
                  max={maxApplicants}
                />
              ))}
            </Panel>

            <Panel title="Most common applicant skills">
              {stats.topSkills.length === 0
                ? <p className="text-xs text-slate-500">No applicant skills recorded yet.</p>
                : stats.topSkills.map((s) => <Bar key={s.name} label={s.name} value={s.count} max={stats.topSkills[0].count} />)}
            </Panel>

            <Panel title="Most common skill gaps">
              {stats.missing.length === 0
                ? <p className="text-xs text-slate-500">No skill gaps found in analysed resumes yet.</p>
                : stats.missing.map((s) => <Bar key={s.name} label={s.name} value={s.count} max={stats.missing[0].count} />)}
            </Panel>
          </div>
        </>
      )}
    </div>
  );
}
