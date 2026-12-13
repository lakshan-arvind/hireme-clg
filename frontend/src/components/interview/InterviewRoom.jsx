import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, Send, Volume2, Loader2, AlertCircle } from 'lucide-react';
import { INTERVIEWER, INTERVIEW_STAGES } from './interviewer';
import AiDisclaimer from '../dashboard/student/skillAssessment/AiDisclaimer';

function initials(name = '') {
  return name.split(' ').filter(Boolean).map((n) => n[0]).join('').slice(0, 2).toUpperCase() || 'You';
}

/** Aria's video tile: photo, speaking ring, name and the current stage. */
export function InterviewerPanel({ speaking, stageId, turn, total, approxTotal = false, onReplay }) {
  const stageIndex = Math.max(0, INTERVIEW_STAGES.findIndex((s) => s.id === stageId));
  return (
    <div className="rounded-3xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0E1220] overflow-hidden shadow-sm">
      <div className="relative aspect-[4/3] sm:aspect-square lg:aspect-[4/5] bg-slate-900">
        <img
          src={INTERVIEWER.photo}
          alt={`${INTERVIEWER.name}, AI interviewer`}
          className="absolute inset-0 w-full h-full object-cover object-top"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
        <motion.div
          aria-hidden="true"
          className="absolute inset-0 ring-4 ring-inset ring-emerald-400/70 rounded-none"
          animate={{ opacity: speaking ? [0.35, 1, 0.35] : 0 }}
          transition={{ repeat: speaking ? Infinity : 0, duration: 1.4 }}
        />
        <span className="absolute top-3 left-3 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide px-2.5 py-1 rounded-full bg-black/55 text-white">
          <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" /> Live interview
        </span>
        <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
          <div className="flex items-end justify-between gap-3">
            <div className="min-w-0">
              <p className="text-base font-extrabold leading-tight">{INTERVIEWER.name}</p>
              <p className="text-xs text-white/80 truncate">{INTERVIEWER.title}</p>
            </div>
            {speaking ? (
              <div className="flex items-end gap-0.5 h-5" aria-label="Speaking">
                {[3, 5, 8, 5, 7, 4, 6].map((h, i) => (
                  <motion.span
                    key={i}
                    className="w-1 rounded-full bg-emerald-300"
                    animate={{ height: [h * 1.5, h * 2.6, h * 1.5] }}
                    transition={{ repeat: Infinity, duration: 0.7, delay: i * 0.07 }}
                  />
                ))}
              </div>
            ) : (
              onReplay && (
                <button
                  type="button"
                  onClick={onReplay}
                  className="flex items-center gap-1 text-[11px] font-bold px-2.5 py-1.5 rounded-full bg-white/15 hover:bg-white/25"
                >
                  <Volume2 className="w-3.5 h-3.5" /> Replay
                </button>
              )
            )}
          </div>
        </div>
      </div>
      <div className="p-4 space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-heading">{INTERVIEW_STAGES[stageIndex]?.label}</span>
          {total && approxTotal ? (
            <span data-testid="question-count" className="text-subtext">
              Question {turn}{total > turn ? ` · about ${total - turn} more` : ' · last question'}
            </span>
          ) : total ? <span className="text-subtext">Question {Math.min(turn, total)} of {total}</span> : null}
        </div>
        <div className="flex gap-1">
          {INTERVIEW_STAGES.map((s, i) => (
            <span
              key={s.id}
              className={`h-1.5 flex-1 rounded-full ${i < stageIndex ? 'bg-emerald-500' : i === stageIndex ? 'bg-blue-500' : 'bg-slate-200 dark:bg-white/10'}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

/** What kind of question this is, when it isn't a new topic (practice interview). */
const KIND_LABEL = {
  follow_up: 'Follow-up',
  probe: 'Asking for an example',
  redirect: 'Back to the question',
  resume_dig: 'From your resume',
};

function AriaBubble({ text, question: q, highlight, kind }) {
  return (
    <div className="flex gap-3">
      <img src={INTERVIEWER.photo} alt="" className="w-8 h-8 rounded-full object-cover object-top flex-shrink-0" />
      <div className={`max-w-[85%] rounded-2xl rounded-tl-sm px-4 py-3 text-sm leading-relaxed ${
        highlight
          ? 'bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/25 text-heading'
          : 'bg-slate-100 dark:bg-white/5 text-heading'
      }`}>
        <p className="text-[10px] font-bold text-blue-700 dark:text-blue-300 mb-1">
          {INTERVIEWER.name}
          {KIND_LABEL[kind] && (
            <span data-testid="question-kind" className="ml-2 px-1.5 py-0.5 rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-300">
              {KIND_LABEL[kind]}
            </span>
          )}
        </p>
        {text && <p>{text}</p>}
        {q && <p className="mt-2 font-semibold">{q}</p>}
      </div>
    </div>
  );
}

const STAR_NAMES = { S: 'situation', T: 'task', A: 'action', R: 'result' };

/** What the Answer Agent picked up from an answer (NLP, no AI tokens). */
function HeardChips({ heard }) {
  if (!heard) return null;
  if (heard.intent === 'repeat' || heard.intent === 'clarify') {
    return (
      <p data-testid="answer-heard" className="text-[10px] text-subtext text-right pr-11">
        {heard.intent === 'repeat' ? 'Asked to repeat: not scored' : 'Asked what the question means: not scored'}
      </p>
    );
  }
  const summary = heard.summary ? (
    <p data-testid="answer-understood" className="text-[11px] text-subtext text-right pr-11 italic">
      {INTERVIEWER.name.split(' ')[0]} understood: {heard.summary}
    </p>
  ) : null;
  const parts = [
    ...(heard.tech || []).slice(0, 4),
    ...(heard.numbers || []).slice(0, 3),
    ...(heard.ownership === 'I' && heard.actions?.length ? [`you ${heard.actions.slice(0, 2).join(', ')}`] : []),
    ...(heard.star ? [heard.star.split('').map((k) => STAR_NAMES[k]).join(' + ')] : []),
  ];
  if (!parts.length) return summary;
  return (
    <>
    {summary}
    <div data-testid="answer-heard" className="flex flex-wrap justify-end items-center gap-1 pr-11">
      <span className="text-[10px] text-subtext">Picked up:</span>
      {parts.map((p) => (
        <span key={p} className="text-[10px] font-bold px-1.5 py-0.5 rounded-md border border-blue-500/25 bg-blue-500/10 text-blue-600 dark:text-blue-300">{p}</span>
      ))}
    </div>
    </>
  );
}

function CandidateBubble({ text, name }) {
  return (
    <div className="flex gap-3 justify-end">
      <div className="max-w-[85%] rounded-2xl rounded-tr-sm px-4 py-3 text-sm leading-relaxed bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/25 text-heading">
        <p className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300 mb-1">{name || 'You'}</p>
        <p className="whitespace-pre-wrap">{text}</p>
      </div>
      <span className="w-8 h-8 rounded-full bg-emerald-600 text-white text-[11px] font-bold flex items-center justify-center flex-shrink-0">
        {initials(name)}
      </span>
    </div>
  );
}

/**
 * A real-interview conversation with Aria. Shared by the Skill Analysis Studio,
 * the Job Assessment Studio and the mock interview room.
 */
export default function InterviewRoom({
  acknowledgement = '',
  question,
  groundedOn = '',
  stageId = 'intro',
  turn,
  total,
  approxTotal = false,
  kind = 'question',
  history = [],
  answer,
  onAnswer,
  onSubmit,
  loading,
  voice,
  candidateName = '',
}) {
  const bottomRef = useRef(null);
  const spoken = [acknowledgement, question].filter(Boolean).join(' ');
  const speak = voice?.speak;

  useEffect(() => {
    if (!spoken || !speak) return undefined;
    const t = window.setTimeout(() => speak(spoken), 350);
    return () => window.clearTimeout(t);
  }, [spoken, speak]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' });
  }, [history.length, question]);

  const submit = () => {
    if (loading || !answer?.trim()) return;
    voice?.stopListening?.();
    onSubmit();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 md:gap-6" data-testid="interview-room">
      <div className="lg:col-span-2">
        <div className="lg:sticky lg:top-4">
          <InterviewerPanel
            speaking={voice?.speaking}
            stageId={stageId}
            turn={turn}
            total={total}
            approxTotal={approxTotal}
            onReplay={spoken && speak ? () => speak(spoken) : undefined}
          />
        </div>
      </div>

      <div className="lg:col-span-3 flex flex-col rounded-3xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0E1220] shadow-sm min-h-[420px]">
        <div className="px-4 sm:px-5 py-3 border-b border-slate-200 dark:border-white/10 space-y-1">
          <p className="text-xs font-bold text-heading">Interview transcript</p>
          <AiDisclaimer kind="interview" />
        </div>

        <div className="flex-1 overflow-y-auto max-h-[52vh] px-4 sm:px-5 py-4 space-y-4">
          {history.map((h, i) => (
            <React.Fragment key={i}>
              <AriaBubble text={[h.acknowledgement, h.question].filter(Boolean).join(' ')} kind={h.kind} />
              <CandidateBubble text={h.answer} name={candidateName} />
              <HeardChips heard={h.heard} />
            </React.Fragment>
          ))}
          <AnimatePresence mode="wait">
            {spoken && (
              <motion.div key={spoken} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                <AriaBubble text={acknowledgement} question={question} highlight kind={kind} />
                {groundedOn && question && (
                  <p data-testid="question-grounding" className="mt-1.5 ml-11 inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md border border-blue-500/30 bg-blue-500/10 text-blue-600 dark:text-blue-300">
                    Based on your resume: {groundedOn}
                  </p>
                )}
              </motion.div>
            )}
          </AnimatePresence>
          {loading && (
            <div className="flex items-center gap-2 text-xs text-subtext pl-11">
              <Loader2 className="w-3.5 h-3.5 animate-spin" /> {INTERVIEWER.name.split(' ')[0]} is listening to your answer…
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {question && (
          <div className="p-3 sm:p-4 border-t border-slate-200 dark:border-white/10 space-y-2">
            {voice?.voiceError && (
              <p className="flex items-center gap-1.5 text-[11px] text-amber-600 dark:text-amber-400">
                <AlertCircle className="w-3.5 h-3.5" /> {voice.voiceError}
              </p>
            )}
            <textarea
              rows={3}
              className="w-full rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 p-3 text-sm text-heading placeholder:text-subtext focus:outline-none focus:ring-2 focus:ring-blue-500/40 resize-none"
              placeholder={voice?.listening ? 'Listening… speak your answer' : 'Type your answer, or tap the mic to speak'}
              value={answer}
              onChange={(e) => onAnswer(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) submit();
              }}
              aria-label="Your answer"
            />
            <div className="flex items-center justify-between gap-2">
              <span className="hidden sm:block text-[11px] text-subtext">Ctrl + Enter to send</span>
              <div className="flex items-center gap-2 ml-auto">
                {voice?.toggleListening && (
                  <button
                    type="button"
                    onClick={voice.toggleListening}
                    aria-label={voice.listening ? 'Stop voice answer' : 'Answer by voice'}
                    className={`p-3 rounded-2xl border transition-colors ${
                      voice.listening
                        ? 'bg-red-500/15 border-red-500/50 text-red-600 dark:text-red-400 animate-pulse'
                        : 'border-slate-200 dark:border-white/10 text-blue-600 dark:text-blue-400 hover:bg-blue-500/10'
                    }`}
                  >
                    {voice.listening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                  </button>
                )}
                <button
                  type="button"
                  onClick={submit}
                  disabled={loading || !answer?.trim()}
                  className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm disabled:opacity-50"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  Send answer
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
