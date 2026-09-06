import React from 'react';
import {
  Building2, Briefcase, Users, UserCheck, Calendar, CheckCircle2,
  TrendingUp, Sparkles, ArrowUpRight, Clock, MapPin, Globe, Star,
  ChevronRight, Award, FileText
} from 'lucide-react';
import {
  COMPANY_PROFILE,
  COMPANY_STATS,
  POSTED_OPPORTUNITIES,
  CANDIDATES_PIPELINE,
  COMPANY_NOTIFICATIONS
} from '../../../data/companyMockData';

export default function CompanyHome({ setActiveTab, setSelectedCandidate }) {
  const stats = [
    { label: 'Active Opportunities', value: COMPANY_STATS.activeOpportunities, icon: Briefcase, color: 'from-blue-500 to-indigo-600', targetTab: 'opportunities' },
    { label: 'Total Applications', value: COMPANY_STATS.totalApplications, icon: Users, color: 'from-purple-500 to-pink-600', targetTab: 'pipeline' },
    { label: 'AI Recommended', value: COMPANY_STATS.aiRecommendedCandidates, icon: Sparkles, color: 'from-amber-500 to-orange-600', targetTab: 'ai-recommendations' },
    { label: 'Shortlisted', value: COMPANY_STATS.shortlisted, icon: UserCheck, color: 'from-emerald-500 to-teal-600', targetTab: 'pipeline' },
    { label: 'Interviews Scheduled', value: COMPANY_STATS.interviews, icon: Calendar, color: 'from-cyan-500 to-blue-600', targetTab: 'interviews' },
    { label: 'Placement Rate', value: COMPANY_STATS.placementRate, icon: TrendingUp, color: 'from-rose-500 to-red-600', targetTab: 'placements' },
  ];

  const topRecommended = CANDIDATES_PIPELINE.sort((a, b) => b.aiMatchScore - a.aiMatchScore).slice(0, 3);
  const upcomingInterviews = CANDIDATES_PIPELINE.filter(c => c.interviewDetails && c.stage === 'Interview');

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Banner / Organization Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-8 text-white border border-indigo-500/20 shadow-xl">
        <div className="absolute right-0 top-0 -mr-16 -mt-16 w-96 h-96 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <span className="text-4xl p-3.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10 shadow-inner">
              {COMPANY_PROFILE.logo}
            </span>
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 text-xs font-semibold uppercase tracking-wider">
                <Building2 className="w-3.5 h-3.5" /> Industry Portal
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight">
                {COMPANY_PROFILE.name}
              </h1>
              <p className="text-slate-300 text-xs max-w-xl">
                {COMPANY_PROFILE.industry} • <span className="text-indigo-300 font-medium">{COMPANY_PROFILE.headquarters}</span> ({COMPANY_PROFILE.companySize})
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => setActiveTab('opportunities')}
              className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm transition-all shadow-lg shadow-indigo-600/30 flex items-center gap-2"
            >
              <Briefcase className="w-4 h-4" /> Post New Opportunity
            </button>
            <button
              onClick={() => setActiveTab('ai-recommendations')}
              className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm transition-all border border-white/10 flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-amber-400" /> AI Candidate Match
            </button>
          </div>
        </div>
      </div>

      {/* Dashboard Statistics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {stats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div
              key={idx}
              onClick={() => setActiveTab(stat.targetTab)}
              className="group cursor-pointer p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md hover:border-indigo-500/40 transition-all duration-300 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <div className={`p-2.5 rounded-xl bg-gradient-to-br ${stat.color} text-white shadow-md group-hover:scale-110 transition-transform`}>
                  <Icon className="w-5 h-5" />
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-500 transition-colors" />
              </div>
              <div className="mt-4">
                <p className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">{stat.value}</p>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-0.5">{stat.label}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Grid: AI Recommendations + Active Postings & Notifications */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Columns: Top AI Candidates & Opportunity Postings */}
        <div className="lg:col-span-2 space-y-6">
          {/* AI Recommended Candidates Widget */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-amber-500" /> AI Recommended Top Candidates
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Ranked by skill compatibility, verified evidence & AI assessment</p>
              </div>
              <button
                onClick={() => setActiveTab('ai-recommendations')}
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
              >
                View All Matches <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-3">
              {topRecommended.map((cand) => (
                <div
                  key={cand.id}
                  className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60 hover:border-indigo-500/40 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">{cand.name}</h3>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                        {cand.aiMatchScore}% AI Match
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 font-medium line-clamp-1">{cand.headline}</p>
                    <p className="text-[11px] text-slate-400">Applied for: <strong className="text-slate-700 dark:text-slate-200">{cand.appliedRole}</strong></p>
                  </div>

                  <div className="flex items-center gap-2 self-end md:self-center shrink-0">
                    <button
                      onClick={() => {
                        setSelectedCandidate(cand);
                        setActiveTab('candidates');
                      }}
                      className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all shadow-md shadow-indigo-600/20"
                    >
                      View Profile
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Active Posted Opportunities Summary */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Briefcase className="w-5 h-5 text-indigo-500" /> Active Industry Postings
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Jobs, internships, apprenticeships & live projects</p>
              </div>
              <button
                onClick={() => setActiveTab('opportunities')}
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
              >
                Manage Postings ({POSTED_OPPORTUNITIES.length}) <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {POSTED_OPPORTUNITIES.map((opp) => (
                <div key={opp.id} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/50 hover:border-indigo-500/40 transition-all flex flex-col justify-between space-y-3">
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800">
                        {opp.classification}
                      </span>
                      <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold">{opp.status}</span>
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white line-clamp-1">{opp.title}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">{opp.location} ({opp.workMode})</p>
                  </div>
                  <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between text-xs">
                    <span className="text-slate-500 dark:text-slate-400 font-medium">{opp.applicantsCount} Applicants</span>
                    <button
                      onClick={() => setActiveTab('pipeline')}
                      className="text-indigo-600 dark:text-indigo-400 font-bold hover:underline"
                    >
                      View Pipeline →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right 1 Column: Profile & Scheduled Interviews & Notifications */}
        <div className="lg:col-span-1 space-y-6">
          {/* Upcoming Scheduled Interviews */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Calendar className="w-4 h-4 text-cyan-500" /> Scheduled Interviews
              </h3>
              <button onClick={() => setActiveTab('interviews')} className="text-xs text-indigo-500 hover:underline">
                View Calendar
              </button>
            </div>
            <div className="space-y-3">
              {upcomingInterviews.map((cand) => (
                <div key={cand.id} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-700/50 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{cand.name}</span>
                    <span className="text-[10px] font-semibold text-cyan-600 dark:text-cyan-400 px-2 py-0.5 rounded-full bg-cyan-500/10">
                      {cand.interviewDetails?.type || 'Technical'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">{cand.appliedRole}</p>
                  <span className="text-[10px] text-indigo-600 dark:text-indigo-400 font-medium block">
                    ⏰ {cand.interviewDetails?.scheduledTime || 'Scheduled'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Company Notifications Feed */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-500" /> Hiring Notifications
              </h3>
              <button onClick={() => setActiveTab('notifications')} className="text-xs text-indigo-500 hover:underline">
                View All
              </button>
            </div>
            <div className="space-y-3">
              {COMPANY_NOTIFICATIONS.slice(0, 3).map((note) => (
                <div key={note.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 text-xs space-y-1">
                  <div className="flex items-center justify-between font-semibold text-slate-800 dark:text-slate-200">
                    <span>{note.title}</span>
                    <span className="text-[10px] text-slate-400 font-normal">{note.time}</span>
                  </div>
                  <p className="text-slate-500 dark:text-slate-400 line-clamp-2">{note.message}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
