import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GraduationCap, Building2, BookOpen, ShieldCheck, CheckCircle2, ArrowRight, UserCheck } from 'lucide-react';

export default function UserTypesSection() {
  const navigate = useNavigate();
  const [selectedRole, setSelectedRole] = useState('student');

  const roles = [
    {
      id: 'student', title: 'For Students', shortTitle: 'Students',
      icon: GraduationCap,
      accentFrom: '#059669', accentTo: '#34D399', textCls: 'text-emerald-400',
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
      id: 'industry', title: 'For Industry & Employers', shortTitle: 'Industry',
      icon: Building2,
      accentFrom: '#00E5FF', accentTo: '#22D3EE', textCls: 'text-cyan-400',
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
      id: 'academician', title: 'For Academicians & Faculty', shortTitle: 'Academicians',
      icon: BookOpen,
      accentFrom: '#F0047F', accentTo: '#F472B6', textCls: 'text-pink-400',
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
      id: 'institution', title: 'For Educational Institutions', shortTitle: 'Institutions',
      icon: ShieldCheck,
      accentFrom: '#A3E635', accentTo: '#10B981', textCls: 'text-lime-400',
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
    <section id="user-types" className="py-20 sm:py-28 relative bg-section-main transition-colors overflow-hidden">
      <div className="orb orb-teal w-[600px] h-[600px] bottom-[-20%] right-[-10%] opacity-20" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">

        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 pill-badge pill-emerald">
            <UserCheck className="w-3.5 h-3.5" />
            <span>Stakeholder Portals</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight">
            Tailored Experiences for{' '}
            <span className="text-gradient-vivid">Every Stakeholder</span>
          </h2>
          <p className="text-slate-400 text-base sm:text-lg">
            HireMe empowers four key pillars of the academia-industry ecosystem with custom workflows.
          </p>
        </div>

        {/* Role Selector Tabs */}
        <div className="mt-10 sm:mt-12 flex justify-center px-2">
          <div className="glass-panel p-1.5 rounded-2xl border border-emerald-500/10 flex flex-wrap justify-center gap-2 w-full max-w-3xl">
            {roles.map((r) => {
              const Icon = r.icon;
              const isActive = selectedRole === r.id;
              return (
                <button
                  key={r.id}
                  onClick={() => setSelectedRole(r.id)}
                  className={`flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all flex-1 min-w-[110px] justify-center ${
                    isActive ? 'text-white shadow-lg' : 'text-slate-500 hover:text-slate-300 hover:bg-emerald-500/5'
                  }`}
                  style={isActive ? {
                    background: `linear-gradient(135deg, ${r.accentFrom}, ${r.accentTo})`,
                    boxShadow: `0 4px 15px ${r.accentFrom}55`
                  } : {}}
                >
                  <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-white' : 'text-slate-600'}`} />
                  <span className="truncate">{r.shortTitle}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Role Card */}
        <div className="mt-8 sm:mt-10 max-w-5xl mx-auto">
          <div className="neon-card !p-6 sm:!p-10 space-y-6 sm:space-y-8 relative overflow-hidden"
            style={{ borderColor: `${current.accentFrom}30` }}>
            {/* Top accent line */}
            <div className="absolute top-0 left-0 right-0 h-[2px] rounded-t-3xl"
              style={{ background: `linear-gradient(90deg, ${current.accentFrom}, ${current.accentTo})` }} />

            {/* Role Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-6 border-b border-white/5 pb-6">
              <div className="flex items-center gap-4">
                <div className="relative w-14 h-14 flex-shrink-0">
                  <div className="absolute inset-0 rounded-2xl blur-sm opacity-40"
                    style={{ background: current.accentFrom }} />
                  <div className="relative w-14 h-14 rounded-2xl flex items-center justify-center border border-white/5"
                    style={{ background: `linear-gradient(135deg, ${current.accentFrom}20, ${current.accentTo}15)` }}>
                    {React.createElement(current.icon, { className: `w-7 h-7 ${current.textCls}` })}
                  </div>
                </div>
                <div>
                  <span className={`text-xs font-extrabold uppercase tracking-widest ${current.textCls}`}>{current.tagline}</span>
                  <h3 className="text-xl sm:text-2xl lg:text-3xl font-black text-white">{current.title}</h3>
                </div>
              </div>

              <button
                onClick={() => navigate('/auth')}
                className="px-5 sm:px-6 py-3 rounded-xl text-white font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-2 group whitespace-nowrap flex-shrink-0"
                style={{ background: `linear-gradient(135deg, ${current.accentFrom}, ${current.accentTo})`, boxShadow: `0 4px 20px ${current.accentFrom}50` }}
              >
                <span>{current.ctaText}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>

            <p className="text-sm sm:text-base text-slate-400 leading-relaxed">{current.description}</p>

            {/* Capabilities List */}
            <div className="space-y-3">
              <div className={`text-xs font-bold uppercase tracking-wider ${current.textCls}`}>Key Capabilities &amp; Features</div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 sm:gap-3">
                {current.capabilities.map((cap, i) => (
                  <div key={i}
                    className="p-3 sm:p-3.5 rounded-xl border border-white/5 flex items-start gap-3 text-xs sm:text-sm text-slate-400"
                    style={{ background: `linear-gradient(135deg, ${current.accentFrom}06, transparent)` }}>
                    <CheckCircle2 className={`w-4 h-4 flex-shrink-0 mt-0.5 ${current.textCls}`} />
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
