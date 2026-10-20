import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, GraduationCap, Building2, BookOpen, ShieldCheck, ArrowRight } from 'lucide-react';

export default function ProblemStatement() {
  const [activeTab, setActiveTab] = useState('student');

  const tabs = [
    { id: 'student', name: 'Students', icon: GraduationCap },
    { id: 'industry', name: 'Industry & Employers', icon: Building2 },
    { id: 'academician', name: 'Academicians & Faculty', icon: BookOpen },
    { id: 'institution', name: 'Educational Institutions', icon: ShieldCheck },
  ];

  const problemData = {
    student: {
      title: 'Students Face Skill Uncertainty & Placement Anxiety',
      description: 'Graduating students lack clarity on industry expectations and struggle to map their academic curriculum to real-world software & engineering demands.',
      problems: [
        'Difficulty identifying exact skills required for dream career roles.',
        'Unaware of personal skill gaps and weak technical domains.',
        'Lack of personalized, high-quality learning path recommendations.',
        'Struggle to secure relevant industry internships and live projects.',
        'Inadequate preparation and feedback for technical & HR interviews.',
        'Unable to determine which top companies they are truly eligible for.'
      ],
      solutions: [
        'AI Skill Profiling & automated resume skill extraction.',
        'Real-time Skill-Gap Analysis against live company job postings.',
        'Curated personalized learning paths and certification tracks.',
        'Verified live industry project matching & apprenticeship posts.',
        'AI Mock Interview simulator with instant speech & technical feedback.',
        'Automated Company Eligibility analysis with action plans.'
      ]
    },
    industry: {
      title: 'Employers Struggle with Unqualified Pipelines & High Hiring Costs',
      description: 'Companies spend huge budgets screening thousands of resumes with self-declared skills that fail to match actual technical requirements.',
      problems: [
        'High volume of irrelevant applications with non-verified skill claims.',
        'Inefficient candidate shortlisting and prolonged recruitment cycles.',
        'Lack of direct, structured engagement channels with top colleges.',
        'Difficulty sourcing talent with specific emerging tech stacks (AI, Cloud, DevOps).',
        'Inability to provide structured industry exposure to students before hiring.'
      ],
      solutions: [
        'AI Skill-to-Opportunity Engine delivering pre-screened candidate matches.',
        'Instant candidate filter based on verified assessment scores.',
        'Seamless publishing of jobs, internships, apprenticeships & live projects.',
        'Direct collaborative access to faculty and university talent pools.',
        'Automated recruitment tracking pipeline from screening to placement.'
      ]
    },
    academician: {
      title: 'Faculty Lack Direct Industry Exposure & Collaborative Outlets',
      description: 'Academicians have limited visibility into current industrial practices, consultancy projects, and specialized training programs.',
      problems: [
        'Restricted opportunities for faculty internships and industrial training.',
        'Limited access to industry-sponsored research and consultancy projects.',
        'Lack of structured Faculty Development Programs (FDPs) with tech leaders.',
        'Difficulty connecting with industry experts for guest lectures and curriculum advice.'
      ],
      solutions: [
        'Dedicated Academician Portal to discover faculty internships and FDPs.',
        'Centralized portal for industry research problem statements & consultancy.',
        'Direct connection with enterprise tech leaders for mentorship & guest talks.',
        'Verified academic achievements integrated into global ecosystem records.'
      ]
    },
    institution: {
      title: 'Institutions Lack Centralized Skill Visibility & Placement Insights',
      description: 'Colleges struggle to evaluate student readiness, track skill progress systematically, and adapt curricula to fast-moving market demands.',
      problems: [
        'Zero real-time data on aggregate student technical skill distributions.',
        'No early-warning visibility into common skill gaps across departments.',
        'Manual, error-prone tracking of internship participation and placements.',
        'Inability to analyze regional industry skill demand trends.'
      ],
      solutions: [
        'Institutional Skill & Placement Readiness Analytics Dashboard.',
        'Automated identification of common department-wide skill gaps.',
        'Seamless tracking of student internships, projects, and placement outcomes.',
        'Ecosystem-level industry skill-demand analytics for curriculum planning.'
      ]
    }
  };

  const current = problemData[activeTab];

  return (
    <section id="problem-statement" className="py-24 relative bg-[#0B0F19] border-t border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-semibold uppercase tracking-wider">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Problem & Solution</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
            Solving the Academia–Industry <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-400 via-amber-400 to-emerald-400">Mismatch</span>
          </h2>
          <p className="text-slate-300 text-base sm:text-lg">
            Traditional education creates isolated silos. See how HireMe eliminates friction for every stakeholder group.
          </p>
        </div>

        {/* Stakeholder Selector Tabs */}
        <div className="mt-12 flex justify-center">
          <div className="glass-panel p-1.5 rounded-2xl border border-white/10 flex flex-wrap justify-center gap-2 max-w-4xl w-full">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2.5 px-5 py-3 rounded-xl text-xs sm:text-sm font-bold transition-all flex-1 min-w-[140px] justify-center ${
                    isActive
                      ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg shadow-emerald-500/25 scale-[1.02]'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  <span>{tab.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Dynamic Comparison Card Grid */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* The Problem Column */}
          <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-rose-500/20 bg-gradient-to-b from-rose-950/20 to-transparent space-y-6 relative overflow-hidden">
            <div className="flex items-center justify-between border-b border-rose-500/20 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/20">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold text-rose-400 uppercase tracking-wider">The Traditional Gap</div>
                  <h3 className="text-lg font-bold text-white">{current.title}</h3>
                </div>
              </div>
            </div>

            <p className="text-sm text-slate-300 leading-relaxed italic">
              "{current.description}"
            </p>

            <ul className="space-y-3.5">
              {current.problems.map((prob, i) => (
                <li key={i} className="flex items-start gap-3 text-xs sm:text-sm text-slate-300">
                  <span className="w-2 h-2 rounded-full bg-rose-500 mt-2 shrink-0" />
                  <span>{prob}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* The HireMe Solution Column */}
          <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-emerald-500/30 bg-gradient-to-b from-emerald-950/20 to-transparent space-y-6 relative overflow-hidden">
            <div className="flex items-center justify-between border-b border-emerald-500/20 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold text-emerald-400 uppercase tracking-wider">The HireMe AI Solution</div>
                  <h3 className="text-lg font-bold text-white">Continuous AI Pathway</h3>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-semibold border border-emerald-500/20">
                Automated
              </span>
            </div>

            <p className="text-sm text-slate-300 leading-relaxed">
              HireMe addresses these pain points with standard skill taxonomy, AI matching algorithms, and integrated verification.
            </p>

            <ul className="space-y-3.5">
              {current.solutions.map((sol, i) => (
                <li key={i} className="flex items-start gap-3 text-xs sm:text-sm text-slate-200 font-medium">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{sol}</span>
                </li>
              ))}
            </ul>
          </div>

        </div>

      </div>
    </section>
  );
}
