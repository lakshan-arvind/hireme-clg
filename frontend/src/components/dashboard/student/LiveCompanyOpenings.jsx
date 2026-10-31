import React from 'react';
import { Building2, MapPin, ArrowRight, Loader2, Radio } from 'lucide-react';
import useLiveOpportunities from '../../../hooks/useLiveOpportunities';

/**
 * Live company postings of one opportunity type, shown at the top of the
 * internship / apprenticeship / project pages. "View & apply" opens the posting in
 * Jobs & Matching, where the assessment studio runs.
 */
export default function LiveCompanyOpenings({ type, title, setCurrentPage }) {
  const { opportunities, loading, live } = useLiveOpportunities({ type });
  if (!live) return null;

  const open = (opp) => {
    try { sessionStorage.setItem('hireme:open-opportunity', String(opp.id)); } catch { /* storage blocked */ }
    setCurrentPage?.('jobs');
  };

  return (
    <section className="glass-card p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-white/10 space-y-4" data-testid={`live-openings-${type}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-heading flex items-center gap-2">
          <Radio className="w-4 h-4 text-emerald-500" /> {title}
        </h3>
        <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Live from companies
        </span>
      </div>

      {loading ? (
        <p className="flex items-center gap-2 text-xs text-subtext"><Loader2 className="w-4 h-4 animate-spin" /> Loading postings…</p>
      ) : opportunities.length === 0 ? (
        <p className="text-xs text-subtext">No company has posted one yet — new postings show up here automatically.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
          {opportunities.map((opp) => (
            <div key={opp.id} className="p-4 rounded-2xl border border-slate-200 dark:border-white/10 bg-white/70 dark:bg-white/[0.03] flex flex-col gap-3">
              <div className="min-w-0">
                <p className="text-sm font-bold text-heading line-clamp-2">{opp.title}</p>
                <p className="text-xs text-subtext flex items-center gap-1 mt-1 truncate">
                  <Building2 className="w-3.5 h-3.5 flex-shrink-0" /> {opp.company}
                </p>
                <p className="text-xs text-subtext flex items-center gap-1 truncate">
                  <MapPin className="w-3.5 h-3.5 flex-shrink-0" /> {opp.location} · {opp.workMode}
                </p>
              </div>
              {opp.skills?.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {opp.skills.slice(0, 4).map((s) => (
                    <span key={s} className="text-[10px] font-semibold px-2 py-0.5 rounded-lg bg-blue-500/10 text-blue-700 dark:text-blue-300">{s}</span>
                  ))}
                </div>
              )}
              <button
                type="button"
                onClick={() => open(opp)}
                className="mt-auto flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold"
              >
                View & apply <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
