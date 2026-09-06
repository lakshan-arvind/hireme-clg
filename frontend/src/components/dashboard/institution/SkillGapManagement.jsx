import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { TrendingDown, Users, X } from 'lucide-react';
import { INSTITUTION_SKILL_GAPS, getStudentsForSkillGap } from '../../../data/institutionMockData';
import { PageHeader, StatusBadge, LoadingState, useSimulatedLoad } from './InstitutionUI';

export default function SkillGapManagement() {
  const { loading } = useSimulatedLoad();
  const [selectedGap, setSelectedGap] = useState(null);
  const affectedStudents = selectedGap ? getStudentsForSkillGap(selectedGap.skill) : [];

  if (loading) return <LoadingState message="Loading skill gap analysis…" />;

  return (
    <div className="space-y-6 animate-fadeIn">
      <PageHeader
        title="Skill Gap Management"
        subtitle="Identify common skill gaps and recommended training across the institution"
        icon={TrendingDown}
      />

      <div className="hidden lg:block overflow-x-auto rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-700 text-left bg-slate-50 dark:bg-slate-800/50">
              {['Skill', 'Students Affected', '% Affected', 'Avg Current', 'Required', 'Severity', 'Industry Demand', 'Training', 'Priority', ''].map((h) => (
                <th key={h} className="py-3 px-3 font-bold text-slate-500 uppercase text-[10px]">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {INSTITUTION_SKILL_GAPS.map((gap) => (
              <tr
                key={gap.skill}
                onClick={() => setSelectedGap(gap)}
                className="border-b border-slate-100 dark:border-slate-800 hover:bg-cyan-50/50 dark:hover:bg-cyan-950/20 cursor-pointer transition-colors"
              >
                <td className="py-3 px-3 font-bold text-slate-900 dark:text-white">{gap.skill}</td>
                <td className="py-3 px-3">{gap.studentsAffected}</td>
                <td className="py-3 px-3">{gap.percentageAffected}%</td>
                <td className="py-3 px-3">{gap.avgCurrentProficiency}%</td>
                <td className="py-3 px-3">{gap.requiredProficiency}%</td>
                <td className="py-3 px-3"><StatusBadge status={gap.severity} size="xs" /></td>
                <td className="py-3 px-3 font-semibold text-cyan-600">{gap.industryDemand}%</td>
                <td className="py-3 px-3 text-slate-500 max-w-[150px] truncate">{gap.recommendedTraining}</td>
                <td className="py-3 px-3"><StatusBadge status={gap.priority} size="xs" /></td>
                <td className="py-3 px-3 text-cyan-600 font-bold">View →</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="lg:hidden space-y-3">
        {INSTITUTION_SKILL_GAPS.map((gap) => (
          <button
            key={gap.skill}
            onClick={() => setSelectedGap(gap)}
            className="w-full text-left p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm"
          >
            <div className="flex justify-between items-start">
              <p className="font-bold text-slate-900 dark:text-white">{gap.skill}</p>
              <StatusBadge status={gap.priority} size="xs" />
            </div>
            <p className="text-xs text-slate-500 mt-1">{gap.studentsAffected} students ({gap.percentageAffected}%)</p>
            <p className="text-xs text-cyan-600 mt-1">{gap.recommendedTraining}</p>
          </button>
        ))}
      </div>

      {/* Detail Modal */}
      {selectedGap && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={() => setSelectedGap(null)}>
          <div className="w-full max-w-lg max-h-[80vh] overflow-y-auto rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-lg font-black text-slate-900 dark:text-white">{selectedGap.skill}</h3>
                <div className="flex gap-2 mt-2">
                  <StatusBadge status={selectedGap.severity} />
                  <StatusBadge status={selectedGap.priority} />
                </div>
              </div>
              <button onClick={() => setSelectedGap(null)} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs mb-4">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50"><p className="text-slate-400">Students Affected</p><p className="font-bold text-lg">{selectedGap.studentsAffected}</p></div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50"><p className="text-slate-400">Industry Demand</p><p className="font-bold text-lg text-cyan-600">{selectedGap.industryDemand}%</p></div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50"><p className="text-slate-400">Current Proficiency</p><p className="font-bold">{selectedGap.avgCurrentProficiency}%</p></div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50"><p className="text-slate-400">Required</p><p className="font-bold">{selectedGap.requiredProficiency}%</p></div>
            </div>

            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">Recommended Training</p>
            <p className="text-sm text-cyan-600 mb-4">{selectedGap.recommendedTraining}</p>

            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1 mb-2">
              <Users className="w-4 h-4" /> Affected Students
            </p>
            <div className="space-y-2">
              {affectedStudents.length === 0 ? (
                <p className="text-xs text-slate-500">No matching students in current dataset.</p>
              ) : (
                affectedStudents.map((s) => (
                  <Link
                    key={s.id}
                    to={`/institution/students/${s.id}`}
                    onClick={() => setSelectedGap(null)}
                    className="block p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 hover:border-cyan-500/40 text-xs"
                  >
                    <p className="font-bold">{s.name}</p>
                    <p className="text-slate-500">{s.department} • Score: {s.skillScore}</p>
                  </Link>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
