import React, { useState } from 'react';
import {
  X, Building2, MapPin, Clock, Briefcase, Calendar, Star, ExternalLink,
  CheckCircle2, AlertCircle, Brain, Sparkles, ShieldCheck, ArrowRight
} from 'lucide-react';
import AssessmentPrepModal from './AssessmentPrepModal';
import AnimatedModalShell from '../../ui/AnimatedModalShell';

export default function OpportunityDetailModal({ opportunity, onClose, onApply, isApplied, setCurrentPage }) {
  const [showAssessmentPrep, setShowAssessmentPrep] = useState(false);

  if (!opportunity) return null;

  const comp = opportunity.companyDetails || {};

  return (
    <>
      <AnimatedModalShell
        panelClassName="glass-card max-w-3xl w-full rounded-3xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0B0F19] text-heading shadow-2xl overflow-hidden my-auto"
      >
          {/* Top Header Banner */}
          <div className="relative p-6 bg-gradient-to-r from-blue-600/10 via-cyan-500/10 to-purple-600/10 border-b border-slate-200 dark:border-white/10">
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2 rounded-xl bg-slate-200/50 dark:bg-white/10 text-subtext hover:text-heading transition-all"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-start gap-4 pr-8">
              <div className="w-14 h-14 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-white/10 flex items-center justify-center text-3xl shadow-lg flex-shrink-0">
                {opportunity.logo || '🏢'}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-500 border border-blue-500/20">
                    {opportunity.type}
                  </span>
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    {opportunity.matchPercentage}% AI Match
                  </span>
                </div>
                <h2 className="text-xl font-black text-heading mt-1.5 leading-tight">{opportunity.title}</h2>
                <p className="text-xs text-subtext font-medium mt-0.5 flex items-center gap-2">
                  <strong className="text-heading">{opportunity.company}</strong> • {opportunity.industry}
                </p>
              </div>
            </div>
          </div>

          {/* Modal Scrollable Body */}
          <div className="p-6 max-h-[70vh] overflow-y-auto space-y-6">

            {/* Quick Metrics Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10">
                <p className="text-[10px] font-bold text-subtext uppercase tracking-wider">Package / Stipend</p>
                <p className="text-xs font-black text-emerald-400 mt-0.5">{opportunity.package}</p>
              </div>
              <div className="p-3 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10">
                <p className="text-[10px] font-bold text-subtext uppercase tracking-wider">Location & Mode</p>
                <p className="text-xs font-black text-heading mt-0.5">{opportunity.location} ({opportunity.workMode})</p>
              </div>
              <div className="p-3 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10">
                <p className="text-[10px] font-bold text-subtext uppercase tracking-wider">Experience Level</p>
                <p className="text-xs font-black text-heading mt-0.5">{opportunity.experience}</p>
              </div>
              <div className="p-3 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10">
                <p className="text-[10px] font-bold text-subtext uppercase tracking-wider">Deadline</p>
                <p className="text-xs font-black text-rose-400 mt-0.5">{opportunity.deadline}</p>
              </div>
            </div>

            {/* Company Overview Section */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold text-subtext uppercase tracking-widest flex items-center gap-1.5">
                <Building2 className="w-4 h-4 text-blue-500" /> About {opportunity.company}
              </h3>
              <p className="text-xs text-subtext leading-relaxed">{comp.overview}</p>
              <div className="flex flex-wrap gap-4 text-[11px] text-subtext pt-1">
                <span><strong>Headquarters:</strong> {comp.headquarters}</span>
                <span><strong>Workforce:</strong> {comp.employees}</span>
                <a href={`https://${comp.website}`} target="_blank" rel="noreferrer" className="text-blue-500 font-bold hover:underline flex items-center gap-1">
                  {comp.website} <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>

            {/* Role Overview & Responsibilities */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-subtext uppercase tracking-widest">Job Description & Responsibilities</h3>
              <p className="text-xs text-subtext leading-relaxed">{opportunity.overview}</p>
              <ul className="space-y-2 text-xs text-subtext">
                {opportunity.responsibilities?.map((resp, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-blue-500 font-bold">•</span>
                    <span>{resp}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Qualifications */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 space-y-2">
                <h4 className="text-xs font-bold text-heading flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Required Qualifications
                </h4>
                <ul className="space-y-1.5 text-[11px] text-subtext">
                  {opportunity.requiredQualifications?.map((rq, i) => (
                    <li key={i}>• {rq}</li>
                  ))}
                </ul>
              </div>

              <div className="p-4 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 space-y-2">
                <h4 className="text-xs font-bold text-heading flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Preferred Qualifications
                </h4>
                <ul className="space-y-1.5 text-[11px] text-subtext">
                  {opportunity.preferredQualifications?.map((pq, i) => (
                    <li key={i}>• {pq}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Skills Required */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold text-subtext uppercase tracking-widest">Required Tech Stack</h3>
              <div className="flex flex-wrap gap-2">
                {opportunity.skills?.map((sk, i) => (
                  <span key={i} className="text-xs px-3 py-1 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20 font-semibold">
                    {sk}
                  </span>
                ))}
              </div>
            </div>

            {/* Prominent Action Banner for Assessment Prep */}
            <div className="p-5 rounded-3xl bg-gradient-to-r from-purple-900/40 via-indigo-900/40 to-blue-900/40 border border-purple-500/40 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-purple-300">
                  <Brain className="w-6 h-6 animate-pulse" />
                </div>
                <div>
                  <h4 className="text-sm font-black text-heading">Ready to apply for {opportunity.company}?</h4>
                  <p className="text-xs text-subtext">Run AI resume analysis & skill requirement mapping before assessment.</p>
                </div>
              </div>
              <button
                onClick={() => setShowAssessmentPrep(true)}
                className="w-full sm:w-auto px-5 py-3 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-black text-xs flex items-center justify-center gap-2 transition-all shadow-lg shadow-purple-500/25 whitespace-nowrap"
              >
                <Sparkles className="w-4 h-4 text-amber-300" /> Start AI Assessment Prep
              </button>
            </div>
          </div>

          {/* Modal Footer Actions */}
          <div className="p-4 sm:p-6 border-t border-slate-200 dark:border-white/10 flex items-center justify-between bg-slate-50 dark:bg-[#080C16]">
            <div className="text-xs text-subtext hidden sm:block">
              Posted {opportunity.postedDaysAgo} days ago • {opportunity.applicantsCount} applicants
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
              <button
                onClick={onClose}
                className="px-5 py-2.5 rounded-xl bg-slate-200 dark:bg-white/10 text-subtext font-bold text-xs hover:text-heading"
              >
                Close
              </button>
              <button
                onClick={() => setShowAssessmentPrep(true)}
                className="px-6 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs transition-all flex items-center gap-2"
              >
                Check My Eligibility
              </button>
              <button
                onClick={() => !isApplied && setShowAssessmentPrep(true)}
                disabled={isApplied}
                className={`px-6 py-2.5 rounded-xl font-bold text-xs transition-all flex items-center gap-2 ${
                  isApplied
                    ? 'bg-emerald-500/20 text-emerald-400 cursor-default'
                    : 'bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white shadow-lg shadow-blue-500/25'
                }`}
              >
                {isApplied ? (
                  <><CheckCircle2 className="w-4 h-4" /> Shortlisted & Submitted</>
                ) : (
                  <>Apply Now <ArrowRight className="w-4 h-4" /></>
                )}
              </button>
            </div>
          </div>
      </AnimatedModalShell>

      {/* Assessment Prep Launcher Modal */}
      {showAssessmentPrep && (
        <AssessmentPrepModal
          opportunity={opportunity}
          onClose={() => setShowAssessmentPrep(false)}
          onApplicationComplete={(id) => onApply(id)}
          setCurrentPage={setCurrentPage}
        />
      )}
    </>
  );
}
