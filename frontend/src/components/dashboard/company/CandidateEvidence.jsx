import React, { useState } from 'react';
import {
  Activity, CheckCircle2, ChevronDown, FileSearch, HelpCircle, Mic, Scale, ShieldAlert, Target, XCircle,
} from 'lucide-react';

const LEVEL_TEXT = {
  proven: 'Proven (built, with results)',
  built: 'Built with it',
  used: 'Used it',
  listed: 'Only listed',
  declared: 'Not on resume, says they know it',
};
const STATUS_TONE = {
  met: 'text-emerald-700 dark:text-emerald-300 bg-emerald-500/10',
  partial: 'text-amber-700 dark:text-amber-300 bg-amber-500/10',
  related: 'text-sky-700 dark:text-sky-300 bg-sky-500/10',
  missing: 'text-rose-700 dark:text-rose-300 bg-rose-500/10',
};
const VERDICT_TONE = {
  supported: 'text-emerald-700 bg-emerald-500/10',
  stronger: 'text-emerald-700 bg-emerald-500/10',
  as_expected: 'text-slate-600 bg-slate-500/10',
  partly: 'text-amber-700 bg-amber-500/10',
  not_supported: 'text-rose-700 bg-rose-500/10',
};

function Block({ icon: Icon, title, children, testId, defaultOpen = true, tone = 'slate' }) {
  const [open, setOpen] = useState(defaultOpen);
  const tones = {
    slate: 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700',
    rose: 'bg-rose-500/5 border-rose-500/30',
    amber: 'bg-amber-500/5 border-amber-500/30',
  };
  return (
    <section className={`rounded-2xl border ${tones[tone]}`} data-testid={testId}>
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open}
        className="w-full p-4 flex items-center justify-between gap-2 text-left">
        <h3 className="font-bold text-slate-900 dark:text-white text-sm flex items-center gap-2">
          <Icon className="w-4 h-4 text-indigo-500 shrink-0" /> {title}
        </h3>
        <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && <div className="px-4 pb-4 space-y-3 text-xs text-slate-700 dark:text-slate-300">{children}</div>}
    </section>
  );
}

const when = (at) => {
  if (!at) return '';
  const d = new Date(at);
  return Number.isNaN(d.getTime()) ? String(at) : (String(at).length <= 10 ? d.toLocaleDateString() : d.toLocaleString());
};

/**
 * J5: everything the candidate did and how it was judged, for the posting company: the decision and why,
 * resume vs job (with evidence depth), their answers on missing skills, resume claims checked against the
 * test, interview coverage, speech measures and the full activity timeline with proctoring evidence.
 */
export default function CandidateEvidence({ candidate }) {
  const match = candidate.resume_match || {};
  const decision = candidate.decision || {};
  const answers = candidate.missing_answers || {};
  const claims = candidate.claims || [];
  const coverage = candidate.interview_coverage || [];
  const coaching = candidate.coaching || {};
  const activity = candidate.activity || [];
  const integrity = candidate.integrity || {};
  const reason = candidate.stage === 'Failed' ? (candidate.not_shortlisted_reason || decision.reason) : '';

  return (
    <div className="space-y-3" data-testid="candidate-evidence">
      {(decision.stage || reason) && (
        <Block icon={Scale} title={`Why: ${decision.stage || candidate.stage}`} testId="candidate-decision"
          tone={candidate.stage === 'Failed' ? 'rose' : candidate.stage === 'Screening' ? 'amber' : 'slate'}>
          {reason && <p><strong>Not shortlisted because:</strong> {reason}</p>}
          {!reason && (decision.reasons || []).length > 0 && (
            <ul className="list-disc list-inside space-y-1">{decision.reasons.map((r) => <li key={r}>{r}</li>)}</ul>
          )}
          {integrity.flagged_for_review && (integrity.reasons || []).length > 0 && (
            <p className="flex items-start gap-1.5 text-amber-700 dark:text-amber-300">
              <ShieldAlert className="w-4 h-4 shrink-0" /> Proctoring: {integrity.reasons.join('; ')}
            </p>
          )}
        </Block>
      )}

      {match.groups?.length > 0 && (
        <Block icon={FileSearch} title={`Resume vs job: ${match.score}% (${match.verdict})`} testId="candidate-match">
          {match.low_match && (
            <p className="p-2 rounded-lg bg-rose-500/10 text-rose-700 dark:text-rose-300">
              Low resume match: fewer than half the must-have requirements are on the resume. The candidate was still allowed to take the test.
            </p>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {match.groups.map((g) => (
              <div key={g.id} className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-900 dark:text-white truncate">{g.label}{g.must ? '' : ' (preferred)'}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${STATUS_TONE[g.status] || STATUS_TONE.partial}`}>{g.status}</span>
                </div>
                <ul className="space-y-1">
                  {(g.units || []).map((u) => (
                    <li key={u.requirement} className="text-[11px]">
                      <span className="font-semibold">{u.requirement}</span>
                      {u.status === 'exact' && <> · {LEVEL_TEXT[u.level] || u.level}</>}
                      {u.status === 'related' && <> · related via {u.via}</>}
                      {u.status === 'missing' && <span className="text-rose-600"> · missing</span>}
                      {u.evidence && <span className="block text-slate-500 italic line-clamp-2">“{u.evidence}”</span>}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          {match.experience && (
            <p>
              Experience: {match.experience.candidate_years ?? 0} years (job asks {match.experience.required})
              {match.education ? ` · Education: ${match.education.candidate} (job asks ${match.education.required})` : ''}
            </p>
          )}
        </Block>
      )}

      {Object.keys(answers).length > 0 && (
        <Block icon={HelpCircle} title="Skills not on the resume: the candidate's answers" testId="candidate-missing-answers">
          <p className="text-slate-500">They applied and attended anyway. How they did on these is under “Claims checked”.</p>
          <ul className="space-y-1">
            {Object.entries(answers).map(([req, a]) => (
              <li key={req} className="flex flex-wrap items-center gap-2">
                <span className="font-semibold">{req}</span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${a === 'forgot' ? 'bg-sky-500/10 text-sky-700' : 'bg-slate-500/10 text-slate-600'}`}>
                  {a === 'forgot' ? 'Knows it, forgot to list it' : "Doesn't know it yet"}
                </span>
              </li>
            ))}
          </ul>
        </Block>
      )}

      {claims.length > 0 && (
        <Block icon={Target} title="Claims checked against the test" testId="candidate-claims">
          <div className="overflow-x-auto -mx-1">
            <table className="w-full min-w-[420px] text-[11px]">
              <thead>
                <tr className="text-left text-slate-500">
                  <th className="p-1">Skill</th><th className="p-1">Resume says</th><th className="p-1">Test</th><th className="p-1">Verdict</th>
                </tr>
              </thead>
              <tbody>
                {claims.map((c) => (
                  <tr key={c.skill} className="border-t border-slate-200 dark:border-slate-700 align-top">
                    <td className="p-1 font-semibold">{c.skill}</td>
                    <td className="p-1">{LEVEL_TEXT[c.resume] || c.resume}</td>
                    <td className="p-1">{c.test_score == null ? '—' : `${c.test_score}%`}</td>
                    <td className="p-1"><span className={`px-2 py-0.5 rounded-full font-bold ${VERDICT_TONE[c.verdict] || ''}`}>{c.verdict_text || c.verdict}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Block>
      )}

      {coverage.length > 0 && (
        <Block icon={CheckCircle2} title="Interview: what was covered" testId="candidate-coverage" defaultOpen={false}>
          <ul className="space-y-2">
            {coverage.map((r) => (
              <li key={r.id} className="flex items-start gap-2">
                {r.level === 'none' ? <XCircle className="w-4 h-4 text-slate-400 shrink-0" /> : <CheckCircle2 className={`w-4 h-4 shrink-0 ${r.level === 'strong' ? 'text-emerald-500' : 'text-amber-500'}`} />}
                <div className="min-w-0">
                  <p className="font-semibold">{r.label}
                    {r.side && <span className="ml-1 text-[10px] font-normal text-slate-500">({r.side === 'job' ? 'from the job' : 'from the resume'})</span>}
                    <span className="ml-1 font-normal text-slate-500">· {r.status}{r.score != null ? ` · ${r.score}%` : ''}</span>
                  </p>
                  {r.quote && <p className="text-slate-500 italic line-clamp-2">“{r.quote}”</p>}
                </div>
              </li>
            ))}
          </ul>
        </Block>
      )}

      {coaching.cards?.length > 0 && (
        <Block icon={Mic} title="How they communicated (information only, not scored)" testId="candidate-speech" defaultOpen={false}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {coaching.cards.map((c) => (
              <div key={c.id} className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <p className="text-[10px] uppercase font-bold text-slate-500">{c.label}</p>
                <p className="font-bold text-slate-900 dark:text-white">{c.value} <span className="font-normal text-slate-500">{c.unit}</span></p>
                <p className="text-[10px] text-slate-500">Typical: {c.target}{c.note ? ` · ${c.note}` : ''}</p>
              </div>
            ))}
          </div>
        </Block>
      )}

      {activity.length > 0 && (
        <Block icon={Activity} title={`Activity timeline (${activity.length})`} testId="candidate-activity" defaultOpen={false}>
          <ol className="space-y-2 border-l border-slate-200 dark:border-slate-700 pl-3">
            {activity.map((a, i) => (
              <li key={`${a.at}-${i}`} className="relative">
                <span className={`absolute -left-[17px] top-1 w-2 h-2 rounded-full ${a.kind === 'proctoring' || a.kind === 'termination' ? 'bg-rose-500' : 'bg-indigo-500'}`} />
                <p className="font-semibold">{a.label}
                  {a.action && <span className="font-normal text-slate-500"> · {a.action}</span>}
                </p>
                <p className="text-[10px] text-slate-500">{when(a.at)}{a.note ? ` · ${a.note}` : ''}</p>
                {a.snapshot && <img src={a.snapshot} alt={`Evidence: ${a.label}`} className="mt-1 w-40 max-w-full aspect-video object-cover rounded-lg border border-rose-500/30" />}
              </li>
            ))}
          </ol>
        </Block>
      )}
    </div>
  );
}
