import React, { useState, useMemo, useEffect } from 'react';
import {
  Search, Filter, Briefcase, MapPin, Clock, TrendingUp, Sparkles,
  Bookmark, BookmarkCheck, ChevronRight, X, CheckCircle2, SlidersHorizontal,
  Building2, Users, Star, ArrowUpRight, Brain, RotateCcw, Loader2
} from 'lucide-react';
import { getPersonalizedRecommendations } from '../../../utils/aiMatchingEngine';
import useLiveOpportunities from '../../../hooks/useLiveOpportunities';
import { getMyApplications } from '../../../services/applicationService';
import MyApplicationReports from './MyApplicationReports';
import { isMockMode } from '../../../services/apiClient';
import OpportunityOnboarding from './OpportunityOnboarding';
import OpportunityDetailModal from './OpportunityDetailModal';

export default function JobsInternships({ setCurrentPage }) {
  const [userPrefs, setUserPrefs] = useState({
    targetRoles: ['AI/ML Engineer', 'Full Stack Engineer'],
    preferredIndustries: ['Product Technology', 'E-Commerce', 'FinTech / Logistics'],
    technicalSkills: ['Python', 'React.js', 'Machine Learning', 'PyTorch', 'FastAPI'],
    workModes: ['Hybrid', 'Remote'],
    locations: ['Bangalore, KA', 'Hyderabad, TS'],
    dreamCompanies: ['Google', 'Microsoft', 'Amazon', 'Zepto']
  });

  const [showOnboarding, setShowOnboarding] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisStepText, setAnalysisStepText] = useState('Analyzing your skills, interests and career goals...');

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('All'); // 'All', 'Full-time Job', 'Internship'
  const [selectedMode, setSelectedMode] = useState('All'); // 'All', 'Hybrid', 'Remote', 'On-site'
  const [sortBy, setSortBy] = useState('match'); // 'match', 'newest', 'package'
  const [minMatch, setMinMatch] = useState(0);

  const [selectedOpp, setSelectedOpp] = useState(null);
  const [appliedIds, setAppliedIds] = useState([]);
  const [reportsKey, setReportsKey] = useState(0);
  const [savedIds, setSavedIds] = useState(['opp_google_01']);
  // Every company posting, kept in sync (polling, tab focus, same-browser broadcast).
  const {
    opportunities: apiJobs, loading: loadingJobs, error: jobsError, lastUpdated, refresh: refreshJobs,
  } = useLiveOpportunities();

  useEffect(() => {
    if (isMockMode()) return undefined;
    let cancelled = false;
    getMyApplications()
      .then((res) => {
        if (cancelled) return;
        setAppliedIds((res.applications || []).filter((a) => a.submitted).map((a) => a.opportunity_id));
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [apiJobs.length]);

  // Deep link from other pages ("View & apply" on an internship, project, …).
  useEffect(() => {
    if (!apiJobs.length) return;
    let wanted = null;
    try { wanted = sessionStorage.getItem('hireme:open-opportunity'); } catch { /* storage blocked */ }
    if (!wanted) return;
    const match = apiJobs.find((o) => String(o.id) === wanted);
    if (match) {
      setSelectedOpp(match);
      try { sessionStorage.removeItem('hireme:open-opportunity'); } catch { /* storage blocked */ }
    }
  }, [apiJobs]);

  // Calculate AI Recommendations
  const recommendations = useMemo(() => {
    if (!isMockMode()) return apiJobs;
    return getPersonalizedRecommendations(userPrefs);
  }, [userPrefs, apiJobs]);

  // Filter & Sort Logic
  const filteredOpportunities = useMemo(() => {
    return recommendations
      .filter(item => {
        const matchesSearch =
          item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (item.skills || []).some(s => s.toLowerCase().includes(searchTerm.toLowerCase()));

        const matchesType = selectedType === 'All' || item.type === selectedType;
        const matchesMode = selectedMode === 'All' || item.workMode === selectedMode;
        const matchesScore = item.matchPercentage >= minMatch;

        return matchesSearch && matchesType && matchesMode && matchesScore;
      })
      .sort((a, b) => {
        if (sortBy === 'match') return b.matchPercentage - a.matchPercentage;
        if (sortBy === 'newest') return a.postedDaysAgo - b.postedDaysAgo;
        return b.matchPercentage - a.matchPercentage;
      });
  }, [recommendations, searchTerm, selectedType, selectedMode, minMatch, sortBy]);

  const handleCompleteOnboarding = (newPrefs) => {
    setUserPrefs(newPrefs);
    setShowOnboarding(false);
    setIsAnalyzing(true);
    setAnalysisStepText('Analyzing your skills, interests and career goals...');

    setTimeout(() => {
      setAnalysisStepText('Matching technical stack with 500+ active hiring partners...');
    }, 800);

    setTimeout(() => {
      setAnalysisStepText('Calculating match confidence scores & ranking recommendations...');
    }, 1500);

    setTimeout(() => {
      setIsAnalyzing(false);
    }, 2200);
  };

  const handleToggleSave = (id, e) => {
    e.stopPropagation();
    setSavedIds(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleApply = (id) => {
    if (!appliedIds.includes(id)) {
      setAppliedIds((prev) => [...prev, id]);
    }
  };

  const typeTabs = ['All', ...Array.from(new Set(['Full-time Job', 'Internship', ...recommendations.map((o) => o.type).filter(Boolean)]))];

  if (loadingJobs) {
    return (
      <div className="flex items-center justify-center p-20">
        <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
        <span className="ml-3 text-sm text-subtext">Loading job openings from companies...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Header Banner */}
      <div className="glass-card p-6 rounded-3xl border border-slate-200 dark:border-white/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-gradient-to-r from-blue-600/10 via-cyan-500/10 to-indigo-600/10">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-blue-500/10 text-blue-500 border border-blue-500/20">
              AI Opportunity Matcher
            </span>
            <span className="text-xs text-subtext font-mono">• {recommendations.length} open {recommendations.length === 1 ? 'opportunity' : 'opportunities'}</span>
            {!isMockMode() && (
              <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400" title="Updates automatically when companies post">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Live
              </span>
            )}
          </div>
          <h2 className="text-xl font-extrabold text-heading mt-1 flex items-center gap-2">
            <Briefcase className="w-6 h-6 text-blue-500" />
            Jobs & AI Opportunity Recommendations
          </h2>
          <p className="text-xs text-subtext mt-1">
            Personalized role recommendations ranked by HireMe AI Skill Engine.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full md:w-auto">
          {!isMockMode() && (
            <button
              type="button"
              onClick={refreshJobs}
              className="flex items-center gap-2 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-bold text-heading hover:bg-slate-100 dark:hover:bg-white/5"
              title={lastUpdated ? `Updated ${lastUpdated.toLocaleTimeString()}` : 'Refresh'}
            >
              <RotateCcw className="w-3.5 h-3.5" /> Refresh
            </button>
          )}
          <button
            onClick={() => setShowOnboarding(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-lg shadow-blue-500/20 transition-all"
          >
            <Sparkles className="w-4 h-4" />
            Customize AI Preferences
          </button>
        </div>
      </div>

      {jobsError && (
        <div className="flex items-center justify-between gap-3 p-3 rounded-xl border border-amber-500/30 bg-amber-500/10 text-xs text-amber-700 dark:text-amber-300">
          <span>Couldn't refresh company postings ({jobsError}). Showing the last loaded list.</span>
          <button type="button" onClick={refreshJobs} className="font-bold underline">Retry</button>
        </div>
      )}

      {/* Applications the student already made, with their AI assessment reports */}
      <MyApplicationReports refreshKey={reportsKey} />

      {/* ONBOARDING WIZARD MODAL / OVERLAY */}
      {showOnboarding && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full relative my-auto">
            <button
              onClick={() => setShowOnboarding(false)}
              className="absolute top-4 right-4 z-50 p-2 rounded-xl bg-slate-200 dark:bg-white/10 text-subtext hover:text-heading"
            >
              <X className="w-5 h-5" />
            </button>
            <OpportunityOnboarding
              initialPreferences={userPrefs}
              onComplete={handleCompleteOnboarding}
            />
          </div>
        </div>
      )}

      {/* AI ANALYSIS LOADING STATE */}
      {isAnalyzing ? (
        <div className="glass-card p-12 rounded-3xl border border-slate-200 dark:border-white/10 text-center space-y-5 my-8 bg-white/80 dark:bg-[#0B0F19]/80 backdrop-blur-xl">
          <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-blue-600 to-cyan-400 p-1 mx-auto animate-spin">
            <div className="w-full h-full rounded-full bg-slate-950 flex items-center justify-center text-blue-400">
              <Brain className="w-8 h-8 animate-pulse" />
            </div>
          </div>
          <div>
            <h3 className="text-lg font-black text-heading tracking-tight">{analysisStepText}</h3>
            <p className="text-xs text-subtext mt-1">Cross-analyzing PyTorch, React, and FastAPI skill profiles against open positions.</p>
          </div>
          <div className="w-64 bg-slate-200 dark:bg-white/10 h-2 rounded-full mx-auto overflow-hidden">
            <div className="bg-gradient-to-r from-blue-500 via-cyan-400 to-blue-400 h-full rounded-full animate-pulse w-3/4" />
          </div>
        </div>
      ) : (
        <>
          {/* SEARCH, FILTER & SORT BAR */}
          <div className="glass-card p-4 rounded-2xl border border-slate-200 dark:border-white/10 space-y-4">
            <div className="flex flex-col md:flex-row items-center justify-between gap-3">
              {/* Search Bar */}
              <div className="flex items-center gap-2 bg-slate-100 dark:bg-white/5 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 w-full md:w-80">
                <Search className="w-4 h-4 text-subtext" />
                <input
                  type="text"
                  placeholder="Search job title, company or skill..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="bg-transparent text-xs text-heading focus:outline-none w-full placeholder:text-subtext"
                />
                {searchTerm && (
                  <button onClick={() => setSearchTerm('')} className="text-subtext hover:text-heading">
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Quick Type Tabs */}
              <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-white/5 p-1 rounded-xl border border-slate-200 dark:border-white/10 overflow-x-auto w-full md:w-auto">
                {typeTabs.map((type) => (
                  <button
                    key={type}
                    onClick={() => setSelectedType(type)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                      selectedType === type
                        ? 'bg-blue-600 text-white shadow-md'
                        : 'text-subtext hover:text-heading'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>

              {/* Work Mode Dropdown & Sort */}
              <div className="flex items-center gap-2 w-full md:w-auto justify-end">
                <select
                  value={selectedMode}
                  onChange={(e) => setSelectedMode(e.target.value)}
                  className="bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs text-heading font-semibold p-2 rounded-xl focus:outline-none"
                >
                  <option value="All">All Modes</option>
                  <option value="Hybrid">Hybrid</option>
                  <option value="Remote">Remote</option>
                  <option value="On-site">On-site</option>
                </select>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs text-heading font-semibold p-2 rounded-xl focus:outline-none"
                >
                  <option value="match">Sort by AI Match</option>
                  <option value="newest">Sort by Newest</option>
                </select>
              </div>
            </div>
          </div>

          {/* RECOMMENDATIONS FEED GRID */}
          {filteredOpportunities.length === 0 ? (
            <div className="glass-card p-10 rounded-2xl border border-slate-200 dark:border-white/10 text-center space-y-3">
              <Briefcase className="w-10 h-10 text-subtext mx-auto" />
              <h3 className="text-base font-bold text-heading">
                {recommendations.length ? 'No Opportunities Found' : 'No openings posted yet'}
              </h3>
              <p className="text-xs text-subtext">
                {recommendations.length
                  ? 'Try resetting search keywords or adjusting your preference filters.'
                  : 'As soon as a company posts a job, internship, apprenticeship or project it will appear here automatically.'}
              </p>
              <button
                onClick={() => { setSearchTerm(''); setSelectedType('All'); setSelectedMode('All'); }}
                className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredOpportunities.map((opp) => {
                const isApplied = appliedIds.includes(opp.id);
                const isSaved = savedIds.includes(opp.id);

                return (
                  <div
                    key={opp.id}
                    onClick={() => setSelectedOpp(opp)}
                    className="glass-card p-6 rounded-3xl border border-slate-200 dark:border-white/10 hover:border-blue-500/40 transition-all cursor-pointer flex flex-col justify-between space-y-4 group relative overflow-hidden bg-white/80 dark:bg-[#0B0F19]/80 backdrop-blur-xl"
                  >
                    {/* Top Company Info & AI Score Badge */}
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-white/10 flex items-center justify-center text-2xl shadow-md flex-shrink-0">
                            {opp.logo}
                          </div>
                          <div>
                            <h3 className="font-bold text-heading text-base group-hover:text-blue-500 transition-colors line-clamp-1">
                              {opp.title}
                            </h3>
                            <p className="text-xs text-subtext font-medium flex items-center gap-1.5">
                              <Building2 className="w-3.5 h-3.5 text-subtext" /> {opp.company}
                            </p>
                          </div>
                        </div>

                        {/* AI Match Badge */}
                        <div className="flex flex-col items-end flex-shrink-0">
                          <span className="text-xs font-black px-2.5 py-1 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-md shadow-blue-500/20 flex items-center gap-1">
                            <Sparkles className="w-3 h-3" /> {opp.matchPercentage}% Match
                          </span>
                        </div>
                      </div>

                      {/* Opportunity Meta Info */}
                      <div className="flex flex-wrap gap-2 text-xs pt-1">
                        <span className="px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-subtext font-medium flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-rose-500" /> {opp.location}
                        </span>
                        <span className="px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-subtext font-medium flex items-center gap-1">
                          <Briefcase className="w-3 h-3 text-blue-500" /> {opp.workMode}
                        </span>
                        {opp.package && (
                          <span className="px-2.5 py-1 rounded-xl bg-blue-500/10 text-blue-700 dark:text-blue-300 border border-blue-500/20 font-bold">
                            {opp.package}
                          </span>
                        )}
                      </div>

                      {/* Required Skill Chips */}
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {opp.skills.slice(0, 4).map((sk, i) => (
                          <span key={i} className="text-[10px] px-2 py-0.5 rounded-md bg-blue-500/10 text-blue-400 border border-blue-500/15 font-mono">
                            {sk}
                          </span>
                        ))}
                        {opp.skills.length > 4 && (
                          <span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/5 text-subtext">
                            +{opp.skills.length - 4} more
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Card Footer Actions */}
                    <div className="pt-3 border-t border-slate-200 dark:border-white/10 flex items-center justify-between">
                      <span className="text-[11px] text-subtext">
                        Apply by <strong className="text-heading">{opp.deadline}</strong>
                      </span>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={(e) => handleToggleSave(opp.id, e)}
                          className={`p-2 rounded-xl transition-all ${
                            isSaved ? 'text-amber-400 bg-amber-400/10' : 'text-subtext hover:text-heading hover:bg-slate-100 dark:hover:bg-white/5'
                          }`}
                        >
                          {isSaved ? <BookmarkCheck className="w-4 h-4 fill-current" /> : <Bookmark className="w-4 h-4" />}
                        </button>

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedOpp(opp);
                          }}
                          className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-1 transition-all shadow-md shadow-blue-500/20"
                        >
                          View Details <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* JOB / COMPANY DETAIL DRAWER MODAL */}
      {selectedOpp && (
        <OpportunityDetailModal
          opportunity={selectedOpp}
          onClose={() => { setSelectedOpp(null); setReportsKey((k) => k + 1); }}
          onApply={handleApply}
          isApplied={appliedIds.includes(selectedOpp.id)}
          setCurrentPage={setCurrentPage}
        />
      )}
    </div>
  );
}
