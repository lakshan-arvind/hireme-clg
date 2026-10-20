import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Target, Cpu, BookOpen, Briefcase, MessageSquare, ShieldCheck, Compass, Award, CheckCircle, Sparkles } from 'lucide-react';

const FV = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-40px' },
  transition: { duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] },
});

const FEATURES = [
  {
    id: 'assessment', cat: 'skills', icon: Target, color: '#A78BFA', badgeCls: 'pill-violet',
    title: 'Multimodal Skill Assessment', sub: 'Technical · Aptitude · Soft Skills',
    desc: 'A comprehensive battery measuring coding proficiency, problem-solving, communication, and domain expertise with instant verified scores.',
    pts: ['Aptitude & Technical Quizzes', 'Soft Skill & Behavioural Tests', 'Domain-Specific Worksheets'],
  },
  {
    id: 'gap', cat: 'ai', icon: Cpu, color: '#67E8F9', badgeCls: 'pill-cyan',
    title: 'AI Skill-Gap Analysis', sub: 'Target Role · Company Benchmarking',
    desc: 'Deep neural comparison of candidate skill matrices vs live employer posts — surfaces high-priority deficits with quantified gap metrics.',
    pts: ['Role Skill Comparison', 'Priority Gap Highlighting', 'Quantified Gap Scores'],
  },
  {
    id: 'learning', cat: 'skills', icon: BookOpen, color: '#6EE7B7', badgeCls: 'pill-emerald',
    title: 'Personalised Learning Pathways', sub: 'Curated Courses · Industry Projects',
    desc: 'Smart recommendations for courses, certifications, workshops, and live industry projects to close skill gaps rapidly.',
    pts: ['External Platform Integration', 'Live Industry Projects', 'Hands-on Skill Validation'],
  },
  {
    id: 'jobs', cat: 'recruitment', icon: Briefcase, color: '#FCD34D', badgeCls: 'pill-amber',
    title: 'AI Job & Internship Matching', sub: 'Compatibility Score · 1-Click Apply',
    desc: 'Matches students with jobs, internships, and apprenticeships based on verified skill scores rather than unverified resume keywords.',
    pts: ['Algorithmic Compatibility Score', 'Internship & Apprenticeship Posts', '1-Click Application Pipeline'],
  },
  {
    id: 'interview', cat: 'ai', icon: MessageSquare, color: '#F9A8D4', badgeCls: 'pill-pink',
    title: 'AI Mock Interview Simulator', sub: 'Speech-to-Text · Instant Feedback',
    desc: 'Voice and text-based AI interviews covering technical, HR, and behavioural rounds with confidence scores and improvement recommendations.',
    pts: ['Voice & Text Interview Modes', 'Instant Score Breakdown', 'Improvement Roadmap'],
  },
  {
    id: 'eligibility', cat: 'recruitment', icon: ShieldCheck, color: '#6EE7B7', badgeCls: 'pill-emerald',
    title: 'Company Eligibility Analysis', sub: 'Criteria Check · Readiness Prep',
    desc: 'Evaluates whether a candidate satisfies GPA cutoffs, skill prerequisites, and certification requirements for specific companies.',
    pts: ['Automated Cutoff Check', 'Missing Prerequisite Alerts', 'Custom Prep Plan'],
  },
  {
    id: 'guidance', cat: 'ai', icon: Compass, color: '#A78BFA', badgeCls: 'pill-violet',
    title: 'AI Career Guidance Roadmaps', sub: 'Trajectory Planning · Skill Taxonomy',
    desc: 'Generates step-by-step career roadmaps based on student interests, current skills, and live market demand for tech roles.',
    pts: ['Custom Career Trajectories', 'Emerging Tech Paths', 'Role Skill Taxonomies'],
  },
  {
    id: 'portfolio', cat: 'academics', icon: Award, color: '#FCD34D', badgeCls: 'pill-amber',
    title: 'Verified Digital Portfolio', sub: 'Tamper-Proof · Shareable',
    desc: 'Aggregates verified assessments, project completions, internship evaluations, and mentor recommendations into a recruiter-ready portfolio.',
    pts: ['Tamper-Proof Skill Evidence', 'Recruiter-Verified Badges', 'Public Share Link'],
  },
];

const CATS = [
  { id: 'all',        label: 'All Features' },
  { id: 'ai',        label: 'AI & Intelligence' },
  { id: 'skills',    label: 'Skill Development' },
  { id: 'recruitment',label: 'Recruitment' },
  { id: 'academics', label: 'Portfolio' },
];

export default function KeyFeatures() {
  const [active, setActive] = useState('all');
  const filtered = active === 'all' ? FEATURES : FEATURES.filter((f) => f.cat === active);

  return (
    <section id="features" className="relative py-20 sm:py-28 bg-section-main overflow-hidden">
      <div className="orb orb-teal   w-[600px] h-[600px] top-[-5%]  right-[-10%] opacity-28" />
      <div className="orb orb-emerald w-[400px] h-[400px] bottom-0    left-[-8%]   opacity-22" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <motion.div {...FV()} className="text-center max-w-3xl mx-auto space-y-4 mb-10 sm:mb-12">
          <div className="inline-flex items-center gap-2 pill-emerald pill-badge">
            <Sparkles className="w-3.5 h-3.5" /> Platform Capabilities
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight">
            Key Features of the{' '}
            <span className="text-gradient-vivid">HireMe Ecosystem</span>
          </h2>
          <p className="text-slate-400 text-base sm:text-lg">
            Everything needed to measure, develop, and deploy technical talent at scale.
          </p>
        </motion.div>

        {/* Filter tabs */}
        <motion.div {...FV(0.1)} className="flex justify-center mb-8 sm:mb-10 px-2">
          <div className="flex flex-wrap justify-center gap-2 p-1.5 rounded-2xl glass-panel">
            {CATS.map((c) => (
              <button
                key={c.id}
                onClick={() => setActive(c.id)}
                className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200"
                style={active === c.id ? {
                  background: 'linear-gradient(135deg, #059669, #14B8A6)',
                  color: '#fff',
                  boxShadow: '0 4px 16px rgba(16,185,129,0.35)',
                } : { color: '#64748B' }}
              >
                {c.label}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Cards grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          <AnimatePresence mode="popLayout">
            {filtered.map((feat, i) => {
              const Icon = feat.icon;
              return (
                <motion.div
                  key={feat.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.3, delay: i * 0.04 }}
                  className="neon-card group flex flex-col justify-between relative overflow-hidden cursor-default"
                >
                  {/* Top accent */}
                  <div className="absolute top-0 left-0 right-0 h-[1.5px]"
                    style={{ background: `linear-gradient(90deg, transparent, ${feat.color}70, transparent)` }} />

                  <div className="space-y-3">
                    <div
                      className="w-11 h-11 rounded-xl flex items-center justify-center transition-all duration-300 group-hover:scale-110"
                      style={{ background: `${feat.color}10`, border: `1px solid ${feat.color}28` }}
                    >
                      <Icon className="w-5 h-5" style={{ color: feat.color }} />
                    </div>
                    <div>
                      <div className={`${feat.badgeCls} pill-badge mb-1.5 text-[9px]`}>{feat.sub}</div>
                      <h3 className="text-sm sm:text-base font-bold text-white leading-snug">{feat.title}</h3>
                    </div>
                    <p className="text-xs text-slate-500 leading-relaxed">{feat.desc}</p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-white/5 space-y-1.5">
                    {feat.pts.map((pt) => (
                      <div key={pt} className="flex items-center gap-2 text-[10px] sm:text-[11px] text-slate-600 font-medium">
                        <CheckCircle className="w-3 h-3 flex-shrink-0" style={{ color: feat.color }} />
                        {pt}
                      </div>
                    ))}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
