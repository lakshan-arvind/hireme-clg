import React, { useState } from 'react';
import { Target, Cpu, BookOpen, Briefcase, MessageSquare, ShieldCheck, Compass, Award, CheckCircle, Sparkles } from 'lucide-react';

export default function KeyFeatures() {
  const [filterCategory, setFilterCategory] = useState('all');

  const categories = [
    { id: 'all', name: 'All Features' },
    { id: 'ai', name: 'AI & Intelligence' },
    { id: 'skills', name: 'Skill Development' },
    { id: 'recruitment', name: 'Recruitment & Jobs' },
    { id: 'academics', name: 'Academia & Portfolio' },
  ];

  const features = [
    {
      id: 'assessment',
      category: 'skills',
      icon: Target,
      color: 'from-blue-500 to-cyan-500',
      title: 'Multimodal Skill Assessment',
      subtitle: 'Technical, Aptitude, Soft Skills & Domain',
      description: 'Comprehensive assessment battery measuring coding proficiency, problem solving, communication, and domain expertise with instant score generation.',
      points: ['Aptitude & Technical Quizzes', 'Soft Skill & Behavioral Tests', 'Domain-Specific Worksheets']
    },
    {
      id: 'gap-analysis',
      category: 'ai',
      icon: Cpu,
      color: 'from-indigo-500 to-purple-600',
      title: 'AI Skill-Gap Analysis',
      subtitle: 'Target Role & Company Benchmarking',
      description: 'Deep neural analysis comparing candidate skill matrices against live employer job posts, identifying high-priority skill deficits and weak areas.',
      points: ['Target Role Skill Comparison', 'Priority Skill Highlighting', 'Quantified Gap Metrics']
    },
    {
      id: 'personalized-learning',
      category: 'skills',
      icon: BookOpen,
      color: 'from-emerald-500 to-teal-500',
      title: 'Personalized Learning Pathways',
      subtitle: 'Curated Courses & Industry Projects',
      description: 'Smart recommendations for online courses, certifications, workshops, and real-world industry project assignments to rapidly close skill gaps.',
      points: ['External Learning Integrations', 'Live Industry Projects', 'Hands-on Skill Validation']
    },
    {
      id: 'job-matching',
      category: 'recruitment',
      icon: Briefcase,
      color: 'from-cyan-500 to-blue-600',
      title: 'AI Job & Internship Matching',
      subtitle: 'Match Score & Direct Application',
      description: 'Matches students with entry-level jobs, internships, and apprenticeships based on skill compatibility scores rather than superficial resume keywords.',
      points: ['Algorithmic Compatibility Score', 'Internship & Apprenticeship Posts', '1-Click Application Pipeline']
    },
    {
      id: 'mock-interview',
      category: 'ai',
      icon: MessageSquare,
      color: 'from-purple-500 to-pink-500',
      title: 'AI Mock Interview Simulator',
      subtitle: 'Speech-to-Text & Technical Evaluation',
      description: 'Simulates technical, HR, and behavioral interviews using speech-to-text AI. Provides detailed scores on confidence, technical depth, and fluency.',
      points: ['Voice & Text Interview Modes', 'Instant Feedback & Score Breakdown', 'Improvement Recommendations']
    },
    {
      id: 'eligibility',
      category: 'recruitment',
      icon: ShieldCheck,
      color: 'from-amber-500 to-orange-500',
      title: 'Company Eligibility Analysis',
      subtitle: 'Criteria Check & Readiness Prep',
      description: 'Evaluates whether a candidate satisfies specific company hiring cutoffs, GPA rules, skill prerequisites, and certification requirements.',
      points: ['Automated Cutoff Evaluation', 'Missing Prerequisite Alerts', 'Customized Preparation Plan']
    },
    {
      id: 'guidance',
      category: 'ai',
      icon: Compass,
      color: 'from-blue-600 to-indigo-700',
      title: 'AI Career Guidance Roadmaps',
      subtitle: 'Career Trajectory & Role Exploration',
      description: 'Generates interactive step-by-step career roadmaps based on student interests, current skill level, and market demand for tech roles.',
      points: ['Custom Career Trajectories', 'Emerging Tech Recommendations', 'Role Skill Taxonomies']
    },
    {
      id: 'portfolio',
      category: 'academics',
      icon: Award,
      color: 'from-purple-600 to-indigo-600',
      title: 'Verified Digital Portfolio',
      subtitle: 'Tamper-Proof Proof of Capability',
      description: 'Aggregates verified assessment results, project completions, internship evaluations, and mentor recommendations into a shareable digital portfolio.',
      points: ['Tamper-Proof Skill Evidence', 'Recruiter Verified Badges', 'Sharable Public Web Link']
    }
  ];

  const filteredFeatures = filterCategory === 'all'
    ? features
    : features.filter(f => f.category === filterCategory);

  return (
    <section id="features" className="py-24 relative bg-section-alt transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-600 dark:text-purple-400 text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Platform Capabilities</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-heading tracking-tight">
            Key Features of the <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-500 via-indigo-500 to-blue-500">HireMe Ecosystem</span>
          </h2>
          <p className="text-subtext text-base sm:text-lg">
            Everything needed to measure, enhance, and deploy technical talent effectively.
          </p>
        </div>

        {/* Filter Pills */}
        <div className="mt-10 flex justify-center">
          <div className="flex flex-wrap justify-center gap-2 glass-panel p-1.5 rounded-2xl border border-slate-300 dark:border-white/10">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setFilterCategory(cat.id)}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                  filterCategory === cat.id
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'text-subtext hover:text-heading hover:bg-black/5 dark:hover:bg-white/5'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Feature Cards Grid */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredFeatures.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.id}
                className="glass-panel glass-panel-hover rounded-3xl p-6 border border-slate-200 dark:border-white/10 space-y-5 flex flex-col justify-between group shadow-sm"
              >
                <div className="space-y-4">
                  <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${feat.color} p-0.5 shadow-md`}>
                    <div className="w-full h-full bg-[#0B0F19] dark:bg-[#0B0F19] light:bg-white rounded-[14px] flex items-center justify-center">
                      <Icon className="w-6 h-6 text-blue-400 dark:text-white group-hover:scale-110 transition-transform" />
                    </div>
                  </div>

                  <div>
                    <div className="text-[11px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider">{feat.subtitle}</div>
                    <h3 className="text-lg font-bold text-heading group-hover:text-blue-600 transition-colors">
                      {feat.title}
                    </h3>
                  </div>

                  <p className="text-xs text-subtext leading-relaxed">
                    {feat.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-200 dark:border-white/10 space-y-2">
                  {feat.points.map((pt) => (
                    <div key={pt} className="flex items-center gap-2 text-[11px] text-subtext font-medium">
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <span>{pt}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
