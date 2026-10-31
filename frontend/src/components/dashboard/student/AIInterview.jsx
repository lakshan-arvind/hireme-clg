import React, { useEffect, useMemo, useState } from 'react';
import { MessageSquare, Play, Brain, FileText, Mic, Clock, ListChecks } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { isMockMode } from '../../../services/apiClient';
import { listInterviewSessions } from '../../../services/aiService';
import useLiveOpportunities from '../../../hooks/useLiveOpportunities';
import { INTERVIEWER, INTERVIEW_STAGES } from '../../interview/interviewer';
import InitialSkillQuiz from './InitialSkillQuiz';
import AIVirtualInterviewRoom from './AIVirtualInterviewRoom';
import AIInterviewReport from './AIInterviewReport';

export default function AIInterview({ setCurrentPage }) {
  const { user } = useAuth();
  const [activeMode, setActiveMode] = useState('dashboard'); // 'dashboard', 'quiz', 'interview', 'report'
  const [company, setCompany] = useState('');
  const [role, setRole] = useState(user?.career_goal || user?.careerGoal || 'Software Engineer');
  const [activeEvaluation, setActiveEvaluation] = useState(null);
  const [pastSessions, setPastSessions] = useState([]);
  const { opportunities } = useLiveOpportunities();

  const companySuggestions = useMemo(
    () => Array.from(new Set(opportunities.map((o) => o.company).filter(Boolean))),
    [opportunities],
  );

  const loadHistory = () => {
    if (isMockMode()) return;
    listInterviewSessions().then((res) => setPastSessions(res.sessions || [])).catch(() => {});
  };
  useEffect(loadHistory, []);

  const handleCompleteInterview = (result) => {
    setActiveEvaluation(result);
    setActiveMode('report');
    loadHistory();
  };

  const firstName = (user?.name || '').split(' ')[0];

  return (
    <div className="space-y-6">
      <div className="glass-card p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-white/10">
        <h2 className="text-xl font-extrabold text-heading flex items-center gap-2">
          <MessageSquare className="w-6 h-6 text-blue-500" />
          AI Mock Interview
        </h2>
        <p className="text-sm text-subtext mt-1">
          Practise a real interview with {INTERVIEWER.name}. She asks, listens, and follows up on what you say — then you get a scored report.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Meet the interviewer */}
        <div className="lg:col-span-2 glass-card rounded-2xl border border-slate-200 dark:border-white/10 overflow-hidden">
          <div className="grid grid-cols-5 lg:grid-cols-1">
            <img
              src={INTERVIEWER.photo}
              alt={`${INTERVIEWER.name}, AI interviewer`}
              className="col-span-2 lg:col-span-1 w-full h-full lg:h-64 object-cover object-top"
            />
            <div className="col-span-3 lg:col-span-1 p-4 sm:p-5 space-y-3">
              <div>
                <p className="text-base font-extrabold text-heading">{INTERVIEWER.name}</p>
                <p className="text-xs text-subtext">{INTERVIEWER.title}</p>
              </div>
              <p className="text-sm text-heading leading-relaxed">
                “Hi{firstName ? ` ${firstName}` : ''}, I'm Aria. I'll interview you just like a real hiring round — we'll start with
                you introducing yourself, and I'll take it from there.”
              </p>
              <ul className="space-y-1.5 text-xs text-subtext">
                <li className="flex items-center gap-2"><ListChecks className="w-3.5 h-3.5 text-emerald-500" /> {INTERVIEW_STAGES.map((s) => s.label).join(' → ')}</li>
                <li className="flex items-center gap-2"><Mic className="w-3.5 h-3.5 text-blue-500" /> Answer by voice or by typing</li>
                <li className="flex items-center gap-2"><Clock className="w-3.5 h-3.5 text-amber-500" /> About 10 minutes</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Configure */}
        <div className="lg:col-span-3 glass-card p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-white/10 space-y-5">
          <h3 className="text-sm font-bold text-heading">Set up your interview</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-xs text-subtext font-medium block mb-1.5">Role you're interviewing for</span>
              <input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-sm text-heading focus:outline-none focus:border-blue-500"
              />
            </label>
            <label className="block">
              <span className="text-xs text-subtext font-medium block mb-1.5">Company (optional)</span>
              <input
                type="text"
                list="interview-companies"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder={companySuggestions[0] || 'e.g. TechCorp AI Labs'}
                className="w-full p-2.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-sm text-heading focus:outline-none focus:border-blue-500"
              />
              <datalist id="interview-companies">
                {companySuggestions.map((c) => <option key={c} value={c} />)}
              </datalist>
            </label>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={() => setActiveMode('interview')}
              disabled={!role.trim()}
              className="flex-1 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Play className="w-4 h-4 fill-current" /> Start interview with {INTERVIEWER.name.split(' ')[0]}
            </button>
            <button
              type="button"
              onClick={() => setActiveMode('quiz')}
              className="sm:w-48 py-3 rounded-xl border border-slate-200 dark:border-white/10 text-heading font-bold text-sm hover:bg-slate-100 dark:hover:bg-white/5 flex items-center justify-center gap-2"
            >
              <Brain className="w-4 h-4 text-emerald-500" /> Warm-up quiz
            </button>
          </div>
        </div>
      </div>

      <div className="glass-card p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-white/10 space-y-4">
        <h3 className="text-sm font-bold text-heading">Your past interviews</h3>
        {pastSessions.length === 0 ? (
          <p className="text-xs text-subtext">No interviews yet. Your reports will be saved here.</p>
        ) : (
          <div className="space-y-3">
            {pastSessions.map((s) => (
              <div key={s.session_id} className="p-4 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <h4 className="text-sm font-bold text-heading truncate">{s.role}{s.company ? ` · ${s.company}` : ''}</h4>
                  <p className="text-xs text-subtext">{s.created_at ? new Date(s.created_at).toLocaleString() : ''}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-black text-blue-700 dark:text-blue-300 bg-blue-500/10 px-3 py-1 rounded-xl border border-blue-500/20">
                    {s.report?.overallScore ?? 0}%
                  </span>
                  <button
                    type="button"
                    onClick={() => { setActiveEvaluation(s.report); setActiveMode('report'); }}
                    className="px-3 py-1.5 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 text-blue-700 dark:text-blue-300 font-bold text-xs border border-blue-500/20 flex items-center gap-1"
                  >
                    <FileText className="w-3.5 h-3.5" /> View report
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {activeMode === 'quiz' && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full relative my-auto">
            <InitialSkillQuiz
              company={company || 'HireMe'}
              role={role}
              onCompleteQuiz={() => setActiveMode('interview')}
              onStartInterview={() => setActiveMode('interview')}
            />
          </div>
        </div>
      )}

      {activeMode === 'interview' && (
        <AIVirtualInterviewRoom
          company={company.trim()}
          role={role.trim() || 'Software Engineer'}
          onClose={() => setActiveMode('dashboard')}
          onCompleteInterview={handleCompleteInterview}
          setCurrentPage={setCurrentPage}
        />
      )}

      {activeMode === 'report' && activeEvaluation && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full relative my-auto">
            <AIInterviewReport
              evaluation={activeEvaluation}
              onClose={() => setActiveMode('dashboard')}
              setCurrentPage={setCurrentPage}
            />
          </div>
        </div>
      )}
    </div>
  );
}
