import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  Brain, AlertCircle, Loader2, Briefcase, Building2, CheckCircle2, Sparkles, RotateCcw, X,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../../../context/AuthContext';
import { isMockMode } from '../../../services/apiClient';
import {
  generateAssessment,
  submitAssessmentMcq,
  submitAssessmentCoding,
  respondAssessmentInterview,
  uploadAssessmentAudio,
  finalizeApplication,
  terminateAssessment,
} from '../../../services/applicationService';
import { mockGenerateJobAssessment, mockEvaluateJobAssessment } from '../../../services/jobAssessmentMock';
import { nextInterviewTurn } from '../../../utils/aiInterviewEngine';
import useInterviewerVoice from '../../interview/useInterviewerVoice';
import useAnswerRecorder from '../../interview/useAnswerRecorder';
import {
  saveReportToLocalProfile,
  fetchSkillDashboard,
} from '../../../services/skillProfileService';
import {
  JobJourneyStepper,
  McqWizard,
  CodingStudio,
  InterviewStudio,
} from './skillAssessment/AssessmentFlowUI';
import useProctoring from './skillAssessment/proctoring/useProctoring';
import {
  ProctorGate,
  ProctorHud,
  ProctorAlerts,
  ProctorTerminated,
} from './skillAssessment/proctoring/ProctorUI';
import JobAssessmentReportView from './JobAssessmentReportView';
import { SOFT_UI } from '../../../styles/designMode';

/**
 * Job assessment studio — runs in the same format as the Skill Analysis Studio:
 * full-screen, AI proctoring (camera, mic, screen), quiz, sandbox-graded coding,
 * adaptive voice interview, then the performance report.
 */
export default function JobAssessmentWizard({
  applicationId,
  opportunity,
  onComplete,
  onEligibleApply,
  onNavigatePage,
}) {
  const { user } = useAuth();
  const isDemo = applicationId === 'demo' || isMockMode();

  const [step, setStep] = useState('loading');
  const [assessment, setAssessment] = useState(null);
  const [mcqAnswers, setMcqAnswers] = useState({});
  const [codingAnswers, setCodingAnswers] = useState({});
  const [interview, setInterview] = useState(null);
  const [interviewHistory, setInterviewHistory] = useState([]);
  // Demo mode has no backend, so Aria runs from the offline copy of the interviewer.
  const demoTranscriptRef = useRef([]);
  const [answerDraft, setAnswerDraft] = useState('');
  const [report, setReport] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [phaseDone, setPhaseDone] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [terminationReport, setTerminationReport] = useState(null);
  const [terminationSync, setTerminationSync] = useState('idle'); // idle | saving | saved | failed
  const [confirmQuit, setConfirmQuit] = useState(false);
  const proctor = useProctoring({
    round: step,
    context: 'job',
    assessmentId: isDemo ? null : applicationId,
  });
  const voice = useInterviewerVoice({ onTranscript: setAnswerDraft });
  const { speak } = voice;
  // J4: spoken answers are recorded (mic on = recording) and measured on the server, as in the Skill Analyser.
  // The measures go to the company as information; they are not part of the score.
  const recorder = useAnswerRecorder(proctor.audioStream);
  const questionReadyAt = useRef(0);
  const { start: startRecording, pause: pauseRecording } = recorder;
  useEffect(() => {
    if (voice.listening) startRecording(); else pauseRecording();
  }, [voice.listening, startRecording, pauseRecording]);
  const readyFor = useRef('');
  useEffect(() => {
    const q = interview?.question || '';
    if (!q || voice.speaking || readyFor.current === q) return;
    readyFor.current = q;
    questionReadyAt.current = Date.now();
    proctor.takeAnswerGaze();
  }, [interview?.question, voice.speaking, proctor]);

  useEffect(() => {
    let cancelled = false;
    setStep('loading');
    setError(null);
    (async () => {
      try {
        const data = isDemo ? mockGenerateJobAssessment(opportunity) : await generateAssessment(applicationId);
        if (cancelled) return;
        setAssessment(data);
        const starters = {};
        (data.coding || []).forEach((c) => {
          starters[c.id] = c.starter_code || '';
        });
        setCodingAnswers(starters);
        setStep('brief');
      } catch (err) {
        if (cancelled) return;
        setError(err.message || 'Could not build your assessment. Check that the backend is running.');
        setStep('error');
      }
    })();
    return () => { cancelled = true; };
  }, [applicationId, opportunity, isDemo, loadAttempt]);

  // Proctoring ended the test early: store the reason + evidence and build the report.
  const terminated = proctor.terminated;
  const answersRef = useRef({ mcq: {}, coding: {} });
  answersRef.current = { mcq: mcqAnswers, coding: codingAnswers };
  const stepRef = useRef(step);
  stepRef.current = step;
  useEffect(() => {
    if (!terminated) return;
    window.speechSynthesis?.cancel();
    const stepLabel = { mcq: 'technical quiz', coding: 'coding', interview: 'AI interview' }[stepRef.current] || stepRef.current;
    if (isDemo) {
      const partial = mockEvaluateJobAssessment(assessment || {}, { ...answersRef.current, interview: {} }, opportunity);
      setTerminationReport({
        ...partial,
        eligible: false,
        terminated: true,
        termination: { ...terminated, step: stepLabel },
        improvements: ['Finish the assessment in one sitting while following the proctoring rules.', ...(partial.improvements || [])],
      });
      setTerminationSync('saved');
      return;
    }
    setTerminationSync('saving');
    terminateAssessment(applicationId, {
      reason: terminated.reason,
      type: terminated.type || 'violation',
      step: stepLabel,
      at: terminated.at,
      violations: terminated.violations || [],
      snapshots: (terminated.snapshots || []).map((s) => ({ src: s.src, kind: s.kind, type: s.type, at: s.at })),
      answers: answersRef.current,
    })
      .then((res) => {
        setTerminationReport(res);
        saveReportToLocalProfile(user?.id, res);
        setTerminationSync('saved');
      })
      .catch(() => setTerminationSync('failed'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [terminated]);

  const enterStudio = () => {
    // Full screen starts with the test itself (proctor.begin on "Begin test"), not here.
    setError(null);
    setStep('proctor');
  };

  const beginProctoredTest = async () => {
    if (await proctor.begin()) setStep('mcq');
  };

  const completeWithReport = (result) => {
    setReport(result);
    saveReportToLocalProfile(user?.id, result);
    if (user?.id && !isDemo) fetchSkillDashboard(user.id).catch(() => {});
    proctor.finish();
    setStep('report');
  };

  const submitMcqStep = async () => {
    setLoading(true);
    setError(null);
    try {
      if (!isDemo) await submitAssessmentMcq(applicationId, mcqAnswers);
      setStep('coding');
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const submitCodingStep = async () => {
    setLoading(true);
    setError(null);
    try {
      if (isDemo) {
        demoTranscriptRef.current = [];
        setInterview(nextInterviewTurn(demoTranscriptRef.current, '', demoInterviewer()));
      } else {
        const res = await submitAssessmentCoding(applicationId, codingAnswers);
        setInterview(res.interview);
      }
      setInterviewHistory([]);
      setAnswerDraft('');
      setStep('interview');
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const demoInterviewer = () => ({
    candidateName: user?.name || '',
    role: opportunity?.title || 'Software Engineer',
    company: opportunity?.company || '',
    skills: assessment?.focus_skills || opportunity?.skills || [],
  });

  const sendDemoInterviewAnswer = (text) => {
    const iv = nextInterviewTurn(demoTranscriptRef.current, text, demoInterviewer());
    if (!iv.completed) {
      setInterview(iv);
      setAnswerDraft('');
      return;
    }
    speak(iv.tts_text);
    const interviewAnswers = {};
    demoTranscriptRef.current.forEach((t, i) => { interviewAnswers[`iv_${i + 1}`] = t.answer; });
    const qs = demoTranscriptRef.current.map((t, i) => ({ id: `iv_${i + 1}`, question: t.question }));
    completeWithReport(mockEvaluateJobAssessment(
      { ...assessment, interview: qs },
      { mcq: mcqAnswers, coding: codingAnswers, interview: interviewAnswers },
      opportunity,
    ));
  };

  const sendInterviewAnswer = async () => {
    const text = answerDraft.trim();
    if (!text) {
      setError('Provide an answer (voice or text).');
      return;
    }
    setError(null);
    setInterviewHistory((prev) => [...prev, {
      acknowledgement: interview?.acknowledgement, question: interview?.question, answer: text,
    }]);
    if (isDemo) {
      sendDemoInterviewAnswer(text);
      return;
    }
    setLoading(true);
    try {
      voice.stopListening?.();
      const recording = await recorder.finish();
      const extra = {
        gaze: { answer: proctor.takeAnswerGaze(), rounds: proctor.gazeRounds(), glasses: Boolean(proctor.glasses) },
      };
      if (recording && recording.seconds >= 1) {
        const waitMs = questionReadyAt.current ? Math.max(0, recording.startedAt - questionReadyAt.current) : 0;
        try {
          const measured = await uploadAssessmentAudio(applicationId, recording.blob, waitMs);
          extra.speech = measured.speech;
          extra.speechSig = measured.sig;
        } catch {
          extra.speech = { seconds: recording.seconds, wait_ms: waitMs };
        }
      }
      const res = await respondAssessmentInterview(applicationId, text, interview?.question || '', extra);
      const iv = res.interview;
      // Attach what the Answer Agent picked up to the answer just sent.
      setInterviewHistory((prev) => prev.map((h, i) => (i === prev.length - 1 ? { ...h, heard: iv.heard } : h)));
      if (iv.completed) {
        speak(iv.tts_text);
        completeWithReport(res.report);
      } else {
        setInterview(iv);
        setAnswerDraft('');
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleFinalize = async () => {
    setLoading(true);
    setError(null);
    try {
      if (!isDemo) await finalizeApplication(applicationId);
      setPhaseDone(true);
      onEligibleApply?.();
    } catch (err) {
      setError(err.message || 'Failed to submit application');
    } finally {
      setLoading(false);
    }
  };

  const closeStudio = () => {
    proctor.finish();
    onComplete?.();
  };

  let body;
  if (proctor.terminated) {
    const quitByChoice = proctor.terminated.type === 'quit';
    body = (
      <div className="space-y-6">
        <ProctorTerminated
          reason={proctor.terminated.reason}
          onExit={closeStudio}
          snapshots={proctor.terminated.snapshots || []}
          title={quitByChoice ? 'Assessment ended' : 'Test terminated'}
          subtitle={quitByChoice ? 'You left the test before finishing it.' : 'You have violated the test rules.'}
        >
          <p className="text-xs text-subtext" data-testid="termination-sync">
            {terminationSync === 'saving' && 'Saving your report…'}
            {terminationSync === 'saved' && `Your report is saved and shared with ${opportunity?.company || 'the company'}. It is also listed under My Applications & Reports.`}
            {terminationSync === 'failed' && 'Could not save the report. Check your connection; the company will not see this attempt yet.'}
          </p>
        </ProctorTerminated>
        {terminationReport && (
          <div className="glass-card p-4 md:p-6 rounded-3xl border border-slate-200 dark:border-white/10">
            <JobAssessmentReportView
              report={terminationReport}
              opportunity={opportunity}
              onViewSkillGaps={() => { closeStudio(); onNavigatePage?.('skill-gaps'); }}
              onViewSkillProfile={() => { closeStudio(); onNavigatePage?.('skill-profile'); }}
            />
          </div>
        )}
      </div>
    );
  } else if (step === 'loading') {
    body = (
      <div className="glass-card p-10 rounded-3xl border border-slate-200 dark:border-white/10 text-center space-y-4">
        <Brain className="w-12 h-12 text-blue-500 mx-auto animate-pulse" />
        <p className="text-sm font-bold text-heading">Building your role assessment studio…</p>
        <p className="text-xs text-subtext">Quiz · Coding sandbox · Adaptive voice interview</p>
      </div>
    );
  } else if (step === 'error') {
    body = (
      <div className="glass-card p-10 rounded-3xl border border-slate-200 dark:border-white/10 text-center space-y-4">
        <AlertCircle className="w-10 h-10 text-amber-500 mx-auto" />
        <p className="text-sm font-bold text-heading">The assessment could not be prepared.</p>
        <div className="flex justify-center gap-3">
          <button type="button" onClick={() => setLoadAttempt((n) => n + 1)} className="btn-brand !px-6 !py-2.5">
            <RotateCcw className="w-4 h-4" /> Try again
          </button>
          <button type="button" onClick={closeStudio} className="btn-ghost !px-6 !py-2.5">Close</button>
        </div>
      </div>
    );
  } else if (phaseDone) {
    body = (
      <div className="glass-card p-10 rounded-3xl border border-slate-200 dark:border-white/10 text-center space-y-4">
        <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
        <h3 className="text-lg font-black text-heading">Application submitted!</h3>
        <p className="text-xs text-subtext">
          {opportunity?.company || 'The company'} can now see your assessment report. It is also saved to Skill Gaps & Profile.
        </p>
        <button type="button" onClick={closeStudio} className="btn-brand !px-6 !py-2.5">Done</button>
      </div>
    );
  } else if (step === 'brief') {
    body = (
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
          <h3 className="text-2xl font-extrabold text-heading">{opportunity?.title} assessment</h3>
          <p className="text-sm text-subtext">
            The same studio as AI Skill Analysis, tuned to what <strong className="text-heading">{opportunity?.company || 'this company'}</strong> asks
            for. It runs full screen with AI proctoring, then a role quiz, a live coding sandbox and an adaptive voice interview.
          </p>
          <div className="flex flex-wrap justify-center gap-2 text-[10px] font-bold uppercase tracking-wide text-subtext">
            {(assessment?.focus_skills || opportunity?.skills || []).slice(0, 5).map((t) => (
              <span key={t} className="px-3 py-1 rounded-full bg-white/5 border border-slate-200 dark:border-white/10">{t}</span>
            ))}
          </div>
          <button type="button" onClick={enterStudio} className="btn-brand !px-8 !py-3.5">
            <Sparkles className="w-5 h-5" /> Enter the studio
          </button>
        </div>
      </motion.div>
    );
  } else if (step === 'proctor') {
    body = (
      <div className="glass-card p-6 md:p-8 rounded-3xl border border-slate-200 dark:border-white/10">
        <ProctorGate proctor={proctor} onBegin={beginProctoredTest} onSpeak={speak} />
      </div>
    );
  } else if (step === 'mcq' && assessment) {
    body = (
      <div className="glass-card p-6 md:p-8 rounded-3xl border border-slate-200 dark:border-white/10">
        <McqWizard
          questions={assessment.mcq || []}
          answers={mcqAnswers}
          onAnswer={(id, i) => setMcqAnswers((prev) => ({ ...prev, [id]: i }))}
          onFinish={submitMcqStep}
          loading={loading}
        />
      </div>
    );
  } else if (step === 'coding' && assessment) {
    body = (
      <CodingStudio
        problems={assessment.coding || []}
        answers={codingAnswers}
        onChange={(id, code) => setCodingAnswers((prev) => ({ ...prev, [id]: code }))}
        onSubmit={submitCodingStep}
        loading={loading}
      />
    );
  } else if (step === 'interview' && interview) {
    body = (
      <InterviewStudio
        acknowledgement={interview.acknowledgement}
        question={interview.question}
        groundedOn={interview.grounded_on}
        stageId={interview.stage}
        turn={interview.turn}
        total={interview.total_turns}
        approxTotal={Boolean(interview.approx_total)}
        kind={interview.kind}
        history={interviewHistory}
        answer={answerDraft}
        onAnswer={setAnswerDraft}
        onSubmit={sendInterviewAnswer}
        loading={loading}
        voice={voice}
        candidateName={user?.name}
      />
    );
  } else if (step === 'report' && report) {
    body = (
      <div className="glass-card p-4 md:p-6 rounded-3xl border border-slate-200 dark:border-white/10">
        <JobAssessmentReportView
          report={report}
          opportunity={opportunity}
          onApply={handleFinalize}
          applying={loading}
          applyError={error}
          onViewSkillGaps={() => {
            closeStudio();
            onNavigatePage?.('skill-gaps');
          }}
          onViewSkillProfile={() => {
            closeStudio();
            onNavigatePage?.('skill-profile');
          }}
        />
      </div>
    );
  }

  const showStepper = !proctor.terminated && !phaseDone && !['loading', 'error'].includes(step);

  // Like the Skill Analysis Studio, the test covers the whole viewport (above the dashboard
  // sidebar and the opportunity modal) so navigation cannot be used to leave it.
  return createPortal(
    <div
      className={`${SOFT_UI} fixed inset-0 z-[60] overflow-y-auto bg-[rgb(var(--surface-page))] p-4 md:p-8 pb-48 md:pb-48`}
      data-testid="job-assessment-studio"
    >
      <div className="space-y-6 max-w-6xl mx-auto">
        <div className="glass-card p-5 md:p-6 rounded-2xl border border-slate-200 dark:border-white/10 space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-extrabold text-heading flex items-center gap-2">
                <Brain className="w-6 h-6 text-purple-500" />
                Job Assessment Studio
              </h2>
              <p className="text-sm text-subtext mt-1 flex flex-wrap items-center gap-1.5">
                <Briefcase className="w-4 h-4 text-blue-500" />
                <span className="font-bold text-heading">{opportunity?.title}</span>
                <span>·</span>
                <Building2 className="w-3.5 h-3.5" />
                <span>{opportunity?.company}</span>
              </p>
            </div>
            {proctor.active && (
              confirmQuit ? (
                <div className="flex flex-wrap items-center justify-end gap-2">
                  <span className="text-xs text-subtext">Quit now? This attempt will be reported.</span>
                  <button
                    type="button"
                    onClick={() => { setConfirmQuit(false); proctor.quit(); }}
                    className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold"
                  >
                    Yes, quit test
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmQuit(false)}
                    className="px-3 py-1.5 rounded-xl bg-slate-200/70 dark:bg-white/10 text-heading text-xs font-bold"
                  >
                    Keep going
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmQuit(true)}
                  className="px-3 py-1.5 rounded-xl bg-slate-200/70 dark:bg-white/10 text-subtext hover:text-rose-600 text-xs font-bold shrink-0"
                >
                  Quit test
                </button>
              )
            )}
            {!proctor.active && (
              <button
                type="button"
                onClick={closeStudio}
                aria-label="Close assessment"
                className="p-2 rounded-xl bg-slate-200/70 dark:bg-white/10 text-subtext hover:text-heading"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
          {showStepper && <JobJourneyStepper current={step} />}
          {error && step !== 'report' && (
            <div className="flex items-start gap-2 text-xs text-red-500 dark:text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl p-3">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}
          {loading && ['mcq', 'coding', 'interview'].includes(step) && (
            <div className="flex items-center gap-2 text-xs text-purple-500 dark:text-purple-300">
              <Loader2 className="w-4 h-4 animate-spin" />
              {step === 'interview' ? 'AI interviewer is evaluating your answer…' : 'Processing…'}
            </div>
          )}
        </div>

        {body}
      </div>
      {proctor.active && <ProctorHud proctor={proctor} />}
      {proctor.active && <ProctorAlerts proctor={proctor} />}
    </div>,
    document.body,
  );
}
