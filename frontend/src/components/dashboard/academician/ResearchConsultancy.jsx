import React, { useState } from 'react';
import {
  BookOpen, Search, Plus, Filter, CheckCircle2, Clock, FileText, Send,
  Bookmark, ChevronRight, X, Sparkles, Building2, Layers, Upload, Award
} from 'lucide-react';
import { RESEARCH_OPPORTUNITIES as INITIAL_RESEARCH } from '../../../data/academicianMockData';

const RESEARCH_STAGES = ['Proposed', 'Applied', 'Selected', 'Active', 'Submitted', 'Completed'];

export default function ResearchConsultancy() {
  const [researchList, setResearchList] = useState(INITIAL_RESEARCH);
  const [activeTab, setActiveTab] = useState('catalog'); // 'catalog' | 'my-projects'
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedArea, setSelectedArea] = useState('All');
  const [selectedModalItem, setSelectedModalItem] = useState(null);
  const [outcomeSubmissionModal, setOutcomeSubmissionModal] = useState(null);
  const [outcomeText, setOutcomeText] = useState('');
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  // Filter research list
  const filteredCatalog = researchList.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.organization.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.problemStatement.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesArea = selectedArea === 'All' || item.researchArea.includes(selectedArea);
    return matchesSearch && matchesArea;
  });

  const updateStage = (id, newStage) => {
    setResearchList(prev =>
      prev.map(item => item.id === id ? { ...item, status: newStage } : item)
    );
    if (selectedModalItem && selectedModalItem.id === id) {
      setSelectedModalItem(prev => ({ ...prev, status: newStage }));
    }
  };

  const handleOutcomeSubmit = (e) => {
    e.preventDefault();
    if (!outcomeText.trim()) return;
    updateStage(outcomeSubmissionModal.id, 'Submitted');
    setSubmittedSuccess(true);
    setTimeout(() => {
      setSubmittedSuccess(false);
      setOutcomeSubmissionModal(null);
      setOutcomeText('');
    }, 2000);
  };

  return (
    <div className="space-y-8 animate-fadeIn max-w-7xl mx-auto">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <BookOpen className="w-7 h-7 text-purple-500" /> Research & Consultancy Hub
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Industry-sponsored research grants, consultancy briefs, collaborative research & outcome tracking
          </p>
        </div>

        <div className="flex p-1 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 self-start md:self-auto">
          <button
            onClick={() => setActiveTab('catalog')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'catalog'
                ? 'bg-purple-600 text-white shadow-md'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Research Briefs ({filteredCatalog.length})
          </button>
          <button
            onClick={() => setActiveTab('my-projects')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'my-projects'
                ? 'bg-purple-600 text-white shadow-md'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            My Grants & Tracker
            <span className="px-2 py-0.5 rounded-full text-[10px] bg-purple-500/20 text-purple-200">
              {researchList.length}
            </span>
          </button>
        </div>
      </div>

      {/* CATALOG TAB */}
      {activeTab === 'catalog' && (
        <div className="space-y-6">
          {/* Filter Bar */}
          <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                placeholder="Search research title, problem statement, or sponsor (e.g. Google, TCS, GenAI)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-purple-500"
              />
            </div>

            <div className="w-full md:w-60">
              <select
                value={selectedArea}
                onChange={(e) => setSelectedArea(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 focus:outline-none focus:border-purple-500"
              >
                <option value="All">All Research Areas</option>
                <option value="Computer Vision">Computer Vision & GenAI</option>
                <option value="Cybersecurity">Cybersecurity & Code Intelligence</option>
                <option value="Privacy">Privacy & Federated ML</option>
              </select>
            </div>
          </div>

          {/* Research Cards */}
          <div className="space-y-6">
            {filteredCatalog.map((item) => (
              <div
                key={item.id}
                className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl hover:border-purple-500/40 transition-all space-y-4"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <span className="text-3xl p-3 rounded-2xl bg-slate-100 dark:bg-slate-800 shadow-sm">{item.logo}</span>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-extrabold text-purple-600 dark:text-purple-400 uppercase tracking-wider">
                          {item.organization}
                        </span>
                        <span className="text-xs text-slate-400">• {item.researchArea}</span>
                      </div>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">{item.title}</h3>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="px-3.5 py-1.5 rounded-full text-xs font-extrabold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                      {item.fundingStatus}
                    </span>
                    <button
                      onClick={() => setSelectedModalItem(item)}
                      className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition-all shadow-md shadow-purple-600/20"
                    >
                      View Details & Apply
                    </button>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-700/60 space-y-2">
                  <p className="text-xs text-slate-700 dark:text-slate-300">
                    <strong className="font-bold text-slate-900 dark:text-white">Industry Problem Statement: </strong>
                    {item.problemStatement}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-slate-600 dark:text-slate-300 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex flex-wrap gap-2">
                    <span className="font-bold text-slate-900 dark:text-white">Required Expertise:</span>
                    {item.requiredExpertise.map((exp, idx) => (
                      <span key={idx} className="px-2 py-0.5 rounded text-[10px] font-semibold bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300">
                        {exp}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center gap-4 text-slate-500 dark:text-slate-400">
                    <span>Duration: <strong>{item.duration}</strong></span>
                    <span>Deadline: <strong>{item.deadline}</strong></span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TRACKER TAB */}
      {activeTab === 'my-projects' && (
        <div className="space-y-6">
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Research Project Lifecycle Pipeline
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Track research stages: Proposed → Applied → Selected → Active → Submitted → Completed
            </p>
          </div>

          <div className="space-y-4">
            {researchList.map((item) => (
              <div
                key={item.id}
                className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <span className="text-3xl p-3 rounded-2xl bg-slate-100 dark:bg-slate-800">{item.logo}</span>
                    <div>
                      <span className="text-xs font-bold text-purple-600 dark:text-purple-400 uppercase tracking-wider">{item.organization}</span>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">{item.title}</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Funding: {item.fundingStatus} | Area: {item.researchArea}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setOutcomeSubmissionModal(item)}
                      className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all shadow-md shadow-indigo-600/20 flex items-center gap-1.5"
                    >
                      <Upload className="w-3.5 h-3.5" /> Submit Outcomes
                    </button>
                  </div>
                </div>

                {/* Pipeline Stepper */}
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex items-center justify-between flex-wrap gap-2 bg-slate-50 dark:bg-slate-800/60 p-3 rounded-2xl border border-slate-200 dark:border-slate-700">
                    {RESEARCH_STAGES.map((stg, i) => {
                      const isCurrent = item.status === stg;
                      const isPast = RESEARCH_STAGES.indexOf(item.status) >= i;
                      return (
                        <button
                          key={stg}
                          onClick={() => updateStage(item.id, stg)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                            isCurrent
                              ? 'bg-purple-600 text-white shadow-md'
                              : isPast
                              ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                              : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
                          }`}
                        >
                          {stg}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Research Opportunity Modal */}
      {selectedModalItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl space-y-6 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setSelectedModalItem(null)}
              className="absolute right-5 top-5 p-2 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-4">
              <span className="text-4xl p-3 rounded-2xl bg-slate-100 dark:bg-slate-800">{selectedModalItem.logo}</span>
              <div>
                <span className="text-xs font-bold text-purple-600 dark:text-purple-400 uppercase tracking-wider">{selectedModalItem.organization}</span>
                <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">{selectedModalItem.title}</h2>
                <span className="inline-block mt-1 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  {selectedModalItem.fundingStatus}
                </span>
              </div>
            </div>

            <div className="space-y-4 text-xs text-slate-700 dark:text-slate-300">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-2">
                <h4 className="font-bold text-slate-900 dark:text-white text-sm">Problem Statement & Scope</h4>
                <p>{selectedModalItem.problemStatement}</p>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 dark:text-white text-sm mb-1.5">Expected Deliverables & Outcomes</h4>
                <ul className="list-disc list-inside space-y-1">
                  {selectedModalItem.expectedOutcomes.map((out, idx) => (
                    <li key={idx} className="font-medium">{out}</li>
                  ))}
                </ul>
              </div>

              <div className="grid grid-cols-2 gap-3 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                <div><strong>Research Area:</strong> {selectedModalItem.researchArea}</div>
                <div><strong>Duration:</strong> {selectedModalItem.duration}</div>
                <div><strong>Eligibility:</strong> {selectedModalItem.eligibility}</div>
                <div><strong>Application Deadline:</strong> {selectedModalItem.deadline}</div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <button
                onClick={() => setSelectedModalItem(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Close
              </button>
              <button
                onClick={() => {
                  updateStage(selectedModalItem.id, 'Applied');
                  setSelectedModalItem(null);
                }}
                className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow-lg shadow-purple-600/30 flex items-center gap-2"
              >
                <Send className="w-4 h-4" /> Submit Research Proposal
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Outcome Submission Modal */}
      {outcomeSubmissionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl space-y-6 relative">
            <button
              onClick={() => setOutcomeSubmissionModal(null)}
              className="absolute right-5 top-5 p-2 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Upload className="w-5 h-5 text-indigo-500" /> Submit Research Outcome & Report
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {outcomeSubmissionModal.title} ({outcomeSubmissionModal.organization})
              </p>
            </div>

            {submittedSuccess ? (
              <div className="p-6 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
                <h3 className="text-sm font-bold text-emerald-600 dark:text-emerald-400">Outcome Submitted Successfully!</h3>
                <p className="text-xs text-slate-500">Project status updated to 'Submitted'.</p>
              </div>
            ) : (
              <form onSubmit={handleOutcomeSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1.5">
                    Research Summary / Patent / Publication Link
                  </label>
                  <textarea
                    rows={4}
                    value={outcomeText}
                    onChange={(e) => setOutcomeText(e.target.value)}
                    placeholder="Provide details of research outcomes, repository URLs, published papers or patent filing numbers..."
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-purple-500"
                    required
                  />
                </div>

                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setOutcomeSubmissionModal(null)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/30"
                  >
                    Submit Deliverables
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
