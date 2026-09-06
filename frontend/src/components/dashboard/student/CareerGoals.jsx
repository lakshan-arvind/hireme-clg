import React, { useState } from 'react';
import { Target, Building2, DollarSign, Calendar, TrendingUp, CheckCircle2, Circle, Edit3 } from 'lucide-react';
import { STUDENT } from '../../../data/studentMockData';

export default function CareerGoals() {
  const [goal, setGoal] = useState(STUDENT.careerGoal);
  const [editing, setEditing] = useState(false);

  const milestones = [
    { title: 'Complete AI/ML Foundations & Certifications', date: 'Oct 2025', completed: true },
    { title: 'Publish 2 Open Source Projects on GitHub', date: 'Dec 2025', completed: true },
    { title: 'Crack Mock Technical Interviews (Score > 85%)', date: 'Feb 2026', completed: false },
    { title: 'Apply to Placement Drive (Google, Zepto, Microsoft)', date: 'Aug 2026', completed: false },
    { title: 'Secure Offer Letter as AI/ML Engineer', date: 'Nov 2026', completed: false },
  ];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="glass-card p-6 rounded-2xl border border-slate-200 dark:border-white/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-heading flex items-center gap-2">
            <Target className="w-6 h-6 text-emerald-500" />
            Career Roadmap & Target Goals
          </h2>
          <p className="text-sm text-subtext mt-1">
            Define your dream job role, target companies, and track milestones toward placement success.
          </p>
        </div>
        <button
          onClick={() => setEditing(!editing)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-200 dark:bg-white/10 text-heading font-bold text-xs hover:bg-slate-300 dark:hover:bg-white/20 transition-all"
        >
          <Edit3 className="w-4 h-4" /> {editing ? 'Cancel Editing' : 'Edit Target Goal'}
        </button>
      </div>

      {/* Target Role Card */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="glass-card p-5 rounded-2xl border border-slate-200 dark:border-white/10 space-y-1">
          <p className="text-[11px] text-subtext uppercase tracking-widest font-bold">Target Role</p>
          <p className="text-lg font-black text-heading text-blue-500">{goal.role}</p>
          <p className="text-xs text-subtext">{goal.industry}</p>
        </div>
        <div className="glass-card p-5 rounded-2xl border border-slate-200 dark:border-white/10 space-y-1">
          <p className="text-[11px] text-subtext uppercase tracking-widest font-bold">Target Package</p>
          <p className="text-lg font-black text-heading text-emerald-500">{goal.targetSalary}</p>
          <p className="text-xs text-subtext">Entry Level CTC</p>
        </div>
        <div className="glass-card p-5 rounded-2xl border border-slate-200 dark:border-white/10 space-y-1">
          <p className="text-[11px] text-subtext uppercase tracking-widest font-bold">Target Season</p>
          <p className="text-lg font-black text-heading">{goal.targetDate}</p>
          <p className="text-xs text-subtext">Placement Timeline</p>
        </div>
        <div className="glass-card p-5 rounded-2xl border border-slate-200 dark:border-white/10 space-y-1">
          <p className="text-[11px] text-subtext uppercase tracking-widest font-bold">Readiness Score</p>
          <p className="text-lg font-black text-heading text-purple-400">{goal.readiness}%</p>
          <div className="w-full bg-slate-200 dark:bg-white/10 h-1.5 rounded-full overflow-hidden mt-2">
            <div className="bg-purple-500 h-full rounded-full" style={{ width: `${goal.readiness}%` }} />
          </div>
        </div>
      </div>

      {/* Target Companies */}
      <div className="glass-card p-6 rounded-2xl border border-slate-200 dark:border-white/10 space-y-4">
        <h3 className="text-sm font-bold text-heading flex items-center gap-2">
          <Building2 className="w-4 h-4 text-blue-500" /> Target Dream Companies
        </h3>
        <div className="flex flex-wrap gap-3">
          {goal.targetCompanies.map((company, idx) => (
            <div key={idx} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-bold text-heading">
              <Building2 className="w-4 h-4 text-subtext" />
              <span>{company}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Milestone Roadmap Timeline */}
      <div className="glass-card p-6 rounded-2xl border border-slate-200 dark:border-white/10 space-y-6">
        <h3 className="text-sm font-bold text-heading flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-emerald-500" /> Goal Execution Timeline
        </h3>

        <div className="space-y-4 relative before:absolute before:left-3.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-slate-200 dark:before:bg-white/10">
          {milestones.map((m, idx) => (
            <div key={idx} className="flex items-start gap-4 relative">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs flex-shrink-0 z-10 ${
                m.completed ? 'bg-emerald-500 text-white' : 'bg-slate-200 dark:bg-slate-800 text-subtext border border-slate-300 dark:border-white/20'
              }`}>
                {m.completed ? <CheckCircle2 className="w-4 h-4" /> : <Circle className="w-3.5 h-3.5" />}
              </div>
              <div className="flex-1 glass-panel p-3.5 rounded-xl border border-slate-200 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className={`text-xs font-bold ${m.completed ? 'text-heading line-through opacity-70' : 'text-heading'}`}>
                  {m.title}
                </span>
                <span className="text-[11px] font-mono text-subtext bg-slate-200 dark:bg-white/5 px-2 py-0.5 rounded w-fit">
                  {m.date}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
