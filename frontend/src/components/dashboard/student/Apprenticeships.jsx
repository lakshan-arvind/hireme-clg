import React, { useState } from 'react';
import {
  Layers, MapPin, Clock, Building2, CheckCircle2, Search, Filter, ShieldCheck,
  Award, UserCheck, Calendar, CheckSquare, Plus, ChevronRight, X, Sparkles
} from 'lucide-react';
import LiveCompanyOpenings from './LiveCompanyOpenings';
import { APPRENTICESHIPS } from '../../../data/studentMockData';

export default function Apprenticeships({ setCurrentPage }) {
  const [activeTab, setActiveTab] = useState('recommended'); // 'recommended', 'active', 'applied', 'saved'
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDomain, setSelectedDomain] = useState('All');
  const [selectedMode, setSelectedMode] = useState('All');
  const [minMatch, setMinMatch] = useState(60);

  const [appliedIds, setAppliedIds] = useState(['ap1']);
  const [selectedApprentice, setSelectedApprentice] = useState(null);
  const [addedToPortfolio, setAddedToPortfolio] = useState(false);

  // Filter Logic
  const filtered = APPRENTICESHIPS.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          item.company.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDomain = selectedDomain === 'All' || item.domain === selectedDomain;
    const matchesMatch = item.match >= minMatch;
    return matchesSearch && matchesDomain && matchesMatch;
  });

  const activeApprenticeship = {
    title: 'AI Product & Infrastructure Apprentice',
    company: 'Microsoft India',
    logo: '🪟',
    mentor: 'Dr. Sarah Vance (Principal Lead)',
    duration: '6 Months (Jul 2026 - Dec 2026)',
    location: 'Noida, UP (Hybrid)',
    stipend: '₹80,000 / month',
    progress: 45,
    milestones: [
      { title: 'Azure Core Onboarding & Security Verification', completed: true, date: 'Jul 15, 2026' },
      { title: 'AI Recommendation Microservice Optimization', completed: true, date: 'Aug 20, 2026' },
      { title: 'PyTorch Inference Model Deployment on AKS', completed: false, date: 'Oct 10, 2026' },
      { title: 'Final Apprenticeship Defense & PPO Conversion Review', completed: false, date: 'Dec 05, 2026' }
    ],
    tasks: [
      { id: 'ap_t1', title: 'Complete Microsoft Azure Security Compliance Training', done: true },
      { id: 'ap_t2', title: 'Refactor PyTorch model inference endpoint for <40ms latency', done: false },
      { id: 'ap_t3', title: 'Submit Mid-Term Apprenticeship Progress Evaluation', done: false }
    ],
    feedback: 'Rahul has demonstrated strong technical growth in container deployment. Focus next on load testing microservices under high query volumes.'
  };

  const handleApply = (id) => {
    if (!appliedIds.includes(id)) {
      setAppliedIds([...appliedIds, id]);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="glass-card p-6 rounded-3xl border border-slate-200 dark:border-white/10 bg-gradient-to-r from-cyan-600/10 via-blue-500/10 to-indigo-600/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              Government & Corporate Apprenticeships
            </span>
            <span className="text-xs text-subtext font-mono">• Skill India Partnered</span>
          </div>
          <h2 className="text-xl font-extrabold text-heading mt-1 flex items-center gap-2">
            <Layers className="w-6 h-6 text-cyan-500" />
            Apprenticeships & Hands-on Training Workspace
          </h2>
          <p className="text-xs text-subtext mt-1">
            Discover structured multi-month corporate apprenticeship programs with PPO conversion tracks.
          </p>
        </div>
      </div>

      <LiveCompanyOpenings type="apprenticeship" title="Apprenticeships posted by companies" setCurrentPage={setCurrentPage} />

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-white/10 pb-3 overflow-x-auto">
        {[
          { id: 'recommended', label: 'Recommended Programs' },
          { id: 'active', label: 'Active Apprenticeship (1)' },
          { id: 'applied', label: `Applied / Tracking (${appliedIds.length})` },
          { id: 'saved', label: 'Saved Programs' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
              activeTab === tab.id
                ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-500/20'
                : 'text-subtext hover:bg-slate-100 dark:hover:bg-white/5'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB: ACTIVE APPRENTICESHIP WORKSPACE */}
      {activeTab === 'active' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="glass-card p-6 rounded-3xl border border-cyan-500/30 space-y-5 bg-white/90 dark:bg-[#0B0F19]/90">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-white/10 pb-4">
              <div className="flex items-start gap-3">
                <div className="w-14 h-14 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-3xl flex-shrink-0">
                  {activeApprenticeship.logo}
                </div>
                <div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">
                    Active Apprenticeship
                  </span>
                  <h3 className="text-lg font-black text-heading mt-1">{activeApprenticeship.title}</h3>
                  <p className="text-xs text-subtext font-medium mt-0.5">
                    <strong className="text-heading">{activeApprenticeship.company}</strong> • {activeApprenticeship.location}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 bg-slate-100 dark:bg-white/5 p-4 rounded-2xl border border-slate-200 dark:border-white/10">
                <div className="text-right">
                  <p className="text-[10px] font-bold text-subtext uppercase">Program Completion</p>
                  <p className="text-xl font-black text-cyan-400">{activeApprenticeship.progress}%</p>
                </div>
                <div className="w-12 h-12 rounded-full bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400 font-bold text-xs">
                  {activeApprenticeship.progress}%
                </div>
              </div>
            </div>

            {/* Content Breakdown */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Milestones & Feedback */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold text-heading flex items-center gap-2">
                  <Award className="w-4 h-4 text-amber-400" /> Evaluation Milestones
                </h4>
                <div className="space-y-2.5">
                  {activeApprenticeship.milestones.map((m, i) => (
                    <div key={i} className="p-3.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className={`w-4 h-4 ${m.completed ? 'text-emerald-400' : 'text-slate-400'}`} />
                        <span className={`font-semibold ${m.completed ? 'text-heading' : 'text-subtext'}`}>{m.title}</span>
                      </div>
                      <span className="text-[10px] font-mono text-subtext">{m.date}</span>
                    </div>
                  ))}
                </div>

                <div className="p-4 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 space-y-1.5 text-xs">
                  <p className="font-bold text-cyan-400 flex items-center gap-1.5">
                    <UserCheck className="w-4 h-4" /> Assigned Mentor: {activeApprenticeship.mentor}
                  </p>
                  <p className="text-subtext">"{activeApprenticeship.feedback}"</p>
                </div>
              </div>

              {/* Tasks & Certificate */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold text-heading flex items-center gap-2">
                  <CheckSquare className="w-4 h-4 text-cyan-500" /> Tasks & Deliverables
                </h4>
                <div className="space-y-2.5">
                  {activeApprenticeship.tasks.map(t => (
                    <div key={t.id} className="p-3 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center gap-2 text-xs">
                      <span className={`w-4 h-4 rounded flex items-center justify-center text-[10px] font-bold ${t.done ? 'bg-emerald-500 text-white' : 'border border-slate-400'}`}>
                        {t.done && '✓'}
                      </span>
                      <span className={t.done ? 'line-through text-subtext' : 'text-heading font-medium'}>{t.title}</span>
                    </div>
                  ))}
                </div>

                <div className="pt-2">
                  <button
                    onClick={() => {
                      setAddedToPortfolio(true);
                      setTimeout(() => setCurrentPage && setCurrentPage('portfolio'), 1200);
                    }}
                    disabled={addedToPortfolio}
                    className={`w-full py-2.5 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-2 ${
                      addedToPortfolio
                        ? 'bg-blue-500/20 text-blue-400 cursor-default'
                        : 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-lg shadow-cyan-500/20'
                    }`}
                  >
                    {addedToPortfolio ? <><CheckCircle2 className="w-4 h-4" /> Added to Digital Portfolio!</> : <><Award className="w-4 h-4" /> Add Apprenticeship Record to Digital Portfolio</>}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB: RECOMMENDED DISCOVERY & FILTERS */}
      {activeTab === 'recommended' && (
        <div className="space-y-5 animate-fadeIn">
          {/* Filters Bar */}
          <div className="glass-card p-4 rounded-2xl border border-slate-200 dark:border-white/10 flex flex-col md:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2 bg-slate-100 dark:bg-white/5 px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 w-full md:w-72">
              <Search className="w-4 h-4 text-subtext" />
              <input
                type="text"
                placeholder="Search domain, skill or company..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-transparent text-xs text-heading focus:outline-none w-full"
              />
            </div>

            <div className="flex items-center gap-3 w-full md:w-auto">
              <select
                value={selectedDomain}
                onChange={(e) => setSelectedDomain(e.target.value)}
                className="bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs text-heading p-2 rounded-xl"
              >
                <option value="All">All Domains</option>
                <option value="AI Products">AI Products</option>
                <option value="Data Engineering">Data Engineering</option>
                <option value="Cloud Computing">Cloud Computing</option>
                <option value="AI Research">AI Research</option>
              </select>

              <span className="text-xs text-subtext font-mono whitespace-nowrap">
                Min Match: <strong className="text-cyan-400">{minMatch}%</strong>
              </span>
            </div>
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filtered.map((item) => {
              const isApplied = appliedIds.includes(item.id);
              return (
                <div key={item.id} className="glass-card p-5 rounded-2xl border border-slate-200 dark:border-white/10 space-y-4 hover:border-cyan-500/30 transition-all flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center justify-center text-2xl">
                          {item.logo}
                        </div>
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                            {item.domain}
                          </span>
                          <h3 className="text-base font-bold text-heading mt-1">{item.title}</h3>
                          <p className="text-xs text-subtext flex items-center gap-1 font-medium mt-0.5">
                            <Building2 className="w-3.5 h-3.5" /> {item.company}
                          </p>
                        </div>
                      </div>
                      <span className="text-sm font-bold text-blue-400 bg-blue-500/10 px-2.5 py-1 rounded-xl">
                        {item.stipend}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-4 text-xs text-subtext pt-2 border-t border-slate-200 dark:border-white/5">
                      <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {item.location}</span>
                      <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {item.duration}</span>
                      {item.ppo && <span className="text-purple-400 font-bold">✓ PPO Track Included</span>}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-200 dark:border-white/10 flex justify-between items-center text-xs">
                    <span className="text-subtext">AI Match: <strong className="text-cyan-400">{item.match}%</strong></span>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setSelectedApprentice(item)}
                        className="px-3 py-1.5 rounded-xl bg-slate-200 dark:bg-white/10 text-heading font-bold"
                      >
                        Details
                      </button>
                      <button
                        onClick={() => handleApply(item.id)}
                        disabled={isApplied}
                        className={`px-4 py-1.5 rounded-xl font-bold transition-all ${
                          isApplied
                            ? 'bg-blue-500/20 text-blue-400 cursor-default'
                            : 'bg-cyan-600 hover:bg-cyan-500 text-white shadow-md'
                        }`}
                      >
                        {isApplied ? 'Applied' : 'Apply Program'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* APPRENTICESHIP DETAILS MODAL */}
      {selectedApprentice && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4">
          <div className="glass-card max-w-lg w-full p-6 rounded-2xl border border-slate-200 dark:border-white/10 space-y-4 bg-white dark:bg-[#0E1322] text-heading">
            <div className="flex justify-between items-center border-b border-slate-200 dark:border-white/10 pb-3">
              <h3 className="text-base font-bold">{selectedApprentice.title}</h3>
              <button onClick={() => setSelectedApprentice(null)} className="text-subtext hover:text-heading">✕</button>
            </div>

            <div className="space-y-2 text-xs text-subtext">
              <p><strong>Organization:</strong> {selectedApprentice.company}</p>
              <p><strong>Stipend:</strong> {selectedApprentice.stipend}</p>
              <p><strong>Duration & Location:</strong> {selectedApprentice.duration} • {selectedApprentice.location}</p>
              <p><strong>Deadline:</strong> {selectedApprentice.deadline}</p>
              <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-300">
                <p className="font-bold">Selection Requirements:</p>
                <p>B.Tech / M.Tech student with basic proficiency in Python and ML frameworks. Includes 1-on-1 mentor guidance.</p>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setSelectedApprentice(null)} className="px-4 py-2 rounded-xl bg-slate-200 dark:bg-white/10 text-xs font-bold">
                Close
              </button>
              <button
                onClick={() => { handleApply(selectedApprentice.id); setSelectedApprentice(null); }}
                className="px-5 py-2 rounded-xl bg-cyan-600 text-white text-xs font-bold"
              >
                Submit Application
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
