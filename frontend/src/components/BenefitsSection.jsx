import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Award, BookOpen, ShieldCheck, Sparkles, CheckCircle2 } from 'lucide-react';

const FV = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] },
});

export default function BenefitsSection() {
  const benefits = [
    {
      icon: TrendingUp,
      metric: '70%',
      metricLabel: 'Faster Hiring Turnaround',
      title: 'Accelerated Recruitment',
      stakeholder: 'For Employers',
      color: '#3B82F6',
      badgeCls: 'pill-cyan',
      description: 'Pre-screened candidates with cryptographically verified assessment scores eliminate manual resume sorting, allowing recruiters to finalize candidate shortlists in hours.',
      highlights: ['Pre-vetted talent pipelines', 'Zero resume fraud', 'Real-time candidate chat'],
    },
    {
      icon: Award,
      metric: '3.4x',
      metricLabel: 'Higher Placement Rate',
      title: 'Targeted Employability',
      stakeholder: 'For Students',
      color: '#10B981',
      badgeCls: 'pill-emerald',
      description: 'Precise skill-gap identification, targeted course suggestions, and voice-enabled AI mock interviews dramatically boost technical interview confidence and offer rates.',
      highlights: ['Personalized gap analysis', 'Voice AI interview drills', 'Lifelong verified portfolio'],
    },
    {
      icon: BookOpen,
      metric: '100%',
      metricLabel: 'Industry-Aligned Curricula',
      title: 'Applied Faculty Training',
      stakeholder: 'For Academicians',
      color: '#F43F5E',
      badgeCls: 'pill-pink',
      description: 'Faculty members access corporate summer fellowships, industrial problem statements for sponsored research, and guest masterclasses from industry practitioners.',
      highlights: ['Corporate consulting projects', 'Faculty Development Programs', 'Direct lab sponsorship'],
    },
    {
      icon: ShieldCheck,
      metric: '94%',
      metricLabel: 'Accreditation Confidence',
      title: 'Actionable Institutional Insights',
      stakeholder: 'For Institutions',
      color: '#10B981',
      badgeCls: 'pill-emerald',
      description: 'University deans and placement directors obtain cohort-wide skill distribution analytics, early student risk indicators, and regional tech demand forecasts.',
      highlights: ['Automated NAAC/NIRF reporting', 'Cohort placement readiness', 'Curriculum gap alerts'],
    },
  ];

  return (
    <section id="benefits" className="relative py-20 sm:py-28 bg-section-alt overflow-hidden">
      {/* Background orbs */}
      <div className="orb orb-teal   w-[500px] h-[500px] top-[20%] right-[-10%] opacity-22" />
      <div className="orb orb-emerald w-[400px] h-[400px] bottom-[5%] left-[-5%]  opacity-22" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section Header */}
        <motion.div {...FV()} className="text-center max-w-3xl mx-auto space-y-4 mb-14 sm:mb-20">
          <div className="flex justify-center">
            <div className="pill-badge pill-emerald flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Ecosystem Impact</span>
            </div>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-heading tracking-tight leading-tight">
            Quantifiable <span className="text-gradient-vivid">Impact &amp; Benefits</span>
          </h2>
          <p className="text-subtext text-base sm:text-lg">
            Empowering every stakeholder in the academia-industry bridge with verified, measurable outcomes.
          </p>
        </motion.div>

        {/* 4 Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {benefits.map((b, idx) => {
            const Icon = b.icon;
            return (
              <motion.div
                key={b.title}
                {...FV(idx * 0.1)}
                className="card-neon !p-6 flex flex-col justify-between group transition-all duration-300 relative overflow-hidden"
                style={{
                  borderColor: `${b.color}25`,
                }}
              >
                {/* Glowing subtle hover backdrop */}
                <div
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                  style={{
                    background: `radial-gradient(circle at top left, ${b.color}15, transparent 70%)`,
                  }}
                />

                <div className="space-y-5 relative z-10">
                  {/* Top row with icon and stakeholder pill */}
                  <div className="flex items-center justify-between">
                    <div
                      className="w-11 h-11 rounded-2xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110"
                      style={{
                        background: `${b.color}18`,
                        border: `1px solid ${b.color}35`,
                        boxShadow: `0 0 15px ${b.color}20`,
                      }}
                    >
                      <Icon className="w-5 h-5" style={{ color: b.color }} />
                    </div>
                    <span className={`pill-badge ${b.badgeCls}`}>
                      {b.stakeholder}
                    </span>
                  </div>

                  {/* Metric Display */}
                  <div>
                    <div
                      className="text-4xl font-black tracking-tight"
                      style={{ color: b.color }}
                    >
                      {b.metric}
                    </div>
                    <div className="text-xs font-mono uppercase tracking-wider text-slate-400 mt-0.5">
                      {b.metricLabel}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-white group-hover:text-cyan-300 transition-colors">
                      {b.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mt-2">
                      {b.description}
                    </p>
                  </div>

                  {/* Highlights */}
                  <div className="space-y-1.5 pt-2 border-t border-white/5">
                    {b.highlights.map((point) => (
                      <div key={point} className="flex items-center gap-2 text-xs text-slate-400">
                        <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" style={{ color: b.color }} />
                        <span>{point}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Bottom colored laser strip */}
                <div
                  className="h-1 w-full rounded-full mt-6 opacity-40 group-hover:opacity-100 transition-opacity duration-300"
                  style={{ background: `linear-gradient(90deg, ${b.color}, transparent)` }}
                />
              </motion.div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
