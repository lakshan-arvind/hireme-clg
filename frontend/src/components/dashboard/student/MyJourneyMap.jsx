import React from 'react';
import {
  Brain, GraduationCap, BookOpen, Code2, Layers, Users, MessageSquare, CheckCircle2, Briefcase, ChevronRight
} from 'lucide-react';

const JOURNEY_STEPS = [
  { id: 'skill-profile', label: '1. Skills Profile', icon: Brain, status: 'completed', page: 'skill-profile' },
  { id: 'learning', label: '2. Personalized Learning', icon: GraduationCap, status: 'in-progress', page: 'learning' },
  { id: 'training', label: '3. Training & Bootcamps', icon: BookOpen, status: 'registered', page: 'training' },
  { id: 'industry-projects', label: '4. Industry Project', icon: Code2, status: 'active', page: 'industry-projects' },
  { id: 'internships', label: '5. Internship / Apprenticeship', icon: Layers, status: 'active', page: 'internships' },
  { id: 'mentorship', label: '6. 1:1 Mentorship', icon: Users, status: 'scheduled', page: 'mentorship' },
  { id: 'ai-interview', label: '7. AI Mock Interview', icon: MessageSquare, status: 'completed', page: 'ai-interview' },
  { id: 'skill-gaps', label: '8. Placement Readiness', icon: CheckCircle2, status: '88% Ready', page: 'skill-gaps' },
  { id: 'jobs', label: '9. Job Matching', icon: Briefcase, status: '8 Matches', page: 'jobs' },
];

export default function MyJourneyMap({ setCurrentPage }) {
  return (
    <div className="glass-card p-6 rounded-3xl border border-slate-200 dark:border-white/10 space-y-4 bg-gradient-to-r from-blue-600/10 via-cyan-500/10 to-indigo-600/10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 dark:border-white/10 pb-3">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-blue-500/20 text-blue-400">
            Unified Student Journey
          </span>
          <h3 className="text-base font-extrabold text-heading mt-1">
            End-to-End Employability & Career Lifecycle Path
          </h3>
        </div>
        <span className="text-xs text-subtext font-mono">Click any stage to navigate</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-9 gap-2">
        {JOURNEY_STEPS.map((step) => {
          const StepIcon = step.icon;
          return (
            <button
              key={step.id}
              onClick={() => setCurrentPage && setCurrentPage(step.page)}
              className="p-3 rounded-2xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-[#0B0F19]/80 hover:border-blue-500 transition-all flex flex-col items-center justify-between text-center space-y-2 group shadow-sm"
            >
              <div className="w-8 h-8 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 group-hover:scale-110 transition-transform">
                <StepIcon className="w-4 h-4" />
              </div>
              <p className="text-[11px] font-bold text-heading leading-tight group-hover:text-blue-500 transition-colors">
                {step.label}
              </p>
              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-white/5 text-subtext border border-slate-200 dark:border-white/10 w-full truncate">
                {step.status}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
