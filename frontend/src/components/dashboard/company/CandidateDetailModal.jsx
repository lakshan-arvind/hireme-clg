import React from 'react';
import {
  X, GraduationCap, Award, BookOpen, FileText, CheckCircle2, Star,
  Sparkles, Calendar, MapPin, ExternalLink, Code2, Briefcase, Mail, Phone
} from 'lucide-react';

export default function CandidateDetailModal({ candidate, onClose, onUpdateStage }) {
  if (!candidate) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-4xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl space-y-6 relative max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute right-5 top-5 p-2 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Profile Summary Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-extrabold text-xl shadow-lg shrink-0">
              {candidate.name.split(' ').map(n => n[0]).join('')}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-black text-slate-900 dark:text-white">{candidate.name}</h2>
                <span className="px-3 py-0.5 rounded-full text-xs font-extrabold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                  {candidate.aiMatchScore}% AI Match
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 font-medium mt-0.5">{candidate.headline || candidate.appliedRole}</p>
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400 mt-1">
                <span className="flex items-center gap-1"><Mail className="w-3.5 h-3.5" /> {candidate.email}</span>
                <span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5" /> {candidate.phone}</span>
                <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {candidate.location}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-end gap-2 shrink-0">
            <span className="text-xs text-slate-400 font-medium">Stage: <strong className="text-indigo-600 dark:text-indigo-400">{candidate.stage}</strong></span>
            <a
              href={candidate.resumeUrl}
              onClick={(e) => { e.preventDefault(); alert(`Opening ${candidate.name}'s verified PDF resume...`); }}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md shadow-indigo-600/20 flex items-center gap-1.5"
            >
              <FileText className="w-4 h-4" /> Download Resume
            </a>
          </div>
        </div>

        {/* AI Readiness & Scores Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-200 dark:border-indigo-800/60 text-center">
            <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase">Assessment Score</span>
            <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">{candidate.assessmentScore ?? candidate.aiMatchScore ?? 0}%</p>
          </div>
          <div className="p-4 rounded-2xl bg-purple-50/50 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-800/60 text-center">
            <span className="text-xs font-bold text-purple-600 dark:text-purple-400 uppercase">AI Interview Score</span>
            <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">{candidate.aiInterviewScore ?? 0}%</p>
          </div>
          <div className="p-4 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/60 text-center">
            <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase">Placement Readiness</span>
            <p className="text-sm font-black text-emerald-700 dark:text-emerald-300 mt-2">{candidate.readinessStatus || 'Under Review'}</p>
          </div>
        </div>

        {/* Education & Experience */}
        <div className="space-y-4 text-xs text-slate-700 dark:text-slate-300">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-2">
            <h3 className="font-bold text-slate-900 dark:text-white text-sm flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-indigo-500" /> Education & Academic Record
            </h3>
            <p className="font-medium text-slate-800 dark:text-slate-200">{candidate.education || 'Not provided'}</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-2">
            <h3 className="font-bold text-slate-900 dark:text-white text-sm flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-indigo-500" /> Industry Experience & Internships
            </h3>
            <p className="font-medium text-slate-800 dark:text-slate-200">{candidate.experience || 'As per resume'}</p>
          </div>

          {/* Projects & Certifications */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-2">
              <h4 className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-1.5">
                <Code2 className="w-4 h-4 text-purple-500" /> Key Projects
              </h4>
              <ul className="list-disc list-inside space-y-1 font-medium">
                {(candidate.projects || []).map((p, i) => (
                  <li key={i}>{p}</li>
                ))}
                {(!candidate.projects || candidate.projects.length === 0) && (
                  <li className="text-slate-400">Skills listed in application profile</li>
                )}
              </ul>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-2">
              <h4 className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-1.5">
                <Award className="w-4 h-4 text-amber-500" /> Certifications & Honors
              </h4>
              <ul className="list-disc list-inside space-y-1 font-medium">
                {(candidate.certifications || []).map((c, i) => (
                  <li key={i}>{c}</li>
                ))}
                {(!candidate.certifications || candidate.certifications.length === 0) && (
                  <li className="text-slate-400">None listed</li>
                )}
              </ul>
            </div>
          </div>
        </div>

        {/* Update Recruitment Stage Controls */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-500">Move Candidate:</span>
            {['Screening', 'Shortlisted', 'Interview', 'Selected', 'Placed'].map((stg) => (
              <button
                key={stg}
                onClick={() => {
                  onUpdateStage(candidate.id, stg);
                  onClose();
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  candidate.stage === stg
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                }`}
              >
                {stg}
              </button>
            ))}
          </div>

          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Close Profile
          </button>
        </div>
      </div>
    </div>
  );
}
