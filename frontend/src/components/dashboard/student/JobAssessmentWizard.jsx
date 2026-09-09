import React, { useState } from 'react';
import {
  CheckCircle2, AlertCircle, Brain, Code2, MessageSquare, ArrowRight, ArrowLeft, Send, Trophy
} from 'lucide-react';
import {
  generateAssessment,
  submitAssessment,
  finalizeApplication,
} from '../../../services/applicationService';

export default function JobAssessmentWizard({
  applicationId,
  opportunity,
  onComplete,
  onEligibleApply,
}) {
  const [phase, setPhase] = useState('loading'); // loading | assessment | report | done
  const [assessment, setAssessment] = useState(null);
  const [answers, setAnswers] = useState({ mcq: {}, coding: {}, interview: {} });
  const [report, setReport] = useState(null);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [section, setSection] = useState('mcq');

  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await generateAssessment(applicationId);
        if (!cancelled) {
          setAssessment(data);
          setPhase('assessment');
        }
      } catch (err) {
        if (!cancelled) setError(err.message || 'Failed to generate assessment');
      }
    })();
    return () => { cancelled = true; };
  }, [applicationId]);

  const handleSubmitAssessment = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const result = await submitAssessment(applicationId, answers);
      setReport(result);
      setPhase('report');
    } catch (err) {
      setError(err.message || 'Failed to submit assessment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleFinalize = async () => {
    setSubmitting(true);
    setError(null);
    try {
      await finalizeApplication(applicationId);
      setPhase('done');
      onEligibleApply?.();
      onComplete?.();
    } catch (err) {
      setError(err.message || 'Failed to submit application');
    } finally {
      setSubmitting(false);
    }
  };

  if (phase === 'loading') {
    return (
      <div className="p-8 text-center space-y-4">
        <Brain className="w-10 h-10 text-blue-500 mx-auto animate-pulse" />
        <p className="text-sm font-bold text-heading">Generating personalized assessment...</p>
        <p className="text-xs text-subtext">MCQs, coding challenges & AI interview questions based on job skills</p>
      </div>
    );
  }

  if (phase === 'report' && report) {
    const eligible = report.eligible;
    return (
      <div className="p-6 space-y-5 max-h-[70vh] overflow-y-auto">
        <div className={`p-5 rounded-2xl border ${eligible ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-amber-500/10 border-amber-500/30'}`}>
          <div className="flex items-center gap-3">
            <Trophy className={`w-8 h-8 ${eligible ? 'text-emerald-400' : 'text-amber-400'}`} />
            <div>
              <h3 className="text-lg font-black text-heading">Performance Report — {report.overall_score}%</h3>
              <p className="text-xs text-subtext">{report.recommendation}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {Object.entries(report.section_scores || {}).map(([key, score]) => (
            <div key={key} className="p-3 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-center">
              <p className="text-xl font-black text-blue-500">{score}%</p>
              <p className="text-[10px] text-subtext uppercase">{key}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
            <h4 className="text-xs font-bold text-emerald-400 mb-2">Strengths</h4>
            <ul className="text-xs text-subtext space-y-1">
              {(report.strengths || []).map((s, i) => <li key={i}>• {s}</li>)}
            </ul>
          </div>
          <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20">
            <h4 className="text-xs font-bold text-amber-400 mb-2">Areas to Improve</h4>
            <ul className="text-xs text-subtext space-y-1">
              {(report.improvements || []).map((s, i) => <li key={i}>• {s}</li>)}
            </ul>
          </div>
        </div>

        {report.ai_narrative && (
          <p className="text-xs text-subtext p-4 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10">
            {report.ai_narrative}
          </p>
        )}

        {error && (
          <div className="p-3 rounded-xl bg-rose-500/10 text-rose-400 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4" /> {error}
          </div>
        )}

        {eligible ? (
          <button
            onClick={handleFinalize}
            disabled={submitting}
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-cyan-500 text-white font-black text-sm flex items-center justify-center gap-2"
          >
            <Send className="w-4 h-4" /> Apply to {opportunity?.company} (Eligible)
          </button>
        ) : (
          <p className="text-center text-xs text-amber-400 font-bold">
            Score below 65% threshold. Improve skills and retry assessment.
          </p>
        )}
      </div>
    );
  }

  if (phase === 'done') {
    return (
      <div className="p-8 text-center space-y-4">
        <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
        <h3 className="text-lg font-black text-heading">Shortlisted & Application Submitted!</h3>
        <p className="text-xs text-subtext">
          You met the performance threshold. {opportunity?.company} and your institution have been notified with your shortlist status and performance report.
        </p>
      </div>
    );
  }

  const sections = [
    { id: 'mcq', label: 'MCQ', icon: Brain, items: assessment?.mcq || [] },
    { id: 'coding', label: 'Coding', icon: Code2, items: assessment?.coding || [] },
    { id: 'interview', label: 'AI Interview', icon: MessageSquare, items: assessment?.interview || [] },
  ];
  const current = sections.find((s) => s.id === section);

  return (
    <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
      <div className="flex gap-2">
        {sections.map((s) => (
          <button
            key={s.id}
            onClick={() => setSection(s.id)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold ${
              section === s.id ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-white/10 text-subtext'
            }`}
          >
            <s.icon className="w-3.5 h-3.5" /> {s.label}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {current?.items.map((item, idx) => (
          <div key={item.id} className="p-4 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 space-y-3">
            <p className="text-xs font-bold text-heading">Q{idx + 1}: {item.question}</p>

            {section === 'mcq' && (
              <div className="space-y-2">
                {item.options.map((opt, oi) => (
                  <label key={oi} className="flex items-center gap-2 text-xs text-subtext cursor-pointer">
                    <input
                      type="radio"
                      name={item.id}
                      checked={answers.mcq[item.id] === oi}
                      onChange={() => setAnswers((a) => ({ ...a, mcq: { ...a.mcq, [item.id]: oi } }))}
                    />
                    {opt}
                  </label>
                ))}
              </div>
            )}

            {section === 'coding' && (
              <textarea
                rows={5}
                placeholder="Write your solution here..."
                value={answers.coding[item.id] || ''}
                onChange={(e) => setAnswers((a) => ({ ...a, coding: { ...a.coding, [item.id]: e.target.value } }))}
                className="w-full p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 text-xs font-mono text-heading"
              />
            )}

            {section === 'interview' && (
              <textarea
                rows={4}
                placeholder="Type your interview response..."
                value={answers.interview[item.id] || ''}
                onChange={(e) => setAnswers((a) => ({ ...a, interview: { ...a.interview, [item.id]: e.target.value } }))}
                className="w-full p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 text-xs text-heading"
              />
            )}
          </div>
        ))}
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-500/10 text-rose-400 text-xs">{error}</div>
      )}

      <div className="flex justify-between pt-3 border-t border-slate-200 dark:border-white/10">
        <button
          onClick={() => {
            const idx = sections.findIndex((s) => s.id === section);
            if (idx > 0) setSection(sections[idx - 1].id);
          }}
          className="px-4 py-2 rounded-xl bg-slate-200 dark:bg-white/10 text-xs font-bold text-subtext flex items-center gap-1"
        >
          <ArrowLeft className="w-4 h-4" /> Previous
        </button>

        {section !== 'interview' ? (
          <button
            onClick={() => {
              const idx = sections.findIndex((s) => s.id === section);
              if (idx < sections.length - 1) setSection(sections[idx + 1].id);
            }}
            className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold flex items-center gap-1"
          >
            Next <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            onClick={handleSubmitAssessment}
            disabled={submitting}
            className="px-6 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center gap-1"
          >
            Submit Assessment <Send className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
