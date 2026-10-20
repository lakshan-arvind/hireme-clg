import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Cpu, FileText, Target, Brain, BookOpen, Briefcase,
  ChevronRight, Zap, ArrowRight, CheckCircle2, Sparkles, Terminal
} from 'lucide-react';

const FV = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] },
});

export default function HowItWorks() {
  const [activeStep, setActiveStep] = useState(0);

  const steps = [
    {
      step: '01',
      title: 'Skill Assessment & AI Resume Extraction',
      shortTitle: 'Assessment & Parsing',
      icon: FileText,
      accentColor: '#3B82F6',
      badgeCls: 'pill-blue',
      phase: 'Step 1: Ingestion',
      desc: 'Students upload their resume or take standardized technical, aptitude, and domain assessments. The NLP engine parses raw input into structured, verified skill taxonomies.',
      detail: 'Extracts 85+ parameters including libraries, architectures, frameworks, and coding velocity against global industry benchmarks.',
      terminalLogs: [
        { type: 'ok', text: 'Resume uploaded & PDF text layer extracted' },
        { type: 'exec', text: 'Executing NLP entity recognition (BERT + Spacy NER)...' },
        { type: 'done', text: 'Mapped 14 hard skills & 6 soft skills to ESCO taxonomy' },
      ],
      outputMetric: '99.4% Parsing Accuracy',
    },
    {
      step: '02',
      title: 'Career Goals & Target Role Selection',
      shortTitle: 'Goal Formulation',
      icon: Target,
      accentColor: '#F43F5E',
      badgeCls: 'pill-rose',
      phase: 'Step 2: Objectives',
      desc: 'Students select target roles, preferred industries, and dream companies. HireMe queries live employer job descriptions and benchmark hiring bars.',
      detail: 'Retrieves real-time salary insights, requisite qualifications, and trending tech stacks across partner enterprises.',
      terminalLogs: [
        { type: 'ok', text: 'Selected role: Senior AI Platform Engineer' },
        { type: 'exec', text: 'Querying 1,200+ partner job criteria & hiring rubrics...' },
        { type: 'done', text: 'Generated target competency benchmark matrix' },
      ],
      outputMetric: 'Live Benchmark Generated',
    },
    {
      step: '03',
      title: 'AI Skill-Gap Intelligence Engine',
      shortTitle: 'Skill-Gap Scoring',
      icon: Brain,
      accentColor: '#10B981',
      badgeCls: 'pill-emerald',
      phase: 'Step 3: Neural Scoring',
      desc: 'The neural engine executes high-dimensional vector matching between candidate capabilities and corporate requisites, pinpointing critical deficits.',
      detail: 'Produces quantitative readiness percentages and ranks gaps by hiring priority (Must-Have vs Nice-to-Have).',
      terminalLogs: [
        { type: 'ok', text: 'Calculated baseline capability vector: [0.88, 0.76, 0.94]' },
        { type: 'exec', text: 'Calculating Euclidean distance & cosine similarity...' },
        { type: 'done', text: 'Match Score: 88.6% | High Gap: Distributed Systems (-24%)' },
      ],
      outputMetric: '88.6% Initial Match Score',
    },
    {
      step: '04',
      title: 'Personalized Learning & Industry Projects',
      shortTitle: 'Targeted Upskilling',
      icon: BookOpen,
      accentColor: '#F59E0B',
      badgeCls: 'pill-amber',
      phase: 'Step 4: Bridging Gaps',
      desc: 'HireMe curates targeted course modules, certifications, and hands-on industry project briefs specifically mapped to close the candidate’s measured gaps.',
      detail: 'Curated curriculum from certified providers and real enterprise engineering assignments.',
      terminalLogs: [
        { type: 'ok', text: 'Identified 3 top micro-courses for Distributed Systems' },
        { type: 'exec', text: 'Assigned live industry challenge: High-Throughput Message Queue' },
        { type: 'done', text: 'Curriculum pathway sequenced for 4-week turnaround' },
      ],
      outputMetric: '4-Week Accelerated Track',
    },
    {
      step: '05',
      title: 'Internships, Apprenticeships & Mentorship',
      shortTitle: 'Workplace Exposure',
      icon: Briefcase,
      accentColor: '#3B82F6',
      badgeCls: 'pill-blue',
      phase: 'Step 5: Corporate Immersion',
      desc: 'Candidates are matched with verified corporate internships and apprenticeships. Mentors provide weekly rubric feedback logged directly to the candidate profile.',
      detail: 'Structured corporate feedback eliminates unverified claims and builds a rock-solid track record.',
      terminalLogs: [
        { type: 'ok', text: 'Candidate shortlisted for 3 summer internship cohorts' },
        { type: 'exec', text: 'Mentor review confirmed: Sprint velocity top 10%' },
        { type: 'done', text: 'Apprenticeship credential minted & verified' },
      ],
      outputMetric: 'Verified Mentor Endorsement',
    },
    {
      step: '06',
      title: 'AI Mock Interview Simulation & Diagnostics',
      shortTitle: 'Interview Readiness',
      icon: Cpu,
      accentColor: '#F43F5E',
      badgeCls: 'pill-rose',
      phase: 'Step 6: High-Fidelity Drill',
      desc: 'Students practice role-specific technical and behavioral interviews with conversational AI, receiving second-by-second analytics on depth and clarity.',
      detail: 'Speech-to-text NLP scores domain depth, problem decomposition, code correctness, and communication pace.',
      terminalLogs: [
        { type: 'ok', text: 'Simulated 45-min Technical System Architecture round' },
        { type: 'exec', text: 'Analyzing response latency, speech clarity & tech depth...' },
        { type: 'done', text: 'Mock Score: 92/100 (Strong technical precision)' },
      ],
      outputMetric: '92/100 Interview Readiness',
    },
    {
      step: '07',
      title: 'Automated Placement & Verified Portfolio',
      shortTitle: 'Career Placement',
      icon: Zap,
      accentColor: '#10B981',
      badgeCls: 'pill-emerald',
      phase: 'Step 7: Final Outcome',
      desc: 'Qualified candidates are highlighted directly in recruiter search feeds. Hiring partners review tamper-proof portfolios and extend interview offers.',
      detail: 'Guaranteed tamper-proof cryptographic portfolio containing assessment results, code submissions, and mentor sign-offs.',
      terminalLogs: [
        { type: 'ok', text: 'Readiness score passed company threshold (Cutoff: 85%)' },
        { type: 'exec', text: 'Pushed verified profile to 18 enterprise hiring partners...' },
        { type: 'done', text: 'Interview invitation generated & contract dispatched' },
      ],
      outputMetric: 'Direct Recruiter Placement',
    },
  ];

  const current = steps[activeStep];

  return (
    <section id="how-it-works" className="relative py-20 sm:py-28 bg-section-main overflow-hidden">
      {/* Background orbs */}
      <div className="orb orb-blue    w-[550px] h-[550px] top-[10%] left-[-10%] opacity-30" />
      <div className="orb orb-red     w-[400px] h-[400px] bottom-[-5%] right-[-5%] opacity-25" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section Header */}
        <motion.div {...FV()} className="text-center max-w-3xl mx-auto space-y-4 mb-14 sm:mb-20">
          <div className="flex justify-center">
            <div className="pill-badge pill-cyan flex items-center gap-2">
              <Cpu className="w-3.5 h-3.5" />
              <span>Core Intelligence Engine</span>
            </div>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-heading tracking-tight leading-tight">
            How the <span className="text-gradient-vivid">AI Skill-to-Opportunity Engine</span> Operates
          </h2>
          <p className="text-subtext text-base sm:text-lg">
            A continuous, intelligent pipeline transforming raw academic background into verifiable career placement.
          </p>
        </motion.div>

        {/* Main interactive grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

          {/* Left Column: Interactive Steps List */}
          <div className="lg:col-span-5 space-y-2.5">
            {steps.map((item, idx) => {
              const Icon = item.icon;
              const isActive = activeStep === idx;
              return (
                <button
                  key={item.step}
                  onClick={() => setActiveStep(idx)}
                  className={`w-full text-left p-3.5 sm:p-4 rounded-2xl transition-all duration-300 flex items-center justify-between group relative overflow-hidden ${
                    isActive
                      ? 'bg-white dark:bg-[#111727] border shadow-lg'
                      : 'bg-white/60 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 hover:bg-white dark:hover:bg-white/[0.06] hover:border-slate-300 dark:hover:border-white/10'
                  }`}
                  style={{
                    borderColor: isActive ? `${item.accentColor}50` : undefined,
                    boxShadow: isActive ? `0 8px 30px -8px ${item.accentColor}35` : undefined,
                  }}
                >
                  {/* Active accent bar */}
                  {isActive && (
                    <div
                      className="absolute left-0 top-0 bottom-0 w-1 rounded-r-full"
                      style={{ background: item.accentColor, boxShadow: `0 0 12px ${item.accentColor}` }}
                    />
                  )}

                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center font-mono font-bold text-xs flex-shrink-0 transition-all duration-300"
                      style={{
                        background: isActive ? `${item.accentColor}1F` : 'rgba(148,163,184,0.1)',
                        color: isActive ? item.accentColor : '#64748B',
                        border: `1px solid ${isActive ? `${item.accentColor}40` : 'rgba(148,163,184,0.18)'}`,
                      }}
                    >
                      <Icon className="w-4 h-4" />
                    </div>

                    <div className="min-w-0 text-left">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-subtext">
                        {item.phase}
                      </div>
                      <div
                        className={`text-sm font-semibold truncate transition-colors duration-200 ${
                          isActive ? 'text-heading' : 'text-body group-hover:text-heading'
                        }`}
                      >
                        {item.shortTitle}
                      </div>
                    </div>
                  </div>

                  <ChevronRight
                    className="w-4 h-4 flex-shrink-0 transition-transform duration-200"
                    style={{
                      color: isActive ? item.accentColor : '#475569',
                      transform: isActive ? 'translateX(2px)' : 'none',
                    }}
                  />
                </button>
              );
            })}
          </div>

          {/* Right Column: AI Console & Live Step Inspector */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeStep}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
                className="card-neon !p-6 sm:!p-8 space-y-6 relative overflow-hidden"
                style={{
                  borderColor: `${current.accentColor}40`,
                  boxShadow: `0 20px 50px -18px rgba(15,23,42,0.35), 0 0 35px ${current.accentColor}18`,
                }}
              >
                {/* Glowing top line */}
                <div
                  className="absolute top-0 left-0 right-0 h-[2px]"
                  style={{
                    background: `linear-gradient(90deg, transparent, ${current.accentColor}, transparent)`,
                  }}
                />

                {/* Card Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-white/5 pb-5">
                  <div className="flex items-center gap-3.5">
                    <div
                      className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0"
                      style={{
                        background: `${current.accentColor}15`,
                        border: `1px solid ${current.accentColor}35`,
                        boxShadow: `0 0 20px ${current.accentColor}25`,
                      }}
                    >
                      <current.icon className="w-6 h-6" style={{ color: current.accentColor }} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className={`pill-badge ${current.badgeCls}`}>
                          {current.phase}
                        </span>
                        <span className="text-xs font-mono text-slate-400">Step {activeStep + 1} of 7</span>
                      </div>
                      <h3 className="text-xl sm:text-2xl font-bold text-heading mt-1">
                        {current.title}
                      </h3>
                    </div>
                  </div>

                  <div
                    className="px-3.5 py-1.5 rounded-xl text-xs font-mono font-bold whitespace-nowrap self-start sm:self-auto"
                    style={{
                      background: `${current.accentColor}15`,
                      color: current.accentColor,
                      border: `1px solid ${current.accentColor}30`,
                    }}
                  >
                    {current.outputMetric}
                  </div>
                </div>

                {/* Description */}
                <div className="space-y-3">
                  <p className="text-body text-sm sm:text-base leading-relaxed">
                    {current.desc}
                  </p>
                  <div
                    className="p-3.5 rounded-xl border flex items-start gap-2.5"
                    style={{
                      background: 'rgb(var(--surface-muted))',
                      borderColor: 'rgb(var(--border-soft))',
                    }}
                  >
                    <Sparkles className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: current.accentColor }} />
                    <p className="text-xs text-subtext leading-relaxed">
                      {current.detail}
                    </p>
                  </div>
                </div>

                {/* Terminal Simulation Window */}
                <div className="rounded-2xl bg-[#060812] border border-white/10 p-4 font-mono text-xs space-y-2.5 shadow-inner">
                  <div className="flex items-center justify-between border-b border-white/5 pb-2 text-slate-400 text-[11px]">
                    <div className="flex items-center gap-2">
                      <div className="flex gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
                        <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
                        <span className="w-2.5 h-2.5 rounded-full bg-blue-500/80" />
                      </div>
                      <span className="text-slate-400 ml-1">hireme-pipeline --stage={activeStep + 1}</span>
                    </div>
                    <span className="flex items-center gap-1.5 text-blue-400 text-[10px]">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
                      LIVE EXECUTION
                    </span>
                  </div>

                  <div className="space-y-1.5 pt-1">
                    {current.terminalLogs.map((log, i) => (
                      <div key={i} className="flex items-start gap-2">
                        {log.type === 'ok' && <span className="text-blue-400">✓</span>}
                        {log.type === 'exec' && <span className="text-cyan-400">⚡</span>}
                        {log.type === 'done' && <span className="text-violet-400">➜</span>}
                        <span
                          className={
                            log.type === 'ok'
                              ? 'text-slate-300'
                              : log.type === 'exec'
                              ? 'text-cyan-300'
                              : 'text-violet-200 font-semibold'
                          }
                        >
                          {log.text}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Navigation controls */}
                <div className="flex items-center justify-between pt-2 border-t border-white/5">
                  <button
                    onClick={() => setActiveStep((prev) => Math.max(0, prev - 1))}
                    disabled={activeStep === 0}
                    className="px-4 py-2 rounded-xl text-xs font-semibold border border-white/10 text-slate-400 hover:text-white hover:bg-white/5 disabled:opacity-30 disabled:pointer-events-none transition-colors"
                  >
                    ← Previous Step
                  </button>

                  <div className="flex gap-1.5">
                    {steps.map((_, i) => (
                      <button
                        key={i}
                        onClick={() => setActiveStep(i)}
                        className="h-1.5 rounded-full transition-all duration-300"
                        style={{
                          width: activeStep === i ? '24px' : '6px',
                          background: activeStep === i ? current.accentColor : 'rgba(255,255,255,0.15)',
                        }}
                      />
                    ))}
                  </div>

                  <button
                    onClick={() => setActiveStep((prev) => Math.min(steps.length - 1, prev + 1))}
                    disabled={activeStep === steps.length - 1}
                    className="px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 border border-white/10 text-slate-300 hover:text-white hover:bg-white/5 disabled:opacity-30 disabled:pointer-events-none transition-colors"
                    style={{
                      borderColor: activeStep < steps.length - 1 ? `${current.accentColor}40` : undefined,
                      color: activeStep < steps.length - 1 ? current.accentColor : undefined,
                    }}
                  >
                    <span>Next Step</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

              </motion.div>
            </AnimatePresence>
          </div>

        </div>

      </div>
    </section>
  );
}
