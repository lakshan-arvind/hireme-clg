import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Zap, ArrowRight, Brain, Target, Briefcase,
  ShieldCheck, BarChart3, BookOpen, Star, TrendingUp, Users
} from 'lucide-react';

function FloatingIcon({ icon: Icon, style, color = '#34D399', delay = '0s', animation = 'animate-float-y' }) {
  return (
    <div
      className={`absolute w-12 h-12 rounded-2xl flex items-center justify-center ${animation}`}
      style={{
        ...style,
        background: 'rgba(10,14,22,0.88)',
        border: `1px solid ${color}30`,
        boxShadow: `0 0 20px ${color}18, inset 0 1px 0 rgba(255,255,255,0.04)`,
        animationDelay: delay,
      }}
    >
      <Icon className="w-5 h-5" style={{ color }} />
    </div>
  );
}

function Counter({ target, suffix = '' }) {
  const ref = useRef(null);
  useEffect(() => {
    let start = 0;
    const end = parseFloat(target);
    const isFloat = String(target).includes('.');
    const duration = 1600;
    const step = (end / duration) * 16;
    const timer = setInterval(() => {
      start += step;
      if (start >= end) { start = end; clearInterval(timer); }
      if (ref.current) ref.current.textContent = (isFloat ? start.toFixed(1) : Math.round(start)) + suffix;
    }, 16);
    return () => clearInterval(timer);
  }, [target, suffix]);
  return <span ref={ref}>{parseFloat(target) === 0 ? '0' + suffix : ''}</span>;
}

const FADE_UP = (delay = 0) => ({
  initial: { opacity: 0, y: 28 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] },
});

export default function HeroSection() {
  const navigate = useNavigate();

  const stats = [
    { icon: Users,       val: 50000, suffix: '+', label: 'Students Skilled',    color: '#34D399' },
    { icon: Briefcase,   val: 1200,  suffix: '+', label: 'Hiring Employers',     color: '#67E8F9' },
    { icon: ShieldCheck, val: 94.2,  suffix: '%', label: 'Placement Match Rate', color: '#6EE7B7' },
    { icon: Star,        val: 350,   suffix: '+', label: 'Partner Universities', color: '#FCD34D' },
  ];

  return (
    <section className="relative min-h-screen flex flex-col justify-center overflow-hidden bg-section-main bg-grid-faint">

      {/* Background orbs — emerald/teal palette */}
      <div className="orb orb-emerald w-[700px] h-[700px] top-[-15%] left-[-5%]  opacity-60" />
      <div className="orb orb-teal    w-[500px] h-[500px] top-[30%]  right-[-8%] opacity-45" />
      <div className="orb orb-cyan    w-[400px] h-[400px] bottom-[-10%] left-[30%] opacity-40" />
      <div className="orb orb-amber   w-[280px] h-[280px] top-[15%]  right-[10%] opacity-25" />

      {/* Radial spotlight */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse 80% 60% at 50% 55%, rgba(16,185,129,0.12) 0%, transparent 65%)',
        }}
      />

      {/* Floating skill icons */}
      <div className="absolute inset-0 pointer-events-none hidden lg:block">
        <FloatingIcon icon={Brain}     color="#34D399" animation="animate-float-y"    delay="0s"    style={{ top:'22%', left:'7%'  }} />
        <FloatingIcon icon={Target}    color="#67E8F9" animation="animate-float-slow"  delay="1s"    style={{ top:'45%', left:'4%'  }} />
        <FloatingIcon icon={Zap}       color="#FCD34D" animation="animate-float-y"    delay="0.5s"  style={{ top:'65%', left:'9%'  }} />
        <FloatingIcon icon={BookOpen}  color="#5EEAD4" animation="animate-float-slow"  delay="1.5s"  style={{ top:'20%', right:'7%' }} />
        <FloatingIcon icon={BarChart3} color="#F9A8D4" animation="animate-float-y"    delay="0.8s"  style={{ top:'50%', right:'5%' }} />
        <FloatingIcon icon={TrendingUp}color="#FCD34D" animation="animate-float-slow" delay="2s"    style={{ top:'72%', right:'8%' }} />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-28 pb-16 sm:pt-36 sm:pb-24">

        {/* Hero text */}
        <div className="max-w-4xl mx-auto text-center space-y-6 sm:space-y-8">

          {/* Live badge */}
          <motion.div {...FADE_UP(0)} className="flex justify-center">
            <div className="pill-emerald pill-badge flex items-center gap-2">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
              </span>
              AI-Powered Academia–Industry Collaboration Platform
            </div>
          </motion.div>

          {/* Headline */}
          <motion.h1
            {...FADE_UP(0.1)}
            className="text-4xl sm:text-6xl lg:text-[5rem] font-black leading-[1.05] tracking-tight text-white"
          >
            Bridge the Gap Between
            <br />
            <span className="text-gradient-vivid">Academia &amp; Industry</span>
            <br />
            <span className="text-white/65 text-3xl sm:text-5xl lg:text-6xl font-bold">with AI Intelligence</span>
          </motion.h1>

          {/* Subtext */}
          <motion.p {...FADE_UP(0.2)} className="text-base sm:text-lg text-slate-400 leading-relaxed max-w-2xl mx-auto">
            HireMe connects students, employers, academicians, and institutions through an AI-powered ecosystem —
            from skill assessment and gap analysis to mock interviews, job matching, and verified digital portfolios.
          </motion.p>

          {/* CTA row */}
          <motion.div {...FADE_UP(0.3)} className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 pt-2">
            <button
              onClick={() => navigate('/auth')}
              className="btn-neon w-full sm:w-auto text-base px-8 py-4"
            >
              <Zap className="w-4 h-4" />
              <span>Start For Free</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => navigate('/auth')}
              className="btn-ghost w-full sm:w-auto text-base px-8 py-4"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Sign In to Platform</span>
            </button>
          </motion.div>

          {/* Trust line */}
          <motion.div {...FADE_UP(0.35)} className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-xs text-slate-600">
            {['No credit card required', 'Free skill assessment', 'AI-matched opportunities'].map((t) => (
              <span key={t} className="flex items-center gap-1.5">
                <span className="w-1 h-1 rounded-full bg-emerald-500" />
                {t}
              </span>
            ))}
          </motion.div>
        </div>

        {/* Dashboard mockup card */}
        <motion.div
          {...FADE_UP(0.45)}
          className="mt-14 sm:mt-20 max-w-5xl mx-auto"
        >
          {/* Glow behind card */}
          <div className="absolute left-1/2 -translate-x-1/2 w-[60%] h-24 -mt-6 blur-3xl rounded-full pointer-events-none"
            style={{ background: 'rgba(16,185,129,0.2)' }} />

          <div className="relative glass-panel rounded-3xl p-4 sm:p-6">
            {/* Browser chrome */}
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-white/5">
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-500/80" />
                <div className="w-3 h-3 rounded-full bg-amber-500/80" />
                <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
                <span className="ml-3 font-mono text-[10px] text-slate-600 hidden sm:block">
                  app.hireme.ai · AI Skill Engine
                </span>
              </div>
              <div className="pill-emerald pill-badge text-[10px] flex items-center gap-1.5">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
                </span>
                Live Platform
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4">
              {/* Skill Profile */}
              <div className="neon-card !p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
                    <Target className="w-4 h-4 text-emerald-400" />
                    <span>Skill Profile</span>
                  </div>
                  <div className="pill-emerald pill-badge text-[9px]">88% Match</div>
                </div>
                <div className="space-y-2.5">
                  {[
                    { skill: 'Python & ML',    pct: 92, color: '#34D399' },
                    { skill: 'FastAPI / REST', pct: 78, color: '#67E8F9' },
                    { skill: 'Data Analysis',  pct: 85, color: '#5EEAD4' },
                  ].map(({ skill, pct, color }) => (
                    <div key={skill} className="space-y-1">
                      <div className="flex justify-between text-[10px]">
                        <span className="text-slate-500">{skill}</span>
                        <span className="font-bold" style={{ color }}>{pct}%</span>
                      </div>
                      <div className="progress-neon">
                        <div className="progress-neon-fill" style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${color}88, ${color})`, boxShadow: `0 0 6px ${color}55` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Mock Interview */}
              <div className="neon-card !p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
                    <Brain className="w-4 h-4 text-cyan-400" />
                    <span>AI Mock Interview</span>
                  </div>
                  <div className="pill-cyan pill-badge text-[9px]">Done</div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="relative w-14 h-14 flex-shrink-0">
                    <div className="absolute inset-0 rounded-full opacity-30 animate-glow-pulse" style={{ background: 'rgba(16,185,129,0.5)' }} />
                    <div className="w-14 h-14 rounded-full border-2 border-emerald-500/40 flex items-center justify-center bg-emerald-500/5">
                      <span className="text-xl font-black text-emerald-300">92</span>
                    </div>
                  </div>
                  <div className="text-xs space-y-0.5">
                    <div className="font-semibold text-slate-300">Overall Score</div>
                    <div className="text-[10px] text-emerald-400 font-medium">94% Fluency</div>
                    <div className="text-[10px] text-cyan-400 font-medium">90% Technical</div>
                  </div>
                </div>
                <div className="pill-emerald pill-badge text-[9px] w-fit">Ready for interviews</div>
              </div>

              {/* Job Matches */}
              <div className="neon-card !p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
                    <Zap className="w-4 h-4 text-amber-400" />
                    <span>AI Job Matches</span>
                  </div>
                  <div className="pill-amber pill-badge text-[9px]">3 New</div>
                </div>
                <div className="space-y-2">
                  {[
                    { company: 'TechCorp AI Labs',  role: 'Associate AI Engineer', pct: 96, color: '#34D399' },
                    { company: 'InnovateSoft',       role: 'Backend Developer',     pct: 91, color: '#67E8F9' },
                    { company: 'DataVision Inc.',    role: 'ML Engineer Intern',    pct: 87, color: '#FCD34D' },
                  ].map(({ company, role, pct, color }) => (
                    <div key={company} className="flex items-center justify-between p-2 rounded-xl bg-white/[0.03] border border-white/5 hover:border-emerald-500/20 transition-colors">
                      <div>
                        <div className="text-[10px] font-semibold text-slate-300">{company}</div>
                        <div className="text-[9px] text-slate-600">{role}</div>
                      </div>
                      <span className="text-xs font-black" style={{ color }}>{pct}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Stats row */}
        <motion.div {...FADE_UP(0.55)} className="mt-12 sm:mt-16">
          <div className="neon-divider mb-10" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
            {stats.map(({ icon: Icon, val, suffix, label, color }) => (
              <div key={label} className="stat-box group">
                <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                  style={{ background: `radial-gradient(circle at center, ${color}07, transparent)` }} />
                <Icon className="w-5 h-5 mx-auto mb-2 opacity-60" style={{ color }} />
                <div className="text-2xl sm:text-3xl font-black" style={{ color }}>
                  <Counter target={val} suffix={suffix} />
                </div>
                <div className="text-xs text-slate-500 font-medium mt-1">{label}</div>
              </div>
            ))}
          </div>
        </motion.div>

      </div>
    </section>
  );
}
