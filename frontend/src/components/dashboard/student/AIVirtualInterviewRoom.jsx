import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Clock, Loader2, X, AlertCircle } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { isMockMode } from '../../../services/apiClient';
import { startInterviewSession, respondInterviewSession, finishInterviewSession } from '../../../services/aiService';
import { nextInterviewTurn, buildInterviewReport } from '../../../utils/aiInterviewEngine';
import InterviewRoom from '../../interview/InterviewRoom';
import useInterviewerVoice from '../../interview/useInterviewerVoice';
import { INTERVIEWER } from '../../interview/interviewer';
import AIInterviewReport from './AIInterviewReport';
import { SOFT_UI } from '../../../styles/designMode';

function formatTimer(totalSec) {
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Mock interview with Aria. Uses live backend sessions; in demo mode or when the
 * API is unreachable it runs the same interviewer offline so the page always works.
 */
export default function AIVirtualInterviewRoom({ company = '', role = 'Software Engineer', onClose, onCompleteInterview, setCurrentPage }) {
  const { user } = useAuth();
  const candidateName = user?.name || 'Candidate';
  const [sessionId, setSessionId] = useState(null);
  const [offline, setOffline] = useState(isMockMode());
  const offlineTranscript = useRef([]);
  const [turn, setTurn] = useState(null);
  const [history, setHistory] = useState([]);
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(false);
  const [finishing, setFinishing] = useState(false);
  const [error, setError] = useState('');
  const [report, setReport] = useState(null);
  const [seconds, setSeconds] = useState(0);
  const voice = useInterviewerVoice({ onTranscript: setAnswer });

  const offlineContext = { candidateName, role, company, skills: user?.skills || [] };

  useEffect(() => {
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!isMockMode()) {
        try {
          const res = await startInterviewSession({ role, company, skills: user?.skills || [] });
          if (cancelled) return;
          setSessionId(res.session_id);
          setTurn(res.interview);
          return;
        } catch {
          // Fall through to the offline interviewer.
        }
      }
      if (cancelled) return;
      offlineTranscript.current = [];
      setOffline(true);
      setTurn(nextInterviewTurn(offlineTranscript.current, '', offlineContext));
    })();
    return () => { cancelled = true; };
  }, []); // start once per room

  const complete = (result) => {
    voice.stopSpeaking();
    voice.stopListening();
    setReport(result);
    onCompleteInterview?.(result);
  };

  const sendAnswer = async () => {
    const text = answer.trim();
    if (!text || !turn) return;
    setError('');
    setHistory((prev) => [...prev, { acknowledgement: turn.acknowledgement, question: turn.question, answer: text }]);
    setAnswer('');

    if (offline) {
      const next = nextInterviewTurn(offlineTranscript.current, text, offlineContext);
      setTurn(next);
      if (next.completed) {
        window.setTimeout(() => complete(buildInterviewReport(offlineTranscript.current, offlineContext)), 4500);
      }
      return;
    }

    setLoading(true);
    try {
      const res = await respondInterviewSession(sessionId, text);
      setTurn(res.interview);
      if (res.interview.completed && res.report) {
        // Let Aria finish her closing line before showing the report.
        window.setTimeout(() => complete(res.report), 4500);
      }
    } catch (e) {
      setError(e.message || 'Could not send your answer. Please try again.');
      setHistory((prev) => prev.slice(0, -1));
      setAnswer(text);
    } finally {
      setLoading(false);
    }
  };

  const endInterview = async () => {
    if (history.length === 0) {
      onClose?.();
      return;
    }
    setFinishing(true);
    try {
      if (offline) {
        complete(buildInterviewReport(offlineTranscript.current, offlineContext));
      } else {
        const res = await finishInterviewSession(sessionId);
        complete(res.report);
      }
    } catch (e) {
      setError(e.message || 'Could not finish the interview.');
    } finally {
      setFinishing(false);
    }
  };

  if (report && !onCompleteInterview) {
    return createPortal(
      <div className={`${SOFT_UI} fixed inset-0 z-[60] bg-black/80 backdrop-blur-md overflow-y-auto p-4`}>
        <div className="my-6">
          <AIInterviewReport evaluation={report} onClose={onClose} setCurrentPage={setCurrentPage} />
        </div>
      </div>,
      document.body,
    );
  }

  return createPortal(
    <div className={`${SOFT_UI} fixed inset-0 z-[60] flex flex-col bg-[rgb(var(--surface-page))]`} data-testid="mock-interview-room">
      <header className="flex-shrink-0 flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3 border-b border-slate-200 dark:border-white/10 bg-white/90 dark:bg-[#0C101D]/90 backdrop-blur">
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-wider text-red-600 dark:text-red-400 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" /> Interview with {INTERVIEWER.name}
          </p>
          <h2 className="text-sm sm:text-base font-extrabold text-heading truncate">
            {role}{company ? ` · ${company}` : ''}
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-mono font-bold text-heading">
            <Clock className="w-3.5 h-3.5 text-amber-500" /> {formatTimer(seconds)}
          </span>
          <button
            type="button"
            onClick={endInterview}
            disabled={finishing || !!turn?.completed}
            className="flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-400 font-bold text-xs border border-red-500/30 disabled:opacity-50"
          >
            {finishing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <X className="w-3.5 h-3.5" />}
            {history.length ? 'End & get report' : 'Leave'}
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto p-4 sm:p-6">
        <div className="max-w-6xl mx-auto space-y-4">
          {offline && (
            <p className="text-[11px] text-subtext">
              Running in offline mode — your answers are scored on this device.
            </p>
          )}
          {error && (
            <div className="flex items-start gap-2 text-xs text-red-600 dark:text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl p-3">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" /> {error}
            </div>
          )}
          {turn ? (
            <InterviewRoom
              acknowledgement={turn.acknowledgement}
              question={turn.question}
              stageId={turn.stage}
              turn={turn.turn}
              total={turn.total_turns}
              history={history}
              answer={answer}
              onAnswer={setAnswer}
              onSubmit={sendAnswer}
              loading={loading}
              voice={voice}
              candidateName={candidateName}
            />
          ) : (
            <div className="flex items-center justify-center gap-2 py-24 text-sm text-subtext">
              <Loader2 className="w-5 h-5 animate-spin" /> {INTERVIEWER.name} is joining the call…
            </div>
          )}
        </div>
      </main>
    </div>,
    document.body,
  );
}
