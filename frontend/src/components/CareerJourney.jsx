import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles, CheckCircle2, Target, Brain, BookOpen, Layers,
  Briefcase, MessageSquare, Zap, ShieldCheck, Award, ArrowRight, ArrowLeft
} from 'lucide-react';

const FV = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] },
});

export default function CareerJourney() {
  const [activeStep, setActiveStep] = useState(0);

  const journeySteps = [
    {
      step: '01',
      title: 'Assess',
      subtitle: 'Multimodal Baseline Assessment',
      icon: Target,
      color: '#34D399',
      badgeCls: 'pill-emerald',
      desc: 'Students take standardized aptitude, technical coding, domain knowledge, and soft-skill assessments to establish verified baseline performance.',
      details: 'Generates standardized skill vectors that replace unverified claims with cryptographic proof.',
      outcome: 'Verified Diagnostic Scorecard'
    },
    {
      step: '02',
      title: 'Identify',
      subtitle: 'AI Skill-Gap Diagnostics',
      icon: Brain,
      color: '#67E8F9',
      badgeCls: 'pill-cyan',
      desc: 'Candidates select dream companies (e.g. Google, Microsoft, Amazon) and let AI compute exact missing competencies against live employer requirements.',
      details: 'Ranks deficits by priority into Must-Have vs Secondary upskilling targets.',
      outcome: 'Targeted Gap Matrix'
    },
    {
      step: '03',
      title: 'Learn',
      subtitle: 'Personalized Learning Pathways',
      icon: BookOpen,
      color: '#FCD34D',
      badgeCls: 'pill-amber',
      desc: 'Receive AI-curated recommendations for external courses, industry certifications, and technical masterclasses mapped directly to identified gaps.',
      details: 'Integrated with leading educational providers and institutional faculty content.',
      outcome: 'Accelerated Curriculum'
    },
    {
      step: '04',
      title: 'Build',
      subtitle: 'Live Corporate Industry Projects',
      icon: Layers,
      color: '#6EE7B7',
      badgeCls: 'pill-emerald',
      desc: 'Apply theoretical learning by resolving authentic, company-sponsored engineering briefs and real production problem statements.',
      details: 'Deliverables are reviewed and scored by industry tech leads.',
      outcome: 'Production Portfolio Artifact'
    },
    {
      step: '05',
      title: 'Experience',
      subtitle: 'Internships & Apprenticeships',
      icon: Briefcase,
      color: '#F9A8D4',
      badgeCls: 'pill-pink',
      desc: 'Secure verified corporate internships and apprenticeships with structured mentor oversight and weekly rubric performance evaluations.',
      details: 'Builds real workplace credibility, team dynamics, and stipend earnings.',
      outcome: 'Verified Corporate Tenancy'
    },
    {
      step: '06',
      title: 'Prepare',
      subtitle: 'Conversational AI Mock Interviews',
      icon: MessageSquare,
      color: '#14B8A6',
      badgeCls: 'pill-teal',
      desc: 'Practice technical rounds, system design, and behavioral interviews with conversational AI, receiving second-by-second analytics on depth and clarity.',
      details: 'Instant scoring on technical precision, articulation speed, and problem decomposition.',
      outcome: 'Interview Simulation Badge'
    },
    {
      step: '07',
      title: 'Match',
      subtitle: 'AI Role & Job Recommendation',
      icon: Zap,
      color: '#67E8F9',
      badgeCls: 'pill-cyan',
      desc: 'Our recommendation engine calculates match eligibility and automatically presents qualified candidate profiles to corporate recruiters.',
      details: '94%+ match precision eliminates blind applying and recruiter filtering delays.',
      outcome: 'Automated Recruiter Shortlisting'
    },
    {
      step: '08',
      title: 'Recruit',
      subtitle: 'Transparent Hiring Pipeline',
      icon: ShieldCheck,
      color: '#6EE7B7',
      badgeCls: 'pill-emerald',
      desc: 'Recruiters conduct final interview rounds and assessment reviews directly on the platform with full status transparency.',
      details: 'Real-time notifications across Application → Shortlist → Final Interview stages.',
      outcome: 'Accelerated Offer Lifecycle'
    },
    {
      step: '09',
      title: 'Placed',
      subtitle: 'Confirmed Career Placement',
      icon: Award,
      color: '#FCD34D',
      badgeCls: 'pill-amber',
      desc: 'Candidate secures full-time employment or long-term apprenticeship with confirmed offer letter and onboarding schedule.',
      details: 'Placement metrics instantly feed back into institutional accreditation dashboards.',
      outcome: 'Confirmed Employment Offer'
    },
    {
      step: '10',
      title: 'Portfolio',
      subtitle: 'Lifelong Verified Digital Credentials',
      icon: CheckCircle2,
      color: '#F59E0B',
      badgeCls: 'pill-amber',
      desc: 'All scores, assessments, project reviews, and verified credentials form a permanent, shareable Digital Portfolio for lifelong career mobility.',
      details: 'Tamper-proof verifiable portfolio link readily consumable by employers globally.',
      outcome: 'Permanent Cryptographic Portfolio'
    }
  ];

  const current = journeySteps[activeStep];

  return (
    <section id="career-journey" className="relative py-20 sm:py-28 bg-section-main overflow-hidden">
      {/* Background orbs */}
      <div className="orb orb-emerald w-[600px] h-[600px] top-[10%] left-[-15%] opacity-25" />
      <div className="orb orb-cyan    w-[450px] h-[450px] bottom-[0%] right-[-10%] opacity-22" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section Header */}
        <motion.div {...FV()} className="text-center max-w-3xl mx-auto space-y-4 mb-14 sm:mb-20">
          <div className="flex justify-center">
            <div className="pill-badge pill-emerald flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>End-to-End Pathway</span>
            </div>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-heading tracking-tight leading-tight">
            The 10-Phase <span className="text-gradient-vivid">Student Career Journey</span>
          </h2>
          <p className="text-subtext text-base sm:text-lg">
            A continuous roadmap guiding students from first-year baseline diagnostics to verified lifelong career placement.
          </p>
        </motion.div>

        {/* Timeline Stepper Nodes */}
        <div className="mb-10 sm:mb-14 overflow-x-auto pb-4 pt-2 no-scrollbar">
          <div className="relative flex items-center justify-between min-w-[760px] px-4">
            {/* Background connecting laser line */}
            <div className="absolute top-[22px] left-8 right-8 h-[2px] bg-slate-800 -z-0">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-400 transition-all duration-500 ease-out"
                style={{ width: `${(activeStep / (journeySteps.length - 1)) * 100}%` }}
              />
            </div>

            {journeySteps.map((item, idx) => {
              const Icon = item.icon;
              const isActive = activeStep === idx;
              const isPast = activeStep > idx;

              return (
                <button
                  key={item.step}
                  onClick={() => setActiveStep(idx)}
                  className="flex flex-col items-center group relative z-10 focus:outline-none"
                >
                  <div
                    className="w-11 h-11 rounded-2xl flex items-center justify-center font-mono font-bold text-xs transition-all duration-300"
                    style={{
                      background: isActive
                        ? item.color
                        : isPast
                        ? 'rgba(10, 15, 30, 0.95)'
                        : 'rgba(10, 15, 30, 0.8)',
                      color: isActive ? '#060814' : isPast ? item.color : '#64748B',
                      border: `1px solid ${isActive ? '#FFFFFF' : isPast ? `${item.color}60` : 'rgba(255,255,255,0.08)'}`,
                      transform: isActive ? 'scale(1.15) translateY(-2px)' : 'none',
                      boxShadow: isActive ? `0 0 25px ${item.color}80` : undefined,
                    }}
                  >
                    <Icon className="w-5 h-5" />
                  </div>

                  <div className="mt-2.5 text-center">
                    <span
                      className="text-[10px] font-mono font-bold block"
                      style={{ color: isActive ? item.color : '#64748B' }}
                    >
                      {item.step}
                    </span>
                    <span
                      className={`text-[11px] font-semibold whitespace-nowrap block transition-colors ${
                        isActive ? 'text-white font-bold' : 'text-slate-400 group-hover:text-slate-200'
                      }`}
                    >
                      {item.title}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Stage Spotlight Card */}
        <div className="max-w-4xl mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeStep}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.35 }}
              className="card-neon !p-6 sm:!p-10 space-y-6 relative overflow-hidden border shadow-2xl"
              style={{
                borderColor: `${current.color}40`,
                boxShadow: `0 20px 50px -15px rgba(0,0,0,0.8), 0 0 35px ${current.color}15`,
              }}
            >
              {/* Top border accent line */}
              <div
                className="absolute top-0 left-0 right-0 h-[2px]"
                style={{
                  background: `linear-gradient(90deg, transparent, ${current.color}, transparent)`,
                }}
              />

              {/* Stage Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-5">
                <div className="flex items-center gap-3.5">
                  <div
                    className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0"
                    style={{
                      background: `${current.color}18`,
                      border: `1px solid ${current.color}35`,
                      boxShadow: `0 0 20px ${current.color}25`,
                    }}
                  >
                    <current.icon className="w-6 h-6" style={{ color: current.color }} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`pill-badge ${current.badgeCls}`}>
                        Phase {current.step} / 10
                      </span>
                      <span className="text-xs font-mono text-slate-400">{current.subtitle}</span>
                    </div>
                    <h3 className="text-xl sm:text-2xl font-bold text-white mt-1">
                      {current.title}
                    </h3>
                  </div>
                </div>

                <div
                  className="px-3.5 py-1.5 rounded-xl text-xs font-mono font-bold whitespace-nowrap self-start sm:self-auto"
                  style={{
                    background: `${current.color}15`,
                    color: current.color,
                    border: `1px solid ${current.color}30`,
                  }}
                >
                  ✓ {current.outcome}
                </div>
              </div>

              {/* Description */}
              <div className="space-y-4">
                <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
                  {current.desc}
                </p>

                <div
                  className="p-4 rounded-xl border flex items-start gap-3"
                  style={{
                    background: 'rgba(255,255,255,0.02)',
                    borderColor: 'rgba(255,255,255,0.06)',
                  }}
                >
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: current.color }} />
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {current.details}
                  </p>
                </div>
              </div>

              {/* Navigation Bar */}
              <div className="flex items-center justify-between pt-4 border-t border-white/5">
                <button
                  disabled={activeStep === 0}
                  onClick={() => setActiveStep((prev) => Math.max(0, prev - 1))}
                  className="px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 border border-white/10 text-slate-400 hover:text-white hover:bg-white/5 disabled:opacity-30 disabled:pointer-events-none transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Previous Phase</span>
                </button>

                <span className="text-xs font-mono text-slate-500">
                  {activeStep + 1} of {journeySteps.length}
                </span>

                <button
                  disabled={activeStep === journeySteps.length - 1}
                  onClick={() => setActiveStep((prev) => Math.min(journeySteps.length - 1, prev + 1))}
                  className="px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 border border-white/10 text-slate-200 hover:text-white hover:bg-white/5 disabled:opacity-30 disabled:pointer-events-none transition-colors"
                  style={{
                    borderColor: activeStep < journeySteps.length - 1 ? `${current.color}40` : undefined,
                    color: activeStep < journeySteps.length - 1 ? current.color : undefined,
                  }}
                >
                  <span>Next Phase</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

            </motion.div>
          </AnimatePresence>
        </div>

      </div>
    </section>
  );
}
