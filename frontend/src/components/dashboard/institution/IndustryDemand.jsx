import React, { useState } from 'react';
import { TrendingUp, Sparkles } from 'lucide-react';
import { INDUSTRY_DEMAND } from '../../../data/institutionMockData';
import { PageHeader, BarChartPanel, LoadingState, useSimulatedLoad } from './InstitutionUI';

const SKILL_KEYS = ['Python', 'React', 'SystemDesign', 'Cloud', 'ML'];
const SKILL_LABELS = { Python: 'Python', React: 'React', SystemDesign: 'System Design', Cloud: 'Cloud', ML: 'ML/AI' };

export default function IndustryDemand() {
  const { loading } = useSimulatedLoad();
  const [selectedIndustry, setSelectedIndustry] = useState(null);

  if (loading) return <LoadingState message="Loading industry demand analytics…" />;

  const topSkillsData = INDUSTRY_DEMAND.topSkills.map((s) => ({
    label: s.skill,
    count: s.demand,
    suffix: '% demand',
  }));

  const roleData = INDUSTRY_DEMAND.roleDemand.map((r) => ({
    label: r.role,
    count: r.openings,
    suffix: ` openings (${r.trend})`,
  }));

  const industryData = INDUSTRY_DEMAND.industryDemand.map((i) => ({
    label: i.industry,
    count: i.demand,
    suffix: '%',
  }));

  return (
    <div className="space-y-6 animate-fadeIn">
      <PageHeader
        title="Industry Skill Demand"
        subtitle="Most in-demand skills, emerging trends, role demand, and industry × skill matrix"
        icon={TrendingUp}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <BarChartPanel title="Most In-Demand Skills" subtitle="Demand index from partner companies" data={topSkillsData} valueKey="count" labelKey="label" />
        <BarChartPanel title="Role Demand" subtitle="Open positions by role type" data={roleData} valueKey="count" labelKey="label" />
      </div>

      {/* Emerging Skills */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-4">
          <Sparkles className="w-5 h-5 text-amber-500" /> Emerging Skills
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {INDUSTRY_DEMAND.emergingSkills.map((s) => (
            <div key={s.skill} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
              <p className="font-bold text-sm">{s.skill}</p>
              <p className="text-emerald-600 font-bold text-lg mt-1">{s.growth}</p>
              <p className="text-xs text-slate-500">Demand: {s.demand}%</p>
            </div>
          ))}
        </div>
      </div>

      <BarChartPanel title="Industry Demand" subtitle="Demand index by industry sector" data={industryData} valueKey="count" labelKey="label" />

      {/* Industry × Skill Matrix */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-x-auto">
        <h2 className="text-base font-bold text-slate-900 dark:text-white mb-4">Industry × Skill Matrix</h2>
        <p className="text-xs text-slate-500 mb-4">Click a row to highlight industry skill profile. Values represent demand intensity (0–100).</p>
        <table className="w-full text-xs min-w-[500px]">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-700">
              <th className="py-2 px-3 text-left font-bold text-slate-500">Industry</th>
              {SKILL_KEYS.map((k) => (
                <th key={k} className="py-2 px-2 text-center font-bold text-slate-500">{SKILL_LABELS[k]}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {INDUSTRY_DEMAND.industrySkillMatrix.map((row) => (
              <tr
                key={row.industry}
                onClick={() => setSelectedIndustry(selectedIndustry === row.industry ? null : row.industry)}
                className={`border-b border-slate-100 dark:border-slate-800 cursor-pointer transition-colors ${
                  selectedIndustry === row.industry ? 'bg-cyan-50 dark:bg-cyan-950/30' : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                }`}
              >
                <td className="py-2.5 px-3 font-semibold">{row.industry}</td>
                {SKILL_KEYS.map((k) => {
                  const val = row[k];
                  const intensity = val >= 80 ? 'bg-emerald-500' : val >= 60 ? 'bg-cyan-500' : val >= 40 ? 'bg-amber-400' : 'bg-slate-300 dark:bg-slate-600';
                  return (
                    <td key={k} className="py-2.5 px-2 text-center">
                      <span className={`inline-block px-2 py-1 rounded-lg text-white font-bold text-[10px] ${intensity}`}>{val}</span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Recruitment Trends */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {INDUSTRY_DEMAND.recruitmentTrends.map((t) => (
          <div key={t.month} className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center">
            <p className="text-[10px] font-bold text-slate-400 uppercase">{t.month} 2026</p>
            <p className="text-2xl font-black text-cyan-600 mt-1">{t.hires}</p>
            <p className="text-[10px] text-slate-500">hires</p>
          </div>
        ))}
      </div>
    </div>
  );
}
