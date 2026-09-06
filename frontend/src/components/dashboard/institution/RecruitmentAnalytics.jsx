import React from 'react';
import { UserCheck, TrendingUp } from 'lucide-react';
import { RECRUITMENT_FUNNEL } from '../../../data/institutionMockData';
import { PageHeader, BarChartPanel, LoadingState, useSimulatedLoad } from './InstitutionUI';

export default function RecruitmentAnalytics() {
  const { loading } = useSimulatedLoad();
  const funnel = RECRUITMENT_FUNNEL;

  if (loading) return <LoadingState message="Loading recruitment analytics…" />;

  const funnelData = Object.entries(funnel.stages).map(([stage, count]) => ({
    label: stage,
    count,
    suffix: ' candidates',
  }));

  const maxFunnel = Math.max(...Object.values(funnel.stages), 1);

  return (
    <div className="space-y-6 animate-fadeIn">
      <PageHeader
        title="Recruitment Analytics"
        subtitle="Recruitment funnel, conversion rates, and participating companies"
        icon={UserCheck}
      />

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {[
          { label: 'Total Applications', value: funnel.totalApplications },
          { label: 'Shortlisted', value: funnel.shortlisted },
          { label: 'Interviews', value: funnel.interviews },
          { label: 'Selected', value: funnel.selected },
          { label: 'Placed', value: funnel.placed },
          { label: 'Companies', value: funnel.companies.length },
        ].map((kpi) => (
          <div key={kpi.label} className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center">
            <p className="text-2xl font-black text-cyan-600">{kpi.value}</p>
            <p className="text-[10px] text-slate-500 mt-1">{kpi.label}</p>
          </div>
        ))}
      </div>

      {/* Funnel Visualization */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <h2 className="text-base font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-cyan-500" /> Recruitment Funnel
        </h2>
        <div className="flex flex-col items-center gap-2">
          {['Applied', 'Screening', 'Shortlisted', 'Interview', 'Selected', 'Placed'].map((stage, idx) => {
            const count = funnel.stages[stage] || 0;
            const width = Math.max(30, (count / maxFunnel) * 100);
            return (
              <div key={stage} className="w-full flex items-center gap-3">
                <span className="w-24 text-xs font-bold text-slate-600 dark:text-slate-400 text-right shrink-0">{stage}</span>
                <div className="flex-1 flex justify-center">
                  <div
                    className="h-10 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-600 flex items-center justify-center text-white text-xs font-bold transition-all"
                    style={{ width: `${width}%`, minWidth: '80px' }}
                  >
                    {count}
                  </div>
                </div>
                {idx < 5 && <span className="text-slate-300 hidden md:block">→</span>}
              </div>
            );
          })}
        </div>
      </div>

      <BarChartPanel title="Stage Distribution" subtitle="Candidates at each recruitment stage" data={funnelData} valueKey="count" labelKey="label" maxValue={maxFunnel} />

      {/* Conversion Rates */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Object.entries(funnel.conversionRates).map(([key, value]) => (
          <div key={key} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-center">
            <p className="text-xl font-black text-emerald-600">{value}</p>
            <p className="text-[10px] text-slate-500 mt-1 capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</p>
          </div>
        ))}
      </div>

      {/* Companies */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-3">Participating Companies</h2>
        <div className="flex flex-wrap gap-2">
          {funnel.companies.map((c) => (
            <span key={c} className="px-3 py-1.5 rounded-xl bg-cyan-50 dark:bg-cyan-950/40 border border-cyan-200 dark:border-cyan-800 text-xs font-semibold text-cyan-700 dark:text-cyan-400">{c}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
