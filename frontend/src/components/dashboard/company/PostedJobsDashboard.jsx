import React, { useState, useEffect, useMemo } from 'react';
import {
  Briefcase, Users, UserCheck, ChevronDown, ChevronUp, MapPin, Calendar,
  DollarSign, Layers, Search, Loader2, Eye, Sparkles, FileText, Plus
} from 'lucide-react';
import { getMyPostings, normalizePostedJob } from '../../../services/opportunityService';
import { getCompanyApplications, mapApplicationToCandidate } from '../../../services/applicationService';
import { isMockMode } from '../../../services/apiClient';
import { POSTED_OPPORTUNITIES, CANDIDATES_PIPELINE } from '../../../data/companyMockData';

const STAGE_STYLES = {
  Applied: 'bg-blue-500/10 text-blue-600 border-blue-500/20',
  Screening: 'bg-purple-500/10 text-purple-600 border-purple-500/20',
  Shortlisted: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
  Interview: 'bg-cyan-500/10 text-cyan-600 border-cyan-500/20',
  Selected: 'bg-indigo-500/10 text-indigo-600 border-indigo-500/20',
  Placed: 'bg-amber-500/10 text-amber-600 border-amber-500/20',
  Rejected: 'bg-rose-500/10 text-rose-600 border-rose-500/20',
};

export default function PostedJobsDashboard({ setSelectedCandidate, setActiveTab }) {
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(!isMockMode());
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedJobId, setExpandedJobId] = useState(null);
  const [applicantFilters, setApplicantFilters] = useState({});

  const loadData = async () => {
    if (isMockMode()) {
      setJobs(POSTED_OPPORTUNITIES);
      setApplications(
        CANDIDATES_PIPELINE.map((c) => ({
          id: c.id,
          opportunity_id: POSTED_OPPORTUNITIES[0]?.id,
          student_name: c.name,
          student_email: c.email,
          college: c.location,
          degree: c.headline,
          job_title: c.appliedRole,
          stage: c.stage,
          overall_score: c.aiMatchScore,
          eligible: c.stage === 'Shortlisted',
          submitted: true,
          applied_date: '2026-09-01',
          performance_report: { overall_score: c.assessmentScore || c.aiMatchScore },
          skills: c.skills || [],
        }))
      );
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const [jobsRes, appsRes] = await Promise.all([getMyPostings(), getCompanyApplications()]);
      setJobs((jobsRes.opportunities || []).map(normalizePostedJob));
      setApplications(appsRes.applications || appsRes.candidates || []);
    } catch {
      setJobs([]);
      setApplications([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const appsByJob = useMemo(() => {
    const map = {};
    applications.forEach((app) => {
      const jobId = app.opportunity_id;
      if (!map[jobId]) map[jobId] = [];
      map[jobId].push(app);
    });
    return map;
  }, [applications]);

  const stats = useMemo(() => ({
    totalJobs: jobs.length,
    totalApplicants: applications.length,
    totalShortlisted: applications.filter((a) => a.stage === 'Shortlisted').length,
  }), [jobs, applications]);

  const filteredJobs = jobs.filter((job) => {
    const q = searchQuery.toLowerCase();
    return (
      job.title?.toLowerCase().includes(q) ||
      (job.description || '').toLowerCase().includes(q) ||
      (job.category || '').toLowerCase().includes(q)
    );
  });

  const toggleExpand = (jobId) => {
    setExpandedJobId((prev) => (prev === jobId ? null : jobId));
  };

  const getApplicantFilter = (jobId) => applicantFilters[jobId] || 'all';

  const setApplicantFilter = (jobId, filter) => {
    setApplicantFilters((prev) => ({ ...prev, [jobId]: filter }));
  };

  const getFilteredApplicants = (jobId) => {
    const list = appsByJob[jobId] || [];
    const filter = getApplicantFilter(jobId);
    if (filter === 'shortlisted') {
      return list.filter((a) => a.stage === 'Shortlisted');
    }
    if (filter === 'applied') {
      return list.filter((a) => a.stage === 'Applied' || a.stage === 'Screening');
    }
    return list;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-20">
        <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
        <span className="ml-3 text-sm text-slate-500">Loading posted jobs and applicants...</span>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fadeIn max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <FileText className="w-7 h-7 text-indigo-500" /> Jobs Posted
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            View all your posted opportunities, job details, applicants, and shortlisted candidates
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={loadData}
            className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs hover:bg-slate-200 dark:hover:bg-slate-700 transition-all"
          >
            Refresh
          </button>
          <button
            onClick={() => setActiveTab?.('opportunities')}
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 transition-all flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Post New Job
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Jobs Posted', value: stats.totalJobs, icon: Briefcase, color: 'from-blue-500 to-indigo-600' },
          { label: 'Total Applicants', value: stats.totalApplicants, icon: Users, color: 'from-purple-500 to-pink-600' },
          { label: 'Shortlisted', value: stats.totalShortlisted, icon: UserCheck, color: 'from-emerald-500 to-teal-600' },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className={`inline-flex p-2.5 rounded-xl bg-gradient-to-br ${stat.color} text-white mb-3`}>
                <Icon className="w-5 h-5" />
              </div>
              <p className="text-2xl font-black text-slate-900 dark:text-white">{stat.value}</p>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-0.5">{stat.label}</p>
            </div>
          );
        })}
      </div>

      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            placeholder="Search posted jobs by title, category, or description..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      {filteredJobs.length === 0 ? (
        <div className="p-12 rounded-3xl bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 text-center space-y-4">
          <Briefcase className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto" />
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">No jobs posted yet</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Create your first job opportunity to start receiving student applications and AI-shortlisted candidates.
          </p>
          <button
            onClick={() => setActiveTab?.('opportunities')}
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Post Your First Job
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredJobs.map((job) => {
            const jobApps = appsByJob[job.id] || [];
            const shortlisted = jobApps.filter((a) => a.stage === 'Shortlisted');
            const isExpanded = expandedJobId === job.id;
            const visibleApps = getFilteredApplicants(job.id);
            const sr = job.skillRequirements || {};

            return (
              <div
                key={job.id}
                className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden"
              >
                <button
                  onClick={() => toggleExpand(job.id)}
                  className="w-full p-6 text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-2 flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
                          {job.classification || job.type || 'Job'}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
                          {job.status || 'Active'}
                        </span>
                      </div>
                      <h3 className="text-lg font-black text-slate-900 dark:text-white">{job.title}</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                        {job.description || 'No description provided.'}
                      </p>
                      <div className="flex flex-wrap gap-3 text-[11px] text-slate-500 dark:text-slate-400">
                        <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {job.location} ({job.workMode})</span>
                        <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> Deadline: {job.deadline || 'Open'}</span>
                        {job.salary && <span className="flex items-center gap-1"><DollarSign className="w-3.5 h-3.5" /> {job.salary}</span>}
                      </div>
                    </div>

                    <div className="flex items-center gap-6 shrink-0">
                      <div className="text-center">
                        <p className="text-xl font-black text-slate-900 dark:text-white">{jobApps.length || job.applicantsCount || 0}</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase">Applicants</p>
                      </div>
                      <div className="text-center">
                        <p className="text-xl font-black text-emerald-600">{shortlisted.length}</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase">Shortlisted</p>
                      </div>
                      {isExpanded ? (
                        <ChevronUp className="w-5 h-5 text-slate-400" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-slate-400" />
                      )}
                    </div>
                  </div>
                </button>

                {isExpanded && (
                  <div className="border-t border-slate-200 dark:border-slate-800 p-6 space-y-6 bg-slate-50/50 dark:bg-slate-950/30">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <div>
                          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Job Description</h4>
                          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                            {job.description || 'No description provided.'}
                          </p>
                        </div>
                        {job.responsibilities?.length > 0 && (
                          <div>
                            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Responsibilities</h4>
                            <ul className="space-y-1 text-sm text-slate-700 dark:text-slate-300">
                              {(Array.isArray(job.responsibilities) ? job.responsibilities : []).map((r, i) => (
                                <li key={i} className="flex gap-2"><span className="text-indigo-500">•</span>{r}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>

                      <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-3 text-xs">
                          <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                            <p className="text-slate-400 font-bold uppercase text-[10px]">Category</p>
                            <p className="font-semibold text-slate-800 dark:text-slate-200 mt-1">{job.category || 'General'}</p>
                          </div>
                          <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                            <p className="text-slate-400 font-bold uppercase text-[10px]">Experience</p>
                            <p className="font-semibold text-slate-800 dark:text-slate-200 mt-1">{sr.experience || '0-2 Years'}</p>
                          </div>
                          <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                            <p className="text-slate-400 font-bold uppercase text-[10px]">Work Mode</p>
                            <p className="font-semibold text-slate-800 dark:text-slate-200 mt-1">{job.workMode}</p>
                          </div>
                          <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                            <p className="text-slate-400 font-bold uppercase text-[10px]">Duration</p>
                            <p className="font-semibold text-slate-800 dark:text-slate-200 mt-1">{job.duration || 'Full Time'}</p>
                          </div>
                        </div>

                        <div>
                          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1">
                            <Layers className="w-3.5 h-3.5" /> Required Skills
                          </h4>
                          <div className="flex flex-wrap gap-1.5">
                            {(sr.mandatorySkills || job.required_skills || []).map((sk, i) => (
                              <span key={i} className="px-2 py-0.5 rounded-lg text-[10px] font-semibold bg-indigo-500/10 text-indigo-600 border border-indigo-500/20">
                                {sk}
                              </span>
                            ))}
                          </div>
                        </div>

                        {sr.qualification && (
                          <div>
                            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Qualification</h4>
                            <p className="text-xs text-slate-600 dark:text-slate-400">{sr.qualification}</p>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <h4 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                          <Users className="w-4 h-4 text-indigo-500" />
                          Candidates ({jobApps.length})
                        </h4>
                        <div className="flex gap-2">
                          {[
                            { id: 'all', label: 'All' },
                            { id: 'shortlisted', label: 'Shortlisted' },
                            { id: 'applied', label: 'Applied' },
                          ].map((f) => (
                            <button
                              key={f.id}
                              onClick={() => setApplicantFilter(job.id, f.id)}
                              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all ${
                                getApplicantFilter(job.id) === f.id
                                  ? 'bg-indigo-600 text-white'
                                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700'
                              }`}
                            >
                              {f.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {visibleApps.length === 0 ? (
                        <div className="p-8 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-center">
                          <Users className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                          <p className="text-sm text-slate-500">
                            {getApplicantFilter(job.id) === 'shortlisted'
                              ? 'No shortlisted candidates yet. Students who pass the AI assessment (≥65%) will appear here.'
                              : 'No applications for this job yet.'}
                          </p>
                        </div>
                      ) : (
                        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
                          <table className="w-full text-xs">
                            <thead className="bg-slate-100 dark:bg-slate-800/80">
                              <tr>
                                <th className="text-left p-3 font-bold text-slate-500">Candidate</th>
                                <th className="text-left p-3 font-bold text-slate-500">College</th>
                                <th className="text-left p-3 font-bold text-slate-500">AI Score</th>
                                <th className="text-left p-3 font-bold text-slate-500">Stage</th>
                                <th className="text-left p-3 font-bold text-slate-500">Applied</th>
                                <th className="text-right p-3 font-bold text-slate-500">Action</th>
                              </tr>
                            </thead>
                            <tbody>
                              {visibleApps.map((app) => (
                                <tr key={app.id} className="border-t border-slate-200 dark:border-slate-800 hover:bg-white dark:hover:bg-slate-900/50">
                                  <td className="p-3">
                                    <p className="font-bold text-slate-900 dark:text-white">{app.student_name}</p>
                                    <p className="text-[10px] text-slate-400">{app.student_email}</p>
                                  </td>
                                  <td className="p-3 text-slate-600 dark:text-slate-400">{app.college || '—'}</td>
                                  <td className="p-3">
                                    <span className="inline-flex items-center gap-1 font-bold text-indigo-600 dark:text-indigo-400">
                                      <Sparkles className="w-3 h-3" />
                                      {app.overall_score || 0}%
                                    </span>
                                  </td>
                                  <td className="p-3">
                                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${STAGE_STYLES[app.stage] || STAGE_STYLES.Applied}`}>
                                      {app.stage}
                                    </span>
                                  </td>
                                  <td className="p-3 text-slate-500">{app.applied_date || '—'}</td>
                                  <td className="p-3 text-right">
                                    <button
                                      onClick={() => setSelectedCandidate?.(mapApplicationToCandidate(app))}
                                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[10px]"
                                    >
                                      <Eye className="w-3 h-3" /> View
                                    </button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
