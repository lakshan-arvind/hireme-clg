import React, { useState } from 'react';
import {
  Users, Search, Filter, CheckCircle2, Award, BookOpen, Star, Sparkles,
  ChevronRight, FileText, Code2, MapPin, Eye, GraduationCap
} from 'lucide-react';
import { CANDIDATES_PIPELINE } from '../../../data/companyMockData';

export default function CandidateSearch({ setSelectedCandidate }) {
  const [candidates, setCandidates] = useState(CANDIDATES_PIPELINE);
  const [searchQuery, setSearchQuery] = useState('');
  const [skillFilter, setSkillFilter] = useState('All');
  const [readinessFilter, setReadinessFilter] = useState('All');
  const [minMatchScore, setMinMatchScore] = useState(70);

  const filteredCandidates = candidates.filter((cand) => {
    const matchesSearch =
      cand.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      cand.headline.toLowerCase().includes(searchQuery.toLowerCase()) ||
      cand.matchedSkills.some(s => s.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesSkill = skillFilter === 'All' || cand.matchedSkills.includes(skillFilter);
    const matchesReadiness = readinessFilter === 'All' || cand.readinessStatus === readinessFilter;
    const matchesScore = cand.aiMatchScore >= minMatchScore;

    return matchesSearch && matchesSkill && matchesReadiness && matchesScore;
  });

  return (
    <div className="space-y-8 animate-fadeIn max-w-7xl mx-auto">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Users className="w-7 h-7 text-indigo-500" /> Talent Discovery & Candidate Search
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Search verified candidates by skills, AI assessment scores, project evidence & placement readiness
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-bold text-slate-500 dark:text-slate-400">
          Showing <strong>{filteredCandidates.length}</strong> Candidate Profiles
        </div>
      </div>

      {/* Multi-Filter Bar */}
      <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              placeholder="Search candidate name, college, skill (e.g. Python, IIT Bombay, PyTorch)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="w-full md:w-52">
            <select
              value={skillFilter}
              onChange={(e) => setSkillFilter(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 focus:outline-none"
            >
              <option value="All">All Primary Skills</option>
              <option value="Python">Python</option>
              <option value="PyTorch">PyTorch</option>
              <option value="Data Structures & Algorithms">Data Structures & Algorithms</option>
              <option value="Kubernetes">Kubernetes</option>
              <option value="React.js">React.js</option>
            </select>
          </div>

          <div className="w-full md:w-52">
            <select
              value={readinessFilter}
              onChange={(e) => setReadinessFilter(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 focus:outline-none"
            >
              <option value="All">All Readiness Levels</option>
              <option value="Production Ready">Production Ready</option>
              <option value="Highly Ready">Highly Ready</option>
              <option value="Ready with Mentorship">Ready with Mentorship</option>
            </select>
          </div>

          <div className="w-full md:w-48 flex items-center gap-2 bg-slate-50 dark:bg-slate-800 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700">
            <span className="text-[11px] font-bold text-slate-500 whitespace-nowrap">Min Score: {minMatchScore}%</span>
            <input
              type="range"
              min="60"
              max="95"
              value={minMatchScore}
              onChange={(e) => setMinMatchScore(parseInt(e.target.value))}
              className="w-full accent-indigo-600 cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Candidate Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCandidates.map((cand) => (
          <div
            key={cand.id}
            className="group rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm hover:shadow-xl hover:border-indigo-500/50 transition-all flex flex-col justify-between space-y-4"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-indigo-500 transition-colors">
                    {cand.name}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-medium line-clamp-2">{cand.headline}</p>
                </div>
                <div className="text-right shrink-0">
                  <span className="px-2.5 py-1 rounded-full text-xs font-black bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 block">
                    {cand.aiMatchScore}% Match
                  </span>
                  <span className="text-[10px] text-slate-400 mt-0.5 block">{cand.readinessStatus}</span>
                </div>
              </div>

              <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 pt-2 border-t border-slate-100 dark:border-slate-800">
                <p className="flex items-center gap-1.5">
                  <GraduationCap className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                  <span className="truncate">{cand.education}</span>
                </p>
                <p className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>{cand.location}</span>
                </p>
              </div>

              {/* Assessment Scores */}
              <div className="grid grid-cols-2 gap-2 pt-1">
                <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-center">
                  <span className="block text-xs font-bold text-indigo-600 dark:text-indigo-400">{cand.assessmentScore}%</span>
                  <span className="text-[10px] text-slate-500">Tech Assessment</span>
                </div>
                <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-center">
                  <span className="block text-xs font-bold text-indigo-600 dark:text-indigo-400">{cand.aiInterviewScore}%</span>
                  <span className="text-[10px] text-slate-500">AI Interview</span>
                </div>
              </div>

              {/* Skills Tags */}
              <div className="flex flex-wrap gap-1 pt-1">
                {cand.matchedSkills.slice(0, 4).map((skill, idx) => (
                  <span key={idx} className="px-2 py-0.5 rounded text-[10px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <span className="text-[11px] text-slate-400 font-medium">Applied: {cand.appliedDate}</span>
              <button
                onClick={() => setSelectedCandidate(cand)}
                className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all shadow-md shadow-indigo-600/20 flex items-center gap-1"
              >
                <Eye className="w-3.5 h-3.5" /> Full Profile
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
