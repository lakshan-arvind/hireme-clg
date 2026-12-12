import React, { useState, useMemo, useCallback } from 'react';
import {
  Search, Filter, X, MapPin, Briefcase, Calendar, Star, Bookmark,
  BookmarkCheck, ExternalLink, ChevronDown, SlidersHorizontal
} from 'lucide-react';
import { searchOpportunities, getFilterOptions, ENTITY_TYPES } from '../../../services/searchService';
import { applyToOpportunity } from '../../../services/activityService';
import { useDebouncedValue } from '../../../hooks/useDebouncedValue';
import { currentUserId } from '../../../services/authStorage';

// Per user, so two accounts signed in on different tabs keep separate lists.
const savedKey = () => `hireme_saved_opportunities_${currentUserId()}`;

function getSavedIds() {
  try { return JSON.parse(localStorage.getItem(savedKey()) || '[]'); } catch { return []; }
}

function toggleSaved(id) {
  const ids = getSavedIds();
  const next = ids.includes(id) ? ids.filter((i) => i !== id) : [...ids, id];
  localStorage.setItem(savedKey(), JSON.stringify(next));
  return next;
}

const TYPE_COLORS = {
  Job: 'bg-blue-500/10 text-blue-500',
  Internship: 'bg-cyan-500/10 text-cyan-500',
  Apprenticeship: 'bg-indigo-500/10 text-indigo-500',
  'Industry Project': 'bg-purple-500/10 text-purple-500',
  Training: 'bg-blue-500/10 text-blue-500',
  Workshop: 'bg-amber-500/10 text-amber-600',
  Certification: 'bg-rose-500/10 text-rose-500',
  Mentor: 'bg-pink-500/10 text-pink-500',
  Research: 'bg-violet-500/10 text-violet-500',
  'Faculty Opportunity': 'bg-sky-500/10 text-sky-500',
};

const EMPTY_FILTERS = {
  entityType: 'All', skill: '', location: 'All', workMode: 'All',
  industry: 'All', organization: '', eligibility: 'All',
};

export default function GlobalSearch({ setCurrentPage }) {
  const filterOptions = useMemo(() => getFilterOptions(), []);
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebouncedValue(query, 300);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [showFilters, setShowFilters] = useState(false);
  const [savedIds, setSavedIds] = useState(getSavedIds);
  const [appliedIds, setAppliedIds] = useState([]);
  const [toast, setToast] = useState(null);

  const results = useMemo(() => searchOpportunities(debouncedQuery, filters), [debouncedQuery, filters]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  const handleApply = useCallback((item) => {
    applyToOpportunity(item);
    setAppliedIds((prev) => [...prev, item.id]);
    showToast(`Applied to ${item.title}`);
  }, []);

  const handleSave = (id) => {
    const next = toggleSaved(id);
    setSavedIds(next);
    showToast(next.includes(id) ? 'Saved to bookmarks' : 'Removed from bookmarks');
  };

  const clearFilters = () => setFilters(EMPTY_FILTERS);
  const activeFilterCount = Object.entries(filters).filter(([k, v]) => {
    if (k === 'skill' || k === 'organization') return v !== '';
    return v !== 'All' && v !== '';
  }).length;

  return (
    <div className="space-y-5 max-w-5xl">
      {/* Header + Search bar */}
      <div>
        <h2 className="text-xl font-extrabold text-heading flex items-center gap-2">
          <Search className="w-6 h-6 text-blue-500" /> Global Search
        </h2>
        <p className="text-subtext text-sm">Search jobs, internships, projects, training, mentors & more</p>
      </div>

      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-subtext" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by title, skill, organization..."
            className="w-full pl-10 pr-4 py-3 rounded-xl glass-panel border border-slate-200 dark:border-white/10 text-sm text-heading placeholder:text-subtext focus:outline-none focus:ring-2 focus:ring-blue-500/40"
          />
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`flex items-center gap-2 px-4 py-3 rounded-xl border text-sm font-bold transition-all shrink-0 ${showFilters ? 'bg-blue-600 text-white border-blue-600' : 'glass-panel border-slate-200 dark:border-white/10 text-subtext hover:text-heading'}`}
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span className="hidden sm:inline">Filters</span>
          {activeFilterCount > 0 && (
            <span className="w-5 h-5 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">{activeFilterCount}</span>
          )}
        </button>
      </div>

      {/* Filters panel */}
      {showFilters && (
        <div className="glass-panel rounded-2xl p-4 border border-slate-200 dark:border-white/8 space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-subtext uppercase flex items-center gap-1"><Filter className="w-3.5 h-3.5" /> Filters</p>
            {activeFilterCount > 0 && (
              <button onClick={clearFilters} className="text-xs text-blue-500 font-bold hover:underline">Clear all</button>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <FilterSelect label="Opportunity Type" value={filters.entityType} onChange={(v) => setFilters((f) => ({ ...f, entityType: v }))} options={filterOptions.entityTypes} />
            <FilterSelect label="Location" value={filters.location} onChange={(v) => setFilters((f) => ({ ...f, location: v }))} options={['All', ...filterOptions.locations]} />
            <FilterSelect label="Work Mode" value={filters.workMode} onChange={(v) => setFilters((f) => ({ ...f, workMode: v }))} options={filterOptions.workModes} />
            <FilterSelect label="Industry" value={filters.industry} onChange={(v) => setFilters((f) => ({ ...f, industry: v }))} options={['All', ...filterOptions.industries]} />
            <FilterSelect label="Eligibility" value={filters.eligibility} onChange={(v) => setFilters((f) => ({ ...f, eligibility: v }))} options={filterOptions.eligibilities} />
            <FilterInput label="Skill" value={filters.skill} onChange={(v) => setFilters((f) => ({ ...f, skill: v }))} placeholder="e.g. Python" />
            <FilterInput label="Organization" value={filters.organization} onChange={(v) => setFilters((f) => ({ ...f, organization: v }))} placeholder="e.g. Google" />
          </div>
        </div>
      )}

      {/* Entity type quick chips */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 custom-scrollbar">
        {ENTITY_TYPES.slice(0, 8).map((t) => (
          <button
            key={t}
            onClick={() => setFilters((f) => ({ ...f, entityType: t }))}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${filters.entityType === t ? 'bg-blue-600 text-white' : 'glass-panel border border-slate-200 dark:border-white/10 text-subtext hover:text-heading'}`}
          >
            {t}
          </button>
        ))}
      </div>

      <p className="text-xs text-subtext">{results.length} results found</p>

      {/* Results */}
      <div className="space-y-3">
        {results.length === 0 ? (
          <div className="text-center py-16 text-subtext">
            <Search className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p className="text-sm font-semibold">No opportunities match your search</p>
            <p className="text-xs mt-1">Try adjusting filters or search terms</p>
          </div>
        ) : results.map((item) => {
          const isSaved = savedIds.includes(item.id);
          const isApplied = appliedIds.includes(item.id);
          const typeColor = TYPE_COLORS[item.entityType] || 'bg-slate-500/10 text-slate-500';

          return (
            <div key={item.id} className="glass-panel rounded-2xl p-4 border border-slate-200 dark:border-white/8 hover:border-blue-500/30 transition-all">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-white/10 flex items-center justify-center text-2xl shrink-0">{item.logo}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                    <div>
                      <p className="font-bold text-heading text-sm">{item.title}</p>
                      <p className="text-subtext text-xs">{item.organization}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 flex-wrap">
                      {item.matchScore && (
                        <span className="flex items-center gap-1 text-[10px] font-bold text-amber-500">
                          <Star className="w-3 h-3 fill-amber-500" />{item.matchScore}% match
                        </span>
                      )}
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${typeColor}`}>{item.entityType}</span>
                    </div>
                  </div>

                  <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-subtext">
                    <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{item.location}</span>
                    <span className="flex items-center gap-1"><Briefcase className="w-3 h-3" />{item.workMode}</span>
                    <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{item.deadline}</span>
                    <span className="text-blue-500 font-semibold">{item.eligibility}</span>
                  </div>

                  {item.skills?.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {item.skills.slice(0, 5).map((s) => (
                        <span key={s} className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-white/5 text-[10px] text-subtext">{s}</span>
                      ))}
                    </div>
                  )}

                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      onClick={() => handleApply(item)}
                      disabled={isApplied}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${isApplied ? 'bg-blue-500/15 text-blue-500 cursor-default' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
                    >
                      {isApplied ? 'Applied ✓' : 'Apply'}
                    </button>
                    <button
                      onClick={() => handleSave(item.id)}
                      className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${isSaved ? 'border-amber-500/30 bg-amber-500/10 text-amber-600' : 'border-slate-200 dark:border-white/10 text-subtext hover:text-heading'}`}
                    >
                      {isSaved ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
                      {isSaved ? 'Saved' : 'Save'}
                    </button>
                    <button
                      onClick={() => setCurrentPage('applications')}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold text-blue-500 hover:underline"
                    >
                      <ExternalLink className="w-3.5 h-3.5" /> View Applications
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-sm font-semibold shadow-xl">
          {toast}
        </div>
      )}
    </div>
  );
}

function FilterSelect({ label, value, onChange, options }) {
  return (
    <div>
      <label className="text-[10px] font-bold text-subtext uppercase mb-1 block">{label}</label>
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full appearance-none px-3 py-2 pr-8 rounded-lg glass-panel border border-slate-200 dark:border-white/10 text-xs text-heading focus:outline-none focus:ring-2 focus:ring-blue-500/30"
        >
          {options.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
        <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-subtext pointer-events-none" />
      </div>
    </div>
  );
}

function FilterInput({ label, value, onChange, placeholder }) {
  return (
    <div>
      <label className="text-[10px] font-bold text-subtext uppercase mb-1 block">{label}</label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-3 py-2 rounded-lg glass-panel border border-slate-200 dark:border-white/10 text-xs text-heading placeholder:text-subtext focus:outline-none focus:ring-2 focus:ring-blue-500/30"
      />
    </div>
  );
}
