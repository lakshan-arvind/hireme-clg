import React from 'react';
import {
  X, Building2, MapPin, Briefcase, Calendar, FileText, MessageSquare, Bell
} from 'lucide-react';
import ApplicationTimeline from './ApplicationTimeline';

const STATUS_STYLES = {
  Applied: 'bg-blue-500/15 text-blue-500 border-blue-500/20',
  'Under Review': 'bg-slate-500/15 text-slate-500 border-slate-500/20',
  Shortlisted: 'bg-amber-500/15 text-amber-600 border-amber-500/20',
  Interview: 'bg-purple-500/15 text-purple-500 border-purple-500/20',
  Selected: 'bg-emerald-500/15 text-emerald-500 border-emerald-500/20',
  Placed: 'bg-emerald-500/15 text-emerald-600 border-emerald-500/20',
  Completed: 'bg-cyan-500/15 text-cyan-500 border-cyan-500/20',
  Rejected: 'bg-red-500/15 text-red-500 border-red-500/20',
  Withdrawn: 'bg-slate-500/15 text-slate-400 border-slate-500/20',
};

export default function ApplicationDetailModal({ application, notifications, onClose }) {
  if (!application) return null;

  const relatedNotes = notifications.filter((n) =>
    n.category === 'Applications' || n.category === 'Interviews' ||
    n.message?.includes(application.company)
  ).slice(0, 3);

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div className="glass-card max-w-2xl w-full max-h-[90vh] overflow-y-auto rounded-3xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0E1322] p-6 space-y-5" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="text-3xl">{application.logo}</span>
            <div>
              <h2 className="text-lg font-black text-heading">{application.jobTitle}</h2>
              <p className="text-sm text-subtext">{application.company}</p>
              <div className="flex flex-wrap gap-2 mt-2">
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${STATUS_STYLES[application.status] || STATUS_STYLES.Applied}`}>
                  {application.status}
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/10 text-subtext">{application.opportunityType || application.type}</span>
                {application.matchScore && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-500 font-bold">{application.matchScore}% match</span>
                )}
              </div>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-white/10"><X className="w-5 h-5 text-subtext" /></button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-white/5"><Calendar className="w-3.5 h-3.5 text-subtext mb-1" /><p className="text-subtext">Applied</p><p className="font-semibold text-heading">{application.appliedDate}</p></div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-white/5"><MapPin className="w-3.5 h-3.5 text-subtext mb-1" /><p className="text-subtext">Location</p><p className="font-semibold text-heading">{application.location}</p></div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-white/5"><Briefcase className="w-3.5 h-3.5 text-subtext mb-1" /><p className="text-subtext">Work Mode</p><p className="font-semibold text-heading">{application.workMode}</p></div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-white/5"><Building2 className="w-3.5 h-3.5 text-subtext mb-1" /><p className="text-subtext">Eligibility</p><p className="font-semibold text-emerald-500">{application.eligibility}</p></div>
        </div>

        {application.skills?.length > 0 && (
          <div>
            <p className="text-xs font-bold text-subtext uppercase mb-2">Skills</p>
            <div className="flex flex-wrap gap-1">{application.skills.map((s) => <span key={s} className="px-2 py-0.5 rounded bg-blue-500/10 text-blue-500 text-[10px] font-semibold">{s}</span>)}</div>
          </div>
        )}

        {application.documentsSubmitted?.length > 0 && (
          <div>
            <p className="text-xs font-bold text-subtext uppercase mb-2 flex items-center gap-1"><FileText className="w-3.5 h-3.5" /> Documents Submitted</p>
            <ul className="space-y-1">{application.documentsSubmitted.map((d, i) => <li key={i} className="text-xs text-heading flex items-center gap-2"><FileText className="w-3 h-3 text-subtext" />{d}</li>)}</ul>
          </div>
        )}

        {application.interview && (
          <div className="p-4 rounded-xl bg-purple-500/10 border border-purple-500/20">
            <p className="text-xs font-bold text-purple-500 flex items-center gap-1 mb-2"><MessageSquare className="w-3.5 h-3.5" /> Interview Information</p>
            <p className="text-sm font-semibold text-heading">{application.interview.type} — {application.interview.date} at {application.interview.time}</p>
            <p className="text-xs text-subtext mt-0.5">{application.interview.format}</p>
          </div>
        )}

        <div>
          <p className="text-xs font-bold text-subtext uppercase mb-3">Application Timeline</p>
          <ApplicationTimeline timeline={application.timeline} currentStatus={application.status} />
        </div>

        {relatedNotes.length > 0 && (
          <div>
            <p className="text-xs font-bold text-subtext uppercase mb-2 flex items-center gap-1"><Bell className="w-3.5 h-3.5" /> Related Notifications</p>
            <div className="space-y-2">
              {relatedNotes.map((n) => (
                <div key={n.id} className="p-2.5 rounded-xl bg-slate-50 dark:bg-white/5 text-xs">
                  <p className="font-semibold text-heading">{n.title}</p>
                  <p className="text-subtext">{n.message}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {application.nextAction && (
          <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20 text-xs text-blue-500 font-semibold">
            Next: {application.nextAction}
          </div>
        )}
      </div>
    </div>
  );
}
