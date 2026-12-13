import React, { useState } from 'react';
import {
  X, GraduationCap, Award, FileText, MapPin, Code2, Briefcase, Mail, Phone, Download, Loader2,
  ShieldAlert, TrendingUp,
} from 'lucide-react';
import InterviewTranscript from '../../interview/InterviewTranscript';
import CandidateEvidence from './CandidateEvidence';
import { downloadCandidateReportPdf, downloadApplicationResume } from '../../../services/applicationService';
import { isMockMode } from '../../../services/apiClient';

export default function CandidateDetailModal({ candidate, onClose, onUpdateStage }) {
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [zoom, setZoom] = useState(null);
  if (!candidate) return null;

  const appId = candidate.application_id || candidate.id;
  const canDownload = !isMockMode() && Boolean(candidate.application_id);
  const perf = candidate.performance_report || {};
  const termination = candidate.termination || perf.termination || null;
  // Photos with what was violated; older records only have the termination snapshots (objects or strings).
  const evidence = candidate.evidence?.length ? candidate.evidence
    : (termination?.snapshots || []).map((sn) => (typeof sn === 'string' ? { src: sn } : sn))
      .filter((sn) => sn?.src)
      .map((sn) => ({ ...sn, label: termination.reason || 'Rule broken', outcome: 'Ended the test', camera: sn.kind }));
  const improvements = (perf.improvements || []).map((i) => (typeof i === 'string' ? i : i.area || '')).filter(Boolean);

  const runDownload = async (kind) => {
    setError('');
    setBusy(kind);
    try {
      if (kind === 'pdf') await downloadCandidateReportPdf(appId, candidate.name);
      else await downloadApplicationResume(appId, candidate.resume_filename || 'resume.pdf');
    } catch (err) {
      setError(err.message || 'Download failed');
    } finally {
      setBusy('');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn"
      role="dialog"
      aria-modal="true"
      aria-label={`${candidate.name} profile`}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="w-full max-w-4xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-t-3xl sm:rounded-3xl p-4 sm:p-6 shadow-2xl space-y-6 relative max-h-[92vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-3 top-3 sm:right-5 sm:top-5 p-2 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Profile summary header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-6">
          <div className="flex items-center gap-4 min-w-0 pr-8 sm:pr-0">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600 to-emerald-500 flex items-center justify-center text-white font-extrabold text-xl shadow-lg shrink-0">
              {candidate.name.split(' ').filter(Boolean).slice(0, 2).map((n) => n[0]).join('').toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-black text-slate-900 dark:text-white break-words">{candidate.name}</h2>
                {candidate.assessment_completed && (
                  <span className="px-3 py-0.5 rounded-full text-xs font-extrabold bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                    {candidate.aiMatchScore}% AI score
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 font-medium mt-0.5">{candidate.headline || candidate.appliedRole}</p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400 mt-1">
                <span className="flex items-center gap-1 break-all"><Mail className="w-3.5 h-3.5 shrink-0" /> {candidate.email}</span>
                {candidate.phone && <span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5" /> {candidate.phone}</span>}
                {candidate.location && <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {candidate.location}</span>}
              </div>
            </div>
          </div>

          <div className="flex flex-col items-start sm:items-end gap-2 shrink-0">
            <span className="text-xs text-slate-400 font-medium">Stage: <strong className="text-blue-600 dark:text-blue-400">{candidate.stage}</strong></span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => runDownload('pdf')}
                disabled={!canDownload || busy === 'pdf'}
                title={canDownload ? 'Download the AI candidate report (PDF)' : 'Available for real applications'}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-bold text-xs shadow-md shadow-blue-600/20 flex items-center gap-1.5"
              >
                {busy === 'pdf' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />} Report PDF
              </button>
              {candidate.has_resume && (
                <button
                  type="button"
                  onClick={() => runDownload('resume')}
                  disabled={!canDownload || busy === 'resume'}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-50 text-slate-800 dark:text-slate-100 font-bold text-xs flex items-center gap-1.5"
                >
                  {busy === 'resume' ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />} Resume
                </button>
              )}
            </div>
            {error && <p className="text-[11px] text-rose-600 dark:text-rose-400">{error}</p>}
          </div>
        </div>

        {/* Ended early by proctoring */}
        {termination && (
          <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 space-y-3" data-testid="candidate-termination">
            <h3 className="text-sm font-black text-rose-700 dark:text-rose-300 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4" /> Assessment ended early
            </h3>
            <p className="text-xs text-slate-700 dark:text-slate-200">
              <strong>Reason:</strong> {termination.reason}
              {termination.step ? ` (during the ${termination.step} round)` : ''}
            </p>
            {termination.violations?.length > 0 && (
              <ul className="text-[11px] text-slate-600 dark:text-slate-300 list-disc list-inside space-y-0.5">
                {termination.violations.slice(0, 8).map((v, i) => (
                  <li key={i}>{v.label || v.type}{v.at ? ` · ${new Date(v.at).toLocaleTimeString()}` : ''}</li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* Photo evidence: what rule was broken, when, and what happened */}
        {evidence.length > 0 && (
          <div className="p-4 rounded-2xl bg-rose-500/5 border border-rose-500/30 space-y-3" data-testid="candidate-evidence-photos">
            <h3 className="text-sm font-black text-rose-700 dark:text-rose-300 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4" /> Proctoring evidence ({evidence.length} photo{evidence.length === 1 ? '' : 's'})
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {evidence.map((e, i) => (
                <figure key={`${e.at}-${i}`} className="rounded-xl overflow-hidden border border-rose-500/30 bg-white dark:bg-slate-900">
                  <button type="button" onClick={() => setZoom(e)} className="block w-full" aria-label={`Enlarge photo: ${e.label}`}>
                    <img src={e.src} alt={`Evidence: ${e.label}`} className="w-full aspect-video object-cover bg-slate-900" />
                  </button>
                  <figcaption className="p-2 space-y-0.5">
                    <p className="text-xs font-bold text-slate-900 dark:text-white">{e.label}</p>
                    <p className="text-[10px] text-slate-500">
                      {e.at ? new Date(e.at).toLocaleString() : 'Time not recorded'} · {e.camera === 'screen' ? 'Screen' : 'Camera'} ·{' '}
                      <span className={e.outcome === 'Ended the test' ? 'text-rose-600 font-semibold' : 'text-amber-600 font-semibold'}>{e.outcome}</span>
                    </p>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        )}

        {zoom && (
          <div className="fixed inset-0 z-[60] bg-black/85 flex items-center justify-center p-4" role="dialog" aria-modal="true"
            aria-label="Evidence photo" onClick={() => setZoom(null)}>
            <figure className="max-w-4xl w-full space-y-2" onClick={(ev) => ev.stopPropagation()}>
              <img src={zoom.src} alt={`Evidence: ${zoom.label}`} className="w-full max-h-[80vh] object-contain rounded-xl" />
              <figcaption className="text-center text-sm text-white">
                {zoom.label}{zoom.at ? ` · ${new Date(zoom.at).toLocaleString()}` : ''} · {zoom.outcome}
              </figcaption>
              <button type="button" onClick={() => setZoom(null)} className="mx-auto block px-4 py-2 rounded-xl bg-white text-slate-900 text-xs font-bold">Close</button>
            </figure>
          </div>
        )}

        {/* AI readiness & scores */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl bg-blue-50/60 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800/60 text-center">
            <span className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase">Assessment Score</span>
            <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">{candidate.assessmentScore ?? candidate.aiMatchScore ?? 0}%</p>
          </div>
          <div className="p-4 rounded-2xl bg-rose-50/60 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-800/60 text-center">
            <span className="text-xs font-bold text-rose-600 dark:text-rose-400 uppercase">AI Interview Score</span>
            <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">{candidate.aiInterviewScore ?? 0}%</p>
          </div>
          <div className="p-4 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/60 text-center">
            <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase">Resume Match</span>
            <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">
              {typeof candidate.resume_match?.score === 'number' ? `${candidate.resume_match.score}%` : '—'}
            </p>
          </div>
        </div>

        <CandidateEvidence candidate={candidate} />

        {improvements.length > 0 && (
          <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-2">
            <h3 className="font-bold text-slate-900 dark:text-white text-sm flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-amber-500" /> Areas to improve
            </h3>
            <ul className="text-xs text-slate-700 dark:text-slate-300 list-disc list-inside space-y-1">
              {improvements.slice(0, 6).map((t, i) => <li key={i}>{t}</li>)}
            </ul>
          </div>
        )}

        {/* The candidate's interview with Aria, from the job assessment studio */}
        {perf.details?.interview?.some((t) => t.answer) && (
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
            <InterviewTranscript items={perf.details.interview} candidateName={candidate.name} />
          </div>
        )}

        {/* Education & experience */}
        <div className="space-y-4 text-xs text-slate-700 dark:text-slate-300">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-2">
            <h3 className="font-bold text-slate-900 dark:text-white text-sm flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-blue-500" /> Education & Academic Record
            </h3>
            <p className="font-medium text-slate-800 dark:text-slate-200">{candidate.education || 'Not provided'}</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-2">
            <h3 className="font-bold text-slate-900 dark:text-white text-sm flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-blue-500" /> Industry Experience & Internships
            </h3>
            <p className="font-medium text-slate-800 dark:text-slate-200">{candidate.experience || 'As per resume'}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-2">
              <h4 className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-1.5">
                <Code2 className="w-4 h-4 text-emerald-500" /> Skills
              </h4>
              <ul className="list-disc list-inside space-y-1 font-medium">
                {(candidate.projects || []).map((p, i) => <li key={i}>{p}</li>)}
                {(!candidate.projects || candidate.projects.length === 0) && (
                  <li className="text-slate-400">Skills listed in application profile</li>
                )}
              </ul>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-2">
              <h4 className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-1.5">
                <Award className="w-4 h-4 text-amber-500" /> Certifications & Honors
              </h4>
              <ul className="list-disc list-inside space-y-1 font-medium">
                {(candidate.certifications || []).map((c, i) => <li key={i}>{c}</li>)}
                {(!candidate.certifications || candidate.certifications.length === 0) && (
                  <li className="text-slate-400">None listed</li>
                )}
              </ul>
            </div>
          </div>
        </div>

        {/* Recruitment stage controls */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-500 w-full sm:w-auto">Move Candidate:</span>
            {['Screening', 'Shortlisted', 'Interview', 'Selected', 'Rejected'].map((stg) => (
              <button
                key={stg}
                type="button"
                onClick={() => {
                  onUpdateStage(candidate.id, stg);
                  onClose();
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  candidate.stage === stg
                    ? (stg === 'Rejected' ? 'bg-rose-600 text-white shadow-md' : 'bg-blue-600 text-white shadow-md')
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                }`}
              >
                {stg}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Close Profile
          </button>
        </div>
      </div>
    </div>
  );
}
