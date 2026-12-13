import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles, FileText, Upload, Code2, MessageSquare, Brain, ChevronLeft, ChevronRight,
  Loader2, Check, AlertTriangle, ShieldCheck
} from 'lucide-react';

const JOB_STEP_META = [
  { id: 'brief', icon: Sparkles, label: 'Brief' },
  { id: 'proctor', icon: ShieldCheck, label: 'Proctor' },
  { id: 'mcq', icon: Brain, label: 'Quiz' },
  { id: 'coding', icon: Code2, label: 'Code' },
  { id: 'interview', icon: MessageSquare, label: 'Interview' },
  { id: 'report', icon: Check, label: 'Report' },
];

export function JobJourneyStepper({ current }) {
  const idx = JOB_STEP_META.findIndex((s) => s.id === current);
  const progress = idx <= 0 ? 0 : (idx / (JOB_STEP_META.length - 1)) * 100;

  return (
    <div className="w-full space-y-3">
      <div className="h-1.5 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
        <motion.div
          className="h-full bg-gradient-to-r from-blue-600 to-cyan-500"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.4 }}
        />
      </div>
      <div className="flex justify-between gap-1">
        {JOB_STEP_META.map((s, i) => {
          const Icon = s.icon;
          const active = i === idx;
          const done = i < idx;
          return (
            <div key={s.id} className={`flex flex-col items-center flex-1 ${i > idx ? 'opacity-40' : ''}`}>
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center border ${
                  active
                    ? 'bg-blue-600 border-blue-400 text-white shadow-lg shadow-blue-500/30'
                    : done
                      ? 'bg-blue-500/20 border-blue-500/40 text-blue-400'
                      : 'border-slate-200 dark:border-white/10 text-subtext'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
              </div>
              <span className="text-[8px] font-bold mt-1 text-subtext uppercase hidden sm:block">{s.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const STEP_META = [
  { id: 'intro', icon: Sparkles, label: 'Start' },
  { id: 'interests', icon: Brain, label: 'Interests' },
  { id: 'resume', icon: FileText, label: 'Resume' },
  { id: 'proctor', icon: ShieldCheck, label: 'Proctor' },
  { id: 'mcq', icon: Brain, label: 'Quiz' },
  { id: 'coding', icon: Code2, label: 'Code' },
  { id: 'interview', icon: MessageSquare, label: 'Interview' },
  { id: 'report', icon: Check, label: 'Report' },
];

export function JourneyStepper({ current }) {
  const idx = STEP_META.findIndex((s) => s.id === current);
  const progress = idx <= 0 ? 0 : (idx / (STEP_META.length - 1)) * 100;

  return (
    <div className="w-full space-y-3">
      <div className="h-1.5 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
        <motion.div
          className="h-full bg-gradient-to-r from-purple-600 to-cyan-500"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.4 }}
        />
      </div>
      <div className="hidden md:flex justify-between gap-1">
        {STEP_META.map((s, i) => {
          const Icon = s.icon;
          const active = i === idx;
          const done = i < idx;
          return (
            <div key={s.id} className={`flex flex-col items-center flex-1 ${i > idx ? 'opacity-40' : ''}`}>
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center border ${
                  active
                    ? 'bg-purple-600 border-purple-400 text-white shadow-lg shadow-purple-500/30'
                    : done
                      ? 'bg-blue-500/20 border-blue-500/40 text-blue-400'
                      : 'border-slate-200 dark:border-white/10 text-subtext'
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <span className="text-[9px] font-bold mt-1 text-subtext uppercase">{s.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function IntroHero({ onStart, loading, user }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative overflow-hidden rounded-3xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0E1220] p-8 md:p-12 text-center shadow-sm"
    >
      <div className="absolute inset-0 bg-gradient-brand-soft" />
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-brand" />
      <div className="relative space-y-6 max-w-xl mx-auto">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-brand flex items-center justify-center shadow-xl">
          <Sparkles className="w-8 h-8 text-white" />
        </div>
        <h3 className="text-2xl font-extrabold text-heading">AI Skill Analysis Studio</h3>
        <p className="text-sm text-subtext">
          A guided experience—not a boring form. Pick your path, upload your resume, battle through adaptive
          challenges, and leave with a visual performance dashboard.
        </p>
        <div className="flex flex-wrap justify-center gap-2 text-[10px] font-bold uppercase tracking-wide text-subtext">
          {['Adaptive quiz', 'Live coding', 'Voice interview', 'Career graphs'].map((t) => (
            <span key={t} className="px-3 py-1 rounded-full bg-white/5 border border-white/10">{t}</span>
          ))}
        </div>
        <button
          onClick={onStart}
          disabled={loading}
          className="btn-brand !px-8 !py-3.5"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
          Enter the studio
        </button>
        {!user && <p className="text-xs text-amber-400">Sign in as an employee to save your report.</p>}
      </div>
    </motion.div>
  );
}

export function InterestsPicker({ presets, selected, onToggle, custom, onCustom, onContinue, loading }) {
  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-5">
      <div>
        <h3 className="text-lg font-extrabold text-heading">Choose your career lanes</h3>
        <p className="text-sm text-subtext">Tap cards that excite you—we will shape the assessment around them.</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {presets.map((p) => {
          const on = selected.includes(p);
          return (
            <button
              key={p}
              type="button"
              onClick={() => onToggle(p)}
              className={`text-left p-4 rounded-2xl border transition-all ${
                on
                  ? 'border-purple-500 bg-purple-600/15 shadow-lg shadow-purple-500/10 ring-1 ring-purple-500/50'
                  : 'border-slate-200 dark:border-white/10 hover:border-purple-500/40 bg-white/50 dark:bg-white/5'
              }`}
            >
              <p className="text-sm font-bold text-heading">{p}</p>
              <p className="text-[10px] text-subtext mt-1">{on ? 'Selected' : 'Tap to select'}</p>
            </button>
          );
        })}
      </div>
      <input
        type="text"
        value={custom}
        onChange={(e) => onCustom(e.target.value)}
        placeholder="+ Add another focus area"
        className="w-full px-4 py-3 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-sm"
      />
      <button
        onClick={onContinue}
        disabled={loading}
        className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-purple-600 text-white font-bold text-sm"
      >
        Build my path <ChevronRight className="w-4 h-4" />
      </button>
    </motion.div>
  );
}

export function ResumeDropzone({ onUpload, onExisting, loading, skills, error }) {
  const [dragging, setDragging] = React.useState(false);

  const handleChange = (e) => {
    const file = e.target.files?.[0];
    // Reset so picking the same (or a corrected) file again still fires onChange.
    e.target.value = '';
    if (file) onUpload(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    if (loading) return;
    const file = e.dataTransfer.files?.[0];
    if (file) onUpload(file);
  };

  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-5">
      <h3 className="text-lg font-extrabold text-heading">Power up with your resume</h3>
      <label
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`group relative flex flex-col items-center justify-center gap-3 p-12 rounded-3xl border-2 border-dashed transition-colors ${
          loading ? 'cursor-wait opacity-70' : 'cursor-pointer'
        } ${
          error
            ? 'border-red-500/40 bg-red-500/5 hover:bg-red-500/10'
            : dragging
              ? 'border-purple-500 bg-purple-500/15'
              : 'border-purple-500/30 bg-purple-500/5 hover:bg-purple-500/10'
        }`}
      >
        <div className="w-14 h-14 rounded-2xl bg-purple-600/20 flex items-center justify-center group-hover:scale-105 transition-transform">
          {loading ? <Loader2 className="w-7 h-7 text-purple-400 animate-spin" /> : <Upload className="w-7 h-7 text-purple-400" />}
        </div>
        <span className="text-sm font-bold text-heading">
          {loading ? 'Verifying your resume…' : error ? 'Upload your correct resume' : 'Drop resume or click to upload'}
        </span>
        <span className="text-xs text-subtext">PDF · DOC · DOCX</span>
        <input type="file" className="hidden" accept=".pdf,.doc,.docx" onChange={handleChange} disabled={loading} />
      </label>
      {error && (
        <div role="alert" className="flex items-start gap-2 p-4 rounded-2xl border border-red-500/30 bg-red-500/10">
          <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
          <p className="text-sm font-bold text-red-400">{error}</p>
        </div>
      )}
      <button type="button" onClick={onExisting} disabled={loading} className="text-sm text-cyan-400 font-semibold hover:underline">
        Use resume from my profile instead
      </button>
      {skills?.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {skills.slice(0, 10).map((s) => (
            <span key={s} className="text-[10px] px-2 py-1 rounded-lg bg-blue-500/15 text-blue-400 border border-blue-500/25">{s}</span>
          ))}
        </div>
      )}
    </motion.div>
  );
}

const DIFFICULTY_STYLE = {
  easy: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  medium: 'border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400',
  hard: 'border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400',
};

function DifficultyBadge({ difficulty }) {
  return (
    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border capitalize ${DIFFICULTY_STYLE[difficulty] || DIFFICULTY_STYLE.medium}`}>
      {difficulty}
    </span>
  );
}

export function McqWizard({ questions, answers, onAnswer, onFinish, loading }) {
  const [index, setIndex] = React.useState(0);
  const q = questions[index];
  const total = questions.length;
  const answered = Object.keys(answers).length;

  if (!q) return null;

  const goNext = () => {
    if (answers[q.id] === undefined) return;
    if (index < total - 1) setIndex(index + 1);
    else {
      const unanswered = questions.filter((item) => answers[item.id] === undefined);
      if (unanswered.length) {
        setIndex(questions.findIndex((item) => item.id === unanswered[0].id));
        return;
      }
      onFinish();
    }
  };

  return (
    <motion.div key={q.id} initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="space-y-6">
      <div className="flex items-center justify-between text-xs font-bold text-subtext">
        <span>Question {index + 1} / {total}</span>
        <span>{answered} answered</span>
      </div>
      {(q.skill || q.difficulty) && (
        <div data-testid="mcq-tags" className="flex flex-wrap gap-1.5">
          {q.skill && <span className="text-[10px] font-bold px-2 py-0.5 rounded-md border border-purple-500/30 bg-purple-500/10 text-purple-500 dark:text-purple-300">{q.skill}</span>}
          {q.difficulty && <DifficultyBadge difficulty={q.difficulty} />}
        </div>
      )}
      <div className="h-1 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
        <div className="h-full bg-purple-500 transition-all" style={{ width: `${((index + 1) / total) * 100}%` }} />
      </div>
      <div className="p-6 md:p-8 rounded-3xl bg-gradient-to-br from-slate-100 to-purple-500/10 dark:from-white/5 dark:to-purple-900/20 border border-purple-500/20">
        <p className="text-base md:text-lg font-bold text-heading leading-relaxed">{q.question}</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {(q.options || []).map((opt, i) => {
          const selected = answers[q.id] === i;
          const letter = ['A', 'B', 'C', 'D'][i];
          return (
            <button
              key={i}
              type="button"
              data-testid="mcq-option"
              aria-pressed={selected}
              onClick={() => onAnswer(q.id, i)}
              className={`flex items-start gap-3 p-4 rounded-2xl border text-left transition-all ${
                selected
                  ? 'border-cyan-500 bg-cyan-500/15 shadow-md'
                  : 'border-slate-200 dark:border-white/10 hover:border-purple-500/40'
              }`}
            >
              <span className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-black flex-shrink-0 ${
                selected ? 'bg-cyan-500 text-white' : 'bg-slate-200 dark:bg-white/10 text-subtext'
              }`}>
                {letter}
              </span>
              <span className="text-sm text-heading">{opt}</span>
            </button>
          );
        })}
      </div>
      <div className="flex justify-between">
        <button
          type="button"
          disabled={index === 0}
          onClick={() => setIndex(index - 1)}
          className="flex items-center gap-1 text-sm text-subtext disabled:opacity-30"
        >
          <ChevronLeft className="w-4 h-4" /> Back
        </button>
        <button
          type="button"
          onClick={goNext}
          disabled={answers[q.id] === undefined || loading}
          className="flex items-center gap-2 px-6 py-2.5 rounded-2xl bg-purple-600 text-white font-bold text-sm disabled:opacity-40"
        >
          {index === total - 1 ? 'Finish quiz' : 'Next'} <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  );
}

export function CodingStudio({ problems, answers, onChange, onSubmit, loading }) {
  const [active, setActive] = React.useState(0);
  const p = problems[active];
  if (!p) return null;

  return (
    <div className="rounded-3xl overflow-hidden border border-slate-700/50 shadow-2xl">
      <div className="flex items-center gap-2 px-4 py-2 bg-[#161b22] border-b border-white/10 text-[10px] text-slate-400">
        <span className="w-3 h-3 rounded-full bg-red-500/80" />
        <span className="w-3 h-3 rounded-full bg-amber-500/80" />
        <span className="w-3 h-3 rounded-full bg-blue-500/80" />
        <span className="ml-2 font-mono">hireme-sandbox · Python</span>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 min-h-[320px]">
        <div className="p-5 bg-slate-100 dark:bg-[#0d1117] border-b lg:border-b-0 lg:border-r border-white/10 space-y-3">
          <div className="flex gap-2 flex-wrap">
            {problems.map((pr, i) => (
              <button
                key={pr.id}
                type="button"
                onClick={() => setActive(i)}
                className={`text-xs px-3 py-1 rounded-lg font-bold ${i === active ? 'bg-purple-600 text-white' : 'bg-white/10 text-subtext'}`}
              >
                Challenge {i + 1}
              </button>
            ))}
          </div>
          {(p.title || p.difficulty) && (
            <div data-testid="coding-tags" className="flex flex-wrap items-center gap-1.5">
              {p.title && <span className="text-sm font-extrabold text-heading mr-1">{p.title}</span>}
              {p.difficulty && <DifficultyBadge difficulty={p.difficulty} />}
              {p.skill && <span className="text-[10px] font-bold px-2 py-0.5 rounded-md border border-purple-500/30 bg-purple-500/10 text-purple-500 dark:text-purple-300">{p.skill}</span>}
            </div>
          )}
          <p className="text-sm font-semibold text-heading">{p.question}</p>
          {p.test_cases?.length > 0 && (
            <div className="space-y-1">
              {p.test_cases.map((t) => (
                <p key={t.input} className="text-[11px] font-mono text-subtext bg-slate-500/10 px-2 py-1 rounded-md">
                  {t.input} → {t.expected}
                </p>
              ))}
            </div>
          )}
          {p.hint && <p className="text-xs text-purple-300 bg-purple-500/10 p-2 rounded-lg">💡 {p.hint}</p>}
          {p.level_basis && <p className="text-[10px] text-subtext">Difficulty set by your {p.level_basis}</p>}
          <p className="text-[10px] text-subtext">Runs static analysis + hidden tests on submit.</p>
        </div>
        <div className="flex flex-col bg-[#010409]">
          <textarea
            className="flex-1 min-h-[240px] font-mono text-sm p-4 text-blue-100 bg-transparent resize-none focus:outline-none"
            value={answers[p.id] || ''}
            onChange={(e) => onChange(p.id, e.target.value)}
            spellCheck={false}
          />
        </div>
      </div>
      <div className="px-4 py-3 bg-[#161b22] border-t border-white/10 flex justify-end">
        <button
          onClick={onSubmit}
          disabled={loading}
          className="px-6 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 text-white text-sm font-bold"
        >
          Run & continue to interview
        </button>
      </div>
    </div>
  );
}

/** The interview round of both studios is a conversation with Aria (see components/interview). */
export { default as InterviewStudio } from '../../../interview/InterviewRoom';

export function StepShell({ children, title, subtitle }) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={title}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        className="glass-card p-6 md:p-8 rounded-3xl border border-slate-200 dark:border-white/10"
      >
        {(title || subtitle) && (
          <div className="mb-6">
            {title && <h3 className="text-lg font-extrabold text-heading">{title}</h3>}
            {subtitle && <p className="text-sm text-subtext mt-1">{subtitle}</p>}
          </div>
        )}
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
