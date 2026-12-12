import React, { useState, useMemo, useEffect } from 'react';
import {
  Search, Briefcase, MapPin, Sparkles, Bookmark, BookmarkCheck, ChevronRight, X,
  Building2, RotateCcw, Loader2, CheckCircle2,
} from 'lucide-react';
import useLiveOpportunities from '../../../hooks/useLiveOpportunities';
import { getMyApplications } from '../../../services/applicationService';
import { currentUserId } from '../../../services/authStorage';
import OpportunityDetailModal from './OpportunityDetailModal';

const hasMatch = (opp) => typeof opp.matchPercentage === 'number';

function savedKey() {
  return `hireme_saved_opportunities_${currentUserId() || 'guest'}`;
}

function readSaved() {
  try {
    const raw = JSON.parse(localStorage.getItem(savedKey()) || '[]');
    return Array.isArray(raw) ? raw.map(String) : [];
  } catch {
    return [];
  }
}

/** Every opening companies have posted, live, with the student's match where it can be computed. */
export default function JobsInternships({ setCurrentPage }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('All');
  const [selectedMode, setSelectedMode] = useState('All');
  const [sortBy, setSortBy] = useState('match');
  const [onlySaved, setOnlySaved] = useState(false);

  const [selectedOpp, setSelectedOpp] = useState(null);
  const [appliedIds, setAppliedIds] = useState([]);
  const [savedIds, setSavedIds] = useState(readSaved);
  const {
    opportunities, loading: loadingJobs, error: jobsError, lastUpdated, refresh: refreshJobs,
  } = useLiveOpportunities();

  const loadApplied = () => getMyApplications()
    .then((res) => setAppliedIds(
      (res.applications || []).filter((a) => a.submitted || a.resume_filename).map((a) => String(a.opportunity_id)),
    ))
    .catch(() => {});

  useEffect(() => { loadApplied(); }, [opportunities.length]);

  // Deep link from the dashboard ("View" on a recommended job).
  useEffect(() => {
    if (!opportunities.length) return;
    let wanted = null;
    try { wanted = sessionStorage.getItem('hireme:open-opportunity'); } catch { /* storage blocked */ }
    if (!wanted) return;
    const match = opportunities.find((o) => String(o.id) === wanted);
    if (match) {
      setSelectedOpp(match);
      try { sessionStorage.removeItem('hireme:open-opportunity'); } catch { /* storage blocked */ }
    }
  }, [opportunities]);

  const filteredOpportunities = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return opportunities
      .filter((item) => {
        const matchesSearch = !q
          || item.title.toLowerCase().includes(q)
          || item.company.toLowerCase().includes(q)
          || (item.skills || []).some((s) => s.toLowerCase().includes(q));
        const matchesType = selectedType === 'All' || item.type === selectedType;
        const matchesMode = selectedMode === 'All' || item.workMode === selectedMode;
        const matchesSaved = !onlySaved || savedIds.includes(String(item.id));
        return matchesSearch && matchesType && matchesMode && matchesSaved;
      })
      .sort((a, b) => {
        if (sortBy === 'match') return (b.matchPercentage ?? -1) - (a.matchPercentage ?? -1);
        return a.postedDaysAgo - b.postedDaysAgo;
      });
  }, [opportunities, searchTerm, selectedType, selectedMode, sortBy, onlySaved, savedIds]);

  const handleToggleSave = (id, e) => {
    e.stopPropagation();
    const key = String(id);
    setSavedIds((prev) => {
      const next = prev.includes(key) ? prev.filter((i) => i !== key) : [...prev, key];
      try { localStorage.setItem(savedKey(), JSON.stringify(next)); } catch { /* storage blocked */ }
      return next;
    });
  };

  const handleApply = (id) => {
    const key = String(id);
    setAppliedIds((prev) => (prev.includes(key) ? prev : [...prev, key]));
  };

  const typeTabs = ['All', ...Array.from(new Set(opportunities.map((o) => o.type).filter(Boolean)))];
  const modes = Array.from(new Set(opportunities.map((o) => o.workMode).filter(Boolean)));
  const resetFilters = () => { setSearchTerm(''); setSelectedType('All'); setSelectedMode('All'); setOnlySaved(false); };

  if (loadingJobs) {
    return (
      <div className="flex items-center justify-center p-20">
        <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
        <span className="ml-3 text-sm text-subtext">Loading openings from companies…</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="glass-card p-6 rounded-3xl border border-slate-200 dark:border-white/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-subtext">
              {opportunities.length} open {opportunities.length === 1 ? 'opportunity' : 'opportunities'}
            </span>
            <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400" title="Updates automatically when companies post">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Live
            </span>
          </div>
          <h2 className="text-xl font-extrabold text-heading mt-1 flex items-center gap-2">
            <Briefcase className="w-6 h-6 text-blue-500" />
            Jobs & Internships
          </h2>
          <p className="text-xs text-subtext mt-1">
            Openings posted by companies on HireMe. Your match is based on the skills in your profile.
          </p>
        </div>

        <button
          type="button"
          onClick={refreshJobs}
          className="flex items-center gap-2 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-bold text-heading hover:bg-slate-100 dark:hover:bg-white/5"
          title={lastUpdated ? `Updated ${lastUpdated.toLocaleTimeString()}` : 'Refresh'}
        >
          <RotateCcw className="w-3.5 h-3.5" /> Refresh
        </button>
      </div>

      {jobsError && (
        <div className="flex items-center justify-between gap-3 p-3 rounded-xl border border-amber-500/30 bg-amber-500/10 text-xs text-amber-700 dark:text-amber-300">
          <span>Couldn't refresh company postings ({jobsError}). Showing the last loaded list.</span>
          <button type="button" onClick={refreshJobs} className="font-bold underline">Retry</button>
        </div>
      )}

      {/* Search, filter & sort */}
      <div className="glass-card p-4 rounded-2xl border border-slate-200 dark:border-white/10">
        <div className="flex flex-col md:flex-row items-center justify-between gap-3">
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
              <button type="button" onClick={() => setSearchTerm('')} className="text-subtext hover:text-heading" aria-label="Clear search">
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-white/5 p-1 rounded-xl border border-slate-200 dark:border-white/10 overflow-x-auto w-full md:w-auto">
            {typeTabs.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setSelectedType(type)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                  selectedType === type ? 'bg-blue-600 text-white shadow-md' : 'text-subtext hover:text-heading'
                }`}
              >
                {type}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto justify-end">
            <button
              type="button"
              onClick={() => setOnlySaved((v) => !v)}
              aria-pressed={onlySaved}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border ${
                onlySaved ? 'bg-amber-400/15 text-amber-700 dark:text-amber-300 border-amber-400/30' : 'bg-slate-100 dark:bg-white/5 text-heading border-slate-200 dark:border-white/10'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" /> Saved ({savedIds.length})
            </button>
            <select
              value={selectedMode}
              onChange={(e) => setSelectedMode(e.target.value)}
              className="bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs text-heading font-semibold p-2 rounded-xl focus:outline-none"
            >
              <option value="All">All Modes</option>
              {modes.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs text-heading font-semibold p-2 rounded-xl focus:outline-none"
            >
              <option value="match">Sort by Match</option>
              <option value="newest">Sort by Newest</option>
            </select>
          </div>
        </div>
      </div>

      {filteredOpportunities.length === 0 ? (
        <div className="glass-card p-10 rounded-2xl border border-slate-200 dark:border-white/10 text-center space-y-3">
          <Briefcase className="w-10 h-10 text-subtext mx-auto" />
          <h3 className="text-base font-bold text-heading">
            {opportunities.length ? 'No openings match your filters' : 'No openings posted yet'}
          </h3>
          <p className="text-xs text-subtext">
            {opportunities.length
              ? 'Try clearing the search or filters.'
              : 'As soon as a company posts a job or internship it will appear here automatically.'}
          </p>
          {opportunities.length > 0 && (
            <button type="button" onClick={resetFilters} className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold">
              Clear Filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredOpportunities.map((opp) => {
            const isApplied = appliedIds.includes(String(opp.id));
            const isSaved = savedIds.includes(String(opp.id));

            return (
              <div
                key={opp.id}
                onClick={() => setSelectedOpp(opp)}
                className="glass-card p-6 rounded-3xl border border-slate-200 dark:border-white/10 hover:border-blue-500/40 transition-all cursor-pointer flex flex-col justify-between space-y-4 group"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-white/10 flex items-center justify-center text-lg font-bold text-heading flex-shrink-0">
                        {(opp.company || '?').charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-bold text-heading text-base group-hover:text-blue-500 transition-colors line-clamp-1">
                          {opp.title}
                        </h3>
                        <p className="text-xs text-subtext font-medium flex items-center gap-1.5">
                          <Building2 className="w-3.5 h-3.5 text-subtext" /> {opp.company}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1 flex-shrink-0">
                      {hasMatch(opp) && (
                        <span className="text-xs font-bold px-2.5 py-1 rounded-xl bg-blue-600 text-white flex items-center gap-1" title="Share of the required skills found in your profile">
                          <Sparkles className="w-3 h-3" /> {opp.matchPercentage}% Match
                        </span>
                      )}
                      {isApplied && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Applied
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 text-xs pt-1">
                    {opp.location && (
                      <span className="px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-subtext font-medium flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-rose-500" /> {opp.location}
                      </span>
                    )}
                    {opp.workMode && (
                      <span className="px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-subtext font-medium flex items-center gap-1">
                        <Briefcase className="w-3 h-3 text-blue-500" /> {opp.workMode}
                      </span>
                    )}
                    {opp.package && (
                      <span className="px-2.5 py-1 rounded-xl bg-blue-500/10 text-blue-700 dark:text-blue-300 border border-blue-500/20 font-bold">
                        {opp.package}
                      </span>
                    )}
                  </div>

                  {(opp.skills || []).length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {opp.skills.slice(0, 4).map((sk) => (
                        <span key={sk} className="text-[10px] px-2 py-0.5 rounded-md bg-blue-500/10 text-blue-600 dark:text-blue-300 border border-blue-500/15 font-mono">
                          {sk}
                        </span>
                      ))}
                      {opp.skills.length > 4 && (
                        <span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/5 text-subtext">
                          +{opp.skills.length - 4} more
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-200 dark:border-white/10 flex items-center justify-between">
                  <span className="text-[11px] text-subtext">
                    {opp.deadline ? <>Apply by <strong className="text-heading">{opp.deadline}</strong></> : opp.postedLabel}
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={(e) => handleToggleSave(opp.id, e)}
                      aria-label={isSaved ? 'Remove from saved' : 'Save'}
                      className={`p-2 rounded-xl transition-all ${
                        isSaved ? 'text-amber-500 bg-amber-400/10' : 'text-subtext hover:text-heading hover:bg-slate-100 dark:hover:bg-white/5'
                      }`}
                    >
                      {isSaved ? <BookmarkCheck className="w-4 h-4 fill-current" /> : <Bookmark className="w-4 h-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); setSelectedOpp(opp); }}
                      className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-1 transition-all"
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

      {selectedOpp && (
        <OpportunityDetailModal
          opportunity={selectedOpp}
          onClose={() => { setSelectedOpp(null); loadApplied(); }}
          onApply={handleApply}
          isApplied={appliedIds.includes(String(selectedOpp.id))}
          setCurrentPage={setCurrentPage}
        />
      )}
    </div>
  );
}
