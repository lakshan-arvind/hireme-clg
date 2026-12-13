import React, { useState } from 'react';
import {
  AlertCircle, BookOpen, CheckCircle2, ExternalLink, HelpCircle, Loader2, Sparkles, Target,
} from 'lucide-react';
import { answerMissingSkills } from '../../../services/applicationService';

const LEVEL = {
  proven: { text: 'Proven', tip: 'You built something with it and showed a result', tone: 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300' },
  built: { text: 'Built', tip: 'You built something with it', tone: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' },
  used: { text: 'Used', tip: 'Used in a project or job', tone: 'bg-blue-500/15 text-blue-700 dark:text-blue-300' },
  listed: { text: 'Listed', tip: 'Only in your skills list. Say what you built with it to show depth', tone: 'bg-amber-500/15 text-amber-700 dark:text-amber-300' },
  declared: { text: 'You said you know it', tip: 'Not on your resume', tone: 'bg-sky-500/15 text-sky-700 dark:text-sky-300' },
};

/**
 * J2: the resume against the job, requirement by requirement, with how deep the evidence is
 * ("I know FastAPI" vs "I built the backend with FastAPI"). For each requirement missing from the
 * resume the candidate says whether they forgot to list it or don't know it yet; forgotten skills are
 * tested and the candidate is reminded to update the resume, unknown ones get courses and a practice test.
 * The test is always allowed, and the company sees these answers next to the results.
 */
export default function JobMatchReview({ applicationId, match: initial, opportunity, setCurrentPage, onConfirm, onReupload }) {
  const [match, setMatch] = useState(initial);
  const missing = match.missing_before_answers || match.missing || [];
  const [answers, setAnswers] = useState(() => {
    const prior = {};
    (match.guidance?.forgot || []).forEach((r) => { prior[r] = 'forgot'; });
    (match.guidance?.learn || []).forEach((l) => { prior[l.requirement] = 'dont_know'; });
    return prior;
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const guidance = match.guidance || {};
  const answered = Object.keys(answers).length;

  const save = async () => {
    setSaving(true);
    setError('');
    try {
      setMatch(await answerMissingSkills(applicationId, answers));
    } catch (err) {
      setError(err.message || 'Could not save your answers');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 max-h-[70vh] overflow-y-auto space-y-5 animate-fadeIn" data-testid="job-match-review">
      <div className="p-4 rounded-2xl bg-gradient-to-r from-blue-500/10 via-cyan-500/10 to-blue-500/10 border border-blue-500/20 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-blue-500/20 text-blue-500">{match.verdict}</span>
          <h3 className="text-sm sm:text-base font-black text-heading mt-1">Your resume vs {opportunity?.title || 'this job'}</h3>
          <p className="text-[11px] text-subtext">
            {match.must_matched ?? '—'} of {match.must_units ?? '—'} must-have requirements on your resume
            {match.experience ? ` · ${match.experience.candidate_years ?? 0} yrs experience (asks ${match.experience.required})` : ''}
          </p>
        </div>
        <div className="text-2xl sm:text-3xl font-black text-blue-500 shrink-0">{match.score}%</div>
      </div>

      {match.low_match && (
        <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-800 dark:text-amber-300 flex gap-2" role="note">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            Your resume shows fewer than half of what this job asks for. You can still take the test: tell us below which
            skills you know but forgot to list, and we will point you to practice for the rest.
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {(match.groups || []).map((g) => (
          <div key={g.id} className="p-3 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 space-y-2 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-xs font-bold text-heading truncate">{g.label}{g.must ? '' : ' (nice to have)'}</h4>
              <span className="text-[10px] font-bold text-subtext shrink-0">{g.coverage}%</span>
            </div>
            {g.any_of && <p className="text-[10px] text-subtext">Any one of these is enough</p>}
            <div className="flex flex-wrap gap-1.5">
              {(g.units || []).map((u) => {
                const lv = u.status === 'exact' ? LEVEL[u.level] : null;
                return (
                  <span key={u.requirement} title={u.evidence || (lv?.tip) || ''}
                    className={`text-[11px] px-2 py-1 rounded-lg font-semibold ${u.status === 'exact' ? lv?.tone
                      : u.status === 'related' ? 'bg-sky-500/10 text-sky-700 dark:text-sky-300'
                        : 'bg-rose-500/10 text-rose-700 dark:text-rose-300'}`}>
                    {u.status === 'exact' ? '✓' : u.status === 'related' ? '≈' : '✗'} {u.requirement}
                    {lv && <span className="font-normal opacity-80"> · {lv.text}</span>}
                    {u.status === 'related' && <span className="font-normal opacity-80"> · via {u.via}</span>}
                  </span>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <p className="text-[11px] text-subtext">
        <strong>Depth matters:</strong> “Listed” means the skill is only in a list. Writing what you built with it
        (e.g. “developed the backend with FastAPI, serving 50k requests a day”) shows it as proven.
      </p>

      {missing.length > 0 && (
        <section className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/20 space-y-3" data-testid="missing-skills">
          <h4 className="text-xs font-bold text-heading flex items-center gap-1.5">
            <HelpCircle className="w-4 h-4 text-amber-500" /> Not on your resume ({missing.length}): do you know these?
          </h4>
          <ul className="space-y-2">
            {missing.map((req) => (
              <li key={req} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="text-xs font-semibold text-heading">{req}</span>
                <div className="grid grid-cols-2 gap-1.5 sm:w-auto" role="radiogroup" aria-label={`Do you know ${req}?`}>
                  {[['forgot', 'I know it, forgot to list'], ['dont_know', "I don't know it yet"]].map(([value, text]) => (
                    <button key={value} type="button" role="radio" aria-checked={answers[req] === value}
                      onClick={() => setAnswers((a) => ({ ...a, [req]: value }))}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition-all ${answers[req] === value
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-white/10 text-subtext hover:border-blue-400'}`}>
                      {text}
                    </button>
                  ))}
                </div>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={save} disabled={!answered || saving}
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-2">
              {saving && <Loader2 className="w-4 h-4 animate-spin" />} Save my answers
            </button>
            <span className="text-[10px] text-subtext">The company sees these answers with your results.</span>
          </div>
          {error && <p className="text-xs text-rose-600">{error}</p>}
        </section>
      )}

      {guidance.reminder && (
        <div className="p-3 rounded-2xl bg-sky-500/10 border border-sky-500/30 text-xs text-sky-800 dark:text-sky-300 flex gap-2" data-testid="resume-reminder">
          <Sparkles className="w-4 h-4 shrink-0 mt-0.5" /> <span>{guidance.reminder}</span>
        </div>
      )}

      {(guidance.learn || []).length > 0 && (
        <section className="p-4 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 space-y-3" data-testid="learn-guidance">
          <h4 className="text-xs font-bold text-heading flex items-center gap-1.5">
            <BookOpen className="w-4 h-4 text-blue-500" /> Get ready for what you don't know yet
          </h4>
          <p className="text-[11px] text-subtext">You can still take this test now. These will help for next time.</p>
          <ul className="space-y-3">
            {guidance.learn.map((l) => (
              <li key={l.requirement} className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-heading">{l.requirement}</span>
                  {setCurrentPage && (
                    <button type="button" onClick={() => setCurrentPage('skill-assessment')}
                      className="text-[11px] font-bold text-blue-600 hover:underline flex items-center gap-1">
                      <Target className="w-3.5 h-3.5" /> Practice {l.skill} in the Skill Analyser
                    </button>
                  )}
                </div>
                <div className="flex flex-col sm:flex-row flex-wrap gap-1.5">
                  {(l.courses || []).map((c) => (
                    <a key={c.id + c.title} href={c.url} target="_blank" rel="noopener noreferrer"
                      className="text-[11px] px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 text-heading hover:border-blue-400 flex items-center gap-1 min-w-0">
                      <span className="truncate">{c.title}</span>
                      <span className="text-subtext shrink-0">· {c.platform}</span>
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="flex flex-col-reverse sm:flex-row sm:justify-between sm:items-center gap-2 pt-3 border-t border-slate-200 dark:border-white/10">
        <button type="button" onClick={onReupload} className="px-4 py-2 rounded-xl bg-slate-200 dark:bg-white/10 text-subtext text-xs font-bold">
          Re-upload Resume
        </button>
        <button type="button" onClick={onConfirm}
          className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-blue-500/20">
          Confirm Profile & Skill Verification <CheckCircle2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
