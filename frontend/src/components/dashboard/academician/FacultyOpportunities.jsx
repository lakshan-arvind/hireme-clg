import React, { useState } from 'react';
import {
  Briefcase, Search, Filter, Bookmark, CheckCircle2, Clock, MapPin,
  Building2, Calendar, Award, ChevronRight, X, Sparkles, Layers, Send
} from 'lucide-react';
import { FACULTY_OPPORTUNITIES as INITIAL_OPPORTUNITIES } from '../../../data/academicianMockData';

const STAGES = ['Saved', 'Applied', 'Under Review', 'Selected', 'Completed'];

const CATEGORIES = [
  'All Categories',
  'Faculty Development Program (FDP)',
  'Faculty Internship',
  'Workshops & Training',
  'Industrial Training',
  'Guest Lectures',
  'Industry Projects'
];

export default function FacultyOpportunities() {
  const [opportunities, setOpportunities] = useState([
    ...INITIAL_OPPORTUNITIES,
    {
      id: 'fop_04',
      organization: 'Intel India AI Hub',
      logo: '💻',
      title: 'Edge AI & OpenVINO Industrial Training for Professors',
      category: 'Industrial Training',
      workMode: 'Hybrid',
      location: 'Hyderabad, TS',
      duration: '3 Weeks (Nov 2026)',
      skills: ['OpenVINO', 'Edge AI', 'Computer Vision'],
      eligibility: 'Engineering & CS Faculty',
      deadline: 'Oct 20, 2026',
      status: 'Under Review'
    },
    {
      id: 'fop_05',
      organization: 'Tata Consultancy Services',
      logo: '🔷',
      title: 'TCS Industry Mentorship Program for AI & DS Academic Leaders',
      category: 'Industry Projects',
      workMode: 'Remote',
      location: 'Online',
      duration: '6 Months',
      skills: ['Project Management', 'Industry AI', 'Student Guidance'],
      eligibility: 'Associate & Full Professors',
      deadline: 'Nov 01, 2026',
      status: 'Selected'
    }
  ]);

  const [activeTab, setActiveTab] = useState('discovery'); // 'discovery' | 'tracking'
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [selectedWorkMode, setSelectedWorkMode] = useState('All');
  const [activePipelineFilter, setActivePipelineFilter] = useState('All');
  const [selectedOpportunityModal, setSelectedOpportunityModal] = useState(null);

  // Filters calculation for Discovery Tab
  const filteredDiscovery = opportunities.filter((opp) => {
    const matchesSearch =
      opp.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      opp.organization.toLowerCase().includes(searchQuery.toLowerCase()) ||
      opp.skills.some(s => s.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesCategory =
      selectedCategory === 'All Categories' || opp.category === selectedCategory;

    const matchesWorkMode =
      selectedWorkMode === 'All' || opp.workMode === selectedWorkMode;

    return matchesSearch && matchesCategory && matchesWorkMode;
  });

  // Filter for Application Tracking Pipeline Tab
  const filteredPipeline = opportunities.filter((opp) => {
    if (activePipelineFilter === 'All') return true;
    return opp.status === activePipelineFilter;
  });

  const updateOpportunityStatus = (id, newStatus) => {
    setOpportunities(prev =>
      prev.map(opp => opp.id === id ? { ...opp, status: newStatus } : opp)
    );
    if (selectedOpportunityModal && selectedOpportunityModal.id === id) {
      setSelectedOpportunityModal(prev => ({ ...prev, status: newStatus }));
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Briefcase className="w-7 h-7 text-indigo-500" /> Faculty Opportunities & FDP Catalog
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Discover faculty internships, development programs (FDP), industrial training & track your application lifecycle
          </p>
        </div>

        {/* Tab Toggle Buttons */}
        <div className="flex p-1 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 self-start md:self-auto">
          <button
            onClick={() => setActiveTab('discovery')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'discovery'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Explore Opportunities ({filteredDiscovery.length})
          </button>
          <button
            onClick={() => setActiveTab('tracking')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'tracking'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Application Tracker
            <span className="px-2 py-0.5 rounded-full text-[10px] bg-indigo-500/20 text-indigo-200">
              {opportunities.filter(o => o.status !== 'Saved').length}
            </span>
          </button>
        </div>
      </div>

      {/* DISCOVERY TAB CONTENT */}
      {activeTab === 'discovery' && (
        <div className="space-y-6">
          {/* Search & Filter Controls */}
          <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex flex-col md:flex-row gap-4">
              {/* Search Bar */}
              <div className="flex-1 relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  placeholder="Search by title, organization, or skill (e.g. MLOps, CUDA, IISc)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              {/* Category Filter */}
              <div className="w-full md:w-64">
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500"
                >
                  {CATEGORIES.map((cat, idx) => (
                    <option key={idx} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              {/* Work Mode Filter */}
              <div className="w-full md:w-44">
                <select
                  value={selectedWorkMode}
                  onChange={(e) => setSelectedWorkMode(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500"
                >
                  <option value="All">All Modes</option>
                  <option value="Hybrid">Hybrid</option>
                  <option value="On-site">On-site</option>
                  <option value="Remote">Remote</option>
                </select>
              </div>
            </div>
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredDiscovery.map((opp) => (
              <div
                key={opp.id}
                className="group rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm hover:shadow-xl hover:border-indigo-500/50 transition-all flex flex-col justify-between space-y-4 relative"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-3xl p-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 shadow-sm">{opp.logo}</span>
                      <div>
                        <span className="text-[11px] font-extrabold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider block">
                          {opp.organization}
                        </span>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white line-clamp-1 group-hover:text-indigo-500 transition-colors">
                          {opp.title}
                        </h3>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    <span className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20">
                      {opp.category}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                      {opp.workMode}
                    </span>
                  </div>

                  <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 pt-2">
                    <p className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>Duration: <strong>{opp.duration}</strong></span>
                    </p>
                    <p className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      <span>Location: <strong>{opp.location}</strong></span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Award className="w-3.5 h-3.5 text-slate-400" />
                      <span>Eligibility: <strong>{opp.eligibility}</strong></span>
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1 pt-2">
                    {opp.skills.map((skill, idx) => (
                      <span key={idx} className="px-2 py-0.5 rounded text-[10px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-[11px] text-slate-400 font-medium">Deadline: {opp.deadline}</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => updateOpportunityStatus(opp.id, opp.status === 'Saved' ? 'Applied' : 'Saved')}
                      className={`p-2 rounded-xl border transition-colors ${
                        opp.status === 'Saved'
                          ? 'bg-amber-500/10 border-amber-500/30 text-amber-500'
                          : 'border-slate-200 dark:border-slate-700 text-slate-400 hover:text-amber-500'
                      }`}
                      title={opp.status === 'Saved' ? 'Saved' : 'Save opportunity'}
                    >
                      <Bookmark className="w-4 h-4 fill-current" />
                    </button>

                    <button
                      onClick={() => setSelectedOpportunityModal(opp)}
                      className="px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all shadow-md shadow-indigo-600/20"
                    >
                      View & Apply
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* APPLICATION TRACKING PIPELINE TAB CONTENT */}
      {activeTab === 'tracking' && (
        <div className="space-y-6">
          {/* Pipeline Stage Filter Bar */}
          <div className="flex border-b border-slate-200 dark:border-slate-800 overflow-x-auto gap-2 pb-3">
            {['All', ...STAGES].map((stage) => {
              const count = stage === 'All'
                ? opportunities.length
                : opportunities.filter(o => o.status === stage).length;
              return (
                <button
                  key={stage}
                  onClick={() => setActivePipelineFilter(stage)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
                    activePipelineFilter === stage
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  <span>{stage}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] ${
                    activePipelineFilter === stage ? 'bg-white/20 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                  }`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Pipeline Cards View */}
          <div className="space-y-4">
            {filteredPipeline.map((opp) => (
              <div
                key={opp.id}
                className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6 hover:border-indigo-500/40 transition-all"
              >
                <div className="flex items-start gap-4">
                  <span className="text-3xl p-3 rounded-2xl bg-slate-100 dark:bg-slate-800 shadow-sm shrink-0">{opp.logo}</span>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">{opp.organization}</span>
                      <span className="text-xs text-slate-400">• {opp.category}</span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">{opp.title}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Duration: <strong>{opp.duration}</strong> | Location: <strong>{opp.location}</strong> ({opp.workMode})
                    </p>
                  </div>
                </div>

                {/* Lifecycle Pipeline Visual Stepper */}
                <div className="flex flex-col items-end gap-3 shrink-0">
                  <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800/80 p-2 rounded-2xl border border-slate-200 dark:border-slate-700">
                    {STAGES.map((stg, i) => {
                      const isCurrent = opp.status === stg;
                      const isPast = STAGES.indexOf(opp.status) >= i;
                      return (
                        <button
                          key={stg}
                          onClick={() => updateOpportunityStatus(opp.id, stg)}
                          title={`Click to set stage to ${stg}`}
                          className={`px-2.5 py-1 rounded-xl text-[10px] font-extrabold transition-all ${
                            isCurrent
                              ? 'bg-indigo-600 text-white shadow-sm'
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
                  <span className="text-[11px] text-slate-400 font-medium">Click any status tag to update pipeline stage</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Opportunity Detail & Application Modal */}
      {selectedOpportunityModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl space-y-6 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setSelectedOpportunityModal(null)}
              className="absolute right-5 top-5 p-2 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-4">
              <span className="text-4xl p-3 rounded-2xl bg-slate-100 dark:bg-slate-800">{selectedOpportunityModal.logo}</span>
              <div>
                <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
                  {selectedOpportunityModal.organization}
                </span>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">{selectedOpportunityModal.title}</h2>
                <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-500/10 text-purple-600 dark:text-purple-400">
                  {selectedOpportunityModal.category}
                </span>
              </div>
            </div>

            <div className="space-y-4 text-xs text-slate-700 dark:text-slate-300">
              <div className="grid grid-cols-2 gap-3 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                <div><strong>Duration:</strong> {selectedOpportunityModal.duration}</div>
                <div><strong>Work Mode:</strong> {selectedOpportunityModal.workMode}</div>
                <div><strong>Location:</strong> {selectedOpportunityModal.location}</div>
                <div><strong>Deadline:</strong> {selectedOpportunityModal.deadline}</div>
                <div className="col-span-2"><strong>Eligibility:</strong> {selectedOpportunityModal.eligibility}</div>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 dark:text-white text-sm mb-1.5">Required Skills & Expertise</h4>
                <div className="flex flex-wrap gap-1.5">
                  {selectedOpportunityModal.skills.map((skill, idx) => (
                    <span key={idx} className="px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-medium">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 dark:text-white text-sm mb-1.5">Current Status in Pipeline</h4>
                <div className="flex flex-wrap gap-2">
                  {STAGES.map((stg) => (
                    <button
                      key={stg}
                      onClick={() => updateOpportunityStatus(selectedOpportunityModal.id, stg)}
                      className={`px-3 py-1.5 rounded-xl font-bold transition-all ${
                        selectedOpportunityModal.status === stg
                          ? 'bg-indigo-600 text-white shadow-md'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {stg}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <button
                onClick={() => setSelectedOpportunityModal(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Close
              </button>
              <button
                onClick={() => {
                  updateOpportunityStatus(selectedOpportunityModal.id, 'Applied');
                  setSelectedOpportunityModal(null);
                }}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 flex items-center gap-2"
              >
                <Send className="w-4 h-4" /> Submit Application
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
