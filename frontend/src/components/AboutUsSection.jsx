import React from 'react';
import { motion } from 'framer-motion';
import { Target, Rocket, Globe, Shield, Sparkles, Award, Users } from 'lucide-react';

const FV = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] },
});

export default function AboutUsSection() {
  const partners = [
    { name: 'TECHCORP AI', role: 'Enterprise Hiring Partner' },
    { name: 'CLOUDSCALE SYSTEMS', role: 'Infrastructure Partner' },
    { name: 'DATAGENIX LABS', role: 'AI Assessment Sponsor' },
    { name: 'NEXUS COGNITIVE', role: 'Curriculum Advisory' },
    { name: 'INSTITUTE ALLIANCE', role: '350+ Member Universities' },
  ];

  const values = [
    {
      icon: Shield,
      title: 'Cryptographic Integrity',
      desc: 'All assessment scores and portfolio artifacts are tamper-proof and verifiable by third parties.',
    },
    {
      icon: Users,
      title: 'Merit-First Access',
      desc: 'Democratizing career opportunities for students across tier-1, tier-2, and tier-3 institutions equally.',
    },
    {
      icon: Award,
      title: 'Actionable Transparency',
      desc: 'No vague rejections. Students get precise skill-gap diagnostics and clear improvement pathways.',
    },
  ];

  return (
    <section id="about-us" className="relative py-20 sm:py-28 bg-section-main overflow-hidden">
      {/* Background orbs */}
      <div className="orb orb-emerald w-[500px] h-[500px] top-[10%] left-[-10%] opacity-22" />
      <div className="orb orb-teal    w-[400px] h-[400px] bottom-[10%] right-[-5%]  opacity-20" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section Header */}
        <motion.div {...FV()} className="text-center max-w-3xl mx-auto space-y-4 mb-14 sm:mb-20">
          <div className="flex justify-center">
            <div className="pill-badge pill-emerald flex items-center gap-2">
              <Globe className="w-3.5 h-3.5" />
              <span>About HireMe</span>
            </div>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-heading tracking-tight leading-tight">
            Building the Next-Generation <br className="hidden sm:inline" />
            <span className="text-gradient-vivid">Academia–Industry Ecosystem</span>
          </h2>
          <p className="text-subtext text-base sm:text-lg">
            Our purpose is to bridge the historical gap between academic learning and industry requisites through objective AI measurement and verified career pathways.
          </p>
        </motion.div>

        {/* Vision & Mission Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">

          {/* Vision */}
          <motion.div
            {...FV(0.1)}
            className="card-neon !p-8 sm:!p-10 space-y-5 border border-cyan-500/25 relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-cyan-400 to-blue-500" />
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center"
              style={{
                background: 'rgba(6,182,212,0.15)',
                border: '1px solid rgba(6,182,212,0.3)',
                boxShadow: '0 0 20px rgba(6,182,212,0.25)',
              }}
            >
              <Target className="w-6 h-6 text-cyan-400" />
            </div>

            <div>
              <span className="pill-badge pill-cyan mb-2 inline-flex">Long-Term Vision</span>
              <h3 className="text-2xl font-bold text-white">Frictionless Global Employability</h3>
            </div>

            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              To establish a friction-free national and global network where academic education translates directly into verified corporate employability — enabling every student to realize their peak career potential regardless of geographic location or institutional tier.
            </p>
          </motion.div>

          {/* Mission */}
          <motion.div
            {...FV(0.2)}
            className="card-neon !p-8 sm:!p-10 space-y-5 border border-emerald-500/20 relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-emerald-500 to-teal-400" />
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center"
              style={{
                background: 'rgba(16,185,129,0.15)',
                border: '1px solid rgba(16,185,129,0.3)',
                boxShadow: '0 0 20px rgba(16,185,129,0.2)',
              }}
            >
              <Rocket className="w-6 h-6 text-emerald-400" />
            </div>

            <div>
              <span className="pill-badge pill-emerald mb-2 inline-flex">Operational Mission</span>
              <h3 className="text-2xl font-bold text-white">Objective AI Verification Engine</h3>
            </div>

            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              To deploy state-of-the-art NLP and multimodal intelligence that accurately benchmarks student technical competencies, eliminates wasteful recruiting cycles for employers, empowers faculty with live industrial projects, and equips university leadership with real-time placement analytics.
            </p>
          </motion.div>

        </div>

        {/* 3 Core Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          {values.map((v, i) => {
            const Icon = v.icon;
            return (
              <motion.div
                key={v.title}
                {...FV(0.1 + i * 0.1)}
                className="p-6 rounded-2xl bg-[#080B18] border border-white/5 space-y-3"
              >
                <div className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-cyan-400">
                  <Icon className="w-4 h-4" />
                </div>
                <h4 className="text-base font-bold text-white">{v.title}</h4>
                <p className="text-xs text-slate-400 leading-relaxed">{v.desc}</p>
              </motion.div>
            );
          })}
        </div>

        {/* Partner Ticker / Logos */}
        <div className="pt-10 border-t border-white/5 text-center space-y-6">
          <div className="text-xs font-mono uppercase tracking-widest text-slate-400">
            Trusted by Forward-Thinking Enterprise Tech Partners &amp; Universities
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-10">
            {partners.map((p) => (
              <div
                key={p.name}
                className="px-5 py-3 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-emerald-500/25 transition-colors text-center"
              >
                <span className="font-heading font-extrabold text-sm sm:text-base text-slate-200 tracking-wider block">
                  {p.name}
                </span>
                <span className="text-[10px] text-slate-400 font-mono block mt-0.5">
                  {p.role}
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
}
