import React, { useEffect, useMemo, useState } from 'react';
import {
  Briefcase, FileText, Brain, ClipboardList, ChevronRight, CheckCircle2, Circle,
  Sparkles, User, AlertTriangle, Building2,
} from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { mergeStudentDisplay, studentFirstName } from '../../../utils/studentProfile';
import { getMyApplications } from '../../../services/applicationService';
import { getResume } from '../../../services/resumeService';
import { fetchSkillDashboard } from '../../../services/skillProfileService';
import useLiveOpportunities from '../../../hooks/useLiveOpportunities';

function StatTile({ icon: Icon, label, value, hint, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="glass-card p-5 rounded-2xl border border-slate-200 dark:border-white/10 text-left hover:border-blue-500/40 transition-all"
    >
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-subtext">{label}</p>
        <Icon className="w-4 h-4 text-blue-500" />
      </div>
      <p className="text-2xl font-bold text-heading mt-2">{value}</p>
      {hint && <p className="text-[11px] text-subtext mt-0.5">{hint}</p>}
    </button>
  );
}

function SectionCard({ title, action, onAction, children }) {
  return (
    <section className="glass-card p-5 rounded-2xl border border-slate-200 dark:border-white/10 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-heading">{title}</h3>
        {action && (
          <button type="button" onClick={onAction} className="text-xs font-semibold text-blue-600 dark:text-blue-300 flex items-center gap-0.5 hover:underline">
            {action} <ChevronRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
      {children}
    </section>
  );
}

/** The student's overview, built only from their own records and live postings. */
export default function DashboardHome({ setCurrentPage }) {
  const { user } = useAuth();
  const student = mergeStudentDisplay(user);
  const go = (page) => setCurrentPage?.(page);

  const [apps, setApps] = useState(null);
  const [resume, setResume] = useState(null);
  const [skills, setSkills] = useState(null);
  const { opportunities, loading: loadingJobs } = useLiveOpportunities();

  useEffect(() => {
    let cancelled = false;
    getMyApplications()
      .then((res) => { if (!cancelled) setApps(res.applications || []); })
      .catch(() => { if (!cancelled) setApps([]); });
    getResume()
      .then((res) => { if (!cancelled) setResume(res); })
      .catch(() => { if (!cancelled) setResume({ has_resume: false }); });
    fetchSkillDashboard(user?.id).then((res) => { if (!cancelled) setSkills(res); });
    return () => { cancelled = true; };
  }, [user?.id]);

  const submitted = useMemo(() => (apps || []).filter((a) => a.submitted || a.resume_filename), [apps]);
  const shortlisted = submitted.filter((a) => a.ai_shortlisted || ['Shortlisted', 'Interview', 'Selected', 'Placed'].includes(a.stage)).length;
  const appliedIds = new Set(submitted.map((a) => String(a.opportunity_id)));
  const hasResume = !!resume?.has_resume;
  const lastScore = skills?.last_assessment_score;
  const gaps = (skills?.skill_gaps || []).slice(0, 3);

  const recommended = useMemo(() => opportunities
    .filter((o) => !appliedIds.has(String(o.id)))
    .sort((a, b) => (b.matchPercentage ?? -1) - (a.matchPercentage ?? -1) || a.postedDaysAgo - b.postedDaysAgo)
    .slice(0, 4), [opportunities, apps]); // eslint-disable-line react-hooks/exhaustive-deps

  const steps = [
    { done: student.profileCompleteness >= 100, label: 'Complete your profile', page: 'profile', hint: `${student.profileCompleteness}% complete` },
    { done: student.skills.length > 0, label: 'Add your skills', page: 'skill-profile', hint: 'Used to match you with jobs' },
    { done: hasResume, label: 'Upload your resume', page: 'resume', hint: 'Get your ATS score' },
    { done: lastScore != null, label: 'Take the Skill Analyser', page: 'skill-assessment', hint: 'Verify your skills' },
    { done: submitted.length > 0, label: 'Apply to a job or internship', page: 'jobs', hint: `${opportunities.length} open now` },
  ];
  const doneCount = steps.filter((s) => s.done).length;

  const openOpportunity = (id) => {
    try { sessionStorage.setItem('hireme:open-opportunity', String(id)); } catch { /* storage blocked */ }
    go('jobs');
  };

  const loadingValue = (v) => (v === null || v === undefined ? '—' : v);

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div className="glass-card p-6 rounded-3xl border border-slate-200 dark:border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-2xl font-bold text-heading">Welcome back, {studentFirstName(user)}!</h2>
          <p className="text-sm text-subtext mt-1">
            {[student.degree, student.college].filter(Boolean).join(' · ') || 'Add your college and degree in My Profile.'}
          </p>
          {student.careerGoal && (
            <p className="text-xs text-blue-600 dark:text-blue-300 mt-1 font-semibold">Target role: {student.careerGoal}</p>
          )}
        </div>
        <div className="w-full md:w-64">
          <div className="flex justify-between text-xs mb-1">
            <span className="text-subtext">Profile completeness</span>
            <span className="font-bold text-heading">{student.profileCompleteness}%</span>
          </div>
          <div className="w-full h-2 bg-slate-200 dark:bg-white/10 rounded-full overflow-hidden">
            <div className="h-full bg-blue-500 rounded-full" style={{ width: `${student.profileCompleteness}%` }} />
          </div>
          {student.profileCompleteness < 100 && (
            <button type="button" onClick={() => go('profile')} className="mt-2 text-xs font-semibold text-blue-600 dark:text-blue-300 flex items-center gap-1 hover:underline">
              <User className="w-3.5 h-3.5" /> Finish your profile
            </button>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatTile
          icon={ClipboardList}
          label="Applications"
          value={loadingValue(apps && submitted.length)}
          hint={apps ? `${shortlisted} shortlisted` : ''}
          onClick={() => go('applications')}
        />
        <StatTile
          icon={Briefcase}
          label="Open opportunities"
          value={loadingJobs ? '—' : opportunities.length}
          hint="Posted by companies"
          onClick={() => go('jobs')}
        />
        <StatTile
          icon={FileText}
          label="Resume ATS score"
          value={resume === null ? '—' : hasResume ? `${resume.atsScore ?? 0}%` : 'No resume'}
          hint={hasResume ? resume.fileMeta?.name : 'Upload to get scored'}
          onClick={() => go('resume')}
        />
        <StatTile
          icon={Brain}
          label="Skill assessment"
          value={skills === null ? '—' : lastScore != null ? `${lastScore}%` : 'Not taken'}
          hint={skills?.last_assessment_at ? new Date(skills.last_assessment_at).toLocaleDateString() : 'Take the Skill Analyser'}
          onClick={() => go(lastScore != null ? 'skill-profile' : 'skill-assessment')}
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 space-y-6">
          {/* Recommended openings */}
          <SectionCard title="Openings for you" action="All jobs" onAction={() => go('jobs')}>
            {loadingJobs ? (
              <p className="text-xs text-subtext">Loading openings…</p>
            ) : recommended.length === 0 ? (
              <p className="text-xs text-subtext">
                {opportunities.length ? "You've applied to every open posting." : 'No companies have posted openings yet.'}
              </p>
            ) : (
              <ul className="divide-y divide-slate-200 dark:divide-white/10">
                {recommended.map((o) => (
                  <li key={o.id}>
                    <button type="button" onClick={() => openOpportunity(o.id)} className="w-full flex items-center justify-between gap-3 py-3 text-left group">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-white/5 flex items-center justify-center text-sm font-bold text-heading shrink-0">
                          {(o.company || '?').charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-heading truncate group-hover:text-blue-500">{o.title}</p>
                          <p className="text-[11px] text-subtext truncate flex items-center gap-1">
                            <Building2 className="w-3 h-3" /> {[o.company, o.type, o.location].filter(Boolean).join(' · ')}
                          </p>
                        </div>
                      </div>
                      {typeof o.matchPercentage === 'number' ? (
                        <span className="text-xs font-bold px-2 py-1 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-300 shrink-0 flex items-center gap-1">
                          <Sparkles className="w-3 h-3" /> {o.matchPercentage}%
                        </span>
                      ) : <ChevronRight className="w-4 h-4 text-subtext shrink-0" />}
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {!loadingJobs && opportunities.length > 0 && student.skills.length === 0 && (
              <p className="text-[11px] text-subtext">Add skills to your profile to see how well you match each opening.</p>
            )}
          </SectionCard>

          {/* Recent applications */}
          <SectionCard title="Recent applications" action="Track applications" onAction={() => go('applications')}>
            {apps === null ? (
              <p className="text-xs text-subtext">Loading…</p>
            ) : submitted.length === 0 ? (
              <p className="text-xs text-subtext">No applications yet.</p>
            ) : (
              <ul className="divide-y divide-slate-200 dark:divide-white/10">
                {submitted.slice(0, 4).map((a) => (
                  <li key={a.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-heading truncate">{a.job_title || 'Role'}</p>
                      <p className="text-[11px] text-subtext truncate">{[a.company, a.applied_date].filter(Boolean).join(' · ')}</p>
                    </div>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/5 text-heading shrink-0">
                      {a.stage === 'Visited' ? 'Started' : (a.stage || 'Started')}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>
        </div>

        <div className="space-y-6">
          {/* Getting started */}
          <SectionCard title={`Next steps (${doneCount}/${steps.length})`}>
            <ul className="space-y-2">
              {steps.map((s) => (
                <li key={s.label}>
                  <button
                    type="button"
                    onClick={() => go(s.page)}
                    className="w-full flex items-start gap-2.5 p-2 rounded-xl text-left hover:bg-slate-100 dark:hover:bg-white/5"
                  >
                    {s.done
                      ? <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                      : <Circle className="w-4 h-4 text-subtext mt-0.5 shrink-0" />}
                    <span className="min-w-0">
                      <span className={`block text-xs font-semibold ${s.done ? 'text-subtext line-through' : 'text-heading'}`}>{s.label}</span>
                      {!s.done && <span className="block text-[11px] text-subtext">{s.hint}</span>}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </SectionCard>

          {/* Skill gaps */}
          <SectionCard title="Top skill gaps" action={gaps.length ? 'Skill profile' : null} onAction={() => go('skill-profile')}>
            {gaps.length === 0 ? (
              <p className="text-xs text-subtext">
                {lastScore != null ? 'No gaps found in your last assessment.' : 'Take the Skill Analyser to find out which skills to work on.'}
              </p>
            ) : (
              <ul className="space-y-2">
                {gaps.map((g) => (
                  <li key={g.skill} className="flex items-center justify-between gap-2 text-xs">
                    <span className="flex items-center gap-1.5 text-heading font-semibold min-w-0">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      <span className="truncate">{g.skill}</span>
                    </span>
                    <span className="text-subtext shrink-0">{g.current}% / {g.required}%</span>
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
