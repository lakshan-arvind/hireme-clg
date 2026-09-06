import React, { useState } from 'react';
import {
  Sparkles, CheckCircle2, AlertTriangle, ArrowRight, UserCheck, Calendar,
  Eye, Award, Check, X, ShieldAlert, Star
} from 'lucide-react';
import { CANDIDATES_PIPELINE } from '../../../data/companyMockData';

export default function AiCandidateRecommendation({ setSelectedCandidate, setActiveTab }) {
  const [candidates, setCandidates] = useState(CANDIDATES_PIPELINE);
  const [selectedOpportunity, setSelectedOpportunity] = useState('All');

  const rankedCandidates = [...candidates].sort((a, b) => b.aiMatchScore - a.aiMatchScore);

  const filteredRanked = rankedCandidates.filter(c => {
    if (selectedOpportunity === 'All') return true;
    return c.appliedRole.toLowerCase().includes(selectedOpportunity.toLowerCase());
  });

  const handleStageMove = (id, newStage) => {
    setCandidates(prev => prev.map(c => c.id === id ? { ...c, stage: newStage } : c));
  };

  return (
    <div className="space-y-8 animate-fadeIn max-w-7xl mx-auto">
      {/* Top Banner Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-3xl bg-gradient-to-r from-purple-950 via-slate-900 to-indigo-950 text-white border border-purple-500/20 shadow-xl">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/30 text-amber-300 text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" /> AI Recommendation Engine
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">
            AI Recommended Candidate Rankings
          </h1>
          <p className="text-slate-300 text-xs max-w-xl">
            Autonomous multi-criteria candidate evaluation based on verified code evidence, AI interviews & skill taxonomy match
          </p>
        </div>

        <div className="w-full md:w-64">
          <select
            value={selectedOpportunity}
            onChange={(e) => setSelectedOpportunity(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 text-xs font-semibold text-white focus:outline-none"
          >
            <option value="All" className="bg-slate-900 text-white">All Role Postings</option>
            <option value="Software Engineer" className="bg-slate-900 text-white">Software Engineer — AI & Cloud</option>
            <option value="Research Intern" className="bg-slate-900 text-white">Machine Learning Research Intern</option>
            <option value="DevOps" className="bg-slate-900 text-white">Cloud DevOps Apprentice</option>
            <option value="Generative AI" className="bg-slate-900 text-white">Generative AI Industry Live Project</option>
          </select>
        </div>
      </div>

      {/* Ranked Candidate List */}
      <div className="space-y-6">
        {filteredRanked.map((cand, idx) => (
          <div
            key={cand.id}
            className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl hover:border-purple-500/40 transition-all space-y-5"
          >
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center text-white font-extrabold text-base shadow-md shrink-0">
                  #{idx + 1}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">{cand.name}</h3>
                    <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                      {cand.aiMatchScore}% AI Match
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 font-medium">{cand.headline}</p>
                  <p className="text-[11px] text-indigo-600 dark:text-indigo-400 font-semibold mt-0.5">Applied Role: {cand.appliedRole}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 self-end lg:self-center">
                {cand.stage !== 'Shortlisted' && (
                  <button
                    onClick={() => handleStageMove(cand.id, 'Shortlisted')}
                    className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition-all shadow-md shadow-purple-600/20 flex items-center gap-1.5"
                  >
                    <UserCheck className="w-4 h-4" /> AI Shortlist Candidate
                  </button>
                )}
                <button
                  onClick={() => setSelectedCandidate(cand)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-bold hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors flex items-center gap-1.5"
                >
                  <Eye className="w-4 h-4" /> Candidate Details
                </button>
              </div>
            </div>

            {/* AI Match Rationale Box */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-700/60 space-y-2">
              <h4 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Why This Candidate Matches
              </h4>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                {cand.matchRationale}
              </p>
            </div>

            {/* Matching Skills vs Missing Skills & Risk Indicators */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1 text-xs">
              {/* Matched Skills */}
              <div className="space-y-1.5">
                <span className="font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Matched Skills ({cand.matchedSkills.length})
                </span>
                <div className="flex flex-wrap gap-1">
                  {cand.matchedSkills.map((sk, i) => (
                    <span key={i} className="px-2 py-0.5 rounded text-[10px] bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-medium">
                      {sk}
                    </span>
                  ))}
                </div>
              </div>

              {/* Missing Skills */}
              <div className="space-y-1.5">
                <span className="font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" /> Missing Skills / Gaps
                </span>
                <div className="flex flex-wrap gap-1">
                  {cand.missingSkills.length > 0 ? (
                    cand.missingSkills.map((sk, i) => (
                      <span key={i} className="px-2 py-0.5 rounded text-[10px] bg-amber-500/10 text-amber-700 dark:text-amber-300 font-medium">
                        {sk}
                      </span>
                    ))
                  ) : (
                    <span className="text-[11px] text-slate-400">No critical skill gaps</span>
                  )}
                </div>
              </div>

              {/* Risk / Gap Indicators */}
              <div className="space-y-1.5">
                <span className="font-bold text-rose-500 flex items-center gap-1">
                  <ShieldAlert className="w-3.5 h-3.5" /> Risk / Readiness Indicators
                </span>
                <div className="space-y-1 text-[11px] text-slate-600 dark:text-slate-300">
                  {cand.riskIndicators.length > 0 ? (
                    cand.riskIndicators.map((rk, i) => (
                      <p key={i}>• {rk}</p>
                    ))
                  ) : (
                    <p className="text-emerald-500 font-semibold">• Zero risk indicators identified</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
