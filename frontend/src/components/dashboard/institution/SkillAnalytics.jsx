import React from 'react';
import { BarChart3, Sparkles, TrendingUp } from 'lucide-react';
import { SKILL_ANALYTICS } from '../../../data/institutionMockData';
import { PageHeader, BarChartPanel, LoadingState, useSimulatedLoad } from './InstitutionUI';

export default function SkillAnalytics() {
  const { loading } = useSimulatedLoad();

  if (loading) return <LoadingState message="Loading skill analytics…" />;

  const topSkillsData = SKILL_ANALYTICS.topSkills.map((s) => ({
    label: s.skill,
    count: s.avgProficiency,
    suffix: `% (${s.popularity}% students)`,
  }));

  const deptData = SKILL_ANALYTICS.departmentComparison.map((d) => ({
    label: d.department,
    count: d.avgScore,
    suffix: ` avg (${d.students} students)`,
  }));

  const profData = SKILL_ANALYTICS.proficiencyDistribution.map((p) => ({
    label: p.range,
    count: p.count,
    suffix: ' students',
  }));

  return (
    <div className="space-y-6 animate-fadeIn">
      <PageHeader
        title="Skill Analytics"
        subtitle="Top skills, popularity, proficiency distribution, and department comparison"
        icon={BarChart3}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <BarChartPanel title="Top Skills" subtitle="Average proficiency and student coverage" data={topSkillsData} valueKey="count" labelKey="label" />
        <BarChartPanel title="Department Comparison" subtitle="Average skill scores by department" data={deptData} valueKey="count" labelKey="label" />
      </div>

      <BarChartPanel title="Proficiency Distribution" subtitle="Students grouped by skill score range" data={profData} valueKey="count" labelKey="label" maxValue={10} />

      {/* Emerging Skills */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-4">
          <Sparkles className="w-5 h-5 text-amber-500" /> Emerging Skills
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {SKILL_ANALYTICS.emergingSkills.map((s) => (
            <div key={s.skill} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
              <p className="font-bold text-sm text-slate-900 dark:text-white">{s.skill}</p>
              <div className="flex items-center gap-2 mt-2">
                <TrendingUp className="w-4 h-4 text-emerald-500" />
                <span className="text-emerald-600 font-bold text-sm">{s.growth}</span>
              </div>
              <p className="text-xs text-slate-500 mt-1">{s.students} students learning</p>
            </div>
          ))}
        </div>
      </div>

      {/* Skill Popularity Table */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-x-auto">
        <h2 className="text-base font-bold text-slate-900 dark:text-white mb-4">Skill Popularity Index</h2>
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-700 text-left">
              {['Skill', 'Popularity', 'Avg Proficiency', 'Coverage'].map((h) => (
                <th key={h} className="py-2 px-3 font-bold text-slate-500 uppercase text-[10px]">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {SKILL_ANALYTICS.topSkills.map((s) => (
              <tr key={s.skill} className="border-b border-slate-100 dark:border-slate-800">
                <td className="py-3 px-3 font-semibold">{s.skill}</td>
                <td className="py-3 px-3">
                  <div className="w-24 h-2 rounded-full bg-slate-100 dark:bg-slate-800">
                    <div className="h-full rounded-full bg-cyan-500" style={{ width: `${s.popularity}%` }} />
                  </div>
                </td>
                <td className="py-3 px-3 font-bold text-cyan-600">{s.avgProficiency}%</td>
                <td className="py-3 px-3 text-slate-500">{s.popularity}% of students</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
