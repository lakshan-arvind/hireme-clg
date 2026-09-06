import React from 'react';
import { Target, Rocket, Globe } from 'lucide-react';

export default function AboutUsSection() {
  return (
    <section id="about-us" className="py-24 relative bg-section-main transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 text-xs font-semibold uppercase tracking-wider">
            <Globe className="w-3.5 h-3.5" />
            <span>About Us</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-heading tracking-tight">
            Building the Next-Gen <br className="hidden sm:inline" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 dark:from-blue-400 dark:via-indigo-300 dark:to-cyan-400">
              Academia–Industry Ecosystem
            </span>
          </h2>
          <p className="text-subtext text-base sm:text-lg">
            Our mission is to empower every student with transparent skill metrics, verified industry opportunities, and continuous career growth pathways.
          </p>
        </div>

        {/* Vision & Mission Grid */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Vision */}
          <div className="glass-panel rounded-3xl p-8 border border-slate-300 dark:border-blue-500/30 space-y-4 shadow-xl">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 p-0.5">
              <div className="w-full h-full bg-[#0B0F19] dark:bg-[#0B0F19] light:bg-white rounded-[14px] flex items-center justify-center">
                <Target className="w-6 h-6 text-blue-500 dark:text-blue-400" />
              </div>
            </div>
            <h3 className="text-2xl font-bold text-heading">Our Vision</h3>
            <p className="text-sm text-subtext leading-relaxed">
              To create a friction-free national and global network where academic learning seamlessly translates into verified employability, enabling students to realize their full career potential regardless of geographical background.
            </p>
          </div>

          {/* Mission */}
          <div className="glass-panel rounded-3xl p-8 border border-slate-300 dark:border-purple-500/30 space-y-4 shadow-xl">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500 to-cyan-500 p-0.5">
              <div className="w-full h-full bg-[#0B0F19] dark:bg-[#0B0F19] light:bg-white rounded-[14px] flex items-center justify-center">
                <Rocket className="w-6 h-6 text-purple-500 dark:text-purple-400" />
              </div>
            </div>
            <h3 className="text-2xl font-bold text-heading">Our Core Mission</h3>
            <p className="text-sm text-subtext leading-relaxed">
              To leverage AI technology to measure student technical skills objectively, eliminate wasteful recruitment delays for employers, provide faculty with corporate research exposure, and give universities actionable placement analytics.
            </p>
          </div>

        </div>

        {/* Marquee Banner */}
        <div className="mt-16 pt-10 border-t border-slate-200 dark:border-white/10 text-center space-y-6">
          <div className="text-xs font-semibold text-subtext uppercase tracking-widest">
            Collaborating with Leading Universities & Enterprise Tech Partners
          </div>
          
          <div className="flex flex-wrap items-center justify-center gap-8 sm:gap-12 opacity-70 text-slate-500 font-heading font-extrabold text-lg sm:text-xl tracking-wider">
            <span>TECHCORP</span>
            <span>CLOUDSCALE</span>
            <span>DATAGENIX</span>
            <span>NEXUS AI</span>
            <span>INSTITUTE LABS</span>
          </div>
        </div>

      </div>
    </section>
  );
}
