import React, { useState } from 'react';
import {
  Users, CheckCircle2, ChevronRight, Eye, Calendar, Award, Sparkles,
  ArrowRight, UserCheck, MoveRight
} from 'lucide-react';
import { CANDIDATES_PIPELINE, RECRUITMENT_STAGES } from '../../../data/companyMockData';

export default function RecruitmentPipelineKanban({ setSelectedCandidate }) {
  const [candidates, setCandidates] = useState(CANDIDATES_PIPELINE);

  const moveStage = (id, nextStage) => {
    setCandidates(prev =>
      prev.map(c => c.id === id ? { ...c, stage: nextStage } : c)
    );
  };

  return (
    <div className="space-y-8 animate-fadeIn max-w-[1400px] mx-auto">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Users className="w-7 h-7 text-indigo-500" /> Kanban Recruitment Pipeline
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Track candidates through hiring stages: Applied → Screening → Shortlisted → Interview → Selected → Placed
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
          Total Candidates in Pipeline: <strong>{candidates.length}</strong>
        </div>
      </div>

      {/* Kanban Board Container */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 overflow-x-auto pb-4 custom-scrollbar">
        {RECRUITMENT_STAGES.map((stageName) => {
          const stageCandidates = candidates.filter(c => c.stage === stageName);
          return (
            <div
              key={stageName}
              className="rounded-3xl bg-slate-100/80 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 p-4 space-y-4 min-w-[220px] flex flex-col justify-between"
            >
              <div className="space-y-3">
                {/* Column Header */}
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2.5">
                  <h3 className="text-xs font-extrabold text-slate-900 dark:text-white uppercase tracking-wider">
                    {stageName}
                  </h3>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
                    {stageCandidates.length}
                  </span>
                </div>

                {/* Cards List in Column */}
                <div className="space-y-3">
                  {stageCandidates.map((cand) => (
                    <div
                      key={cand.id}
                      className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all space-y-3 group"
                    >
                      <div className="space-y-1">
                        <div className="flex items-start justify-between">
                          <h4 className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-indigo-500 transition-colors">
                            {cand.name}
                          </h4>
                          <span className="text-[10px] font-extrabold text-emerald-600 dark:text-emerald-400">
                            {cand.aiMatchScore}%
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">{cand.appliedRole}</p>
                      </div>

                      <div className="flex items-center justify-between text-[10px] text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
                        <span>{cand.location}</span>
                        <button
                          onClick={() => setSelectedCandidate(cand)}
                          className="text-indigo-600 dark:text-indigo-400 font-bold hover:underline"
                        >
                          Details
                        </button>
                      </div>

                      {/* Advance Stage Control */}
                      <div className="flex items-center justify-between gap-1 pt-1">
                        <select
                          value={cand.stage}
                          onChange={(e) => moveStage(cand.id, e.target.value)}
                          className="w-full px-2 py-1 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[10px] font-semibold text-slate-700 dark:text-slate-300"
                        >
                          {RECRUITMENT_STAGES.map(s => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  ))}

                  {stageCandidates.length === 0 && (
                    <div className="p-4 rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 text-center text-slate-400 text-[11px]">
                      No candidates in {stageName}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
