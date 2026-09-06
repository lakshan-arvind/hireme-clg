import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Target } from 'lucide-react';
import { INSTITUTION_STUDENTS } from '../../../data/institutionMockData';
import { PageHeader, FilterSelect, StatusBadge, ProgressBar, EmptyState, LoadingState, useSimulatedLoad } from './InstitutionUI';

const CATEGORIES = ['All', 'Ready', 'Nearly Ready', 'Needs Improvement', 'Not Ready'];

export default function PlacementReadiness() {
  const { loading } = useSimulatedLoad();
  const [category, setCategory] = useState('All');
  const [department, setDepartment] = useState('All');

  const filtered = useMemo(() => {
    return INSTITUTION_STUDENTS.filter((s) => {
      const matchCat = category === 'All' || s.placementReadiness === category;
      const matchDept = department === 'All' || s.department === department;
      return matchCat && matchDept;
    }).sort((a, b) => b.readinessScore - a.readinessScore);
  }, [category, department]);

  const departments = ['All', ...new Set(INSTITUTION_STUDENTS.map((s) => s.department))];

  if (loading) return <LoadingState message="Loading placement readiness data…" />;

  return (
    <div className="space-y-6 animate-fadeIn">
      <PageHeader
        title="Placement Readiness"
        subtitle="Categorized student readiness with recommended actions — scores are indicators only"
        icon={Target}
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {CATEGORIES.slice(1).map((cat) => {
          const count = INSTITUTION_STUDENTS.filter((s) => s.placementReadiness === cat).length;
          return (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`p-4 rounded-2xl border text-left transition-all ${
                category === cat ? 'border-cyan-500 bg-cyan-50 dark:bg-cyan-950/30' : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
              }`}
            >
              <StatusBadge status={cat} />
              <p className="text-2xl font-black mt-2 text-slate-900 dark:text-white">{count}</p>
              <p className="text-[10px] text-slate-400">students</p>
            </button>
          );
        })}
      </div>

      <div className="p-4 lg:p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <FilterSelect label="Filter by Category" value={category} onChange={setCategory} options={CATEGORIES} />
        <FilterSelect label="Department" value={department} onChange={setDepartment} options={departments} />

        {filtered.length === 0 ? (
          <EmptyState title="No students in this category" />
        ) : (
          <div className="space-y-3">
            {filtered.map((s) => (
              <div key={s.id} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div>
                    <Link to={`/institution/students/${s.id}`} className="font-bold text-cyan-600 hover:underline">{s.name}</Link>
                    <p className="text-xs text-slate-500">{s.department} • {s.year}</p>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      <StatusBadge status={s.placementReadiness} size="xs" />
                      <span className="text-[10px] px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-700">Resume: {s.readinessDetails.resumeStatus}</span>
                      {s.readinessDetails.interviewScore && (
                        <span className="text-[10px] px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-700">Interview: {s.readinessDetails.interviewScore}</span>
                      )}
                    </div>
                  </div>
                  <div className="text-center md:text-right shrink-0">
                    <p className="text-3xl font-black text-cyan-600">{s.readinessScore}</p>
                    <p className="text-[10px] text-slate-400">readiness score</p>
                  </div>
                </div>
                <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  <div>
                    <p className="text-slate-400 font-semibold mb-1">Skills</p>
                    <div className="flex flex-wrap gap-1">{s.skills.slice(0, 4).map((sk) => <span key={sk} className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 text-[10px] border">{sk}</span>)}</div>
                  </div>
                  <div>
                    <p className="text-slate-400 font-semibold mb-1">Skill Gaps</p>
                    <p className="text-slate-600 dark:text-slate-300">{s.skillGaps.length > 0 ? s.skillGaps.slice(0, 2).map((g) => g.skill).join(', ') : 'None critical'}</p>
                  </div>
                  <div>
                    <p className="text-slate-400 font-semibold mb-1">Recommended Actions</p>
                    <ul className="text-slate-600 dark:text-slate-300 space-y-0.5">
                      {s.readinessDetails.recommendedActions.slice(0, 2).map((a, i) => <li key={i}>• {a}</li>)}
                    </ul>
                  </div>
                </div>
                <div className="mt-2"><ProgressBar value={s.readinessScore} label="Overall Readiness" /></div>
              </div>
            ))}
          </div>
        )}
      </div>

      <p className="text-[10px] text-slate-400 text-center italic">
        Readiness scores are indicators only and do not guarantee employment outcomes.
      </p>
    </div>
  );
}
