import React from 'react';
import {
  ShieldCheck, Award, Brain, Building2, GraduationCap, Briefcase,
  CheckCircle2, AlertCircle, Loader2, Inbox
} from 'lucide-react';

const VERIFICATION_STYLES = {
  'Self Declared': { bg: 'bg-slate-500/10', text: 'text-slate-500', border: 'border-slate-500/20', icon: AlertCircle },
  'Assessment Verified': { bg: 'bg-blue-500/10', text: 'text-blue-500', border: 'border-blue-500/20', icon: Brain },
  'Industry Verified': { bg: 'bg-purple-500/10', text: 'text-purple-500', border: 'border-purple-500/20', icon: Building2 },
  'Certification Verified': { bg: 'bg-emerald-500/10', text: 'text-emerald-500', border: 'border-emerald-500/20', icon: Award },
  'Mentor Verified': { bg: 'bg-amber-500/10', text: 'text-amber-500', border: 'border-amber-500/20', icon: GraduationCap },
};

export function VerifiedSkillBadge({ skill, verificationType, source, date, evidence, compact = false }) {
  const style = VERIFICATION_STYLES[verificationType] || VERIFICATION_STYLES['Self Declared'];
  const Icon = style.icon;

  if (compact) {
    return (
      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${style.bg} ${style.text} ${style.border}`}>
        <Icon className="w-3 h-3" /> {verificationType}
      </span>
    );
  }

  return (
    <div className={`p-4 rounded-2xl border ${style.bg} ${style.border} space-y-2`}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-bold text-heading text-sm">{skill}</p>
          <div className="flex items-center gap-1.5 mt-1">
            <Icon className={`w-3.5 h-3.5 ${style.text}`} />
            <span className={`text-xs font-bold ${style.text}`}>{verificationType}</span>
          </div>
        </div>
        <ShieldCheck className={`w-5 h-5 ${style.text} shrink-0`} />
      </div>
      {source && <p className="text-xs text-subtext"><span className="font-semibold">Source:</span> {source}</p>}
      {evidence && <p className="text-xs text-subtext"><span className="font-semibold">Evidence:</span> {evidence}</p>}
      {date && <p className="text-[10px] text-subtext/70">{date}</p>}
      {verificationType === 'Self Declared' && (
        <p className="text-[10px] text-amber-500 italic">Not independently verified — self-reported only.</p>
      )}
    </div>
  );
}

export function SectionCard({ title, icon: Icon, children, hidden }) {
  if (hidden) return null;
  return (
    <section className="glass-card p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-white/10 space-y-4">
      <h3 className="text-sm font-extrabold text-heading flex items-center gap-2 uppercase tracking-wider">
        {Icon && <Icon className="w-4 h-4 text-blue-500" />} {title}
      </h3>
      {children}
    </section>
  );
}

export function ProficiencyBar({ value, color = 'bg-blue-500' }) {
  return (
    <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-white/5 overflow-hidden">
      <div className={`h-full rounded-full ${color} transition-all`} style={{ width: `${value}%` }} />
    </div>
  );
}

export function EmptySection({ message }) {
  return (
    <div className="flex flex-col items-center py-8 text-center">
      <Inbox className="w-8 h-8 text-subtext/40 mb-2" />
      <p className="text-xs text-subtext">{message}</p>
    </div>
  );
}

export function LoadingSection() {
  return (
    <div className="flex items-center justify-center py-12">
      <Loader2 className="w-6 h-6 text-blue-500 animate-spin" />
    </div>
  );
}

export function StatusPill({ status, variant = 'default' }) {
  const colors = {
    Completed: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
    'In Progress': 'bg-blue-500/10 text-blue-500 border-blue-500/20',
    Applied: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
    Verified: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
    Private: 'bg-slate-500/10 text-slate-500 border-slate-500/20',
    shared: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
    institution: 'bg-purple-500/10 text-purple-500 border-purple-500/20',
    default: 'bg-slate-500/10 text-subtext border-slate-500/20',
  };
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${colors[status] || colors[variant] || colors.default}`}>
      {status === 'Verified' && <CheckCircle2 className="w-3 h-3" />}
      {status}
    </span>
  );
}

export const PORTFOLIO_SECTIONS = [
  { id: 'profile', label: 'Profile' },
  { id: 'skills', label: 'Skills' },
  { id: 'verified', label: 'Verified Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'certifications', label: 'Certifications' },
  { id: 'training', label: 'Training' },
  { id: 'achievements', label: 'Achievements' },
  { id: 'mentor', label: 'Mentor Feedback' },
  { id: 'assessments', label: 'Assessments' },
  { id: 'interviews', label: 'Interviews' },
];
