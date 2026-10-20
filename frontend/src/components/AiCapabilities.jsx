import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Brain, Sparkles, CheckCircle2, Mic, Play, Pause,
  Volume2, Cpu, FileText, Check, AlertCircle, ArrowRight
} from 'lucide-react';

const FV = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] },
});

export default function AiCapabilities() {
  const [activeWidget, setActiveWidget] = useState('gap');
  const [selectedTargetRole, setSelectedTargetRole] = useState('ai-engineer');
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  const targetRoles = [
    {
      id: 'ai-engineer',
      name: 'Full Stack AI Engineer',
      company: 'TechCorp AI Labs',
      matchScore: 92,
      skills: [
        { name: 'Python & PyTorch', level: 95, status: 'Verified', color: 'from-emerald-500 to-teal-400' },
        { name: 'FastAPI Microservices', level: 88, status: 'Mastered', color: 'from-cyan-500 to-blue-500' },
        { name: 'System Architecture & Docker', level: 65, status: 'Skill Gap (-25%)', color: 'from-amber-500 to-orange-400' },
        { name: 'LLM Fine-Tuning & RAG', level: 75, status: 'In Progress', color: 'from-teal-500 to-cyan-400' },
      ],
      recommendation: 'Complete "Distributed System Architecture & RAG Workshop" to reach 98% eligibility for TechCorp.'
    },
    {
      id: 'cloud-architect',
      name: 'Cloud Infrastructure Architect',
      company: 'CloudScale Systems',
      matchScore: 84,
      skills: [
        { name: 'AWS & Terraform', level: 90, status: 'Verified', color: 'from-emerald-500 to-teal-400' },
        { name: 'Kubernetes Orchestration', level: 82, status: 'Mastered', color: 'from-cyan-500 to-blue-500' },
        { name: 'Cybersecurity & IAM Compliance', level: 55, status: 'Priority Gap (-45%)', color: 'from-rose-500 to-pink-500' },
        { name: 'CI/CD Pipeline Automation', level: 85, status: 'Verified', color: 'from-emerald-500 to-teal-400' },
      ],
      recommendation: 'Complete "AWS Security Specialist Certification" to boost eligibility to 94%.'
    },
    {
      id: 'data-scientist',
      name: 'Senior Data Scientist',
      company: 'DataGenix Corp',
      matchScore: 89,
      skills: [
        { name: 'SQL & Data Warehousing', level: 94, status: 'Verified', color: 'from-emerald-500 to-teal-400' },
        { name: 'Statistical Modeling (R/Python)', level: 86, status: 'Mastered', color: 'from-cyan-500 to-blue-500' },
        { name: 'Apache Spark / Big Data', level: 60, status: 'Skill Gap (-20%)', color: 'from-amber-500 to-orange-400' },
        { name: 'A/B Testing & Causal Inference', level: 92, status: 'Verified', color: 'from-emerald-500 to-teal-400' },
      ],
      recommendation: 'Take "Distributed Big Data Processing" module for guaranteed 96% match score.'
    }
  ];

  const currentRole = targetRoles.find(r => r.id === selectedTargetRole) || targetRoles[0];

  const audioWaves = [20, 45, 80, 55, 95, 30, 70, 85, 40, 60, 90, 75, 35, 65, 80, 50];

  return (
    <section id="ai-capabilities" className="relative py-20 sm:py-28 bg-section-alt overflow-hidden">
      {/* Glow Orbs */}
      <div className="orb orb-teal   w-[550px] h-[550px] top-[15%] right-[-10%] opacity-25" />
      <div className="orb orb-emerald w-[400px] h-[400px] bottom-[5%] left-[-5%]  opacity-20" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section Header */}
        <motion.div {...FV()} className="text-center max-w-3xl mx-auto space-y-4 mb-12 sm:mb-16">
          <div className="flex justify-center">
            <div className="pill-badge pill-emerald flex items-center gap-2">
              <Brain className="w-3.5 h-3.5" />
              <span>Interactive AI Suite</span>
            </div>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-heading tracking-tight leading-tight">
            Experience the Power of <span className="text-gradient-vivid">HireMe Intelligence</span>
          </h2>
          <p className="text-subtext text-base sm:text-lg">
            Test drive our live AI diagnostic modules below to see real-time skill scoring, interview analysis, and resume parsing.
          </p>
        </motion.div>

        {/* Feature Selector Tabs */}
        <div className="flex justify-center mb-10 px-2">
          <div className="p-1.5 rounded-2xl bg-slate-900/80 border border-white/10 flex flex-wrap justify-center gap-2 shadow-xl backdrop-blur-md">
            {[
              { id: 'gap', label: '⚡ Skill-Gap Analyzer', color: '#67E8F9' },
              { id: 'interview', label: '🎙️ AI Mock Interviewer', color: '#A78BFA' },
              { id: 'parser', label: '📄 AI Resume Parser', color: '#6EE7B7' },
            ].map((tab) => {
              const isActive = activeWidget === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveWidget(tab.id)}
                  className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all duration-300 relative select-none ${
                    isActive ? 'text-white shadow-lg' : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`}
                  style={
                    isActive
                      ? {
                          background: `linear-gradient(135deg, ${tab.color}35, rgba(124,58,237,0.45))`,
                          border: `1px solid ${tab.color}60`,
                          boxShadow: `0 0 20px ${tab.color}25`,
                        }
                      : {}
                  }
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Dynamic Widget Container */}
        <div className="max-w-5xl mx-auto">
          <AnimatePresence mode="wait">

            {/* WIDGET 1: Skill Gap Analyzer */}
            {activeWidget === 'gap' && (
              <motion.div
                key="widget-gap"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.35 }}
                className="card-neon !p-6 sm:!p-10 space-y-7 border border-cyan-500/25 shadow-2xl relative overflow-hidden"
              >
                {/* Top border line */}
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-cyan-500 via-violet-500 to-pink-500" />

                {/* Role Switcher */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-5">
                  <div>
                    <span className="pill-badge pill-cyan mb-1.5 inline-flex">Live Benchmark Simulator</span>
                    <h3 className="text-xl sm:text-2xl font-bold text-white">Target Dream Company & Role</h3>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {targetRoles.map((r) => {
                      const isSel = selectedTargetRole === r.id;
                      return (
                        <button
                          key={r.id}
                          onClick={() => setSelectedTargetRole(r.id)}
                          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all duration-200 ${
                            isSel
                              ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400/50 shadow-[0_0_15px_rgba(6,182,212,0.3)]'
                              : 'bg-white/5 border-white/10 text-slate-400 hover:text-white hover:bg-white/10'
                          }`}
                        >
                          {r.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Score Summary Box */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center p-5 rounded-2xl bg-[#060814] border border-white/10">
                  <div className="md:col-span-8 space-y-1">
                    <span className="text-xs font-mono uppercase tracking-wider text-cyan-400">Target Role Profile</span>
                    <h4 className="text-xl font-bold text-white">{currentRole.name}</h4>
                    <p className="text-xs text-slate-400">Employer Benchmark: <span className="text-slate-200 font-semibold">{currentRole.company}</span></p>
                  </div>

                  <div className="md:col-span-4 flex items-center justify-end gap-4">
                    <div className="text-right">
                      <div className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-emerald-400">
                        {currentRole.matchScore}%
                      </div>
                      <div className="text-[10px] font-mono uppercase text-slate-400 tracking-wider">Candidate Match</div>
                    </div>
                    {/* Radial SVG meter */}
                    <div className="relative w-14 h-14 flex items-center justify-center">
                      <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                        <path
                          className="text-slate-800"
                          strokeWidth="3.5"
                          stroke="currentColor"
                          fill="none"
                          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        />
                        <path
                          className="text-cyan-400 transition-all duration-1000 ease-out"
                          strokeDasharray={`${currentRole.matchScore}, 100`}
                          strokeWidth="3.5"
                          strokeLinecap="round"
                          stroke="currentColor"
                          fill="none"
                          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        />
                      </svg>
                      <Sparkles className="w-5 h-5 text-cyan-400 absolute" />
                    </div>
                  </div>
                </div>

                {/* Skill Bars */}
                <div className="space-y-4">
                  <div className="text-xs font-mono uppercase tracking-wider text-slate-400">
                    Granular Capability Decomposition
                  </div>
                  <div className="space-y-3.5">
                    {currentRole.skills.map((s) => (
                      <div key={s.name} className="space-y-1.5">
                        <div className="flex justify-between text-xs sm:text-sm">
                          <span className="font-semibold text-slate-200">{s.name}</span>
                          <span className="font-mono text-xs text-slate-400">
                            <span className="text-white font-bold">{s.level}%</span> • {s.status}
                          </span>
                        </div>
                        <div className="w-full bg-slate-800/80 rounded-full h-2 overflow-hidden border border-white/5">
                          <div
                            className={`h-full rounded-full bg-gradient-to-r ${s.color} transition-all duration-700 shadow-sm`}
                            style={{ width: `${s.level}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* AI Recommendation Alert */}
                <div className="p-4 rounded-2xl bg-cyan-500/10 border border-cyan-500/25 flex items-start gap-3.5 shadow-sm">
                  <div className="p-2 rounded-xl bg-cyan-500/20 text-cyan-400 flex-shrink-0 mt-0.5">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div className="space-y-1 text-xs sm:text-sm">
                    <div className="font-bold text-cyan-300">Prescriptive Upskilling Action</div>
                    <div className="text-slate-300 leading-relaxed">{currentRole.recommendation}</div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* WIDGET 2: AI Mock Interview Simulator */}
            {activeWidget === 'interview' && (
              <motion.div
                key="widget-interview"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.35 }}
                className="card-neon !p-6 sm:!p-10 space-y-6 border border-teal-500/25 shadow-2xl relative overflow-hidden"
              >
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500" />

                <div className="flex items-center justify-between border-b border-white/5 pb-5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-teal-500/20 border border-teal-500/30 flex items-center justify-center text-teal-400">
                      <Mic className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="pill-badge pill-teal">Real-Time NLP Drill</span>
                      <h3 className="text-xl font-bold text-white mt-0.5">AI Technical Interview Simulator</h3>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-teal-500/15 border border-teal-500/30 text-teal-300 font-mono text-xs">
                    Voice Wave Engine Active
                  </span>
                </div>

                {/* AI Prompt Box */}
                <div className="p-5 rounded-2xl bg-[#060816] border border-teal-500/20 space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 font-bold text-teal-400">
                      <Brain className="w-4 h-4" />
                      <span>AI Interviewer (Principal Architect Rubric)</span>
                    </span>
                    <span className="font-mono text-slate-400">Question 3 of 5</span>
                  </div>
                  <p className="text-sm sm:text-base text-slate-100 font-medium leading-relaxed">
                    "Describe how you would design a fault-tolerant distributed rate limiter handling 100,000 req/sec across multi-region Kubernetes clusters."
                  </p>
                </div>

                {/* Student Speech-to-Text Stream */}
                <div className="p-5 rounded-2xl bg-[#0A0D20] border border-white/10 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-300 flex items-center gap-2">
                      <Volume2 className="w-4 h-4 text-cyan-400" />
                      Candidate Audio Stream &amp; STT Transcript
                    </span>
                    <button
                      onClick={() => setIsPlayingAudio(!isPlayingAudio)}
                      className="px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all"
                      style={{
                        background: isPlayingAudio ? 'rgba(244,63,94,0.2)' : 'rgba(6,182,212,0.2)',
                        border: `1px solid ${isPlayingAudio ? '#F43F5E' : '#06B6D4'}`,
                        color: isPlayingAudio ? '#FDA4AF' : '#67E8F9',
                      }}
                    >
                      {isPlayingAudio ? (
                        <>
                          <Pause className="w-3.5 h-3.5" />
                          <span>Simulating Audio Wave</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5" />
                          <span>Play Audio Simulation</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Audio Wave Visualizer */}
                  <div className="h-10 flex items-end justify-center gap-1.5 bg-[#060814] rounded-xl p-2 border border-white/5">
                    {audioWaves.map((height, i) => (
                      <div
                        key={i}
                        className="w-1.5 rounded-full transition-all duration-300"
                        style={{
                          height: isPlayingAudio ? `${Math.max(15, (height * (Math.sin(i + Date.now()) + 1.2)) % 100)}%` : `${height * 0.4}%`,
                          background: isPlayingAudio
                            ? 'linear-gradient(to top, #7C3AED, #00E5FF)'
                            : 'rgba(255,255,255,0.15)',
                        }}
                      />
                    ))}
                  </div>

                  <p className="text-xs sm:text-sm text-slate-300 italic leading-relaxed">
                    "I would implement a Token Bucket algorithm backed by Redis Cluster with Lua scripts to guarantee atomicity. At the edge, Envoy ingress filters evaluate local token quotas..."
                  </p>
                </div>

                {/* Score breakdown metrics */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { label: 'Technical Depth', val: '94%', color: '#A78BFA' },
                    { label: 'Articulation', val: '89%', color: '#67E8F9' },
                    { label: 'Pace & Latency', val: '135 wpm', color: '#6EE7B7' },
                    { label: 'Edge-Case Coverage', val: '91%', color: '#FCD34D' },
                  ].map((m) => (
                    <div key={m.label} className="p-3 rounded-xl bg-white/[0.02] border border-white/5 text-center">
                      <div className="text-lg font-black" style={{ color: m.color }}>{m.val}</div>
                      <div className="text-[10px] text-slate-400 uppercase font-mono">{m.label}</div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* WIDGET 3: AI Resume Parser */}
            {activeWidget === 'parser' && (
              <motion.div
                key="widget-parser"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.35 }}
                className="card-neon !p-6 sm:!p-10 space-y-6 border border-emerald-500/25 shadow-2xl relative overflow-hidden"
              >
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-400" />

                <div className="flex items-center justify-between border-b border-white/5 pb-5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="pill-badge pill-emerald">NLP Extractor</span>
                      <h3 className="text-xl font-bold text-white mt-0.5">Automated Resume Entity Parser</h3>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-mono text-xs">
                    File: rahul_sharma_swe.pdf
                  </span>
                </div>

                {/* Parsed Badges Preview */}
                <div className="space-y-3">
                  <div className="text-xs font-mono uppercase text-slate-400">Extracted &amp; Verified Skill Badges</div>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { name: 'Python 3.12', conf: '99%', type: 'pill-emerald' },
                      { name: 'FastAPI', conf: '96%', type: 'pill-cyan' },
                      { name: 'PyTorch / Transformers', conf: '94%', type: 'pill-pink' },
                      { name: 'Docker & Kubernetes', conf: '92%', type: 'pill-emerald' },
                      { name: 'PostgreSQL / TimescaleDB', conf: '90%', type: 'pill-amber' },
                      { name: 'Redis Cache', conf: '88%', type: 'pill-cyan' },
                    ].map((badge) => (
                      <span key={badge.name} className={`pill-badge ${badge.type} flex items-center gap-1.5`}>
                        <Check className="w-3 h-3" />
                        <span>{badge.name}</span>
                        <span className="opacity-60 text-[9px] font-mono">({badge.conf})</span>
                      </span>
                    ))}
                  </div>
                </div>

                {/* JSON Taxonomy Terminal Box */}
                <div className="p-4 rounded-2xl bg-[#060814] text-slate-200 border border-white/10 font-mono text-xs space-y-2 overflow-x-auto shadow-inner">
                  <div className="text-slate-400 text-[11px]">// Normalized JSON Profile mapped against Global Standard Taxonomy (ESCO/O*NET)</div>
                  <div className="text-cyan-400">&#123;</div>
                  <div className="pl-4"><span className="text-violet-300">"candidate_id"</span>: <span className="text-emerald-300">"HM-2026-8941"</span>,</div>
                  <div className="pl-4"><span className="text-violet-300">"verification_status"</span>: <span className="text-emerald-300">"CRYPTOGRAPHICALLY_VERIFIED"</span>,</div>
                  <div className="pl-4"><span className="text-violet-300">"core_domain"</span>: <span className="text-emerald-300">"Artificial Intelligence & Backend Systems"</span>,</div>
                  <div className="pl-4"><span className="text-violet-300">"inferred_experience_tier"</span>: <span className="text-emerald-300">"L4 Pre-Screened"</span>,</div>
                  <div className="pl-4"><span className="text-violet-300">"taxonomy_matches"</span>: [ <span className="text-amber-300">"Cloud Native Architecture"</span>, <span className="text-amber-300">"Deep Learning Pipelines"</span> ]</div>
                  <div className="text-cyan-400">&#125;</div>
                </div>

                <div className="text-xs text-slate-400 flex items-center gap-2 pt-2 border-t border-white/5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>Parsed entities seamlessly feed into the student's tamper-proof verified Digital Portfolio.</span>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>

      </div>
    </section>
  );
}
