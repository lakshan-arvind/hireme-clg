import React from 'react';
import { TrendingUp, Award, BookOpen, ShieldCheck, Sparkles } from 'lucide-react';

export default function BenefitsSection() {
  const benefits = [
    {
      icon: TrendingUp,
      title: '70% Faster Hiring Cycle',
      stakeholder: 'For Employers',
      color: 'from-blue-500 to-indigo-600',
      description: 'Pre-verified assessment scores eliminate preliminary manual resume screening, allowing recruiters to shortlist candidate pipelines in hours.'
    },
    {
      icon: Award,
      title: '3x Placement Readiness',
      stakeholder: 'For Students',
      color: 'from-indigo-500 to-purple-600',
      description: 'Targeted skill-gap identification and AI mock interview practice boost candidate interview confidence and technical performance.'
    },
    {
      icon: BookOpen,
      title: 'Direct Industry Exposure',
      stakeholder: 'For Academicians',
      color: 'from-purple-500 to-cyan-500',
      description: 'Faculty members access industrial internships, collaborative consultancy projects, and FDPs to bring latest tech practices back to the classroom.'
    },
    {
      icon: ShieldCheck,
      title: 'Data-Driven Curricula',
      stakeholder: 'For Institutions',
      color: 'from-cyan-500 to-emerald-500',
      description: 'Real-time regional skill-demand analytics enable university leaders to update syllabi and address common skill gaps proactively.'
    }
  ];

  return (
    <section className="py-24 relative bg-section-alt transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Ecosystem Impact</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-heading tracking-tight">
            Quantifiable <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-500">Benefits</span> for All Partners
          </h2>
          <p className="text-subtext text-base sm:text-lg">
            Delivering measurable value across employability, recruitment, academic research, and institutional growth.
          </p>
        </div>

        {/* Metric Cards Grid */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {benefits.map((b) => {
            const Icon = b.icon;
            return (
              <div
                key={b.title}
                className="glass-panel glass-panel-hover rounded-3xl p-6 border border-slate-200 dark:border-white/10 space-y-4 relative overflow-hidden group shadow-sm"
              >
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${b.color} p-0.5 shadow-md`}>
                  <div className="w-full h-full bg-[#0B0F19] dark:bg-[#0B0F19] light:bg-white rounded-[14px] flex items-center justify-center">
                    <Icon className="w-6 h-6 text-blue-400 dark:text-white group-hover:scale-110 transition-transform" />
                  </div>
                </div>

                <div>
                  <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">{b.stakeholder}</span>
                  <h3 className="text-xl font-bold text-heading group-hover:text-emerald-600 transition-colors">{b.title}</h3>
                </div>

                <p className="text-xs text-subtext leading-relaxed">
                  {b.description}
                </p>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
