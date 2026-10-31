import React from 'react';
import {
  Award, Brain, CheckCircle2, AlertTriangle, ArrowRight, BookOpen, TrendingUp,
  BarChart3, Sparkles, X, ShieldAlert, ShieldCheck, Download, RefreshCw, Target
} from 'lucide-react';
import InterviewTranscript from '../../interview/InterviewTranscript';

export default function AIInterviewReport({ evaluation, onClose, setCurrentPage }) {
  const data = evaluation || {
    candidateName: 'Rahul Sharma',
    company: 'Google India',
    role: 'AI / ML Engineer',
    evaluatedAt: 'Just now',
    overallScore: 78,
    isReady: false,
    verdictTitle: 'Not Yet Ready for Google AI/ML Engineer Role',
    verdictExplanation: 'You demonstrated exceptional strength in Python and Communication. However, Google requires a minimum 80% threshold in System Design & Scalability (currently 55%) to clear the candidate evaluation bar.',
    scoreBreakdown: {
      technicalKnowledge: 82,
      problemSolving: 78,
      communication: 90,
      domainKnowledge: 65,
      behavioralSTAR: 85,
      roleReadiness: 72
    },
    keyStrengths: [
      'Exceptional Python & FastAPI backend engineering concepts (92% Score)',
      'Clear, structured communication with natural articulation',
      'Strong adherence to STAR methodology in behavioral scenarios',
      'Solid PyTorch model training & evaluation pipeline understanding'
    ],
    areasForImprovement: [
      'System Design & Microservices Scalability — Delta: -25% below Google threshold',
      'AWS / Cloud Architecture — Delta: -12% below role requirement',
      'Distributed Caching & Redis failover mechanisms'
    ],
    skillMatrixComparison: [
      { skill: 'Python & FastAPI', current: 92, required: 85, status: 'Exceeds' },
      { skill: 'PyTorch & ML Models', current: 78, required: 80, status: 'Near Match' },
      { skill: 'System Design', current: 55, required: 80, status: 'Critical Gap', impact: 'Blocks 68% of Google technical rounds' },
      { skill: 'Cloud Architecture (AWS)', current: 58, required: 70, status: 'Moderate Gap', impact: 'Required for cloud model deployment' },
      { skill: 'Communication & STAR', current: 90, required: 75, status: 'Exceeds' }
    ]
  };

  const handleImproveSkills = () => {
    if (setCurrentPage) {
      setCurrentPage('skill-gaps');
    } else if (onClose) {
      onClose();
    }
  };

  return (
    <div className="glass-card p-6 md:p-8 rounded-3xl border border-slate-200 dark:border-white/10 space-y-6 max-w-4xl mx-auto shadow-2xl bg-white/95 dark:bg-[#0B0F19]/95 backdrop-blur-2xl text-heading">
      {/* Top Bar Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-white/10 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-purple-500/10 text-purple-400 border border-purple-500/20">
              AI Evaluation Report
            </span>
            <span className="text-xs text-subtext font-mono">• Evaluated {data.evaluatedAt}</span>
          </div>
          <h2 className="text-xl font-black text-heading mt-1">
            Candidate Performance & Eligibility Report
          </h2>
          <p className="text-xs text-subtext mt-0.5">
            Target Role: <strong className="text-blue-500">{data.role}</strong> @ {data.company}
          </p>
        </div>

        {onClose && (
          <button onClick={onClose} className="p-2 rounded-xl bg-slate-200/50 dark:bg-white/10 text-subtext hover:text-heading self-start sm:self-auto">
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* OVERALL SCORE & CONSTRUCTIVE DECISION BANNER */}
      <div className={`p-6 rounded-3xl border space-y-4 ${
        data.isReady
          ? 'bg-gradient-to-r from-blue-500/10 via-cyan-500/10 to-blue-500/10 border-blue-500/30'
          : 'bg-gradient-to-r from-amber-500/10 via-rose-500/10 to-purple-500/10 border-amber-500/30'
      }`}>
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-20 h-20 rounded-full bg-slate-900 border-2 border-amber-400/50 flex flex-col items-center justify-center text-center p-2 flex-shrink-0 shadow-lg">
              <span className="text-2xl font-black text-amber-400 leading-none">{data.overallScore}%</span>
              <span className="text-[9px] font-bold text-subtext uppercase mt-0.5">Overall</span>
            </div>

            <div>
              <div className="flex items-center gap-2">
                {data.isReady ? (
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/30 flex items-center gap-1">
                    <ShieldCheck className="w-4 h-4" /> Ready for Interview Drive
                  </span>
                ) : (
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center gap-1">
                    <ShieldAlert className="w-4 h-4" /> Constructive Feedback — 2 Skill Bridges Needed
                  </span>
                )}
              </div>
              <h3 className="text-lg font-extrabold text-heading mt-2">{data.verdictTitle}</h3>
              <p className="text-xs text-subtext leading-relaxed mt-1 max-w-2xl">{data.verdictExplanation}</p>
            </div>
          </div>

          <button
            onClick={handleImproveSkills}
            className="w-full md:w-auto px-6 py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white font-extrabold text-xs transition-all shadow-lg shadow-blue-500/25 flex items-center justify-center gap-2 flex-shrink-0"
          >
            <BookOpen className="w-4 h-4" /> Improve My Skills <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* MULTI-DIMENSIONAL COMPETENCY BREAKDOWN */}
      <div className="glass-card p-6 rounded-2xl border border-slate-200 dark:border-white/10 space-y-4">
        <h3 className="text-xs font-bold text-subtext uppercase tracking-widest flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-blue-500" /> Multi-Dimensional Evaluation Breakdown
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {[
            { label: 'Technical Knowledge', score: data.scoreBreakdown.technicalKnowledge, color: 'from-blue-500 to-cyan-500' },
            { label: 'Problem Solving & Logic', score: data.scoreBreakdown.problemSolving, color: 'from-purple-500 to-indigo-500' },
            { label: 'Communication Clarity', score: data.scoreBreakdown.communication, color: 'from-emerald-500 to-teal-500' },
            { label: 'Domain Architecture', score: data.scoreBreakdown.domainKnowledge, color: 'from-amber-500 to-orange-500' },
            { label: 'Behavioral STAR Method', score: data.scoreBreakdown.behavioralSTAR, color: 'from-pink-500 to-rose-500' },
            { label: 'Role Readiness', score: data.scoreBreakdown.roleReadiness, color: 'from-cyan-500 to-blue-600' },
          ].map((item, i) => (
            <div key={i} className="p-3.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-subtext truncate">{item.label}</span>
                <span className="font-black text-heading">{item.score}%</span>
              </div>
              <div className="w-full bg-slate-200 dark:bg-white/10 h-2 rounded-full overflow-hidden">
                <div className={`bg-gradient-to-r ${item.color} h-full rounded-full`} style={{ width: `${item.score}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* STRENGTHS VS WEAKNESSES MATRIX */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {/* Key Strengths */}
        <div className="glass-card p-5 rounded-2xl border border-slate-200 dark:border-white/10 space-y-3">
          <h3 className="text-xs font-bold text-blue-400 uppercase tracking-widest flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" /> Demonstrated Strengths
          </h3>
          <ul className="space-y-2 text-xs text-subtext">
            {data.keyStrengths.map((str, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="text-blue-400 font-bold">•</span>
                <span>{str}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Improvement Areas */}
        <div className="glass-card p-5 rounded-2xl border border-slate-200 dark:border-white/10 space-y-3">
          <h3 className="text-xs font-bold text-amber-400 uppercase tracking-widest flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" /> Areas for Improvement & Gaps
          </h3>
          <ul className="space-y-2 text-xs text-subtext">
            {data.areasForImprovement.map((imp, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="text-amber-400 font-bold">•</span>
                <span>{imp}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* CANDIDATE VS COMPANY SKILL MATRIX COMPARISON */}
      <div className="glass-card p-6 rounded-2xl border border-slate-200 dark:border-white/10 space-y-4">
        <h3 className="text-xs font-bold text-subtext uppercase tracking-widest flex items-center gap-2">
          <Target className="w-4 h-4 text-purple-500" /> Candidate vs {data.company} Skill Requirement Matrix
        </h3>

        <div className="space-y-3">
          {data.skillMatrixComparison.map((item, i) => {
            const isGap = item.status.includes('Gap');
            return (
              <div key={i} className="p-3.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 space-y-2">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
                  <span className="font-bold text-heading">{item.skill}</span>
                  <div className="flex items-center gap-3">
                    <span className="text-subtext">Current: <strong className="text-heading">{item.current}%</strong></span>
                    <span className="text-subtext">Required: <strong className="text-heading">{item.required}%</strong></span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      isGap ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' : 'bg-blue-500/20 text-blue-400'
                    }`}>
                      {item.status}
                    </span>
                  </div>
                </div>

                <div className="w-full bg-slate-200 dark:bg-white/10 h-2 rounded-full overflow-hidden relative">
                  <div className="bg-blue-500 h-full rounded-l-full" style={{ width: `${item.current}%` }} />
                  <div className="bg-emerald-400/40 h-full absolute top-0" style={{ left: `${item.current}%`, width: `${Math.max(0, item.required - item.current)}%` }} />
                </div>

                {item.impact && (
                  <p className="text-[11px] text-amber-400/90 flex items-center gap-1 font-medium pt-0.5">
                    <AlertTriangle className="w-3 h-3 flex-shrink-0" /> {item.impact}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {data.transcript?.length > 0 && (
        <div className="pt-2">
          <InterviewTranscript items={data.transcript} candidateName={data.candidateName || 'You'} />
        </div>
      )}

      {/* FOOTER ACTION BAR */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-3 border-t border-slate-200 dark:border-white/10">
        <p className="text-xs text-subtext">
          Evaluation results saved to candidate journey dashboard.
        </p>

        <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
          <button
            onClick={handleImproveSkills}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white font-extrabold text-xs transition-all shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2"
          >
            <BookOpen className="w-4 h-4" /> Improve My Skills
          </button>
        </div>
      </div>
    </div>
  );
}
