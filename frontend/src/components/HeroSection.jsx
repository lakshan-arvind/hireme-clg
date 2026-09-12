import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { fadeUp } from './ui/motionPresets';
import { Sparkles, ArrowRight, ShieldCheck, Zap, Brain, Target, CheckCircle2 } from 'lucide-react';

export default function HeroSection() {
  const navigate = useNavigate();
  const reduced = useReducedMotion();
  const heroMotion = reduced
    ? {}
    : { initial: fadeUp.initial, animate: fadeUp.animate, transition: { ...fadeUp.transition, delay: 0.05 } };

  return (
    <section className="relative pt-32 pb-20 md:pt-44 md:pb-32 overflow-hidden bg-section-main bg-grid-pattern transition-colors">
      
      {/* Background Orbs */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-500/10 dark:bg-blue-500/15 light:bg-blue-400/20 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute top-1/3 left-1/4 w-[350px] h-[350px] bg-purple-500/10 dark:bg-purple-500/15 light:bg-purple-400/15 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <motion.div className="text-center max-w-4xl mx-auto space-y-6" {...heroMotion}>
          
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-panel text-blue-600 dark:text-blue-300 text-xs sm:text-sm font-semibold shadow-md">
            <Sparkles className="w-4 h-4 text-cyan-500" />
            <span>AI-Powered Academia–Industry Collaboration & Employability Platform</span>
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
          </div>

          {/* Headline */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-heading leading-[1.1]">
            Transform Skill Gaps into <br className="hidden sm:inline" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 dark:from-blue-400 dark:via-indigo-300 dark:to-cyan-400">
              Industry Careers with AI
            </span>
          </h1>

          {/* Supporting Description */}
          <p className="text-base sm:text-lg lg:text-xl text-subtext font-normal leading-relaxed max-w-3xl mx-auto">
            HireMe bridges academic education and industry requirements. Empowering students, companies, academicians, and institutions with AI skill assessments, gap analysis, mock interviews, and automated job matching.
          </p>

          {/* CTA Buttons */}
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-5">
            <button
              onClick={() => navigate('/auth')}
              className="w-full sm:w-auto px-8 py-4 rounded-2xl text-base font-bold text-white bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 shadow-xl shadow-blue-600/30 hover:shadow-blue-500/50 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3 group"
            >
              <span>Get Started Free</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>

            <button
              onClick={() => navigate('/auth')}
              className="w-full sm:w-auto px-8 py-4 rounded-2xl text-base font-bold text-slate-800 dark:text-slate-200 glass-panel hover:bg-black/5 dark:hover:bg-white/10 border border-slate-300 dark:border-white/15 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
            >
              <ShieldCheck className="w-5 h-5 text-indigo-500 dark:text-indigo-400" />
              <span>Sign In to Platform</span>
            </button>
          </div>

          {/* Highlights */}
          <div className="pt-6 flex flex-wrap items-center justify-center gap-6 text-xs sm:text-sm text-subtext font-semibold">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Verified Digital Portfolios</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-cyan-500" />
              <span>AI Skill-to-Opportunity Engine</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-indigo-500" />
              <span>Institutional Placement Analytics</span>
            </div>
          </div>
        </motion.div>

        {/* Rock-Solid Stable Platform Mockup */}
        <div className="mt-14 relative max-w-5xl mx-auto">
          <div className="glass-panel rounded-3xl p-4 sm:p-6 border border-slate-300 dark:border-white/15 shadow-2xl transition-all duration-300 hover:-translate-y-2">
            
            {/* Header Bar */}
            <div className="flex items-center justify-between px-4 py-2 border-b border-slate-200 dark:border-white/10 mb-4 text-xs text-slate-500">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-rose-500" />
                <div className="w-3 h-3 rounded-full bg-amber-500" />
                <div className="w-3 h-3 rounded-full bg-emerald-500" />
                <span className="ml-2 font-mono text-[11px] text-subtext">app.hireme.ai/dashboard/skill-engine</span>
              </div>
              <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold border border-emerald-500/20">
                LIVE DEMO PREVIEW
              </span>
            </div>

            {/* Grid Preview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-left">
              
              {/* Card 1 */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 space-y-3 shadow-sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-heading">
                    <Target className="w-4 h-4 text-blue-500" />
                    <span>Target: Full Stack AI Dev</span>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-500/20 text-blue-600 dark:text-blue-400">88% Match</span>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-[11px] text-subtext">
                    <span>Python & PyTorch</span>
                    <span className="text-emerald-500 font-bold">95% Verified</span>
                  </div>
                  <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
                    <div className="bg-emerald-500 h-2 rounded-full w-[95%]" />
                  </div>

                  <div className="flex justify-between text-[11px] text-subtext pt-1">
                    <span>FastAPI Microservices</span>
                    <span className="text-blue-500 font-bold">85% Mastered</span>
                  </div>
                  <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
                    <div className="bg-blue-500 h-2 rounded-full w-[85%]" />
                  </div>
                </div>
              </div>

              {/* Card 2 */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 space-y-3 shadow-sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-heading">
                    <Brain className="w-4 h-4 text-purple-500" />
                    <span>AI Mock Interview</span>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-500/20 text-purple-600 dark:text-purple-300">Completed</span>
                </div>

                <div className="flex items-center gap-4 py-1">
                  <div className="relative w-14 h-14 rounded-full border-4 border-indigo-500/40 flex items-center justify-center bg-indigo-500/10">
                    <span className="text-lg font-black text-heading">92</span>
                  </div>
                  <div className="space-y-0.5 text-xs">
                    <div className="font-bold text-heading">Speech & Technical Grade</div>
                    <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">94% Fluency • 90% Depth</div>
                  </div>
                </div>
              </div>

              {/* Card 3 */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 space-y-3 shadow-sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-heading">
                    <Zap className="w-4 h-4 text-cyan-500" />
                    <span>AI Job Match</span>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-600 dark:text-emerald-400">3 Eligible</span>
                </div>

                <div className="p-2 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-heading">TechCorp AI Labs</div>
                    <div className="text-[10px] text-subtext">Associate AI Engineer</div>
                  </div>
                  <span className="text-xs font-extrabold text-emerald-500">96%</span>
                </div>
              </div>

            </div>
          </div>
        </div>

        {/* Live Ticker */}
        <div className="mt-16 pt-10 border-t border-slate-200 dark:border-white/10 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div className="space-y-1">
            <div className="text-3xl sm:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-300">50,000+</div>
            <div className="text-xs sm:text-sm text-subtext font-semibold">Students Skilled</div>
          </div>
          <div className="space-y-1">
            <div className="text-3xl sm:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-300 dark:to-purple-400">1,200+</div>
            <div className="text-xs sm:text-sm text-subtext font-semibold">Hiring Employers</div>
          </div>
          <div className="space-y-1">
            <div className="text-3xl sm:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-cyan-600 dark:from-purple-400 dark:to-cyan-400">350+</div>
            <div className="text-xs sm:text-sm text-subtext font-semibold">Partner Universities</div>
          </div>
          <div className="space-y-1">
            <div className="text-3xl sm:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-600 to-emerald-600 dark:from-cyan-400 dark:to-emerald-400">94.2%</div>
            <div className="text-xs sm:text-sm text-subtext font-semibold">Placement Match Rate</div>
          </div>
        </div>

      </div>
    </section>
  );
}
