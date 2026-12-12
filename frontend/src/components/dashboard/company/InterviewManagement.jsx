import React, { useState } from 'react';
import { Calendar, Video, X, CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import { PageHeader, LoadingState, EmptyState, ErrorNote, StageBadge, ScorePill, Avatar } from './HiringUI';

const lastEntry = (cand, status) => [...(cand.timeline || [])].reverse().find((t) => t.status === status);

const inputCls = 'w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white';

/**
 * Interviews: invite shortlisted applicants and record the outcome. Each step is saved
 * as a stage change with a note, so the student is notified and sees the details
 * (date, time, link) in Track Applications.
 */
export default function InterviewManagement({ hiring, setSelectedCandidate }) {
  const { candidates, loading, error, refresh, moveStage } = hiring;
  const [scheduling, setScheduling] = useState(null);
  const [deciding, setDeciding] = useState(null);
  const [form, setForm] = useState({ date: '', time: '', mode: 'Online', link: '', interviewer: '' });
  const [decision, setDecision] = useState({ outcome: 'Selected', notes: '' });
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState('');

  const ready = candidates.filter((c) => c.stage === 'Shortlisted' || (c.ai_shortlisted && ['Applied', 'Screening', 'Assessment Passed'].includes(c.stage)));
  const interviewing = candidates.filter((c) => c.stage === 'Interview');

  const openSchedule = (c) => {
    setForm({ date: '', time: '', mode: 'Online', link: '', interviewer: '' });
    setActionError('');
    setScheduling(c);
  };

  const submitSchedule = async (e) => {
    e.preventDefault();
    setSaving(true);
    setActionError('');
    const parts = [
      `Interview scheduled for ${form.date} at ${form.time}`,
      form.mode,
      form.link && `Link/venue: ${form.link}`,
      form.interviewer && `Interviewer: ${form.interviewer}`,
    ].filter(Boolean);
    try {
      await moveStage(scheduling.id, 'Interview', parts.join(' · '));
      setScheduling(null);
    } catch (err) {
      setActionError(err.message || 'Could not schedule the interview');
    } finally {
      setSaving(false);
    }
  };

  const submitDecision = async (e) => {
    e.preventDefault();
    setSaving(true);
    setActionError('');
    const note = `Interview outcome: ${decision.outcome === 'Selected' ? 'selected' : 'not selected'}${decision.notes ? ` · ${decision.notes}` : ''}`;
    try {
      await moveStage(deciding.id, decision.outcome, note);
      setDeciding(null);
    } catch (err) {
      setActionError(err.message || 'Could not save the decision');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingState label="Loading interviews…" />;

  return (
    <div className="space-y-6 max-w-[1400px] mx-auto">
      <PageHeader
        icon={Calendar}
        title="Interviews"
        subtitle="Invite shortlisted applicants and record outcomes. Students are notified of every step."
        onRefresh={refresh}
      />
      <ErrorNote error={error || (!scheduling && !deciding ? actionError : '')} onRetry={error ? refresh : undefined} />

      <section className="space-y-3">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white">Scheduled interviews ({interviewing.length})</h2>
        {interviewing.length === 0 ? (
          <EmptyState icon={Video} title="No interviews scheduled">Invite a shortlisted applicant below.</EmptyState>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {interviewing.map((c) => {
              const entry = lastEntry(c, 'Interview');
              return (
                <div key={c.id} className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <Avatar name={c.name} />
                      <div className="min-w-0">
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">{c.name}</h3>
                        <p className="text-[11px] text-slate-500 truncate">{c.appliedRole}</p>
                      </div>
                    </div>
                    <ScorePill candidate={c} />
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                    {entry?.note || 'Interview stage (no details recorded).'}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={() => { setDecision({ outcome: 'Selected', notes: '' }); setActionError(''); setDeciding(c); }} className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-bold">
                      Record outcome
                    </button>
                    <button type="button" onClick={() => openSchedule(c)} className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-bold">
                      Reschedule
                    </button>
                    <button type="button" onClick={() => setSelectedCandidate(c)} className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-bold">
                      Details
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white">Ready to interview ({ready.length})</h2>
        {ready.length === 0 ? (
          <EmptyState icon={Calendar} title="Nobody waiting">Shortlisted applicants (by you or the AI assessment) appear here.</EmptyState>
        ) : (
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
            {ready.map((c) => (
              <div key={c.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar name={c.name} />
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{c.name}</p>
                    <p className="text-[11px] text-slate-500 truncate">{c.appliedRole}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <ScorePill candidate={c} />
                  <StageBadge stage={c.stage} />
                  <button type="button" onClick={() => openSchedule(c)} className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-bold">
                    Schedule interview
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {scheduling && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Schedule interview">
          <form onSubmit={submitSchedule} className="w-full max-w-md p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Schedule interview · {scheduling.name}</h2>
              <button type="button" onClick={() => setScheduling(null)} aria-label="Close"><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <label className="text-[11px] font-semibold text-slate-500 space-y-1">Date
                <input type="date" required value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className={inputCls} />
              </label>
              <label className="text-[11px] font-semibold text-slate-500 space-y-1">Time
                <input type="time" required value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} className={inputCls} />
              </label>
            </div>
            <label className="block text-[11px] font-semibold text-slate-500 space-y-1">Mode
              <select value={form.mode} onChange={(e) => setForm({ ...form, mode: e.target.value })} className={inputCls}>
                <option>Online</option>
                <option>In person</option>
                <option>Phone</option>
              </select>
            </label>
            <label className="block text-[11px] font-semibold text-slate-500 space-y-1">Meeting link or venue
              <input type="text" value={form.link} onChange={(e) => setForm({ ...form, link: e.target.value })} className={inputCls} />
            </label>
            <label className="block text-[11px] font-semibold text-slate-500 space-y-1">Interviewer (optional)
              <input type="text" value={form.interviewer} onChange={(e) => setForm({ ...form, interviewer: e.target.value })} className={inputCls} />
            </label>
            {actionError && <p className="text-xs text-rose-600">{actionError}</p>}
            <button type="submit" disabled={saving} className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white text-xs font-bold flex items-center justify-center gap-2">
              {saving && <Loader2 className="w-4 h-4 animate-spin" />} Send invitation
            </button>
          </form>
        </div>
      )}

      {deciding && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Record interview outcome">
          <form onSubmit={submitDecision} className="w-full max-w-md p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Interview outcome · {deciding.name}</h2>
              <button type="button" onClick={() => setDeciding(null)} aria-label="Close"><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {[['Selected', CheckCircle2, 'Select'], ['Rejected', XCircle, 'Reject']].map(([value, Icon, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setDecision({ ...decision, outcome: value })}
                  aria-pressed={decision.outcome === value}
                  className={`py-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 ${
                    decision.outcome === value
                      ? value === 'Selected' ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300' : 'bg-rose-500/15 border-rose-500/40 text-rose-700 dark:text-rose-300'
                      : 'border-slate-200 dark:border-slate-700 text-slate-500'
                  }`}
                >
                  <Icon className="w-4 h-4" /> {label}
                </button>
              ))}
            </div>
            <label className="block text-[11px] font-semibold text-slate-500 space-y-1">Feedback for the candidate (optional)
              <textarea rows={3} value={decision.notes} onChange={(e) => setDecision({ ...decision, notes: e.target.value })} className={inputCls} />
            </label>
            {actionError && <p className="text-xs text-rose-600">{actionError}</p>}
            <button type="submit" disabled={saving} className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white text-xs font-bold flex items-center justify-center gap-2">
              {saving && <Loader2 className="w-4 h-4 animate-spin" />} Save outcome
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
