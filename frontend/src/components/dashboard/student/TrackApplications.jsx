import React, { useCallback, useEffect, useState } from 'react';
import {
  FileText, Download, Eye, Loader2, ShieldAlert, CheckCircle2, Clock, X, RefreshCw, XCircle,
  ChevronDown, Briefcase, Trophy,
} from 'lucide-react';
import { getMyApplications, downloadCandidateReportPdf } from '../../../services/applicationService';
import { isMockMode } from '../../../services/apiClient';
import JobAssessmentReportView from './JobAssessmentReportView';

// The hiring path an application moves along (the employer sets the later stages).
const PIPELINE = ['Applied', 'Assessment', 'Shortlisted', 'Interview', 'Selected'];
const REJECTED = new Set(['Rejected', 'Not Shortlisted', 'Failed']);

function pipelineIndex(app) {
  const stage = app.stage || 'Applied';
  if (stage === 'Placed' || stage === 'Selected') return 4;
  if (stage === 'Interview') return 3;
  if (stage === 'Shortlisted' || app.ai_shortlisted) return 2;
  if (app.assessment_completed || ['Attended', 'Assessment Passed', 'Screening', 'Failed'].includes(stage)) return 1;
  return 0;
}

function statusOf(app) {
  const stage = app.stage || '';
  if (app.terminated) return { label: 'Assessment ended early', tone: 'rose', Icon: ShieldAlert };
  if (stage === 'Placed' || stage === 'Selected') return { label: stage, tone: 'emerald', Icon: Trophy };
  if (stage === 'Rejected') return { label: 'Not selected', tone: 'rose', Icon: XCircle };
  if (stage === 'Interview') return { label: 'Interview', tone: 'blue', Icon: Briefcase };
  if (!app.assessment_completed) return { label: 'Assessment pending', tone: 'amber', Icon: Clock };
  if (stage === 'Screening') return { label: 'Passed · under review', tone: 'blue', Icon: Clock };
  if (app.ai_shortlisted) return { label: 'Shortlisted', tone: 'emerald', Icon: CheckCircle2 };
  return { label: 'Not shortlisted', tone: 'rose', Icon: XCircle };
}

function StageTrack({ app }) {
  const current = pipelineIndex(app);
  const stopped = app.terminated || REJECTED.has(app.stage) || (app.assessment_completed && !app.ai_shortlisted && current < 2);
  return (
    <ol className="flex items-center gap-1" aria-label="Application progress">
      {PIPELINE.map((label, i) => {
        const done = i <= current;
        const tone = !done ? 'bg-slate-200 dark:bg-white/10' : stopped && i === current ? 'bg-rose-500' : 'bg-blue-500';
        return (
          <li key={label} className="flex-1 min-w-0" title={label}>
            <div className={`h-1.5 rounded-full ${tone}`} />
            <p className={`mt-1 text-[9px] font-semibold truncate ${done ? 'text-heading' : 'text-subtext'}`}>{label}</p>
          </li>
        );
      })}
    </ol>
  );
}

const TONES = {
  rose: 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/25',
  amber: 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/25',
  emerald: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25',
  blue: 'bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/25',
};

/**
 * Track Applications: every job/internship the student applied to, where it stands in
 * the hiring process (updated live by the employer), and the AI assessment report.
 */
export default function TrackApplications({ setCurrentPage }) {
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(!isMockMode());
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');
  const [viewing, setViewing] = useState(null);
  const [expanded, setExpanded] = useState('');

  const load = useCallback(async () => {
    if (isMockMode()) return;
    setLoading(true);
    try {
      const res = await getMyApplications();
      setApps((res.applications || []).filter((a) => a.resume_filename || a.assessment_completed || a.submitted));
      setError('');
    } catch (err) {
      setError(err.message || 'Could not load your applications.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  if (isMockMode()) return null;

  const counts = {
    total: apps.length,
    shortlisted: apps.filter((a) => pipelineIndex(a) >= 2 && !REJECTED.has(a.stage)).length,
    interview: apps.filter((a) => a.stage === 'Interview').length,
    offers: apps.filter((a) => a.stage === 'Selected' || a.stage === 'Placed').length,
  };

  const download = async (app) => {
    setBusy(app.id);
    setError('');
    try {
      await downloadCandidateReportPdf(app.id, app.student_name || 'my_report');
    } catch (err) {
      setError(err.message || 'Download failed');
    } finally {
      setBusy('');
    }
  };

  return (
    <div className="space-y-6">
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {[
        { label: 'Applications', value: counts.total },
        { label: 'Shortlisted', value: counts.shortlisted },
        { label: 'Interviews', value: counts.interview },
        { label: 'Offers', value: counts.offers },
      ].map((c) => (
        <div key={c.label} className="glass-card p-4 rounded-2xl border border-slate-200 dark:border-white/10">
          <p className="text-2xl font-bold text-heading">{loading && !apps.length ? '—' : c.value}</p>
          <p className="text-xs text-subtext">{c.label}</p>
        </div>
      ))}
    </div>
    <section className="glass-card p-4 md:p-6 rounded-3xl border border-slate-200 dark:border-white/10 space-y-4" data-testid="my-application-reports">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-lg font-extrabold text-heading flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-500 shrink-0" /> My Applications
          </h2>
          <p className="text-xs text-subtext">Where each application stands, the employer's updates, and your AI assessment report.</p>
        </div>
        <button
          type="button"
          onClick={load}
          className="p-2 rounded-xl bg-slate-200/70 dark:bg-white/10 text-subtext hover:text-heading shrink-0"
          aria-label="Refresh applications"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {error && <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>}

      {loading && apps.length === 0 ? (
        <div className="flex items-center gap-2 text-xs text-subtext"><Loader2 className="w-4 h-4 animate-spin" /> Loading…</div>
      ) : apps.length === 0 ? (
        <div className="text-center py-8 space-y-3">
          <p className="text-xs text-subtext">You haven't applied to anything yet.</p>
          <button
            type="button"
            onClick={() => setCurrentPage?.('jobs')}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold"
          >
            Browse jobs & internships
          </button>
        </div>
      ) : (
        <ul className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {apps.map((app) => {
            const st = statusOf(app);
            return (
              <li key={app.id} className="p-4 rounded-2xl border border-slate-200 dark:border-white/10 bg-white/60 dark:bg-white/[0.03] space-y-2" data-testid="my-application">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-heading break-words">{app.job_title || 'Role'}</p>
                    <p className="text-xs text-subtext">
                      {app.company}
                      {' · '}
                      {app.opportunity_type === 'internship' ? 'Internship' : 'Full-time Job'}
                      {app.applied_date ? ` · ${app.applied_date}` : ''}
                    </p>
                  </div>
                  {app.assessment_completed && (
                    <p className="text-lg font-black text-heading shrink-0">{app.overall_score || 0}%</p>
                  )}
                </div>
                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${TONES[st.tone]}`}>
                  <st.Icon className="w-3 h-3" /> {st.label}
                </span>
                <StageTrack app={app} />
                {(app.timeline || []).length > 0 && (
                  <div>
                    <button
                      type="button"
                      onClick={() => setExpanded(expanded === app.id ? '' : app.id)}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-subtext hover:text-heading"
                      aria-expanded={expanded === app.id}
                    >
                      <ChevronDown className={`w-3.5 h-3.5 transition-transform ${expanded === app.id ? 'rotate-180' : ''}`} />
                      Updates ({app.timeline.length})
                    </button>
                    {expanded === app.id && (
                      <ol className="mt-2 space-y-1.5 border-l border-slate-200 dark:border-white/10 pl-3">
                        {[...app.timeline].reverse().map((t, i) => (
                          <li key={`${t.date}-${i}`} className="text-[11px]">
                            <span className="font-bold text-heading">{t.status}</span>
                            {t.date && <span className="text-subtext"> · {t.date}</span>}
                            {t.note && <p className="text-subtext">{t.note}</p>}
                          </li>
                        ))}
                      </ol>
                    )}
                  </div>
                )}
                {app.termination?.reason && (
                  <p className="text-xs text-rose-700 dark:text-rose-300"><strong>Reason:</strong> {app.termination.reason}</p>
                )}
                {app.assessment_completed && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setViewing(app)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-[11px] font-bold"
                    >
                      <Eye className="w-3.5 h-3.5" /> View report
                    </button>
                    <button
                      type="button"
                      onClick={() => download(app)}
                      disabled={busy === app.id}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white text-[11px] font-bold"
                    >
                      {busy === app.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
                      Report PDF
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {viewing && (
        <div
          className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center sm:p-4 bg-slate-950/70 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Assessment report"
          onClick={(e) => { if (e.target === e.currentTarget) setViewing(null); }}
        >
          <div className="w-full max-w-5xl bg-[rgb(var(--surface-page))] rounded-t-3xl sm:rounded-3xl p-4 md:p-6 relative max-h-[92vh] overflow-hidden">
            <button
              type="button"
              onClick={() => setViewing(null)}
              aria-label="Close report"
              className="absolute right-3 top-3 z-10 p-2 rounded-full bg-slate-200/80 dark:bg-white/10 text-subtext hover:text-heading"
            >
              <X className="w-5 h-5" />
            </button>
            <JobAssessmentReportView
              report={{ ...(viewing.performance_report || {}), termination: viewing.termination || viewing.performance_report?.termination }}
              opportunity={{ title: viewing.job_title, company: viewing.company }}
            />
          </div>
        </div>
      )}
    </section>
    </div>
  );
}
