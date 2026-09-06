import React, { useState } from 'react';
import {
  Award, CheckCircle2, Calendar, FileText, Sparkles, Building2, User,
  Clock, ArrowUpRight
} from 'lucide-react';
import { CANDIDATES_PIPELINE } from '../../../data/companyMockData';

export default function PlacementTracker({ setSelectedCandidate }) {
  const [candidates, setCandidates] = useState(CANDIDATES_PIPELINE);

  const placedCandidates = candidates.filter(
    c => c.stage === 'Selected' || c.stage === 'Placed' || c.offerDetails
  );

  const updateOfferDetails = (id, newOfferStatus, newJoiningDate, newPlacementStatus) => {
    setCandidates(prev =>
      prev.map(c => {
        if (c.id === id) {
          return {
            ...c,
            stage: newPlacementStatus === 'Placed' ? 'Placed' : c.stage,
            offerDetails: {
              ...c.offerDetails,
              offerStatus: newOfferStatus,
              joiningDate: newJoiningDate,
              placementStatus: newPlacementStatus
            }
          };
        }
        return c;
      })
    );
  };

  return (
    <div className="space-y-8 animate-fadeIn max-w-7xl mx-auto">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Award className="w-7 h-7 text-emerald-500" /> Placement & Offer Management
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Track selected candidates, offer letters, joining dates & institutional placement records
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
          Total Placements Recorded: <strong>{placedCandidates.filter(c => c.offerDetails?.placementStatus === 'Placed').length}</strong>
        </div>
      </div>

      {/* Placements Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {placedCandidates.map((cand) => (
          <div
            key={cand.id}
            className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl hover:border-emerald-500/40 transition-all flex flex-col justify-between space-y-4"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">{cand.name}</h3>
                  <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 mt-0.5">{cand.appliedRole}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-extrabold ${
                  cand.offerDetails?.placementStatus === 'Placed'
                    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                    : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'
                }`}>
                  {cand.offerDetails?.placementStatus || 'In Pipeline'}
                </span>
              </div>

              <div className="space-y-2 text-xs text-slate-600 dark:text-slate-300 pt-2 border-t border-slate-100 dark:border-slate-800">
                <p><strong>Offer Status:</strong> {cand.offerDetails?.offerStatus || 'Issued'}</p>
                <p><strong>Joining Date:</strong> {cand.offerDetails?.joiningDate || 'TBD'}</p>
                <p><strong>Education:</strong> {cand.education}</p>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <button
                onClick={() => setSelectedCandidate(cand)}
                className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                View Full Profile
              </button>

              <div className="flex items-center gap-2">
                {cand.offerDetails?.placementStatus !== 'Placed' ? (
                  <button
                    onClick={() => updateOfferDetails(cand.id, 'Accepted', cand.offerDetails?.joiningDate || 'Jul 01, 2027', 'Placed')}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-md shadow-emerald-600/20"
                  >
                    Confirm Final Placement
                  </button>
                ) : (
                  <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" /> Placement Record Verified
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
