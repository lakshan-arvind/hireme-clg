import React, { useState } from 'react';
import { Sparkles, CheckCircle2, Target, Brain, BookOpen, Layers, Briefcase, MessageSquare, Zap, ShieldCheck, Award } from 'lucide-react';

export default function CareerJourney() {
  const [activeStep, setActiveStep] = useState(0);

  const journeySteps = [
    {
      step: '01',
      title: 'Assess',
      subtitle: 'Multimodal Skill Testing',
      icon: Target,
      desc: 'Take standardized aptitude, technical, soft-skill, and domain tests to establish baseline capabilities.',
      details: 'Recorded assessment scores distinguish self-declared skills from verified evidence.'
    },
    {
      step: '02',
      title: 'Identify',
      subtitle: 'AI Skill-Gap Analysis',
      icon: Brain,
      desc: 'Set dream company targets and let AI calculate exact skill gaps against live employer requirements.',
      details: 'Ranks missing skills into high-priority vs secondary learning targets.'
    },
    {
      step: '03',
      title: 'Learn',
      subtitle: 'Personalized Learning Path',
      icon: BookOpen,
      desc: 'Receive AI-curated recommendations for courses, certifications, and technical workshops.',
      details: 'Integrated with top external platforms and certification bodies.'
    },
    {
      step: '04',
      title: 'Build',
      subtitle: 'Live Industry Projects',
      icon: Layers,
      desc: 'Apply learning by completing real-world industry project problem statements provided by companies.',
      details: 'Project deliverables are evaluated directly by industry mentors.'
    },
    {
      step: '05',
      title: 'Experience',
      subtitle: 'Internships & Apprenticeships',
      icon: Briefcase,
      desc: 'Secure verified internships and apprenticeships with structured mentor evaluations.',
      details: 'Gains hands-on corporate work experience while earning stipend.'
    },
    {
      step: '06',
      title: 'Prepare',
      subtitle: 'AI Mock Interviews',
      icon: MessageSquare,
      desc: 'Practice technical & HR interview rounds with speech-to-text feedback and scoring.',
      details: 'Simulates high-pressure interview environments before campus hiring drives.'
    },
    {
      step: '07',
      title: 'Match',
      subtitle: 'AI Job & Role Matching',
      icon: Zap,
      desc: 'AI calculates company eligibility and presents candidate profiles directly to hiring partners.',
      details: 'Compatibility scores ensure high selection rates.'
    },
    {
      step: '08',
      title: 'Recruit',
      subtitle: 'Direct Candidate Pipeline',
      icon: ShieldCheck,
      desc: 'Recruiters shortlist candidates and conduct final interviews through the integrated platform.',
      details: 'Full transparency across screening, interview, and offer stages.'
    },
    {
      step: '09',
      title: 'Placed',
      subtitle: 'Career Outcome Achieved',
      icon: Award,
      desc: 'Candidate secures full-time placement or long-term apprenticeship with confirmed offer.',
      details: 'Placement statistics feed into institutional analytics.'
    },
    {
      step: '10',
      title: 'Portfolio',
      subtitle: 'Verified Digital Credentials',
      icon: CheckCircle2,
      desc: 'All achievements, project reviews, and assessment badges form a permanent verified digital portfolio.',
      details: 'Provides lifelong proof of capability for future career advancement.'
    }
  ];

  return (
    <section id="career-journey" className="py-24 relative bg-section-main transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>End-to-End Pathway</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-heading tracking-tight">
            The Student <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-500">Career Journey</span>
          </h2>
          <p className="text-subtext text-base sm:text-lg">
            Follow the 10-phase transformation from raw student talent to a verified, placed professional.
          </p>
        </div>

        {/* Process Track */}
        <div className="mt-16 hidden lg:block relative">
          <div className="absolute top-1/2 left-0 right-0 h-1 bg-gradient-to-r from-blue-600 via-indigo-600 to-emerald-500 -translate-y-1/2 z-0" />

          <div className="grid grid-cols-10 gap-2 relative z-10">
            {journeySteps.map((item, idx) => {
              const Icon = item.icon;
              const isActive = activeStep === idx;
              return (
                <button
                  key={item.step}
                  onClick={() => setActiveStep(idx)}
                  className="flex flex-col items-center text-center group"
                >
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-xs transition-all duration-300 border ${
                    isActive
                      ? 'bg-emerald-500 text-white border-white scale-110 shadow-lg shadow-emerald-500/40'
                      : 'glass-panel text-subtext border-slate-300 dark:border-white/20 hover:border-emerald-400 hover:text-heading'
                  }`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="mt-3">
                    <span className="text-[10px] font-extrabold text-emerald-500 block uppercase tracking-wider">{item.step}</span>
                    <span className={`text-xs font-bold block ${isActive ? 'text-heading' : 'text-subtext'}`}>
                      {item.title}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Card Box */}
        <div className="mt-12 max-w-4xl mx-auto">
          <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-slate-300 dark:border-emerald-500/30 space-y-4 shadow-2xl relative overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/10 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 p-0.5 shadow-md">
                  <div className="w-full h-full bg-[#0B0F19] dark:bg-[#0B0F19] light:bg-white rounded-[14px] flex items-center justify-center">
                    {React.createElement(journeySteps[activeStep].icon, { className: "w-6 h-6 text-emerald-500 dark:text-emerald-400" })}
                  </div>
                </div>
                <div>
                  <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">Phase {journeySteps[activeStep].step} of 10</span>
                  <h3 className="text-xl sm:text-2xl font-extrabold text-heading">
                    {journeySteps[activeStep].title} — <span className="text-subtext font-normal">{journeySteps[activeStep].subtitle}</span>
                  </h3>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  disabled={activeStep === 0}
                  onClick={() => setActiveStep(prev => Math.max(0, prev - 1))}
                  className="px-3 py-1.5 rounded-lg bg-slate-200 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-xs font-semibold text-subtext disabled:opacity-30"
                >
                  Prev
                </button>
                <button
                  disabled={activeStep === journeySteps.length - 1}
                  onClick={() => setActiveStep(prev => Math.min(journeySteps.length - 1, prev + 1))}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold shadow-md disabled:opacity-30"
                >
                  Next Step
                </button>
              </div>
            </div>

            <p className="text-sm sm:text-base text-subtext leading-relaxed font-normal">
              {journeySteps[activeStep].desc}
            </p>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 text-xs text-heading flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>{journeySteps[activeStep].details}</span>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
