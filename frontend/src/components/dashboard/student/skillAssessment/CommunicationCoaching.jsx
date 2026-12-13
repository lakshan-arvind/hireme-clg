import React from 'react';
import { Mic, Lightbulb, TrendingUp, ChevronDown, SpellCheck } from 'lucide-react';

const STATUS = {
  good: ['On target', 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/30'],
  work_on: ['Work on this', 'text-amber-700 dark:text-amber-300 bg-amber-500/10 border-amber-500/30'],
  info: ['For information', 'text-subtext bg-slate-500/10 border-slate-400/30'],
};

const FILLERS = new Set(['um', 'umm', 'uh', 'uhh', 'erm', 'er', 'hmm', 'ah', 'basically', 'literally', 'actually']);

/** The answer with filler words and repeated words marked, so the candidate can see where they were. */
function MarkedAnswer({ text }) {
  const words = (text || '').split(/(\s+)/);
  let prev = '';
  return (
    <p className="text-xs text-heading leading-relaxed whitespace-pre-wrap">
      {words.map((w, i) => {
        const bare = w.toLowerCase().replace(/[^a-z']/g, '');
        if (!bare) return <React.Fragment key={i}>{w}</React.Fragment>;
        const filler = FILLERS.has(bare) || (bare === 'like' && /,$/.test(w));
        const repeat = bare === prev && !FILLERS.has(bare);
        prev = bare;
        if (!filler && !repeat) return <React.Fragment key={i}>{w}</React.Fragment>;
        return (
          <mark key={i} data-testid={filler ? 'marked-filler' : 'marked-repeat'}
            className={`rounded px-0.5 ${filler ? 'bg-amber-400/30 text-heading' : 'bg-rose-400/30 text-heading'}`}>
            {w}
          </mark>
        );
      })}
    </p>
  );
}

function AnswerRow({ a, index }) {
  const [open, setOpen] = React.useState(false);
  const facts = [
    `${a.words} words`,
    a.seconds ? `${Math.round(a.seconds)} s` : null,
    a.wpm ? `${a.wpm} words/min` : null,
    a.think_seconds != null ? `${a.think_seconds} s to start` : null,
    a.eye_contact != null ? `${a.eye_contact}% eye contact` : null,
    a.spoken ? null : 'typed',
  ].filter(Boolean);
  return (
    <li className="rounded-xl border border-slate-200 dark:border-white/10">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open}
        className="w-full flex items-center justify-between gap-2 p-3 text-left">
        <span className="min-w-0">
          <span className="block text-xs font-bold text-heading truncate">Q{index + 1}. {a.question}</span>
          <span className="block text-[11px] text-subtext">{facts.join(' · ')}</span>
        </span>
        <ChevronDown className={`w-4 h-4 text-subtext flex-shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="px-3 pb-3 space-y-1.5">
          <MarkedAnswer text={a.answer} />
          {(Object.keys(a.fillers || {}).length > 0 || a.repeats?.length > 0) && (
            <p className="text-[11px] text-subtext">
              <span className="px-1 rounded bg-amber-400/30">filler</span>{' '}
              <span className="px-1 rounded bg-rose-400/30">repeated</span>
            </p>
          )}
        </div>
      )}
    </li>
  );
}

/** P2: how the candidate spoke: measured behaviour with targets and tips. Never emotions or personality. */
export default function CommunicationCoaching({ coaching }) {
  if (!coaching?.cards?.length) return null;
  return (
    <div data-testid="communication-coaching" className="glass-card p-6 rounded-2xl border border-slate-200 dark:border-white/10 space-y-5">
      <div className="space-y-1">
        <h3 className="text-sm font-extrabold text-heading flex items-center gap-2">
          <Mic className="w-4 h-4 text-blue-500" /> Communication coaching
        </h3>
        <p className="text-xs text-subtext">
          Measured from how you answered: pace, length, pauses, filler words and eye contact. It never judges emotions,
          nervousness or personality. {coaching.spoken_answers
            ? `${coaching.spoken_answers} of ${coaching.answers} answers were spoken; the recordings were deleted after transcription.`
            : 'All answers were typed, so only text measures apply. Answer by voice next time for pace and pauses.'}
        </p>
      </div>

      {coaching.top_tips?.length > 0 && (
        <div data-testid="coaching-tips" className="p-4 rounded-xl bg-blue-500/5 border border-blue-500/20 space-y-2">
          <p className="text-xs font-bold text-heading flex items-center gap-1.5"><Lightbulb className="w-4 h-4 text-blue-500" /> Your top tips</p>
          <ol className="list-decimal pl-5 space-y-1">
            {coaching.top_tips.map((t) => <li key={t} className="text-xs text-heading">{t}</li>)}
          </ol>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {coaching.cards.map((c) => {
          const [label, tone] = STATUS[c.status] || STATUS.info;
          return (
            <div key={c.id} data-testid={`coaching-${c.id}`} className="p-3 rounded-xl border border-slate-200 dark:border-white/10 space-y-1">
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs font-bold text-heading">{c.label}</p>
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md border whitespace-nowrap ${tone}`}>{label}</span>
              </div>
              <p className="text-lg font-extrabold text-heading">
                {c.value}<span className="ml-1 text-[11px] font-medium text-subtext">{c.unit}</span>
              </p>
              <p className="text-[11px] text-subtext">Target: {c.target}</p>
              {c.tip && <p className="text-[11px] text-heading">{c.tip}</p>}
              {c.note && <p className="text-[11px] text-subtext italic">{c.note}</p>}
            </div>
          );
        })}
      </div>

      {coaching.progress?.length > 0 && (
        <div data-testid="coaching-progress" className="space-y-1.5">
          <p className="text-xs font-bold text-heading flex items-center gap-1.5"><TrendingUp className="w-4 h-4 text-emerald-500" /> Since your last practice session</p>
          <ul className="flex flex-wrap gap-2">
            {coaching.progress.map((p) => (
              <li key={p.label} className="text-[11px] px-2 py-1 rounded-lg border border-slate-200 dark:border-white/10 text-heading">
                {p.label}: {p.before} → <strong>{p.now}</strong>
              </li>
            ))}
          </ul>
        </div>
      )}

      {coaching.grammar?.length > 0 && (
        <div data-testid="coaching-grammar" className="space-y-1.5">
          <p className="text-xs font-bold text-heading flex items-center gap-1.5"><SpellCheck className="w-4 h-4 text-blue-500" /> Grammar</p>
          <ul className="space-y-1">
            {coaching.grammar.map((g) => (
              <li key={g.said} className="text-xs text-heading">
                <span className="line-through text-subtext">{g.said}</span> → <strong>{g.better}</strong>
                {g.why && <span className="text-subtext"> ({g.why})</span>}
              </li>
            ))}
          </ul>
        </div>
      )}

      {coaching.per_answer?.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-xs font-bold text-heading">Answer by answer</p>
          <ul className="space-y-2" data-testid="coaching-answers">
            {coaching.per_answer.map((a, i) => <AnswerRow key={i} a={a} index={i} />)}
          </ul>
        </div>
      )}
    </div>
  );
}
