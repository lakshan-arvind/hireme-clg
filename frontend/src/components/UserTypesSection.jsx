import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GraduationCap, Building2, BookOpen, ShieldCheck, CheckCircle2, ArrowRight, UserCheck } from 'lucide-react';

export default function UserTypesSection() {
  const navigate = useNavigate();
  const [selectedRole, setSelectedRole] = useState('student');

  const roles = [
    {
      id: 'student',
      title: 'For Students',
      shortTitle: 'Students',
      icon: GraduationCap,
      color: 'from-blue-500 to-indigo-600',
      tagline: 'Take Control of Your Employability Journey',
      description: 'Transform your academic knowledge into market-ready skills with AI guidance, mock interviews, live projects, and direct company placement matching.',
      capabilities: [
        'Build AI-parsed skill profile & upload multiple resume versions',
        'Take standardized technical, aptitude, & soft skill assessments',
        'Discover exact skill gaps for dream companies (e.g. Google, Amazon)',
        'Receive personalized course & certification recommendations',
        'Apply for jobs, internships, apprenticeships & live industry projects',
        'Practice unlimited voice-enabled AI mock interviews with feedback',
        'Maintain a tamper-proof verified Digital Portfolio for recruiters'
      ],
      ctaText: 'Access Student Portal'
    },
    {
      id: 'industry',
      title: 'For Industry & Employers',
      shortTitle: 'Industry',
      icon: Building2,
      color: 'from-indigo-500 to-purple-600',
      tagline: 'Hire Pre-Screened & Verified Technical Talent',
      description: 'Streamline recruitment by sourcing candidates based on verified skill scores rather than unverified resume claims.',
      capabilities: [
        'Post jobs, internships, apprenticeships & real-world projects',
        'Define structured skill requirements & mandatory cutoffs',
        'Search candidate database filtered by verified skill assessments',
        'Receive AI-matched candidate shortlists with compatibility scores',
        'Track recruitment lifecycle (Applied → Screening → Interview → Placed)',
        'Provide industry mentorship, bootcamps & guest workshops'
      ],
      ctaText: 'Access Industry Portal'
    },
    {
      id: 'academician',
      title: 'For Academicians & Faculty',
      shortTitle: 'Academicians',
      icon: BookOpen,
      color: 'from-purple-500 to-cyan-500',
      tagline: 'Bridge Academic Research with Industrial Practice',
      description: 'Discover faculty development programs, industrial training, sponsored research, and corporate consultancy opportunities.',
      capabilities: [
        'Apply for faculty internships & industrial training programs',
        'Participate in Faculty Development Programs (FDPs) with tech leaders',
        'Access industry problem statements for research & consultancy',
        'Offer technical mentorship & guest lectures to industry partners',
        'Collaborate on joint industry-academia research projects'
      ],
      ctaText: 'Access Academician Portal'
    },
    {
      id: 'institution',
      title: 'For Educational Institutions',
      shortTitle: 'Institutions',
      icon: ShieldCheck,
      color: 'from-cyan-500 to-emerald-500',
      tagline: 'Monitor Skill Analytics & Boost Placement Outcomes',
      description: 'Gain centralized visibility into student technical skills, department skill gaps, internship participation, and placement readiness.',
      capabilities: [
        'Monitor aggregate student skill distribution across departments',
        'Identify common high-priority skill gaps to update curricula',
        'Track student participation in internships, projects & training',
        'Calculate Placement Readiness Scores for upcoming campus drives',
        'Analyze regional industry skill demand trends for strategy'
      ],
      ctaText: 'Access Institution Portal'
    }
  ];

  const current = roles.find(r => r.id === selectedRole) || roles[0];

  return (
    <section id="user-types" className="py-24 relative bg-section-main transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 text-xs font-semibold uppercase tracking-wider">
            <UserCheck className="w-3.5 h-3.5" />
            <span>Stakeholder Portals</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-heading tracking-tight">
            Tailored Experiences for <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 dark:from-blue-400 dark:via-indigo-300 dark:to-cyan-400">Every Stakeholder</span>
          </h2>
          <p className="text-subtext text-base sm:text-lg">
            HireMe empowers four key pillars of the academia-industry ecosystem with custom workflows.
          </p>
        </div>

        {/* Role Selector Tabs */}
        <div className="mt-12 flex justify-center">
          <div className="glass-panel p-1.5 rounded-2xl border border-slate-300 dark:border-white/10 flex flex-wrap justify-center gap-2 max-w-4xl w-full">
            {roles.map((r) => {
              const Icon = r.icon;
              const isActive = selectedRole === r.id;
              return (
                <button
                  key={r.id}
                  onClick={() => setSelectedRole(r.id)}
                  className={`flex items-center gap-2.5 px-5 py-3 rounded-xl text-xs sm:text-sm font-bold transition-all flex-1 min-w-[140px] justify-center ${
                    isActive
                      ? 'bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 text-white shadow-lg scale-[1.02]'
                      : 'text-subtext hover:text-heading hover:bg-black/5 dark:hover:bg-white/5'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  <span>{r.shortTitle}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Role Card */}
        <div className="mt-10 max-w-5xl mx-auto">
          <div className="glass-panel rounded-3xl p-6 sm:p-10 border border-slate-300 dark:border-white/15 space-y-8 relative overflow-hidden shadow-2xl">
            
            {/* Role Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-b border-slate-200 dark:border-white/10 pb-6">
              <div className="flex items-center gap-4">
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${current.color} p-0.5 shadow-lg`}>
                  <div className="w-full h-full bg-[#0B0F19] dark:bg-[#0B0F19] light:bg-white rounded-[14px] flex items-center justify-center">
                    {React.createElement(current.icon, { className: "w-7 h-7 text-blue-500 dark:text-white" })}
                  </div>
                </div>
                <div>
                  <span className="text-xs font-extrabold text-blue-600 dark:text-blue-400 uppercase tracking-widest">{current.tagline}</span>
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-heading">{current.title}</h3>
                </div>
              </div>

              <button
                onClick={() => navigate('/auth')}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white font-bold text-xs sm:text-sm shadow-lg transition-all flex items-center justify-center gap-2 group whitespace-nowrap"
              >
                <span>{current.ctaText}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>

            <p className="text-sm sm:text-base text-subtext leading-relaxed">
              {current.description}
            </p>

            {/* Capabilities List */}
            <div className="space-y-3">
              <div className="text-xs font-bold text-subtext uppercase tracking-wider">Key Capabilities & Features</div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {current.capabilities.map((cap, i) => (
                  <div
                    key={i}
                    className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 flex items-start gap-3 text-xs sm:text-sm text-heading"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{cap}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>

      </div>
    </section>
  );
}
