import React from 'react';
import { motion } from 'framer-motion';
import { Cpu, Target, Building2, BarChart3, CheckCircle, Sparkles } from 'lucide-react';

const FV = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] },
});

const pillars = [
  {
    icon: Cpu,
    accentColor: '#34D399',
    badgeCls: 'pill-emerald',
    label: 'AI Intelligence',
    title: 'AI Skill-to-Opportunity Engine',
    description: "Our neural engine automatically parses resumes, analyses skill matrices, and maps each student's strengths against live employer requirements — generating precise gap reports in seconds.",
    points: ['AI Resume Parsing', 'Skill Taxonomy Matching', 'Priority Gap Scoring'],
  },
  {
    icon: Target,
    accentColor: '#67E8F9',
    badgeCls: 'pill-cyan',
    label: 'Assessment',
    title: 'Holistic Skill Assessment',
    description: 'Standardised assessments covering technical coding, aptitude, domain knowledge, and soft skills — resulting in a verified digital skill profile recruiters actually trust.',
    points: ['Technical & Aptitude Quizzes', 'Soft Skill Evaluation', 'Verified Skill Badges'],
  },
  {
    icon: Building2,
    accentColor: '#F9A8D4',
    badgeCls: 'pill-pink',
    label: 'Ecosystem',
    title: 'Academia–Industry Bridge',
    description: 'HireMe directly connects students with top companies for jobs, internships, apprenticeships, live projects, industry workshops, and expert mentorship sessions.',
    points: ['Live Real-World Projects', 'Industry Mentorship', 'Apprenticeships & Jobs'],
  },
  {
    icon: BarChart3,
    accentColor: '#6EE7B7',
    badgeCls: 'pill-emerald',
    label: 'Analytics',
    title: 'Institutional Skill Analytics',
    description: 'Colleges and universities get real-time dashboards tracking cohort skill levels, common gaps, internship engagement, and placement readiness — enabling data-driven curriculum decisions.',
    points: ['Placement Readiness Scores', 'Curriculum Feedback Loop', 'Industry Demand Trends'],
  },
];

export default function WhatIsHireMe() {
  return (
    <section id="what-is-hireme" className="relative py-20 sm:py-28 bg-section-alt overflow-hidden">
      <div className="orb orb-teal    w-[500px] h-[500px] top-[-10%] right-[-8%] opacity-35" />
      <div className="orb orb-emerald w-[350px] h-[350px] bottom-[0%] left-[-5%]  opacity-22" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section header */}
        <motion.div {...FV()} className="text-center max-w-3xl mx-auto space-y-4 mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 pill-emerald pill-badge">
            <Sparkles className="w-3.5 h-3.5" />
            Platform Overview
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight">
            What is <span className="text-gradient-vivid">HireMe</span>?
          </h2>
          <p className="text-slate-400 text-base sm:text-lg leading-relaxed">
            A centralised end-to-end ecosystem uniting students, employers, academicians, and institutions — powered by AI to solve the skills-to-employment challenge.
          </p>
        </motion.div>

        {/* Pillar cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {pillars.map((p, i) => {
            const Icon = p.icon;
            return (
              <motion.div key={p.title} {...FV(i * 0.08)} className="neon-card group relative overflow-hidden">
                {/* Top accent line */}
                <div className="absolute top-0 left-0 right-0 h-[2px] rounded-t-2xl transition-opacity duration-500"
                  style={{ background: `linear-gradient(90deg, transparent, ${p.accentColor}, transparent)`, opacity: 0.6 }} />

                <div className="flex items-start gap-4 mb-4">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 transition-all duration-300 group-hover:scale-110"
                    style={{ background: `${p.accentColor}12`, border: `1px solid ${p.accentColor}30` }}
                  >
                    <Icon className="w-5 h-5" style={{ color: p.accentColor }} />
                  </div>
                  <div className="min-w-0">
                    <div className={`${p.badgeCls} pill-badge mb-1`}>{p.label}</div>
                    <h3 className="text-base sm:text-lg font-bold text-white leading-snug">{p.title}</h3>
                  </div>
                </div>

                <p className="text-sm text-slate-500 leading-relaxed mb-4">{p.description}</p>

                <div className="border-t border-white/5 pt-4 flex flex-wrap gap-2">
                  {p.points.map((pt) => (
                    <span key={pt} className="inline-flex items-center gap-1.5 text-[11px] text-slate-500 font-medium">
                      <CheckCircle className="w-3 h-3 flex-shrink-0" style={{ color: p.accentColor }} />
                      {pt}
                    </span>
                  ))}
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Vision banner */}
        <motion.div {...FV(0.3)} className="mt-8 sm:mt-10 relative rounded-2xl p-6 sm:p-8 overflow-hidden"
          style={{ background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.16)' }}>
          <div className="absolute inset-0 bg-grid-faint opacity-40" />
          <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-5 text-center sm:text-left">
            <div className="space-y-1.5 max-w-2xl">
              <div className="flex items-center justify-center sm:justify-start gap-2 text-emerald-400 text-sm font-bold">
                <Sparkles className="w-4 h-4" /> Beyond Traditional Job Portals
              </div>
              <p className="text-sm text-slate-400 leading-relaxed">
                Unlike static job boards, HireMe drives a continuous AI-guided pathway:{' '}
                <span className="text-emerald-300 font-semibold">Assess → Identify → Learn → Build → Experience → Prepare → Match → Recruit → Get Placed</span>
              </p>
            </div>
            <a href="#how-it-works"
              className="btn-neon !px-6 !py-3 !text-sm !rounded-xl whitespace-nowrap flex-shrink-0">
              Explore Workflow →
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
