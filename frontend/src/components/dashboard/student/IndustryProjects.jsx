import React, { useState } from 'react';
import {
  Code2, Users, Calendar, Award, CheckCircle2, ArrowRight, ShieldCheck,
  Search, FileText, Upload, Clock, Building2, Plus, Sparkles
} from 'lucide-react';
import LiveCompanyOpenings from './LiveCompanyOpenings';
import { INDUSTRY_PROJECTS } from '../../../data/studentMockData';

export default function IndustryProjects({ setCurrentPage }) {
  const [activeTab, setActiveTab] = useState('discovery'); // 'discovery', 'active', 'applied'
  const [searchTerm, setSearchTerm] = useState('');
  const [appliedIds, setAppliedIds] = useState(['ip1']);
  const [deliverables, setDeliverables] = useState([
    { title: 'System Architecture & Vector DB Design Doc', status: 'Submitted', file: 'System_Design_v1.pdf' },
    { title: 'FastAPI Microservice Source Code & Dockerfile', status: 'Submitted', file: 'github.com/rahulsharma/freshbot' },
    { title: 'Final Benchmark Latency Report (<50ms)', status: 'Under Review', file: 'Benchmark_Report.pdf' }
  ]);
  const [newDeliverableTitle, setNewDeliverableTitle] = useState('');
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [addedToPortfolio, setAddedToPortfolio] = useState(false);

  const activeProject = {
    id: 'ip1',
    title: 'AI-Powered Customer Support Chatbot',
    company: 'Freshworks',
    logo: '💬',
    problemStatement: 'Build a high-performance customer query resolution chatbot utilizing LLMs, vector database search (FAISS), and custom FastAPI REST microservices.',
    duration: '8 Weeks',
    reward: '₹25,000 + Certificate & PPO Referral',
    difficulty: 'Intermediate',
    mentor: 'Ananya Iyer (Head of GenAI, Sarvam AI)',
    teamMembers: ['Rahul Sharma (Lead)', 'Priya Nair (Frontend)', 'Aditya Patel (Data)'],
    progress: 75,
    pipelineStage: 'In Progress', // 'Applied', 'Under Review', 'Selected', 'Assigned', 'In Progress', 'Submitted', 'Evaluated', 'Completed'
    pipelineStages: ['Applied', 'Under Review', 'Selected', 'Assigned', 'In Progress', 'Submitted', 'Evaluated', 'Completed'],
    currentStageIdx: 4,
    evaluationScore: '92 / 100 (Preliminary)',
    feedback: 'Excellent vector embedding pipeline design. Code repository structure is clean with unit test coverage.'
  };

  const filtered = INDUSTRY_PROJECTS.filter(p =>
    p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.company.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmitDeliverable = (e) => {
    e.preventDefault();
    if (!newDeliverableTitle) return;
    setDeliverables([
      ...deliverables,
      {
        title: newDeliverableTitle,
        status: 'Submitted',
        file: `${newDeliverableTitle.replace(/\s+/g, '_')}.pdf`
      }
    ]);
    setNewDeliverableTitle('');
    setShowSubmitModal(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="glass-card p-6 rounded-3xl border border-slate-200 dark:border-white/10 bg-gradient-to-r from-indigo-600/10 via-purple-500/10 to-blue-600/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              Corporate Capstone Projects
            </span>
            <span className="text-xs text-subtext font-mono">• Live Production Problems</span>
          </div>
          <h2 className="text-xl font-extrabold text-heading mt-1 flex items-center gap-2">
            <Code2 className="w-6 h-6 text-indigo-500" />
            Live Industry Projects Workspace
          </h2>
          <p className="text-xs text-subtext mt-1">
            Solve real-world corporate problems sponsored by Freshworks, Razorpay, Flipkart and top product firms.
          </p>
        </div>
      </div>

      <LiveCompanyOpenings type="project" title="Live projects posted by companies" setCurrentPage={setCurrentPage} />

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-white/10 pb-3 overflow-x-auto">
        {[
          { id: 'discovery', label: 'Project Discovery' },
          { id: 'active', label: 'Active Project Workspace (1)' },
          { id: 'applied', label: `Applied Projects (${appliedIds.length})` }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
              activeTab === tab.id
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20'
                : 'text-subtext hover:bg-slate-100 dark:hover:bg-white/5'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB: ACTIVE PROJECT WORKSPACE */}
      {activeTab === 'active' && (
        <div className="space-y-6 animate-fadeIn">
          {/* Pipeline Tracker Bar */}
          <div className="glass-card p-6 rounded-3xl border border-indigo-500/30 bg-white/90 dark:bg-[#0B0F19]/90 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-200 dark:border-white/10 pb-3">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-400">
                  {activeProject.company} Sponsored Capstone
                </span>
                <h3 className="text-lg font-black text-heading mt-1">{activeProject.title}</h3>
              </div>
              <span className="text-xs font-bold text-amber-400 bg-amber-500/10 px-3 py-1 rounded-xl border border-amber-500/20">
                {activeProject.reward}
              </span>
            </div>

            {/* Pipeline Stage Tracker */}
            <div className="space-y-2">
              <p className="text-[11px] font-bold text-subtext uppercase">Application Pipeline Stage:</p>
              <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5 text-center text-[10px] font-bold">
                {activeProject.pipelineStages.map((st, idx) => (
                  <div
                    key={st}
                    className={`p-2 rounded-xl border transition-all ${
                      idx <= activeProject.currentStageIdx
                        ? 'bg-indigo-600 text-white border-indigo-500 shadow-md'
                        : 'bg-slate-100 dark:bg-white/5 border-slate-200 dark:border-white/10 text-subtext opacity-50'
                    }`}
                  >
                    {st}
                  </div>
                ))}
              </div>
            </div>

            {/* Problem Statement & Metrics */}
            <div className="p-4 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 space-y-2 text-xs">
              <p className="font-bold text-heading">Problem Statement:</p>
              <p className="text-subtext leading-relaxed">{activeProject.problemStatement}</p>
              <div className="flex flex-wrap gap-4 pt-1 font-medium text-subtext">
                <span>Team: <strong>{activeProject.teamMembers.join(', ')}</strong></span> •
                <span>Mentor: <strong className="text-blue-400">{activeProject.mentor}</strong></span>
              </div>
            </div>

            {/* Workspace Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Deliverables & Prototype Upload */}
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h4 className="text-xs font-bold text-heading flex items-center gap-2">
                    <FileText className="w-4 h-4 text-indigo-400" /> Deliverables & Code Submissions
                  </h4>
                  <button
                    onClick={() => setShowSubmitModal(true)}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs"
                  >
                    <Plus className="w-3.5 h-3.5" /> Submit Code / Doc
                  </button>
                </div>

                <div className="space-y-2.5">
                  {deliverables.map((d, i) => (
                    <div key={i} className="p-3.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center justify-between text-xs">
                      <div className="space-y-0.5">
                        <p className="font-bold text-heading">{d.title}</p>
                        <p className="text-[10px] text-subtext font-mono">{d.file}</p>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">
                        {d.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Feedback & Portfolio Sync */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold text-heading flex items-center gap-2">
                  <Award className="w-4 h-4 text-purple-400" /> Evaluation & Corporate Feedback
                </h4>

                <div className="p-4 rounded-2xl bg-purple-500/10 border border-purple-500/20 space-y-2 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-purple-300">Preliminary Score:</span>
                    <span className="font-black text-sm text-emerald-400">{activeProject.evaluationScore}</span>
                  </div>
                  <p className="text-subtext">"{activeProject.feedback}"</p>
                </div>

                <button
                  onClick={() => {
                    setAddedToPortfolio(true);
                    setTimeout(() => setCurrentPage && setCurrentPage('portfolio'), 1200);
                  }}
                  disabled={addedToPortfolio}
                  className={`w-full py-2.5 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-2 ${
                    addedToPortfolio
                      ? 'bg-blue-500/20 text-blue-400 cursor-default'
                      : 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-500/20'
                  }`}
                >
                  {addedToPortfolio ? <><CheckCircle2 className="w-4 h-4" /> Added to Portfolio!</> : <><Award className="w-4 h-4" /> Add Completed Project to Digital Portfolio</>}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB: PROJECT DISCOVERY CARDS */}
      {activeTab === 'discovery' && (
        <div className="space-y-5 animate-fadeIn">
          {/* Search Bar */}
          <div className="glass-card p-4 rounded-2xl border border-slate-200 dark:border-white/10 flex items-center gap-2 bg-slate-100 dark:bg-white/5 w-full md:w-80">
            <Search className="w-4 h-4 text-subtext" />
            <input
              type="text"
              placeholder="Search project title or company..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-transparent text-xs text-heading focus:outline-none w-full"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filtered.map((proj) => {
              const isApplied = appliedIds.includes(proj.id);
              return (
                <div key={proj.id} className="glass-card p-6 rounded-2xl border border-slate-200 dark:border-white/10 space-y-4 flex flex-col justify-between hover:border-indigo-500/40 transition-all">
                  <div className="space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                          {proj.company} Sponsored
                        </span>
                        <h3 className="text-base font-bold text-heading mt-1.5">{proj.title}</h3>
                      </div>
                      <span className="text-xs font-bold text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-xl">
                        {proj.reward}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-4 text-xs text-subtext pt-2 border-t border-slate-200 dark:border-white/5">
                      <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5 text-indigo-400" /> {proj.applicants} Applicants</span>
                      <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-indigo-400" /> {proj.duration}</span>
                      <span className="flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5 text-indigo-400" /> {proj.difficulty}</span>
                    </div>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {proj.skills.map((tech, i) => (
                        <span key={i} className="text-[10px] px-2 py-0.5 rounded bg-slate-100 dark:bg-white/5 text-heading font-mono">
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-200 dark:border-white/10 flex justify-between items-center text-xs">
                    <span className="text-subtext">Deadline: <strong className="text-heading">{proj.deadline}</strong></span>
                    <button
                      onClick={() => {
                        if (!appliedIds.includes(proj.id)) setAppliedIds([...appliedIds, proj.id]);
                      }}
                      disabled={isApplied}
                      className={`px-4 py-2 rounded-xl font-bold transition-all ${
                        isApplied
                          ? 'bg-blue-500/20 text-blue-400 cursor-default'
                          : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-500/20'
                      }`}
                    >
                      {isApplied ? 'Application Submitted' : 'Submit Proposal'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Deliverable Submit Modal */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4">
          <form onSubmit={handleSubmitDeliverable} className="glass-card max-w-md w-full p-6 rounded-2xl border border-slate-200 dark:border-white/10 space-y-4 bg-white dark:bg-[#0E1322] text-heading">
            <div className="flex justify-between items-center border-b border-slate-200 dark:border-white/10 pb-3">
              <h3 className="text-sm font-bold">Submit Project Deliverable / Code</h3>
              <button type="button" onClick={() => setShowSubmitModal(false)} className="text-subtext hover:text-heading">✕</button>
            </div>

            <div>
              <label className="text-xs text-subtext font-medium block mb-1">Deliverable Title / Module</label>
              <input
                type="text"
                required
                placeholder="e.g. Model Latency Benchmark Report"
                value={newDeliverableTitle}
                onChange={(e) => setNewDeliverableTitle(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs text-heading"
              />
            </div>

            <div>
              <label className="text-xs text-subtext font-medium block mb-1">GitHub URL or Attach Document</label>
              <input type="text" placeholder="https://github.com/..." className="w-full p-2.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs text-heading" />
            </div>

            <div className="flex gap-2 pt-2">
              <button type="button" onClick={() => setShowSubmitModal(false)} className="flex-1 py-2 rounded-xl bg-slate-200 dark:bg-white/5 text-subtext text-xs font-bold">
                Cancel
              </button>
              <button type="submit" className="flex-1 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold">
                Submit Deliverable
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
