import React from 'react';
import {
  Send, Trophy, Target, BookOpen, AlertTriangle, CheckCircle2, ChevronRight, Sparkles, ShieldAlert, TrendingUp,
} from 'lucide-react';
import {
  ScoreRing, PerformanceRadar, HorizontalBarChart,
} from './skillAssessment/AssessmentCharts';
import IntegrityCard from './skillAssessment/IntegrityCard';
import AiDisclaimer from './skillAssessment/AiDisclaimer';
import AiUsageLine from './skillAssessment/AiUsageLine';

const THRESHOLD = 65;

export default function JobAssessmentReportView({
  report,
  opportunity,
  onApply,
  onViewSkillGaps,
  onViewSkillProfile,
  applying,
  applyError,
}) {
  const sectionScores = report.section_scores || {};
  const eligible = report.eligible;
  const summary = report.ai_learning_summary || report.narrative || report.ai_narrative || report.performance_summary;
  const roadmap = report.learning_roadmap || [];
  const gaps = report.skill_gaps || [];

  const sectionBarItems = [
    { label: 'Technical quiz', value: sectionScores.mcq ?? 0, sub: 'Role fundamentals' },
    { label: 'Coding studio', value: sectionScores.coding ?? 0, sub: 'Problem solving' },
    { label: 'AI interview', value: sectionScores.interview ?? 0, sub: 'Communication depth' },
  ];

  const termination = report.termination;
  const improvementList = (report.improvements || [])
    .map((i) => (typeof i === 'string' ? i : i?.area || ''))
    .filter(Boolean)
    .slice(0, 8);

  return (
    <div className="space-y-6 max-h-[72vh] overflow-y-auto pr-1" data-testid="job-assessment-report">
      {termination && (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 md:p-5 space-y-3" data-testid="report-termination">
          <h4 className="text-sm font-extrabold text-rose-700 dark:text-rose-300 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4" /> Assessment ended early: not shortlisted
          </h4>
          <p className="text-sm text-heading">
            <strong>Reason:</strong> {termination.reason}
            {termination.step ? <span className="text-subtext"> (during the {termination.step} round)</span> : null}
          </p>
          {termination.violations?.length > 0 && (
            <ul className="text-xs text-subtext list-disc list-inside space-y-0.5">
              {termination.violations.map((v, i) => (
                <li key={i}>{v.label || v.type}{v.at ? ` · ${new Date(v.at).toLocaleTimeString()}` : ''}</li>
              ))}
            </ul>
          )}
          {termination.snapshots?.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {termination.snapshots.map((snap, i) => (
                <img
                  key={i}
                  src={snap.src || snap}
                  alt={`Proctoring ${snap.kind || 'camera'} snapshot ${i + 1}`}
                  className="w-full aspect-video object-cover rounded-lg border border-rose-500/30"
                />
              ))}
            </div>
          )}
        </div>
      )}
      {improvementList.length > 0 && (
        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 md:p-5 space-y-2" data-testid="report-improvements">
          <h4 className="text-sm font-extrabold text-heading flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-amber-500" /> Improvements to work on
          </h4>
          <ul className="text-xs text-heading list-disc list-inside space-y-1">
            {improvementList.map((t, i) => <li key={i}>{t}</li>)}
          </ul>
        </div>
      )}
      <div className={`relative overflow-hidden rounded-3xl border p-6 md:p-8 ${
        eligible ? 'border-emerald-500/30 bg-gradient-to-br from-emerald-600/15 to-cyan-600/10' : 'border-amber-500/30 bg-gradient-to-br from-amber-600/10 to-purple-600/10'
      }`}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
          <div className="flex justify-center">
            <ScoreRing score={report.overall_score} size={150} label="Role fit" />
          </div>
          <div className="lg:col-span-2 space-y-3">
            <div className="flex items-center gap-2">
              <Trophy className={`w-6 h-6 ${eligible ? 'text-emerald-400' : 'text-amber-400'}`} />
              <h3 className="text-xl font-extrabold text-heading">
                {opportunity?.title} @ {opportunity?.company}
              </h3>
            </div>
            <p className="text-sm font-semibold text-heading">
              {report.structured_insights?.readiness_level || report.recommendation}
            </p>
            <p className="text-xs text-subtext">
              Threshold: {report.eligibility_threshold || THRESHOLD}% ·{' '}
              {eligible ? 'You may proceed to apply.' : 'Improve gaps below and retry when ready.'}
            </p>
          </div>
        </div>
      </div>

      <IntegrityCard integrity={report.integrity} />
      <AiUsageLine usage={report.ai_usage} />
      <AiDisclaimer kind="report" />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card p-5 rounded-2xl border border-slate-200 dark:border-white/10 space-y-4">
          <h4 className="font-bold text-heading text-sm">Section breakdown</h4>
          <PerformanceRadar scores={sectionScores} />
          <HorizontalBarChart items={sectionBarItems} threshold={THRESHOLD} />
        </div>
        <div className="glass-card p-5 rounded-2xl border border-slate-200 dark:border-white/10 space-y-3">
          <h4 className="font-bold text-heading text-sm flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-purple-400" /> AI coach summary
          </h4>
          <div className="text-sm text-subtext leading-relaxed whitespace-pre-line max-h-48 overflow-y-auto">
            {summary}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="p-4 rounded-2xl bg-blue-500/10 border border-blue-500/20">
          <h4 className="text-xs font-bold text-blue-400 mb-2">What you did well</h4>
          <ul className="text-xs text-subtext space-y-1.5">
            {(report.strengths || []).map((s) => (
              <li key={s} className="flex gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" /> {s}
              </li>
            ))}
          </ul>
        </div>
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20">
          <h4 className="text-xs font-bold text-amber-400 mb-2">Where to improve</h4>
          <ul className="text-xs text-subtext space-y-1.5">
            {(report.improvements || []).map((s) => (
              <li key={s} className="flex gap-2">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" /> {s}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {roadmap.length > 0 && (
        <div className="glass-card p-5 rounded-2xl border border-purple-500/25 space-y-4">
          <h4 className="font-bold text-heading text-sm flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-purple-400" /> Your learning roadmap
          </h4>
          <p className="text-xs text-subtext">
            These items are synced to Skill Gaps and your Skill Profile after you finish.
          </p>
          <div className="space-y-2">
            {roadmap.map((item) => (
              <div
                key={item.skill}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10"
              >
                <div>
                  <p className="text-sm font-bold text-heading">{item.skill}</p>
                  <p className="text-[10px] text-subtext capitalize">{item.severity} · −{item.gap_points}% gap</p>
                </div>
                <p className="text-xs text-purple-300 max-w-md">{item.action}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {gaps.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {gaps.slice(0, 6).map((g) => (
            <span
              key={g.skill}
              className={`text-[10px] px-2.5 py-1 rounded-full border font-bold ${
                g.severity === 'critical'
                  ? 'bg-red-500/15 text-red-400 border-red-500/30'
                  : g.severity === 'moderate'
                    ? 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                    : 'bg-slate-500/15 text-subtext border-slate-500/30'
              }`}
            >
              {g.skill} (−{g.gap}%)
            </span>
          ))}
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={onViewSkillGaps}
          className="px-4 py-2.5 rounded-xl bg-amber-600 text-white text-xs font-bold flex items-center gap-2"
        >
          <Target className="w-4 h-4" /> Open Skill Gaps
        </button>
        <button
          type="button"
          onClick={onViewSkillProfile}
          className="px-4 py-2.5 rounded-xl border border-cyan-500/40 text-cyan-300 text-xs font-bold flex items-center gap-2"
        >
          View Skill Profile <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {applyError && (
        <p className="text-xs text-red-400">{applyError}</p>
      )}

      {eligible && !onApply ? null : eligible ? (
        <button
          type="button"
          onClick={onApply}
          disabled={applying}
          className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-black text-sm flex items-center justify-center gap-2 disabled:opacity-60"
        >
          <Send className="w-4 h-4" />
          {applying ? 'Submitting application…' : `Apply to ${opportunity?.company}`}
        </button>
      ) : (
        <p className="text-center text-xs text-amber-600 dark:text-amber-400 font-semibold">
          {report.termination
            ? 'This attempt ended early, so it was not shortlisted. Work on the improvements above before applying again.'
            : `Score below ${report.eligibility_threshold || THRESHOLD}%: use the roadmap above, then retake the assessment.`}
        </p>
      )}
    </div>
  );
}
