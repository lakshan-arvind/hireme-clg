import React from 'react';
import {
  CheckCircle2, TrendingUp, Building2, Target, Briefcase, ChevronRight, Award, BarChart3,
  BookOpen, ExternalLink, BarChart2
} from 'lucide-react';
import {
  ScoreRing, PerformanceRadar, HorizontalBarChart, ImprovementGapChart, CompanyMatchChart
} from './AssessmentCharts';
import IntegrityCard from './IntegrityCard';
import InterviewCoverageCard from './InterviewCoverageCard';
import CommunicationCoaching from './CommunicationCoaching';
import AiDisclaimer from './AiDisclaimer';
import AiUsageLine from './AiUsageLine';

const THRESHOLD = 65;

export default function AssessmentReportView({ report, setCurrentPage }) {
  const sectionScores = report.section_scores || report.performance_report?.section_scores || {};
  const eligible = report.eligible_companies || report.matched_jobs || [];
  const stretch = report.companies_unlock_with_improvement || [];
  const improvements = report.improvement_areas_for_opportunities || [];

  const sectionBarItems = [
    { label: 'Technical knowledge', value: sectionScores.mcq ?? 0, sub: 'MCQ & fundamentals' },
    { label: 'Coding & sandbox', value: sectionScores.coding ?? 0, sub: 'Hidden tests + static analysis' },
    { label: 'AI interview', value: sectionScores.interview ?? 0, sub: 'Communication & depth' },
  ];

  const stretchPreview = stretch.slice(0, 4).map((j) => ({
    label: `${j.company} (${j.title})`,
    value: j.match_score ?? 0,
    sub: 'Skill fit — blocked by performance gaps',
  }));

  return (
    <div className="space-y-6">
      {/* Hero dashboard */}
      <div className="relative overflow-hidden rounded-3xl border border-blue-500/25 bg-gradient-to-br from-blue-600/15 via-purple-600/10 to-cyan-600/15 p-6 md:p-8">
        <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
        <div className="relative grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
          <div className="flex justify-center lg:justify-start">
            <ScoreRing score={report.overall_score} size={160} label="Overall score" />
          </div>
          <div className="lg:col-span-2 space-y-3">
            <div className="flex items-center gap-2">
              <Award className="w-6 h-6 text-blue-400" />
              <h3 className="text-xl md:text-2xl font-extrabold text-heading">Performance intelligence report</h3>
            </div>
            <p className="text-sm font-semibold text-blue-400">
              {report.performance_report?.verdict || report.structured_insights?.readiness_level}
            </p>
            <p className="text-sm text-subtext leading-relaxed line-clamp-6 md:line-clamp-none">{report.narrative}</p>
            {report.narrative_source && (
              <p data-testid="narrative-source" className="text-[10px] text-subtext">
                {report.narrative_source === 'ai'
                  ? 'Summary written by AI from your results (1 AI call); scores and findings computed without AI'
                  : 'Summary and findings computed from your results without AI'}
              </p>
            )}
            <div className="flex flex-wrap gap-2 pt-1">
              <span className="text-xs px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30">
                {eligible.length} companies unlocked
              </span>
              <span className="text-xs px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                {stretch.length} roles after improvement
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Section performance */}
        <div className="glass-card p-6 rounded-2xl border border-slate-200 dark:border-white/10 space-y-4">
          <h4 className="font-bold text-heading flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-purple-400" /> Skill dimension map
          </h4>
          <PerformanceRadar scores={sectionScores} />
          <HorizontalBarChart items={sectionBarItems} threshold={THRESHOLD} />
        </div>

        {/* Strengths */}
        <div className="glass-card p-6 rounded-2xl border border-slate-200 dark:border-white/10 space-y-4">
          <h4 className="font-bold text-heading flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-emerald-400" /> Highlights & evidence
          </h4>
          {report.strengths?.length > 0 && (
            <ul className="space-y-2">
              {report.strengths.map((s) => (
                <li key={s} className="flex gap-2 text-sm text-subtext">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                  {s}
                </li>
              ))}
            </ul>
          )}
          {report.evidence && (
            <div className="rounded-xl bg-slate-100 dark:bg-white/5 p-3 max-h-40 overflow-y-auto text-[11px] text-subtext space-y-1">
              {[...(report.evidence.mcq || []).slice(0, 4), ...(report.evidence.coding || []).slice(0, 3)].map((e) => (
                <p key={e} className="border-l-2 border-purple-500/40 pl-2">{e}</p>
              ))}
            </div>
          )}
          <p className="text-[11px] text-amber-300/90 italic border-t border-white/10 pt-3">{report.human_decision_note}</p>
        </div>
      </div>

      {(report.skill_results?.length > 0 || report.structured_insights?.top_3_actions?.length > 0) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {report.skill_results?.length > 0 && (
            <div data-testid="skill-results" className="glass-card p-6 rounded-2xl border border-slate-200 dark:border-white/10 space-y-3">
              <h4 className="font-bold text-heading flex items-center gap-2">
                <Target className="w-5 h-5 text-purple-400" /> Quiz results by skill
              </h4>
              {report.skill_results.map((r) => (
                <div key={r.skill} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-heading">{r.skill}{r.difficulty ? <span className="text-subtext font-normal"> · {r.difficulty}</span> : null}</span>
                    <span className="text-subtext">{r.correct}/{r.total} correct</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                    <div className={`h-full ${r.percent >= 70 ? 'bg-emerald-500' : r.percent >= 50 ? 'bg-amber-500' : 'bg-red-500'}`} style={{ width: `${r.percent}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}
          {report.structured_insights?.top_3_actions?.length > 0 && (
            <div data-testid="next-steps" className="glass-card p-6 rounded-2xl border border-slate-200 dark:border-white/10 space-y-3">
              <h4 className="font-bold text-heading flex items-center gap-2">
                <ChevronRight className="w-5 h-5 text-blue-400" /> Your next steps
              </h4>
              <ol className="space-y-2">
                {report.structured_insights.top_3_actions.map((a, i) => (
                  <li key={a} className="flex gap-2 text-sm text-subtext">
                    <span className="w-5 h-5 rounded-full bg-blue-500/15 text-blue-500 text-[11px] font-bold flex items-center justify-center flex-shrink-0">{i + 1}</span>
                    {a}
                  </li>
                ))}
              </ol>
              {report.improvements?.length > 0 && (
                <ul className="pt-2 border-t border-slate-200 dark:border-white/10 space-y-1">
                  {report.improvements.slice(0, 4).map((s) => (
                    <li key={s} className="text-[11px] text-subtext">• {s}</li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      )}

      <InterviewCoverageCard coverage={report.interview_coverage} />
      <CommunicationCoaching coaching={report.coaching} />
      <IntegrityCard integrity={report.integrity} />
      <AiUsageLine usage={report.ai_usage} />
      <AiDisclaimer kind="report" />

      {/* Company match charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card p-6 rounded-2xl border border-blue-500/25 space-y-4">
          <h4 className="font-bold text-heading flex items-center gap-2">
            <Building2 className="w-5 h-5 text-blue-400" />
            Company performance match
          </h4>
          <p className="text-xs text-subtext">
            Purple = your assessment score. Cyan = combined readiness for each role (skills + performance).
          </p>
          <CompanyMatchChart companies={eligible} assessmentOverall={report.overall_score} />
        </div>

        <div className="glass-card p-6 rounded-2xl border border-slate-200 dark:border-white/10 space-y-4">
          <h4 className="font-bold text-heading text-sm">Eligible roles snapshot</h4>
          {eligible.length === 0 ? (
            <p className="text-sm text-subtext">Raise overall score above {THRESHOLD}% to see bars here.</p>
          ) : (
            <HorizontalBarChart
              items={eligible.slice(0, 6).map((j) => ({
                label: j.company,
                value: j.readiness_score ?? j.match_score,
                sub: j.title,
              }))}
              threshold={THRESHOLD}
            />
          )}
          {stretchPreview.length > 0 && (
            <>
              <h4 className="font-bold text-heading text-sm pt-2 border-t border-white/10">Near-match roles (need upskilling)</h4>
              <HorizontalBarChart items={stretchPreview} threshold={0} />
            </>
          )}
        </div>
      </div>

      {/* Recommended courses (Coursera / Udemy / etc.) */}
      {(report.course_recommendations?.length > 0 || report.skill_gaps?.length > 0) && (
        <div className="glass-card p-6 rounded-2xl border border-purple-500/25 space-y-5">
          <h4 className="font-bold text-heading flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-purple-400" />
            Recommended courses to close skill gaps
          </h4>
          <p className="text-xs text-subtext">
            Picked from Coursera, Udemy, edX, and freeCodeCamp based on your assessment gaps.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(report.course_recommendations || []).map((block) => (
              <div key={block.gap_skill} className="p-4 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 space-y-3">
                <p className="text-sm font-bold text-heading">{block.gap_skill}</p>
                {(block.courses || []).map((c) => (
                  <a
                    key={c.id}
                    href={c.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-start gap-3 p-3 rounded-xl bg-purple-500/10 border border-purple-500/20 hover:border-purple-400 transition-colors"
                  >
                    <span className="text-xl">{c.platform === 'Udemy' ? '🟣' : '🎓'}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-heading">{c.title}</p>
                      <p className="text-[10px] text-subtext">{c.platform} · {c.duration}</p>
                    </div>
                    <ExternalLink className="w-4 h-4 text-purple-400 flex-shrink-0" />
                  </a>
                ))}
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => setCurrentPage && setCurrentPage('skill-gaps')}
              className="px-5 py-2.5 rounded-xl bg-amber-600 text-white text-sm font-bold flex items-center gap-2"
            >
              <Target className="w-4 h-4" /> Boost via Skill Gaps path
            </button>
            <button
              type="button"
              onClick={() => setCurrentPage && setCurrentPage('skill-profile')}
              className="px-5 py-2.5 rounded-xl border border-cyan-500/40 text-cyan-300 text-sm font-bold flex items-center gap-2"
            >
              <BarChart2 className="w-4 h-4" /> View updated skill profile
            </button>
          </div>
        </div>
      )}

      {/* Improvement gap */}
      <div className="glass-card p-6 rounded-2xl border border-amber-500/25 space-y-5">
        <h4 className="font-bold text-heading flex items-center gap-2">
          <Target className="w-5 h-5 text-amber-400" />
          Improvement gaps — path to more companies
        </h4>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <ImprovementGapChart areas={improvements} />
          <div className="space-y-3">
            {improvements.map((area, i) => (
              <div key={`${area.area}-${i}`} className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs space-y-2">
                <p className="font-bold text-heading">{area.area}</p>
                <p className="text-amber-200/90">{area.impact}</p>
                <ul className="list-disc list-inside text-subtext space-y-0.5">
                  {(area.recommended_actions || []).slice(0, 2).map((a) => <li key={a}>{a}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {stretch.length > 0 && (
          <div className="pt-4 border-t border-slate-200 dark:border-white/10 space-y-2">
            <p className="text-xs font-bold text-heading flex items-center gap-1">
              <Briefcase className="w-3.5 h-3.5" /> Unlock these companies next
            </p>
            <div className="grid sm:grid-cols-2 gap-2">
              {stretch.slice(0, 4).map((job) => (
                <div key={job.job_id} className="p-3 rounded-xl bg-slate-100 dark:bg-white/5 text-xs">
                  <p className="font-semibold text-heading">{job.company}</p>
                  <p className="text-subtext truncate">{job.title}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={() => setCurrentPage && setCurrentPage('jobs')}
          className="text-sm text-blue-500 font-semibold hover:underline flex items-center gap-1"
        >
          Explore all job opportunities <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
