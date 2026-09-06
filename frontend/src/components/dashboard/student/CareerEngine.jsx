import React, { useState, useMemo } from 'react';
import {
  Sparkles, Brain, Target, TrendingUp, AlertTriangle, BookOpen, Briefcase,
  ChevronRight, MessageSquare, Send, Shield, CheckCircle2, Circle,
  ArrowRight, Zap, GitBranch, Map
} from 'lucide-react';
import {
  getCareerEngineSnapshot, askCareerGuidance, CAREER_ENGINE_DISCLAIMER,
} from '../../../services/careerEngineService';

const PRIORITY_COLORS = {
  Critical: 'bg-rose-500/15 text-rose-500 border-rose-500/20',
  High: 'bg-amber-500/15 text-amber-600 border-amber-500/20',
  Medium: 'bg-blue-500/15 text-blue-500 border-blue-500/20',
  Low: 'bg-slate-500/15 text-slate-500 border-slate-500/20',
};

const STATUS_STYLES = {
  completed: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500',
  active: 'bg-blue-500/10 border-blue-500/40 ring-2 ring-blue-500/20 text-blue-500',
  pending: 'bg-slate-100 dark:bg-white/5 border-slate-200 dark:border-white/10 text-subtext opacity-80',
  goal: 'bg-gradient-to-br from-amber-500/10 to-purple-500/10 border-amber-500/40 text-amber-600',
};

const GUIDANCE_PROMPTS = [
  'What should I learn next?',
  'Which skill should I prioritize?',
  'Am I ready for this role?',
  'Which opportunities match me?',
  'Why am I not eligible?',
  'What can I do to improve?',
];

export default function CareerEngine({ setCurrentPage }) {
  const snapshot = useMemo(() => getCareerEngineSnapshot(), []);
  const [guidanceInput, setGuidanceInput] = useState('');
  const [guidanceHistory, setGuidanceHistory] = useState([]);

  const handleAsk = (question) => {
    const q = question || guidanceInput;
    if (!q.trim()) return;
    const response = askCareerGuidance(q);
    setGuidanceHistory((prev) => [{ question: q, ...response }, ...prev].slice(0, 5));
    setGuidanceInput('');
  };

  const { preferences, skillProfile, requiredSkills, prioritizedGaps, recommendations, journeyStages, roadmap, alternativePaths } = snapshot;

  return (
    <div className="space-y-8 max-w-5xl">
      {/* Header */}
      <div className="glass-card p-6 md:p-8 rounded-3xl border border-slate-200 dark:border-white/10 bg-gradient-to-r from-blue-600/10 via-purple-500/10 to-cyan-500/10">
        <div className="flex items-center gap-2 mb-2">
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-blue-500/10 text-blue-500 border border-blue-500/20">HireMe AI Career Engine</span>
        </div>
        <h2 className="text-xl font-extrabold text-heading flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-blue-500" /> Your AI-Powered Career Journey
        </h2>
        <p className="text-sm text-subtext mt-1">
          Target: <strong className="text-heading">{preferences.targetRole}</strong> at {preferences.targetCompanies.slice(0, 3).join(', ')} • {preferences.readiness}% placement readiness
        </p>
        <div className="mt-4 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-start gap-2">
          <Shield className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <p className="text-xs text-amber-700 dark:text-amber-400">{CAREER_ENGINE_DISCLAIMER}</p>
        </div>
      </div>

      {/* Journey Pathway */}
      <section className="space-y-4">
        <h3 className="text-base font-extrabold text-heading flex items-center gap-2"><Map className="w-5 h-5 text-purple-500" /> Career Journey Pathway</h3>
        <div className="overflow-x-auto pb-2 custom-scrollbar">
          <div className="flex gap-2 min-w-max">
            {journeyStages.map((stage, i) => (
              <div key={stage.id} className="flex items-center gap-2">
                <button
                  onClick={() => stage.link && setCurrentPage?.(stage.link)}
                  className={`w-36 p-3 rounded-xl border text-left transition-all hover:scale-105 ${STATUS_STYLES[stage.status]}`}
                >
                  <div className="flex items-center justify-between mb-1">
                    {stage.status === 'completed' ? <CheckCircle2 className="w-3.5 h-3.5" /> : stage.status === 'active' ? <div className="w-3 h-3 rounded-full bg-blue-500 animate-pulse" /> : <Circle className="w-3.5 h-3.5 opacity-40" />}
                    <span className="text-[10px] font-bold">{stage.completion}%</span>
                  </div>
                  <p className="text-[11px] font-bold text-heading leading-tight">{stage.label}</p>
                  {stage.nextAction && <p className="text-[9px] text-subtext mt-1 line-clamp-2">{stage.nextAction}</p>}
                </button>
                {i < journeyStages.length - 1 && <ArrowRight className="w-4 h-4 text-subtext shrink-0" />}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Skill Profile + Goals */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-panel rounded-2xl p-5 border border-slate-200 dark:border-white/8 space-y-3">
          <h3 className="font-bold text-heading text-sm flex items-center gap-2"><Brain className="w-4 h-4 text-blue-500" /> Current Skill Profile</h3>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="p-2 rounded-xl bg-slate-50 dark:bg-white/5"><p className="text-lg font-black text-heading">{skillProfile.totalSkills}</p><p className="text-[10px] text-subtext">Skills</p></div>
            <div className="p-2 rounded-xl bg-slate-50 dark:bg-white/5"><p className="text-lg font-black text-emerald-500">{skillProfile.verifiedCount}</p><p className="text-[10px] text-subtext">Verified</p></div>
            <div className="p-2 rounded-xl bg-slate-50 dark:bg-white/5"><p className="text-lg font-black text-blue-500">{skillProfile.avgLevel}%</p><p className="text-[10px] text-subtext">Avg Level</p></div>
          </div>
          <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto">
            {skillProfile.skills.slice(0, 12).map((s) => (
              <span key={s.name} className="text-[10px] px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-500 font-semibold">{s.name} ({s.level}%)</span>
            ))}
          </div>
          <p className="text-[10px] text-subtext">Sources: resume, assessments, projects, internships, certifications, interviews</p>
        </div>

        <div className="glass-panel rounded-2xl p-5 border border-slate-200 dark:border-white/8 space-y-3">
          <h3 className="font-bold text-heading text-sm flex items-center gap-2"><Target className="w-4 h-4 text-purple-500" /> Career Goals</h3>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between"><span className="text-subtext">Target Role</span><span className="font-bold text-heading">{preferences.targetRole}</span></div>
            <div className="flex justify-between"><span className="text-subtext">Industry</span><span className="font-bold text-heading">{preferences.targetIndustry}</span></div>
            <div className="flex justify-between"><span className="text-subtext">Location</span><span className="font-bold text-heading">{preferences.preferredLocation}</span></div>
            <div className="flex justify-between"><span className="text-subtext">Work Mode</span><span className="font-bold text-heading">{preferences.workMode}</span></div>
            <div className="flex justify-between"><span className="text-subtext">Target Salary</span><span className="font-bold text-heading">{preferences.targetSalary}</span></div>
          </div>
          <div className="flex flex-wrap gap-1">
            {preferences.targetCompanies.map((c) => (
              <span key={c} className="text-[10px] px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-500 font-bold">{c}</span>
            ))}
          </div>
          <button onClick={() => setCurrentPage?.('career-goals')} className="text-xs text-blue-500 font-bold hover:underline flex items-center gap-1">Edit Goals <ChevronRight className="w-3 h-3" /></button>
        </div>
      </div>

      {/* Required Skills + Gaps */}
      <section className="space-y-4">
        <h3 className="text-base font-extrabold text-heading flex items-center gap-2"><AlertTriangle className="w-5 h-5 text-amber-500" /> Required Skills & Gaps</h3>
        <div className="glass-panel rounded-2xl border border-slate-200 dark:border-white/8 overflow-hidden">
          <div className="hidden md:grid grid-cols-6 gap-2 px-4 py-2 bg-slate-50 dark:bg-white/5 text-[10px] font-bold uppercase text-subtext">
            <span>Skill</span><span>Current</span><span>Required</span><span>Gap</span><span>Priority</span><span>Reason</span>
          </div>
          {prioritizedGaps.map((g) => (
            <div key={g.skill} className="grid grid-cols-1 md:grid-cols-6 gap-2 px-4 py-3 border-t border-slate-100 dark:border-white/5 text-xs">
              <span className="font-bold text-heading">{g.skill}</span>
              <span>{g.currentLevel}%</span>
              <span>{g.requiredLevel}%</span>
              <span className="text-rose-500 font-bold">-{g.gap}%</span>
              <span><span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${PRIORITY_COLORS[g.priority]}`}>{g.priority}</span></span>
              <span className="text-subtext">{g.reason}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Recommendations */}
      <section className="space-y-4">
        <h3 className="text-base font-extrabold text-heading flex items-center gap-2"><Zap className="w-5 h-5 text-amber-500" /> AI Recommendations</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {recommendations.slice(0, 8).map((r) => (
            <div key={`${r.type}-${r.id}`} className="glass-panel rounded-2xl p-4 border border-slate-200 dark:border-white/8 hover:border-blue-500/30 transition-all">
              <div className="flex items-start justify-between gap-2 mb-2">
                <div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-500">{r.type}</span>
                  <p className="font-bold text-heading text-sm mt-1">{r.title}</p>
                  {r.organization && <p className="text-xs text-subtext">{r.organization}</p>}
                </div>
                <span className="text-[10px] font-bold text-emerald-500">{r.eligibility}</span>
              </div>
              <p className="text-[11px] text-subtext mb-2"><strong className="text-blue-500">Why:</strong> {r.reason}</p>
              <div className="flex gap-2 text-[10px] text-subtext">
                <span>Skill: {r.relatedSkill}</span>
                <span>•</span>
                <span>{r.relevance}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Roadmap */}
      <section className="space-y-4">
        <h3 className="text-base font-extrabold text-heading flex items-center gap-2"><TrendingUp className="w-5 h-5 text-emerald-500" /> Personalized Career Roadmap</h3>
        <div className="relative pl-6 space-y-0">
          {roadmap.map((step, i) => (
            <div key={i} className="relative pb-5 last:pb-0">
              {i < roadmap.length - 1 && <div className={`absolute left-[-17px] top-5 w-0.5 h-full ${step.status === 'completed' ? 'bg-emerald-500' : 'bg-slate-200 dark:bg-white/10'}`} />}
              <div className="absolute left-[-22px] top-1">
                {step.status === 'completed' ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : step.status === 'active' ? <div className="w-4 h-4 rounded-full bg-blue-500 ring-4 ring-blue-500/20" /> : <Circle className="w-4 h-4 text-slate-300 dark:text-white/20" />}
              </div>
              <div className={`p-3 rounded-xl border ${STATUS_STYLES[step.status] || STATUS_STYLES.pending}`}>
                <p className="text-sm font-bold">{step.label}</p>
                <p className="text-xs text-subtext mt-0.5">{step.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Alternative Paths */}
      <section className="space-y-4">
        <h3 className="text-base font-extrabold text-heading flex items-center gap-2"><GitBranch className="w-5 h-5 text-cyan-500" /> Alternative Career Paths</h3>
        <p className="text-xs text-subtext">Related roles based on your current skill similarity — guidance only, not guaranteed suitability.</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {alternativePaths.alternatives.map((alt) => (
            <div key={alt.role} className="glass-panel rounded-2xl p-4 border border-slate-200 dark:border-white/8">
              <p className="font-bold text-heading text-sm">{alt.role}</p>
              <p className="text-lg font-black text-blue-500 mt-1">{alt.skillMatch}% skill overlap</p>
              <p className="text-[11px] text-subtext mt-2">{alt.note}</p>
            </div>
          ))}
        </div>
      </section>

      {/* AI Career Guidance */}
      <section className="glass-panel rounded-2xl p-5 border border-slate-200 dark:border-white/8 space-y-4">
        <h3 className="font-bold text-heading text-sm flex items-center gap-2"><MessageSquare className="w-4 h-4 text-purple-500" /> AI Career Guidance</h3>
        <p className="text-xs text-subtext">Deterministic guidance based on your profile data. Not connected to a live LLM API.</p>
        <div className="flex flex-wrap gap-2">
          {GUIDANCE_PROMPTS.map((p) => (
            <button key={p} onClick={() => handleAsk(p)} className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-white/5 text-subtext hover:text-heading hover:bg-blue-500/10 transition-all">{p}</button>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            value={guidanceInput}
            onChange={(e) => setGuidanceInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAsk()}
            placeholder="Ask about your career path…"
            className="flex-1 px-4 py-2.5 rounded-xl glass-panel border border-slate-200 dark:border-white/10 text-sm text-heading placeholder:text-subtext focus:outline-none focus:ring-2 focus:ring-blue-500/40"
          />
          <button onClick={() => handleAsk()} className="px-4 py-2.5 rounded-xl bg-blue-600 text-white font-bold text-sm flex items-center gap-1"><Send className="w-4 h-4" /> Ask</button>
        </div>
        {guidanceHistory.length > 0 && (
          <div className="space-y-3 pt-3 border-t border-slate-200 dark:border-white/10">
            {guidanceHistory.map((h, i) => (
              <div key={i} className="space-y-1">
                <p className="text-xs font-bold text-blue-500">Q: {h.question}</p>
                <p className="text-sm text-heading leading-relaxed">{h.answer.replace(/\*\*(.*?)\*\*/g, '$1')}</p>
                <p className="text-[10px] text-subtext">Sources: {h.sources?.join(', ')} • Confidence: {h.confidence}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-2">
        <button onClick={() => setCurrentPage?.('jobs')} className="px-4 py-2 rounded-xl bg-blue-600 text-white font-bold text-xs flex items-center gap-1"><Briefcase className="w-3.5 h-3.5" /> View Matched Jobs</button>
        <button onClick={() => setCurrentPage?.('learning')} className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold text-xs flex items-center gap-1"><BookOpen className="w-3.5 h-3.5" /> Start Learning</button>
        <button onClick={() => setCurrentPage?.('ai-interview')} className="px-4 py-2 rounded-xl bg-purple-600 text-white font-bold text-xs">Mock Interview</button>
      </div>
    </div>
  );
}
