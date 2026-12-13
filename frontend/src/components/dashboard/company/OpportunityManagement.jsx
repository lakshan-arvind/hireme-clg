import React, { useState, useEffect } from 'react';
import {
  Briefcase, Plus, Search, Trash2, Loader2, Pencil, Users, Lock, Unlock, Target, X,
} from 'lucide-react';
import { getMyPostings, deleteJob, updateJob, normalizePostedJob } from '../../../services/opportunityService';
import PostingEditor from './PostingEditor';

const CLASSIFICATIONS = [
  'All Classifications',
  'Entry-level job',
  'Experienced job',
  'Internship',
  'Apprenticeship',
  'Live project',
  'Training opportunity'
];

export default function OpportunityManagement() {
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedClassification, setSelectedClassification] = useState('All Classifications');
  const [editor, setEditor] = useState(null); // null | { job } (job undefined = create)
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [busy, setBusy] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const data = await getMyPostings();
        setOpportunities((data.opportunities || []).map(normalizePostedJob));
      } catch {
        setOpportunities([]);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const filteredOpportunities = opportunities.filter((opp) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch = (opp.title || '').toLowerCase().includes(q) || (opp.category || '').toLowerCase().includes(q);
    const matchesClass =
      selectedClassification === 'All Classifications' || opp.classification === selectedClassification;
    return matchesSearch && matchesClass;
  });

  const onSaved = (job, edited) => {
    if (!job) return;
    const fresh = normalizePostedJob(job);
    setOpportunities((prev) => (edited
      ? prev.map((o) => (o.id === fresh.id ? { ...o, ...fresh } : o))
      : [{ ...fresh, applicantsCount: 0 }, ...prev]));
  };

  const deletePosting = async (opp) => {
    setBusy(opp.id);
    try {
      const res = await deleteJob(opp.id);
      setOpportunities((prev) => prev.filter((o) => o.id !== opp.id));
      setNotice(res.notified
        ? `"${opp.title}" removed. ${res.notified} applicant${res.notified === 1 ? ' was' : 's were'} notified; their reports stay in your pipeline.`
        : `"${opp.title}" deleted.`);
    } catch (err) {
      setNotice(err.message || 'Could not delete the posting.');
    } finally {
      setBusy('');
      setConfirmDelete(null);
    }
  };

  const toggleStatus = async (opp) => {
    const status = opp.status === 'Closed' ? 'Active' : 'Closed';
    setBusy(opp.id);
    try {
      const res = await updateJob(opp.id, { status });
      setOpportunities((prev) => prev.map((o) => (o.id === opp.id ? { ...o, status } : o)));
      setNotice(`"${opp.title}" ${status === 'Closed' ? 'closed' : 're-opened'}${res.notified ? `; ${res.notified} applicant(s) notified` : ''}.`);
    } catch (err) {
      setNotice(err.message || 'Could not change the status.');
    } finally {
      setBusy('');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-20">
        <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 sm:space-y-8 animate-fadeIn max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Briefcase className="w-7 h-7 text-indigo-500" /> Opportunity Management & Posting
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Create & manage jobs, internships, apprenticeships, live industry projects & training programs
          </p>
        </div>

        <button
          onClick={() => setEditor({})}
          className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 transition-all flex items-center gap-2 self-start md:self-auto"
        >
          <Plus className="w-4 h-4" /> Create New Posting
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            placeholder="Search active postings by role title or category..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div className="w-full md:w-64">
          <select
            value={selectedClassification}
            onChange={(e) => setSelectedClassification(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500"
          >
            {CLASSIFICATIONS.map((c, i) => (
              <option key={i} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      {filteredOpportunities.length === 0 && (
        <div className="p-10 rounded-3xl bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 text-center space-y-3">
          <Briefcase className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="text-sm text-slate-500">No postings yet. Click &quot;Create New Posting&quot; to add your first job.</p>
        </div>
      )}

      {notice && (
        <div role="status" className="p-3 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-xs text-blue-700 dark:text-blue-300 flex items-start justify-between gap-3">
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice('')} aria-label="Dismiss" className="shrink-0"><X className="w-4 h-4" /></button>
        </div>
      )}

      {/* Opportunities Catalog Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {filteredOpportunities.map((opp) => {
          const skills = opp.skillRequirements?.mandatorySkills?.length ? opp.skillRequirements.mandatorySkills : (opp.required_skills || []);
          const closed = opp.status === 'Closed';
          return (
            <article
              key={opp.id}
              data-testid="posting-card"
              className="p-4 sm:p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl hover:border-indigo-500/40 transition-all flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="px-3 py-1 rounded-full text-[10px] font-extrabold uppercase bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
                    {opp.classification}
                  </span>
                  <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${closed
                    ? 'text-slate-600 bg-slate-500/10' : 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10'}`}>
                    {opp.status}
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white break-words">{opp.title}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {[opp.category, opp.location && `${opp.location} (${opp.workMode})`, opp.salary].filter(Boolean).join(' • ')}
                  </p>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">{opp.description}</p>

                {opp.hiring_need && (
                  <p className="text-[11px] text-amber-700 dark:text-amber-400 flex items-start gap-1.5">
                    <Target className="w-3.5 h-3.5 mt-0.5 shrink-0" /> <span className="line-clamp-2">Hiring need: {opp.hiring_need}</span>
                  </p>
                )}

                <div className="space-y-1">
                  <span className="text-[10px] font-bold uppercase text-slate-400">Mandatory Skills:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {skills.slice(0, 12).map((sk) => (
                      <span key={sk} className="px-2 py-0.5 rounded text-[10px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">{sk}</span>
                    ))}
                    {skills.length > 12 && <span className="text-[10px] text-slate-400">+{skills.length - 12} more</span>}
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-slate-500 font-medium flex items-center gap-1"><Users className="w-3.5 h-3.5" /> Applicants: <strong>{opp.applicantsCount}</strong></span>
                  <span className="text-slate-400">Deadline: {opp.deadline}</span>
                </div>
                {confirmDelete === opp.id ? (
                  <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 space-y-2">
                    <p className="text-[11px] text-rose-700 dark:text-rose-300">
                      {opp.applicantsCount
                        ? `Delete "${opp.title}"? It disappears for employees, ${opp.applicantsCount} applicant(s) are notified, and their reports stay in your pipeline.`
                        : `Delete "${opp.title}" permanently?`}
                    </p>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => deletePosting(opp)} disabled={busy === opp.id}
                        className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-[11px] font-bold flex items-center gap-1">
                        {busy === opp.id && <Loader2 className="w-3 h-3 animate-spin" />} Yes, delete
                      </button>
                      <button type="button" onClick={() => setConfirmDelete(null)}
                        className="px-3 py-1.5 rounded-lg text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800">
                        Keep it
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-2">
                    <button type="button" onClick={() => setEditor({ job: opp })} aria-label={`Edit ${opp.title}`}
                      className="px-2 py-2 rounded-xl text-[11px] font-bold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-indigo-400 hover:text-indigo-600 flex items-center justify-center gap-1.5">
                      <Pencil className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button type="button" onClick={() => toggleStatus(opp)} disabled={busy === opp.id}
                      className="px-2 py-2 rounded-xl text-[11px] font-bold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-amber-400 hover:text-amber-600 flex items-center justify-center gap-1.5">
                      {closed ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />} {closed ? 'Re-open' : 'Close'}
                    </button>
                    <button type="button" onClick={() => setConfirmDelete(opp.id)} aria-label={`Delete ${opp.title}`}
                      title="Delete Posting"
                      className="px-2 py-2 rounded-xl text-[11px] font-bold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-rose-400 hover:text-rose-600 flex items-center justify-center gap-1.5">
                      <Trash2 className="w-3.5 h-3.5" /> Delete
                    </button>
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {editor && (
        <PostingEditor job={editor.job} onClose={() => setEditor(null)} onSaved={onSaved} />
      )}
    </div>
  );
}
