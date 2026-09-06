import React from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  User, ArrowLeft, Brain, TrendingDown, Briefcase, Target, Award, ShieldCheck
} from 'lucide-react';
import { getStudentById } from '../../../data/institutionMockData';
import { PageHeader, StatusBadge, ProgressBar, LoadingState, EmptyState, useSimulatedLoad } from './InstitutionUI';

export default function StudentDetail() {
  const { id } = useParams();
  const { loading } = useSimulatedLoad(300);
  const student = getStudentById(id);

  if (loading) return <LoadingState message="Loading student profile…" />;

  if (!student) {
    return (
      <div className="space-y-4">
        <Link to="/institution/students" className="inline-flex items-center gap-2 text-xs font-semibold text-cyan-600 hover:underline">
          <ArrowLeft className="w-4 h-4" /> Back to Students
        </Link>
        <EmptyState title="Student not found" message="The requested student profile does not exist." />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      <Link to="/institution/students" className="inline-flex items-center gap-2 text-xs font-semibold text-cyan-600 hover:underline">
        <ArrowLeft className="w-4 h-4" /> Back to Students
      </Link>

      <PageHeader
        title={student.name}
        subtitle={`${student.department} • ${student.year} • ${student.rollNo}`}
        icon={User}
      />

      {/* Profile */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">Profile</h2>
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div><p className="text-slate-400 font-semibold">Education</p><p className="font-medium text-slate-800 dark:text-slate-200 mt-0.5">{student.education}</p></div>
            <div><p className="text-slate-400 font-semibold">Career Goal</p><p className="font-medium text-slate-800 dark:text-slate-200 mt-0.5">{student.careerGoal}</p></div>
            <div><p className="text-slate-400 font-semibold">Target Role</p><p className="font-medium text-slate-800 dark:text-slate-200 mt-0.5">{student.targetRole}</p></div>
            <div><p className="text-slate-400 font-semibold">Target Companies</p><p className="font-medium text-slate-800 dark:text-slate-200 mt-0.5">{student.targetCompanies.join(', ')}</p></div>
          </div>
          <div className="flex flex-wrap gap-2">
            <StatusBadge status={student.placementReadiness} />
            <StatusBadge status={student.assessmentStatus} />
            <StatusBadge status={student.internshipStatus} />
            <StatusBadge status={student.placementStatus} />
          </div>
        </div>

        <div className="p-6 rounded-3xl bg-gradient-to-br from-cyan-600 to-teal-700 text-white shadow-xl space-y-3">
          <Target className="w-8 h-8 opacity-80" />
          <p className="text-xs font-semibold uppercase opacity-80">Placement Readiness Score</p>
          <p className="text-5xl font-black">{student.readinessScore}</p>
          <p className="text-xs opacity-90 leading-relaxed">{student.readinessDetails.explanation}</p>
          <p className="text-[10px] opacity-70 italic">Indicator only — not a guarantee of employment.</p>
        </div>
      </div>

      {/* Skills */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-4">
          <ShieldCheck className="w-4 h-4 text-cyan-500" /> Skills & Verification
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-700 text-left">
                {['Skill', 'Proficiency', 'Verification', 'Evidence'].map((h) => (
                  <th key={h} className="py-2 px-2 font-bold text-slate-500 uppercase text-[10px]">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {student.skillDetails.map((sk) => (
                <tr key={sk.skill} className="border-b border-slate-100 dark:border-slate-800">
                  <td className="py-2.5 px-2 font-semibold">{sk.skill}</td>
                  <td className="py-2.5 px-2"><ProgressBar value={sk.proficiency} label="" /></td>
                  <td className="py-2.5 px-2"><StatusBadge status={sk.verification.split(' ')[0]} size="xs" /></td>
                  <td className="py-2.5 px-2 text-slate-500">{sk.evidence}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Assessments & Skill Gaps */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-4">
            <Brain className="w-4 h-4 text-purple-500" /> Assessments
          </h2>
          {student.assessments.length === 0 ? (
            <p className="text-xs text-slate-500">No assessments completed yet.</p>
          ) : (
            <div className="space-y-3">
              {student.assessments.map((a, i) => (
                <div key={i} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                  <div className="flex justify-between items-center">
                    <p className="font-bold text-sm">{a.type}</p>
                    <span className="text-lg font-black text-cyan-600">{a.score}</span>
                  </div>
                  <p className="text-[10px] text-slate-500 mt-1">Attempts: {a.attempts}</p>
                  <p className="text-xs text-emerald-600 mt-1">Strengths: {a.strengths.join(', ')}</p>
                  {a.weaknesses.length > 0 && <p className="text-xs text-rose-500">Weaknesses: {a.weaknesses.join(', ')}</p>}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-4">
            <TrendingDown className="w-4 h-4 text-rose-500" /> Skill Gaps
          </h2>
          {student.skillGaps.length === 0 ? (
            <p className="text-xs text-emerald-600 font-semibold">No critical skill gaps identified.</p>
          ) : (
            <div className="space-y-3">
              {student.skillGaps.map((g, i) => (
                <div key={i} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                  <div className="flex justify-between items-center">
                    <p className="font-bold text-sm">{g.skill}</p>
                    <StatusBadge status={g.severity} size="xs" />
                  </div>
                  <p className="text-xs text-slate-500 mt-1">Current: {g.currentProficiency}% → Required: {g.requiredProficiency}%</p>
                  <p className="text-xs text-cyan-600 mt-1">{g.recommendedAction}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Experience */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-4">
          <Briefcase className="w-4 h-4 text-amber-500" /> Experience
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
          {[
            { label: 'Internships', items: student.experience.internships },
            { label: 'Apprenticeships', items: student.experience.apprenticeships },
            { label: 'Projects', items: student.experience.projects },
            { label: 'Training', items: student.experience.training },
            { label: 'Certifications', items: student.experience.certifications.map((c) => ({ name: c, status: 'Verified' })) },
          ].map((section) => (
            <div key={section.label} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
              <p className="font-bold text-slate-700 dark:text-slate-300 mb-2">{section.label}</p>
              {section.items.length === 0 ? (
                <p className="text-slate-400">None</p>
              ) : (
                section.items.map((item, i) => (
                  <div key={i} className="mb-2 last:mb-0">
                    <p className="font-semibold">{item.name || item.company || item.role}</p>
                    {item.role && <p className="text-slate-500">{item.role}</p>}
                    {item.status && <StatusBadge status={item.status} size="xs" />}
                  </div>
                ))
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Readiness Details & Placement History */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Target className="w-4 h-4 text-cyan-500" /> Readiness Details
          </h2>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div><p className="text-slate-400">Resume</p><p className="font-semibold">{student.readinessDetails.resumeStatus}</p></div>
            <div><p className="text-slate-400">Interview Score</p><p className="font-semibold">{student.readinessDetails.interviewScore ?? '—'}</p></div>
          </div>
          <div>
            <p className="text-xs text-slate-400 mb-1">Recommended Actions</p>
            <ul className="space-y-1">
              {student.readinessDetails.recommendedActions.map((a, i) => (
                <li key={i} className="text-xs text-slate-600 dark:text-slate-300 flex items-start gap-2">
                  <span className="text-cyan-500 mt-0.5">•</span> {a}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-4">
            <Award className="w-4 h-4 text-emerald-500" /> Placement History
          </h2>
          {student.placementHistory.length === 0 ? (
            <p className="text-xs text-slate-500">No placement activity recorded yet.</p>
          ) : (
            <div className="space-y-2">
              {student.placementHistory.map((p, i) => (
                <div key={i} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-xs">
                  <p className="font-bold">{p.company} — {p.role}</p>
                  <div className="flex gap-2 mt-1">
                    <StatusBadge status={p.stage} size="xs" />
                    <span className="text-slate-400">{p.date}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
