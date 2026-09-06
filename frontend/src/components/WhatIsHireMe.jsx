import React from 'react';
import { Target, Cpu, Building2, BarChart3, CheckCircle, Sparkles, Layers } from 'lucide-react';

export default function WhatIsHireMe() {
  const pillars = [
    {
      icon: Cpu,
      color: 'from-blue-500 to-indigo-600',
      title: 'AI Skill-to-Opportunity Engine',
      description: 'Automatically analyzes student resumes, assessment scores, and career goals to compute precise skill gaps and match candidates with high-fit industry roles.',
      highlights: ['AI Resume Parsing', 'Taxonomy Matching', 'Skill-Gap Identification']
    },
    {
      icon: Target,
      color: 'from-indigo-500 to-purple-600',
      title: 'Holistic Skill Assessment',
      description: 'Provides standardized technical, aptitude, domain-specific, and soft-skill assessments to create verified skill profiles trusted by recruiters.',
      highlights: ['Aptitude & Technical Tests', 'Soft Skill Evaluation', 'Verified Skill Badges']
    },
    {
      icon: Building2,
      color: 'from-purple-500 to-cyan-500',
      title: 'Academia–Industry Ecosystem',
      description: 'Connects students directly with top companies for jobs, internships, apprenticeships, live projects, industry workshops, and expert mentorship.',
      highlights: ['Live Real-World Projects', 'Industry Mentorship', 'Apprenticeships & Jobs']
    },
    {
      icon: BarChart3,
      color: 'from-cyan-500 to-emerald-500',
      title: 'Institutional Analytics',
      description: 'Equips colleges and universities with real-time dashboards to track student skill levels, common skill gaps, placement readiness, and industry demand.',
      highlights: ['Placement Readiness Score', 'Curriculum Feedback Loop', 'Regional Demand Trends']
    }
  ];

  return (
    <section id="what-is-hireme" className="py-24 relative bg-[#0B0F19] dark:bg-[#0B0F19] light:bg-[#F8FAFC]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-500 dark:text-blue-400 text-xs font-semibold uppercase tracking-wider">
            <Layers className="w-3.5 h-3.5" />
            <span>Platform Overview</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            What is <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-500 via-indigo-500 to-cyan-500">HireMe</span>?
          </h2>
          <p className="text-slate-600 dark:text-slate-300 text-base sm:text-lg leading-relaxed">
            HireMe is a centralized, end-to-end digital ecosystem that unites Students, Industry Employers, Academicians, and Educational Institutions to solve employability challenges through intelligent AI technology.
          </p>
        </div>

        {/* 4 Pillars Grid */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-2 gap-8 card-3d-perspective">
          {pillars.map((pillar, idx) => (
            <div
              key={pillar.title}
              className="glass-panel glass-panel-hover rounded-3xl p-8 border border-slate-200 dark:border-white/10 space-y-6 relative overflow-hidden group shadow-lg"
            >
              {/* Top Accent Gradient */}
              <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${pillar.color}`} />

              <div className="flex items-start justify-between">
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${pillar.color} p-0.5 shadow-lg`}>
                  <div className="w-full h-full bg-[#0B0F19] dark:bg-[#0B0F19] light:bg-white rounded-[14px] flex items-center justify-center">
                    <pillar.icon className="w-7 h-7 text-blue-400 dark:text-white group-hover:scale-110 transition-transform" />
                  </div>
                </div>
                <span className="text-3xl font-black text-slate-300 dark:text-slate-800 font-heading">0{idx + 1}</span>
              </div>

              <div className="space-y-2">
                <h3 className="text-xl font-bold text-slate-900 dark:text-white group-hover:text-blue-500 transition-colors">
                  {pillar.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {pillar.description}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-white/10 flex flex-wrap gap-2">
                {pillar.highlights.map((item) => (
                  <span
                    key={item}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-medium text-slate-700 dark:text-slate-300"
                  >
                    <CheckCircle className="w-3.5 h-3.5 text-blue-500" />
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Vision Statement Banner */}
        <div className="mt-16 glass-panel rounded-3xl p-8 border border-blue-500/20 bg-gradient-to-r from-blue-500/5 via-indigo-500/5 to-purple-500/5 text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl">
          <div className="space-y-2 max-w-2xl">
            <h4 className="text-xl font-bold text-slate-900 dark:text-white flex items-center justify-center sm:justify-start gap-2">
              <Sparkles className="w-5 h-5 text-cyan-500" />
              <span>Beyond Traditional Job Portals</span>
            </h4>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Unlike conventional job portals that only list static vacancies, HireMe drives a continuous 10-step developmental pathway: <span className="text-blue-500 dark:text-blue-300 font-bold">Assess → Identify → Learn → Build → Experience → Prepare → Match → Recruit → Get Placed</span>.
            </p>
          </div>
          <a
            href="#how-it-works"
            className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs sm:text-sm font-bold tracking-wide shadow-lg shadow-blue-600/30 transition-all whitespace-nowrap"
          >
            Explore AI Workflow →
          </a>
        </div>

      </div>
    </section>
  );
}
