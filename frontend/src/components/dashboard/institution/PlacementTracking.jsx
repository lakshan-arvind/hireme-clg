import React, { useState, useEffect, useMemo } from 'react';
import {
  Target, Users, Building2, Sparkles, CheckCircle2, XCircle, Loader2,
  Download, Send, AlertTriangle, Filter, ChevronDown, ChevronUp, FileText
} from 'lucide-react';
import { getPlacements, sendPlacementReport, downloadPlacementReport } from '../../../services/institutionService';
import { isMockMode } from '../../../services/apiClient';

const STAGE_STYLES = {
  Shortlisted: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
  'Not Shortlisted': 'bg-rose-500/10 text-rose-600 border-rose-500/20',
  'Assessment Passed': 'bg-blue-500/10 text-blue-600 border-blue-500/20',
  Applied: 'bg-slate-500/10 text-slate-600 border-slate-500/20',
};

export default function PlacementTracking() {
  const [placements, setPlacements] = useState([]);
  const [loading, setLoading] = useState(!isMockMode());
  const [filter, setFilter] = useState('all');
  const [expandedId, setExpandedId] = useState(null);
  const [sendingId, setSendingId] = useState(null);
  const [message, setMessage] = useState('');

  const loadPlacements = async () => {
    if (isMockMode()) {
      setPlacements([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const data = await getPlacements();
      setPlacements(data.placements || []);
    } catch {
      setPlacements([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPlacements();
  }, []);

  const filtered = useMemo(() => {
    if (filter === 'shortlisted') return placements.filter((p) => p.shortlisted);
    if (filter === 'not_shortlisted') return placements.filter((p) => !p.shortlisted);
    return placements;
  }, [placements, filter]);

  const stats = useMemo(() => ({
    total: placements.length,
    shortlisted: placements.filter((p) => p.shortlisted).length,
    notShortlisted: placements.filter((p) => !p.shortlisted).length,
    companies: new Set(placements.map((p) => p.company)).size,
  }), [placements]);

  const handleSendReport = async (id) => {
    setSendingId(id);
    setMessage('');
    try {
      const res = await sendPlacementReport(id);
      setMessage(`Report sent to student (${res.report_type}).`);
      await loadPlacements();
    } catch (err) {
      setMessage(err.message || 'Failed to send report.');
    } finally {
      setSendingId(null);
    }
  };

  const handleDownload = async (id) => {
    try {
      await downloadPlacementReport(id);
    } catch (err) {
      setMessage(err.message || 'Report not available for download.');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-20">
        <Loader2 className="w-8 h-8 text-cyan-500 animate-spin" />
        <span className="ml-3 text-sm text-slate-500">Loading placement activity...</span>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fadeIn max-w-7xl mx-auto">
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
          <Target className="w-7 h-7 text-cyan-500" /> Student Placement Tracking
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Track companies your students approached, shortlist outcomes, skill gaps, and AI suggestion reports
        </p>
      </div>

      {message && (
        <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-700 dark:text-cyan-300 text-sm">
          {message}
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Students Tracked', value: stats.total, icon: Users },
          { label: 'Shortlisted', value: stats.shortlisted, icon: CheckCircle2, color: 'text-emerald-500' },
          { label: 'Not Shortlisted', value: stats.notShortlisted, icon: XCircle, color: 'text-rose-500' },
          { label: 'Companies', value: stats.companies, icon: Building2 },
        ].map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <Icon className={`w-5 h-5 mb-2 ${s.color || 'text-cyan-500'}`} />
              <p className="text-2xl font-black text-slate-900 dark:text-white">{s.value}</p>
              <p className="text-xs text-slate-500">{s.label}</p>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'all', label: 'All Activity' },
          { id: 'shortlisted', label: 'Shortlisted' },
          { id: 'not_shortlisted', label: 'Needs Improvement' },
        ].map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              filter === f.id
                ? 'bg-cyan-600 text-white'
                : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700'
            }`}
          >
            <Filter className="w-3 h-3 inline mr-1" />{f.label}
          </button>
        ))}
        <button onClick={loadPlacements} className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-600">
          Refresh
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="p-12 rounded-3xl bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 text-center">
          <Target className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-sm text-slate-500">No student placement activity yet. Students must complete job assessments with their institution name.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((p) => {
            const isExpanded = expandedId === p.id;
            return (
              <div key={p.id} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
                <button
                  onClick={() => setExpandedId(isExpanded ? null : p.id)}
                  className="w-full p-5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-bold text-slate-900 dark:text-white">{p.student_name}</h3>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${STAGE_STYLES[p.stage] || STAGE_STYLES.Applied}`}>
                          {p.shortlisted ? 'Shortlisted' : p.stage}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500">{p.institution_name} • {p.degree}</p>
                      <p className="text-sm text-slate-700 dark:text-slate-300">
                        Applied to <strong>{p.company}</strong> — {p.job_title}
                      </p>
                    </div>
                    <div className="flex items-center gap-4 shrink-0">
                      <span className="text-sm font-bold text-indigo-600 flex items-center gap-1">
                        <Sparkles className="w-4 h-4" /> {p.overall_score}%
                      </span>
                      {isExpanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                    </div>
                  </div>
                </button>

                {isExpanded && (
                  <div className="border-t border-slate-200 dark:border-slate-800 p-5 space-y-4 bg-slate-50/50 dark:bg-slate-950/30">
                    {p.shortlisted ? (
                      <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-start gap-3">
                        <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                        <div>
                          <p className="text-sm font-bold text-emerald-700 dark:text-emerald-300">Student Shortlisted</p>
                          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                            Congratulations message sent to student account. Score: {p.overall_score}%
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-start gap-3">
                          <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                          <div>
                            <p className="text-sm font-bold text-amber-700 dark:text-amber-300">Not Shortlisted — Skill Gaps Identified</p>
                            <div className="flex flex-wrap gap-1.5 mt-2">
                              {(p.missing_skills || []).map((sk, i) => (
                                <span key={i} className="px-2 py-0.5 rounded-lg text-[10px] font-semibold bg-rose-500/10 text-rose-600 border border-rose-500/20">
                                  {sk}
                                </span>
                              ))}
                              {(!p.missing_skills || p.missing_skills.length === 0) && (
                                <span className="text-xs text-slate-500">Review assessment sections for improvement areas</span>
                              )}
                            </div>
                          </div>
                        </div>

                        {p.improvements?.length > 0 && (
                          <div>
                            <p className="text-xs font-bold text-slate-400 uppercase mb-1">Areas to Improve</p>
                            <ul className="text-xs text-slate-600 dark:text-slate-400 space-y-1">
                              {p.improvements.map((imp, i) => <li key={i}>• {imp}</li>)}
                            </ul>
                          </div>
                        )}

                        {p.recommendations?.length > 0 && (
                          <div>
                            <p className="text-xs font-bold text-slate-400 uppercase mb-1">AI Recommendations</p>
                            <ul className="text-xs text-slate-600 dark:text-slate-400 space-y-1">
                              {p.recommendations.map((rec, i) => <li key={i}>{i + 1}. {rec}</li>)}
                            </ul>
                          </div>
                        )}

                        {p.suggestion_preview && (
                          <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                            <p className="text-[10px] font-bold text-slate-400 uppercase mb-1 flex items-center gap-1">
                              <FileText className="w-3 h-3" /> AI Suggestion Report Preview
                            </p>
                            <p className="text-xs text-slate-600 dark:text-slate-400 whitespace-pre-wrap line-clamp-6">{p.suggestion_preview}…</p>
                          </div>
                        )}
                      </div>
                    )}

                    {p.ai_narrative && (
                      <p className="text-xs text-slate-500 italic">{p.ai_narrative}</p>
                    )}

                    <div className="flex flex-wrap gap-2 pt-2">
                      <button
                        onClick={() => handleDownload(p.id)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold"
                      >
                        <Download className="w-3.5 h-3.5" /> Download Report (.docx)
                      </button>
                      <button
                        onClick={() => handleSendReport(p.id)}
                        disabled={sendingId === p.id}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold disabled:opacity-60"
                      >
                        <Send className="w-3.5 h-3.5" />
                        {sendingId === p.id ? 'Sending…' : p.shortlisted ? 'Resend Congratulations' : 'Send Suggestion to Student'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
