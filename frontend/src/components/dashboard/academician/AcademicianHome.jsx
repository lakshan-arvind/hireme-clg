import React from 'react';
import {
  GraduationCap, BookOpen, Handshake, Calendar, Users, FolderGit2,
  FileCheck, Sparkles, Award, ArrowUpRight, CheckCircle2, Clock,
  Briefcase, Search, ExternalLink, ChevronRight, Bookmark, Building2
} from 'lucide-react';
import {
  FACULTY,
  FACULTY_STATS,
  RESEARCH_OPPORTUNITIES,
  FACULTY_OPPORTUNITIES,
  COLLABORATIONS,
  GUEST_LECTURES,
  FACULTY_NOTIFICATIONS
} from '../../../data/academicianMockData';

export default function AcademicianHome({ setActiveTab }) {
  const stats = [
    { label: 'Active Applications', value: FACULTY_STATS.activeApplications, icon: FileCheck, color: 'from-blue-500 to-indigo-600', targetTab: 'opportunities' },
    { label: 'Research Opportunities', value: FACULTY_STATS.researchOpportunities, icon: BookOpen, color: 'from-purple-500 to-pink-600', targetTab: 'research' },
    { label: 'Industry Collaborations', value: FACULTY_STATS.industryCollaborations, icon: Handshake, color: 'from-blue-500 to-sky-600', targetTab: 'collaboration' },
    { label: 'Upcoming Programs', value: FACULTY_STATS.upcomingPrograms, icon: Calendar, color: 'from-amber-500 to-orange-600', targetTab: 'training' },
    { label: 'Mentorship Sessions', value: FACULTY_STATS.mentorshipSessions, icon: Users, color: 'from-cyan-500 to-blue-600', targetTab: 'mentorship' },
    { label: 'Active Projects', value: FACULTY_STATS.activeProjects, icon: FolderGit2, color: 'from-rose-500 to-red-600', targetTab: 'research' },
  ];

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Banner / Welcome Header */}
      <div className="keep-dark relative overflow-hidden rounded-3xl bg-[#0B1020] p-8 text-white border border-white/10 shadow-xl">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-brand" />
        <div className="absolute right-0 top-0 -mr-16 -mt-16 w-96 h-96 rounded-full bg-amber-500/20 blur-3xl pointer-events-none" />
        <div className="absolute left-1/3 -bottom-24 w-80 h-80 rounded-full bg-rose-500/15 blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-200 text-xs font-semibold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" /> Academician Portal
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight">
              Welcome back, {FACULTY.name}
            </h1>
            <p className="text-slate-300 text-sm max-w-2xl">
              {FACULTY.title} • <span className="text-indigo-300 font-medium">{FACULTY.institution}</span> ({FACULTY.department})
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => setActiveTab('research')}
              className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm transition-all shadow-lg shadow-indigo-600/30 flex items-center gap-2"
            >
              <BookOpen className="w-4 h-4" /> Explore Research Grants
            </button>
            <button
              onClick={() => setActiveTab('collaboration')}
              className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm transition-all border border-white/10 flex items-center gap-2"
            >
              <Handshake className="w-4 h-4" /> Initiate Collaboration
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

      {/* Main Grid: Profile Summary + Highlights */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Faculty Profile Summary */}
        <div className="lg:col-span-1 space-y-6">
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-indigo-500" /> Profile Summary
              </h2>
              <button
                onClick={() => setActiveTab('profile')}
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                Edit Profile
              </button>
            </div>

            {/* Profile Overview Card */}
            <div className="space-y-4">
              <div>
                <span className="text-xs text-slate-400 uppercase font-semibold">Institution & Dept</span>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-0.5">{FACULTY.institution}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{FACULTY.department}</p>
              </div>

              <div>
                <span className="text-xs text-slate-400 uppercase font-semibold">Qualifications</span>
                <p className="text-xs text-slate-700 dark:text-slate-300 mt-0.5 font-medium">{FACULTY.qualifications}</p>
              </div>

              <div>
                <span className="text-xs text-slate-400 uppercase font-semibold">Metrics</span>
                <div className="grid grid-cols-3 gap-2 mt-2">
                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-center">
                    <span className="block text-sm font-bold text-indigo-600 dark:text-indigo-400">{FACULTY.publicationsCount}</span>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">Papers</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-center">
                    <span className="block text-sm font-bold text-indigo-600 dark:text-indigo-400">{FACULTY.citationsCount}</span>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">Citations</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-center">
                    <span className="block text-sm font-bold text-indigo-600 dark:text-indigo-400">{FACULTY.hIndex}</span>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">h-index</span>
                  </div>
                </div>
              </div>

              <div>
                <span className="text-xs text-slate-400 uppercase font-semibold">Core Expertise</span>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {FACULTY.expertise.map((exp, i) => (
                    <span key={i} className="px-2.5 py-1 rounded-lg text-xs font-medium bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                      {exp}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <span className="text-xs text-slate-400 uppercase font-semibold">Research Interests</span>
                <ul className="mt-2 space-y-1">
                  {FACULTY.researchInterests.map((interest, i) => (
                    <li key={i} className="text-xs text-slate-600 dark:text-slate-300 flex items-start gap-1.5">
                      <span className="text-indigo-500 font-bold">•</span>
                      <span>{interest}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Role Notifications Widget */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-500" /> Recent Notifications
              </h3>
              <button onClick={() => setActiveTab('notifications')} className="text-xs text-indigo-500 hover:underline">
                View All
              </button>
            </div>
            <div className="space-y-3">
              {FACULTY_NOTIFICATIONS.slice(0, 3).map((note) => (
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

        {/* Right Column: Opportunities, Research Grants & Collaborations */}
        <div className="lg:col-span-2 space-y-6">
          {/* Research & Consultancy Highlights */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-purple-500" /> Industry Research Grants & Consultancy
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">High-impact research problems looking for faculty leads</p>
              </div>
              <button
                onClick={() => setActiveTab('research')}
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
              >
                Explore All ({RESEARCH_OPPORTUNITIES.length}) <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-4">
              {RESEARCH_OPPORTUNITIES.slice(0, 2).map((res) => (
                <div key={res.id} className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60 hover:border-purple-500/40 transition-all space-y-3">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl p-2 rounded-xl bg-white dark:bg-slate-700 shadow-sm">{res.logo}</span>
                      <div>
                        <span className="text-xs font-semibold text-purple-600 dark:text-purple-400 uppercase tracking-wider">{res.organization}</span>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white">{res.title}</h3>
                      </div>
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 whitespace-nowrap">
                      {res.fundingStatus}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                    <strong className="font-semibold text-slate-700 dark:text-slate-200">Problem: </strong>
                    {res.problemStatement}
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/60 dark:border-slate-700/60">
                    <div className="flex flex-wrap gap-1.5">
                      {res.requiredExpertise.map((exp, idx) => (
                        <span key={idx} className="px-2 py-0.5 rounded text-[11px] bg-slate-200/70 dark:bg-slate-700 text-slate-700 dark:text-slate-300 font-medium">
                          {exp}
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                      <span>Duration: <strong>{res.duration}</strong></span>
                      <button
                        onClick={() => setActiveTab('research')}
                        className="px-3 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium transition-colors"
                      >
                        View Brief
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recommended Faculty Opportunities & Programs */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Briefcase className="w-5 h-5 text-indigo-500" /> Recommended Faculty Opportunities & FDPs
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Faculty development programs, industrial immersion & workshops</p>
              </div>
              <button
                onClick={() => setActiveTab('opportunities')}
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
              >
                View Catalog <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {FACULTY_OPPORTUNITIES.map((opp) => (
                <div key={opp.id} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/50 hover:border-indigo-500/40 transition-all flex flex-col justify-between space-y-3">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800">
                        {opp.category}
                      </span>
                      <span className="text-[11px] text-slate-400 font-medium">{opp.workMode}</span>
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white line-clamp-1">{opp.title}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">{opp.organization}</p>
                  </div>
                  <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between text-xs">
                    <span className="text-slate-500 dark:text-slate-400 font-medium">{opp.duration}</span>
                    <button
                      onClick={() => setActiveTab('opportunities')}
                      className="text-indigo-600 dark:text-indigo-400 font-bold hover:underline"
                    >
                      Apply Now →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Active Industry Collaborations & Upcoming Guest Lectures */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Active Industry Collaborations */}
            <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Handshake className="w-4 h-4 text-blue-500" /> Active Collaborations
                </h3>
                <button onClick={() => setActiveTab('collaboration')} className="text-xs text-indigo-500 hover:underline">
                  Manage
                </button>
              </div>
              <div className="space-y-3">
                {COLLABORATIONS.map((col) => (
                  <div key={col.id} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-700/50 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                        <span>{col.logo}</span> {col.partner}
                      </span>
                      <span className="text-[10px] font-semibold text-blue-600 dark:text-blue-400 px-2 py-0.5 rounded-full bg-blue-500/10">
                        {col.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{col.type}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Upcoming Guest Lectures */}
            <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-amber-500" /> Guest Lectures
                </h3>
                <button onClick={() => setActiveTab('guest-lectures')} className="text-xs text-indigo-500 hover:underline">
                  Schedule
                </button>
              </div>
              <div className="space-y-3">
                {GUEST_LECTURES.map((gl) => (
                  <div key={gl.id} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-700/50 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200 line-clamp-1">{gl.inviter}</span>
                      <span className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-400 px-2 py-0.5 rounded-full bg-indigo-500/10 whitespace-nowrap">
                        {gl.date}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 font-medium line-clamp-1">{gl.title}</p>
                    <span className="text-[10px] text-slate-400 block">{gl.stipend}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
