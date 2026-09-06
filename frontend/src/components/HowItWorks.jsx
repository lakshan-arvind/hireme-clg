import React, { useState } from 'react';
import { Cpu, FileText, Target, Brain, BookOpen, Briefcase, ChevronRight, Zap, RefreshCw } from 'lucide-react';

export default function HowItWorks() {
  const [activeStep, setActiveStep] = useState(0);

  const steps = [
    {
      step: '01',
      title: 'Skill Assessment & AI Resume Extraction',
      icon: FileText,
      badge: 'Step 1: Input',
      desc: 'Students upload their resume or complete aptitude, technical, soft-skill, and domain assessments. The AI parser extracts verified skills into a structured profile.',
      detail: 'NLP models categorize self-declared vs verified skills against standardized industry taxonomies.'
    },
    {
      step: '02',
      title: 'Career Goals & Target Role Selection',
      icon: Target,
      badge: 'Step 2: Objective',
      desc: 'The student selects preferred job roles, target industries, and dream companies. HireMe retrieves live employer skill requirements for comparison.',
      detail: 'Maps candidate aspirations against real-world employer hiring criteria and skill benchmarks.'
    },
    {
      step: '03',
      title: 'AI Skill-Gap Analysis',
      icon: Brain,
      badge: 'Step 3: Intelligence',
      desc: 'The engine compares current student skills against target company requirements, pinpointing exact missing, weak, or high-priority skills.',
      detail: 'Outputs a quantitative gap score (e.g. 78% Match, -22% System Design Gap).'
    },
    {
      step: '04',
      title: 'Personalized Learning & Industry Projects',
      icon: BookOpen,
      badge: 'Step 4: Upskilling',
      desc: 'HireMe recommends specific external courses, certifications, bootcamps, and live industry projects to close identified skill gaps.',
      detail: 'Integrates external learning providers and verified project submission channels.'
    },
    {
      step: '05',
      title: 'Internships, Apprenticeships & Mentorship',
      icon: Briefcase,
      badge: 'Step 5: Exposure',
      desc: 'Students apply for curated internships, apprenticeships, and 1-on-1 industry mentorship sessions to gain real corporate work experience.',
      detail: 'Mentor progress tracking and structured feedback feeds back into the student profile.'
    },
    {
      step: '06',
      title: 'AI Mock Interview Practice & Feedback',
      icon: Cpu,
      badge: 'Step 6: Preparation',
      desc: 'Students prepare with AI voice & text mock interviews. Receives instant score reports on technical accuracy, communication, and behavioral responses.',
      detail: 'Speech-to-text NLP analysis evaluates response confidence and domain depth.'
    },
    {
      step: '07',
      title: 'AI Job Matching & Automated Placement',
      icon: Zap,
      badge: 'Step 7: Outcome',
      desc: 'The AI engine calculates company eligibility and presents matched candidates directly to recruiters for shortlisting and hiring.',
      detail: 'Generates a verified Digital Portfolio that eliminates manual verification delays.'
    }
  ];

  return (
    <section id="how-it-works" className="py-24 relative bg-section-main transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-600 dark:text-cyan-400 text-xs font-semibold uppercase tracking-wider">
            <Cpu className="w-3.5 h-3.5" />
            <span>Core Intelligence</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-heading tracking-tight">
            How the <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500">AI Skill-to-Opportunity Engine</span> Works
          </h2>
          <p className="text-subtext text-base sm:text-lg">
            A continuous, end-to-end pathway that turns raw student potential into verified placement success.
          </p>
        </div>

        {/* Timeline Selector */}
        <div className="mt-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Step Selector Buttons */}
          <div className="lg:col-span-5 space-y-3">
            {steps.map((item, idx) => {
              const Icon = item.icon;
              const isActive = activeStep === idx;
              return (
                <button
                  key={item.step}
                  onClick={() => setActiveStep(idx)}
                  className={`w-full text-left p-4 rounded-2xl border transition-all duration-300 flex items-center justify-between group ${
                    isActive
                      ? 'glass-panel border-blue-500 shadow-lg'
                      : 'bg-slate-50 dark:bg-white/[0.02] border-slate-200 dark:border-white/5 hover:bg-slate-100 dark:hover:bg-white/[0.05]'
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-xs transition-colors ${
                      isActive ? 'bg-blue-600 text-white shadow-md' : 'bg-slate-200 dark:bg-white/10 text-slate-700 dark:text-slate-400'
                    }`}>
                      {item.step}
                    </div>
                    <div>
                      <div className={`text-xs font-semibold uppercase tracking-wider ${isActive ? 'text-blue-500' : 'text-subtext'}`}>
                        {item.badge}
                      </div>
                      <div className={`text-sm font-bold ${isActive ? 'text-heading' : 'text-subtext'}`}>
                        {item.title}
                      </div>
                    </div>
                  </div>
                  <ChevronRight className={`w-4 h-4 transition-transform ${isActive ? 'text-blue-500 translate-x-1' : 'text-slate-400'}`} />
                </button>
              );
            })}
          </div>

          {/* Detailed View Box */}
          <div className="lg:col-span-7">
            <div className="glass-panel rounded-3xl p-6 sm:p-10 border border-slate-200 dark:border-blue-500/30 space-y-6 shadow-2xl">
              
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/10 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 p-0.5 shadow-md">
                    <div className="w-full h-full bg-[#0B0F19] dark:bg-[#0B0F19] light:bg-white rounded-[14px] flex items-center justify-center">
                      {React.createElement(steps[activeStep].icon, { className: "w-6 h-6 text-blue-500 dark:text-blue-400" })}
                    </div>
                  </div>
                  <div>
                    <span className="text-xs font-bold text-blue-500 dark:text-blue-400 uppercase tracking-widest">{steps[activeStep].badge}</span>
                    <h3 className="text-xl sm:text-2xl font-bold text-heading">{steps[activeStep].title}</h3>
                  </div>
                </div>
                <span className="text-3xl font-black text-slate-300 dark:text-slate-700 font-heading">{steps[activeStep].step}</span>
              </div>

              <p className="text-base text-subtext leading-relaxed font-normal">
                {steps[activeStep].desc}
              </p>

              {/* Technical Detail Box */}
              <div className="p-4 rounded-2xl bg-blue-500/10 border border-blue-500/20 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-blue-600 dark:text-cyan-300">
                  <Zap className="w-4 h-4 text-cyan-500" />
                  <span>AI Engine Mechanism</span>
                </div>
                <p className="text-xs text-subtext leading-relaxed">
                  {steps[activeStep].detail}
                </p>
              </div>

              {/* Simulation Mock */}
              <div className="p-4 rounded-2xl bg-slate-900 dark:bg-slate-950 text-slate-100 border border-slate-800 space-y-3 font-mono text-xs shadow-inner">
                <div className="flex items-center justify-between text-slate-400 border-b border-slate-800 pb-2">
                  <span className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                    <span>AI Status: Active Execution</span>
                  </span>
                  <span>Pipeline Phase {activeStep + 1}/7</span>
                </div>

                <div className="space-y-1.5 text-slate-300 text-[11px]">
                  <div className="text-emerald-400">✓ Extracting skill vectors... OK</div>
                  <div className="text-blue-400">⚡ Matching against 1,200+ industry skill taxonomy standards...</div>
                  <div className="text-purple-300">📊 Computing score compatibility matrix... Done (94.8%)</div>
                </div>
              </div>

            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
