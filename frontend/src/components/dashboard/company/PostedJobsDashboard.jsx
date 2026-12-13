import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Briefcase, Users, UserCheck, ChevronDown, ChevronUp, MapPin, Calendar,
  DollarSign, Layers, Search, Loader2, Eye, Sparkles, FileText, Plus, Download,
  RefreshCw, GraduationCap, Clock, AlertCircle, FileDown, Pencil, Lock, Unlock, Trash2,
} from 'lucide-react';
import {
  getMyPostings, normalizePostedJob, updateJob, deleteJob,
} from '../../../services/opportunityService';
import PostingEditor from './PostingEditor';
import {
  getCompanyApplications, mapApplicationToCandidate, downloadCandidateReportPdf, downloadApplicationResume,
} from '../../../services/applicationService';

const REFRESH_MS = 20000;

const STAGE_STYLES = {
  Applied: 'bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/20',
  Screening: 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20',
  Shortlisted: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20',
  'Assessment Passed': 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20',
  'Not Shortlisted': 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/20',
  Interview: 'bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/20',
  Selected: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20',
  Placed: 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20',
  Rejected: 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/20',
};

const TYPE_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'job', label: 'Full-time Jobs' },
  { id: 'internship', label: 'Internships' },
];

function jobKind(job) {
  const t = (job.opportunity_type || '').toLowerCase();
  if (t) return t;
  return /intern/i.test(job.classification || job.type || '') ? 'internship' : 'job';
}

function scoreTone(score) {
  if (score >= 65) return 'text-emerald-600 dark:text-emerald-400';
  if (score >= 50) return 'text-amber-600 dark:text-amber-400';
  return 'text-rose-600 dark:text-rose-400';
}

function initials(name = '') {
  return name.split(' ').filter(Boolean).slice(0, 2).map((n) => n[0]).join('').toUpperCase() || '?';
}

function CandidateCard({ app, onView, onDownloadPdf, onDownloadResume, busyKey, variant }) {
  const score = app.overall_score || 0;
  const completed = app.assessment_completed;
  const pdfBusy = busyKey === `pdf:${app.id}`;
  const resumeBusy = busyKey === `resume:${app.id}`;
  return (
    <li className="p-3 sm:p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-400/60 transition-colors">
      <div className="flex items-start gap-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-black text-white shrink-0 ${
          variant === 'shortlisted' ? 'bg-emerald-600' : 'bg-slate-700 dark:bg-slate-600'
        }`}
        >
          {initials(app.student_name)}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <p className="font-bold text-sm text-slate-900 dark:text-white truncate max-w-full">{app.student_name || 'Candidate'}</p>
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${STAGE_STYLES[app.stage] || STAGE_STYLES.Applied}`}>
              {app.stage}
            </span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{app.student_email}</p>
          <div className="flex flex-wrap gap-x-3 gap-y-1 mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
            {app.college && (
              <span className="flex items-center gap-1 min-w-0"><GraduationCap className="w-3 h-3 shrink-0" /> <span className="truncate">{app.college}</span></span>
            )}
            {app.applied_date && (
              <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {app.applied_date}</span>
            )}
          </div>
        </div>
        <div className="text-right shrink-0">
          {completed ? (
            <>
              <p className={`text-lg font-black leading-none ${scoreTone(score)}`}>{score}%</p>
              <p className="text-[9px] font-bold uppercase text-slate-400 mt-1">AI score</p>
            </>
          ) : (
            <span className="inline-block px-2 py-1 rounded-lg text-[10px] font-bold bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20">
              Assessment pending
            </span>
          )}
        </div>
      </div>

      {completed && app.section_scores && Object.keys(app.section_scores).length > 0 && (
        <div className="grid grid-cols-3 gap-2 mt-3">
          {[['mcq', 'Quiz'], ['coding', 'Coding'], ['interview', 'Interview']].map(([k, label]) => (
            <div key={k} className="px-2 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800/70 text-center">
              <p className={`text-xs font-black ${scoreTone(app.section_scores[k] ?? 0)}`}>{app.section_scores[k] ?? 0}%</p>
              <p className="text-[9px] uppercase font-bold text-slate-400">{label}</p>
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-wrap gap-2 mt-3">
        <button
          type="button"
          onClick={() => onView(app)}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold text-[11px] hover:opacity-90"
        >
          <Eye className="w-3.5 h-3.5" /> View
        </button>
        <button
          type="button"
          onClick={() => onDownloadPdf(app)}
          disabled={pdfBusy}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white font-bold text-[11px]"
          title="Download the AI candidate report as PDF"
        >
          {pdfBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
          Report PDF
        </button>
        {app.has_resume && (
          <button
            type="button"
            onClick={() => onDownloadResume(app)}
            disabled={resumeBusy}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-bold text-[11px] hover:border-blue-400 disabled:opacity-60"
          >
            {resumeBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileDown className="w-3.5 h-3.5" />}
            Resume
          </button>
        )}
      </div>
    </li>
  );
}

function CandidateColumn({ title, subtitle, icon: Icon, tone, items, emptyText, ...cardProps }) {
  return (
    <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-3 sm:p-4 flex flex-col min-w-0">
      <header className="flex items-start justify-between gap-2 mb-3">
        <div className="min-w-0">
          <h4 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Icon className={`w-4 h-4 ${tone}`} /> {title}
            <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200">
              {items.length}
            </span>
          </h4>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</p>
        </div>
      </header>
      {items.length === 0 ? (
        <div className="flex-1 p-6 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-center">
          <Icon className="w-7 h-7 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
          <p className="text-xs text-slate-500 dark:text-slate-400">{emptyText}</p>
        </div>
      ) : (
        <ul className="space-y-2.5 lg:max-h-[560px] lg:overflow-y-auto lg:pr-1">
          {items.map((app) => <CandidateCard key={app.id} app={app} {...cardProps} />)}
        </ul>
      )}
    </section>
  );
}

export default function PostedJobsDashboard({ setSelectedCandidate, setActiveTab }) {
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [expandedJobId, setExpandedJobId] = useState(null);
  const [showDetails, setShowDetails] = useState({});
  const [busyKey, setBusyKey] = useState('');
  const [actionError, setActionError] = useState('');
  const [notice, setNotice] = useState('');
  const [editing, setEditing] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const toggleStatus = async (job) => {
    const status = job.status === 'Closed' ? 'Active' : 'Closed';
    setActionError('');
    setBusyKey(`status:${job.id}`);
    try {
      const res = await updateJob(job.id, { status });
      setJobs((prev) => prev.map((j) => (j.id === job.id ? { ...j, status } : j)));
      setNotice(`"${job.title}" ${status === 'Closed' ? 'closed' : 're-opened'}${res.notified ? `; ${res.notified} applicant(s) notified` : ''}.`);
    } catch (err) {
      setActionError(err.message || 'Could not change the status.');
    } finally {
      setBusyKey('');
    }
  };

  const removeJob = async (job) => {
    setActionError('');
    setBusyKey(`delete:${job.id}`);
    try {
      const res = await deleteJob(job.id);
      setJobs((prev) => prev.filter((j) => j.id !== job.id));
      setNotice(res.notified
        ? `"${job.title}" removed. ${res.notified} applicant(s) notified; their reports stay in your pipeline.`
        : `"${job.title}" deleted.`);
    } catch (err) {
      setActionError(err.message || 'Could not delete the posting.');
    } finally {
      setBusyKey('');
      setConfirmDelete(null);
    }
  };

  const loadData = useCallback(async ({ silent = false } = {}) => {
    if (silent) setRefreshing(true);
    else setLoading(true);
    try {
      const [jobsRes, appsRes] = await Promise.all([getMyPostings(), getCompanyApplications()]);
      setJobs((jobsRes.opportunities || []).map(normalizePostedJob));
      setApplications(appsRes.applications || appsRes.candidates || []);
      setLoadError('');
    } catch (err) {
      setLoadError(err.message || 'Could not load your postings.');
      if (!silent) {
        setJobs([]);
        setApplications([]);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    // New applicants appear without a manual refresh.
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') loadData({ silent: true });
    }, REFRESH_MS);
    const onFocus = () => loadData({ silent: true });
    window.addEventListener('focus', onFocus);
    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', onFocus);
    };
  }, [loadData]);

  const appsByJob = useMemo(() => {
    const map = {};
    applications.forEach((app) => {
      if (!map[app.opportunity_id]) map[app.opportunity_id] = [];
      map[app.opportunity_id].push(app);
    });
    return map;
  }, [applications]);

  const isShortlisted = (a) => (a.ai_shortlisted ?? (a.eligible && a.assessment_completed)) && a.stage !== 'Rejected';

  const stats = useMemo(() => ({
    totalJobs: jobs.length,
    totalApplicants: applications.length,
    totalShortlisted: applications.filter(isShortlisted).length,
  }), [jobs, applications]);

  const filteredJobs = jobs.filter((job) => {
    const q = searchQuery.toLowerCase();
    const matchesQuery = (
      job.title?.toLowerCase().includes(q)
      || (job.description || '').toLowerCase().includes(q)
      || (job.category || '').toLowerCase().includes(q)
    );
    return matchesQuery && (typeFilter === 'all' || jobKind(job) === typeFilter);
  });

  const handleView = (app) => setSelectedCandidate?.(mapApplicationToCandidate(app));

  const handleDownloadPdf = async (app) => {
    setActionError('');
    setBusyKey(`pdf:${app.id}`);
    try {
      await downloadCandidateReportPdf(app.id, app.student_name);
    } catch (err) {
      setActionError(err.message || 'Could not download the report.');
    } finally {
      setBusyKey('');
    }
  };

  const handleDownloadResume = async (app) => {
    setActionError('');
    setBusyKey(`resume:${app.id}`);
    try {
      await downloadApplicationResume(app.id, app.resume_filename || 'resume.pdf');
    } catch (err) {
      setActionError(err.message || 'Could not download the resume.');
    } finally {
      setBusyKey('');
    }
  };

  const cardProps = {
    onView: handleView,
    onDownloadPdf: handleDownloadPdf,
    onDownloadResume: handleDownloadResume,
    busyKey,
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-20">
        <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
        <span className="ml-3 text-sm text-slate-500">Loading posted jobs and applicants...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 sm:space-y-8 animate-fadeIn max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 sm:p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <FileText className="w-6 h-6 sm:w-7 sm:h-7 text-blue-500 shrink-0" /> Jobs Posted
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Open a posting to see every applicant on one side and the AI-shortlisted candidates on the other, with downloadable PDF reports.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => loadData({ silent: true })}
            className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs hover:bg-slate-200 dark:hover:bg-slate-700 transition-all inline-flex items-center gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} /> Refresh
          </button>
          <button
            type="button"
            onClick={() => setActiveTab?.('opportunities')}
            className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-lg shadow-blue-600/20 transition-all flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Post New Job
          </button>
        </div>
      </div>

      {notice && (
        <div role="status" className="flex items-start justify-between gap-2 p-3 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-700 dark:text-blue-300 text-xs">
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice('')} className="font-bold shrink-0">Dismiss</button>
        </div>
      )}

      {(loadError || actionError) && (
        <div className="flex items-start gap-2 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-700 dark:text-rose-300 text-xs">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{actionError || loadError}</span>
        </div>
      )}

      <div className="grid grid-cols-3 gap-2 sm:gap-4">
        {[
          { label: 'Jobs Posted', value: stats.totalJobs, icon: Briefcase, color: 'bg-blue-600' },
          { label: 'Applicants', value: stats.totalApplicants, icon: Users, color: 'bg-rose-500' },
          { label: 'AI Shortlisted', value: stats.totalShortlisted, icon: UserCheck, color: 'bg-emerald-600' },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="p-3 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className={`inline-flex p-2 sm:p-2.5 rounded-xl ${stat.color} text-white mb-2 sm:mb-3`}>
                <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <p className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">{stat.value}</p>
              <p className="text-[10px] sm:text-xs font-medium text-slate-500 dark:text-slate-400 mt-0.5">{stat.label}</p>
            </div>
          );
        })}
      </div>

      <div className="p-3 sm:p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search posted jobs by title, category, or description..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
          />
        </div>
        <div className="flex gap-1.5 overflow-x-auto" role="tablist" aria-label="Opportunity type">
          {TYPE_FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={typeFilter === f.id}
              onClick={() => setTypeFilter(f.id)}
              className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                typeFilter === f.id
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                  : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {filteredJobs.length === 0 ? (
        <div className="p-8 sm:p-12 rounded-3xl bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 text-center space-y-4">
          <Briefcase className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto" />
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            {jobs.length ? 'No postings match your filters' : 'No jobs posted yet'}
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Post a full-time job or internship. Employees see it right away, upload their resume and take the AI assessment. Their reports show up here.
          </p>
          <button
            type="button"
            onClick={() => setActiveTab?.('opportunities')}
            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Post a Job
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredJobs.map((job) => {
            const jobApps = appsByJob[job.id] || [];
            const shortlisted = jobApps
              .filter(isShortlisted)
              .sort((a, b) => (b.overall_score || 0) - (a.overall_score || 0));
            const isExpanded = expandedJobId === job.id;
            const sr = job.skillRequirements || {};
            const kind = jobKind(job);

            return (
              <div
                key={job.id}
                className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setExpandedJobId((prev) => (prev === job.id ? null : job.id))}
                  aria-expanded={isExpanded}
                  className="w-full p-4 sm:p-6 text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-2 flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase border ${
                          kind === 'internship'
                            ? 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/20'
                            : 'bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/20'
                        }`}
                        >
                          {kind === 'internship' ? 'Internship' : (job.classification || 'Full-time Job')}
                        </span>
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${job.status === 'Closed'
                          ? 'bg-slate-500/10 text-slate-600 dark:text-slate-300 border-slate-500/20'
                          : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20'}`}>
                          {job.status || 'Active'}
                        </span>
                      </div>
                      <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white break-words">{job.title}</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                        {job.description || 'No description provided.'}
                      </p>
                      <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400">
                        <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {job.location} ({job.workMode})</span>
                        <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> Deadline: {job.deadline || 'Open'}</span>
                        {job.salary && <span className="flex items-center gap-1"><DollarSign className="w-3.5 h-3.5" /> {job.salary}</span>}
                      </div>
                    </div>

                    <div className="flex items-center justify-between md:justify-end gap-6 shrink-0">
                      <div className="text-center">
                        <p className="text-xl font-black text-slate-900 dark:text-white">{jobApps.length}</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase">Applicants</p>
                      </div>
                      <div className="text-center">
                        <p className="text-xl font-black text-emerald-600 dark:text-emerald-400">{shortlisted.length}</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase">AI Shortlisted</p>
                      </div>
                      {isExpanded
                        ? <ChevronUp className="w-5 h-5 text-slate-400" />
                        : <ChevronDown className="w-5 h-5 text-slate-400" />}
                    </div>
                  </div>
                </button>

                <div className="px-4 sm:px-6 pb-4 -mt-1 flex flex-wrap items-center gap-2" data-testid="posted-job-actions">
                  {confirmDelete === job.id ? (
                    <div className="w-full p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 space-y-2">
                      <p className="text-[11px] text-rose-700 dark:text-rose-300">
                        {jobApps.length
                          ? `Delete "${job.title}"? Employees stop seeing it, ${jobApps.length} applicant(s) are notified, and their reports stay in your pipeline.`
                          : `Delete "${job.title}" permanently?`}
                      </p>
                      <div className="flex gap-2">
                        <button type="button" onClick={() => removeJob(job)} disabled={busyKey === `delete:${job.id}`}
                          className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-[11px] font-bold flex items-center gap-1">
                          {busyKey === `delete:${job.id}` && <Loader2 className="w-3 h-3 animate-spin" />} Yes, delete
                        </button>
                        <button type="button" onClick={() => setConfirmDelete(null)}
                          className="px-3 py-1.5 rounded-lg text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800">
                          Keep it
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <button type="button" onClick={() => setEditing(job)} aria-label={`Edit ${job.title}`}
                        className="px-3 py-1.5 rounded-xl text-[11px] font-bold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-blue-400 hover:text-blue-600 flex items-center gap-1.5">
                        <Pencil className="w-3.5 h-3.5" /> Edit
                      </button>
                      <button type="button" onClick={() => toggleStatus(job)} disabled={busyKey === `status:${job.id}`}
                        className="px-3 py-1.5 rounded-xl text-[11px] font-bold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-amber-400 hover:text-amber-600 flex items-center gap-1.5">
                        {job.status === 'Closed' ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                        {job.status === 'Closed' ? 'Re-open' : 'Close'}
                      </button>
                      <button type="button" onClick={() => setConfirmDelete(job.id)} aria-label={`Delete ${job.title}`}
                        className="px-3 py-1.5 rounded-xl text-[11px] font-bold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-rose-400 hover:text-rose-600 flex items-center gap-1.5">
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </button>
                    </>
                  )}
                </div>

                {isExpanded && (
                  <div className="border-t border-slate-200 dark:border-slate-800 p-3 sm:p-6 space-y-5">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      <CandidateColumn
                        title="Applicants"
                        subtitle="Everyone who applied with a resume, newest first"
                        icon={Users}
                        tone="text-blue-500"
                        items={jobApps}
                        variant="all"
                        emptyText="No applications yet. Employees who upload a resume for this posting appear here."
                        {...cardProps}
                      />
                      <CandidateColumn
                        title="AI Shortlisted"
                        subtitle="Passed the AI assessment (≥ 65%), ranked by score"
                        icon={Sparkles}
                        tone="text-emerald-500"
                        items={shortlisted}
                        variant="shortlisted"
                        emptyText="No shortlisted candidates yet. Employees who score 65% or more on the AI assessment appear here."
                        {...cardProps}
                      />
                    </div>

                    <div className="rounded-2xl border border-slate-200 dark:border-slate-800">
                      <button
                        type="button"
                        onClick={() => setShowDetails((prev) => ({ ...prev, [job.id]: !prev[job.id] }))}
                        aria-expanded={Boolean(showDetails[job.id])}
                        className="w-full flex items-center justify-between px-4 py-3 text-xs font-bold text-slate-700 dark:text-slate-200"
                      >
                        <span className="flex items-center gap-2"><Layers className="w-4 h-4 text-blue-500" /> Job details & requirements</span>
                        {showDetails[job.id] ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </button>
                      {showDetails[job.id] && (
                        <div className="px-4 pb-4 grid grid-cols-1 lg:grid-cols-2 gap-5">
                          <div className="space-y-4">
                            <div>
                              <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Description</h4>
                              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap break-words">
                                {job.description || 'No description provided.'}
                              </p>
                            </div>
                            {Array.isArray(job.responsibilities) && job.responsibilities.length > 0 && (
                              <div>
                                <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Responsibilities</h4>
                                <ul className="space-y-1 text-sm text-slate-700 dark:text-slate-300">
                                  {job.responsibilities.map((r, i) => (
                                    <li key={i} className="flex gap-2"><span className="text-blue-500">•</span>{r}</li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </div>
                          <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-2 text-xs">
                              {[
                                ['Category', job.category || 'General'],
                                ['Experience', sr.experience || '0-2 Years'],
                                ['Work Mode', job.workMode],
                                ['Duration', job.duration || 'Full Time'],
                              ].map(([k, v]) => (
                                <div key={k} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                                  <p className="text-slate-400 font-bold uppercase text-[10px]">{k}</p>
                                  <p className="font-semibold text-slate-800 dark:text-slate-200 mt-1 break-words">{v}</p>
                                </div>
                              ))}
                            </div>
                            <div>
                              <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Required Skills</h4>
                              <div className="flex flex-wrap gap-1.5">
                                {(sr.mandatorySkills?.length ? sr.mandatorySkills : job.required_skills || []).map((sk, i) => (
                                  <span key={i} className="px-2 py-0.5 rounded-lg text-[10px] font-semibold bg-blue-500/10 text-blue-700 dark:text-blue-300 border border-blue-500/20">
                                    {sk}
                                  </span>
                                ))}
                              </div>
                            </div>
                            {sr.qualification && (
                              <div>
                                <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">Qualification</h4>
                                <p className="text-xs text-slate-600 dark:text-slate-400">{sr.qualification}</p>
                              </div>
                            )}
                          </div>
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
      {editing && (
        <PostingEditor
          job={editing}
          onClose={() => setEditing(null)}
          onSaved={(saved) => {
            if (saved) setJobs((prev) => prev.map((j) => (j.id === saved.id ? { ...j, ...normalizePostedJob(saved) } : j)));
          }}
        />
      )}
    </div>
  );
}
