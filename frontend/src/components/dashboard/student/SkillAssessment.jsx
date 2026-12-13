import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Brain, AlertCircle, Loader2 } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { validateFile } from '../../../utils/validation';
import {
  startSkillAnalysisSession,
  getInterestPresets,
  updateInterests,
  uploadSessionResume,
  useExistingResume,
  generateSessionAssessment,
  submitMcq,
  submitCoding,
  respondInterview,
  uploadAnswerAudio,
  finalizeReport,
} from '../../../services/skillAnalysisService';
import { saveReportToLocalProfile } from '../../../services/skillProfileService';
import AssessmentReportView from './skillAssessment/AssessmentReportView';
import ResumeProfileCard from './skillAssessment/ResumeProfileCard';
import {
  JourneyStepper,
  IntroHero,
  InterestsPicker,
  ResumeDropzone,
  McqWizard,
  CodingStudio,
  InterviewStudio,
} from './skillAssessment/AssessmentFlowUI';
import useProctoring from './skillAssessment/proctoring/useProctoring';
import useInterviewerVoice from '../../interview/useInterviewerVoice';
import useAnswerRecorder from '../../interview/useAnswerRecorder';
import {
  ProctorGate,
  ProctorHud,
  ProctorAlerts,
  ProctorTerminated,
} from './skillAssessment/proctoring/ProctorUI';
import { SOFT_UI } from '../../../styles/designMode';

const INVALID_DOCUMENT = 'Invalid document, try again to upload the resume.';

const DEFAULT_PRESETS = [
  'Artificial Intelligence / ML',
  'Full-Stack Web Development',
  'Cloud & DevOps',
  'Data Science & Analytics',
];

export default function SkillAssessment({ setCurrentPage }) {
  const { user } = useAuth();
  const [step, setStep] = useState('intro');
  const [sessionId, setSessionId] = useState(null);
  const [presets, setPresets] = useState(DEFAULT_PRESETS);
  const [selectedInterests, setSelectedInterests] = useState([]);
  const [customInterest, setCustomInterest] = useState('');
  const [resumeSkills, setResumeSkills] = useState([]);
  const [resumeProfile, setResumeProfile] = useState(null);
  const [focusSkills, setFocusSkills] = useState([]);
  const [assessment, setAssessment] = useState(null);
  const [mcqAnswers, setMcqAnswers] = useState({});
  const [codingAnswers, setCodingAnswers] = useState({});
  const [interview, setInterview] = useState(null);
  const [interviewHistory, setInterviewHistory] = useState([]);
  const [answerDraft, setAnswerDraft] = useState('');
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resumeError, setResumeError] = useState('');
  const proctor = useProctoring({
    round: step,
    context: 'skill',
    assessmentId: sessionId,
  });
  const voice = useInterviewerVoice({ onTranscript: setAnswerDraft });
  // P2: spoken answers are recorded (mic on = recording) and transcribed on the server for coaching.
  const recorder = useAnswerRecorder(proctor.audioStream);
  const questionReadyAt = useRef(0);
  const { start: startRecording, pause: pauseRecording } = recorder;
  useEffect(() => {
    if (voice.listening) startRecording(); else pauseRecording();
  }, [voice.listening, startRecording, pauseRecording]);
  // A question is "ready" once Aria has finished saying it: thinking time and eye contact count from here.
  const readyFor = useRef('');
  useEffect(() => {
    const q = interview?.question || '';
    if (!q || voice.speaking || readyFor.current === q) return;
    readyFor.current = q;
    questionReadyAt.current = Date.now();
    proctor.takeAnswerGaze();
  }, [interview?.question, voice.speaking, proctor]);
  const { speak } = voice;

  useEffect(() => {
    getInterestPresets().then((r) => {
      if (r?.presets?.length) setPresets(r.presets);
    }).catch(() => {});
  }, []);

  const startJourney = async () => {
    // Full screen starts with the test itself (proctor.begin on "Begin test"), not here.
    setLoading(true);
    setError('');
    try {
      const res = await startSkillAnalysisSession();
      setSessionId(res.session_id);
      setStep('interests');
    } catch (e) {
      setError(e.message || 'Could not start session. Log in as an employee and ensure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const toggleInterest = (item) => {
    setSelectedInterests((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const saveInterests = async () => {
    const interests = [...selectedInterests];
    if (customInterest.trim()) interests.push(customInterest.trim());
    if (!interests.length) {
      setError('Select at least one interest.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await updateInterests(sessionId, interests);
      setStep('resume');
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  // The Resume Agent verifies the file and extracts it; the student reviews it before the test is built.
  const onResumeUpload = async (file) => {
    const err = validateFile(file, { allowedTypes: ['pdf', 'doc', 'docx'] });
    if (err) {
      setResumeError(err.startsWith('Supported file types') ? INVALID_DOCUMENT : err);
      return;
    }
    await runResumeAgent(() => uploadSessionResume(sessionId, file));
  };

  const skipWithExistingResume = () => runResumeAgent(() => useExistingResume(sessionId));

  const runResumeAgent = async (request) => {
    setLoading(true);
    setError('');
    setResumeError('');
    setResumeProfile(null);
    try {
      const res = await request();
      setResumeSkills(res.parsed_skills || []);
      setResumeProfile(res.resume_profile || null);
      setFocusSkills(res.focus_skills || []);
      if (!res.resume_profile) await buildAssessment();
    } catch (ex) {
      setResumeError(ex.message || INVALID_DOCUMENT);
    } finally {
      setLoading(false);
    }
  };

  const continueFromResume = async () => {
    setLoading(true);
    setError('');
    try {
      await buildAssessment();
    } catch (ex) {
      setError(ex.message);
    } finally {
      setLoading(false);
    }
  };

  const buildAssessment = async () => {
    const res = await generateSessionAssessment(sessionId);
    setAssessment(res.assessment);
    const starters = {};
    (res.assessment?.coding || []).forEach((c) => {
      starters[c.id] = c.starter_code || '';
    });
    setCodingAnswers(starters);
    // Resume verified — the AI asks for camera, mic and screen before the test starts.
    setStep('proctor');
  };

  const beginProctoredTest = async () => {
    if (await proctor.begin()) setStep('mcq');
  };

  const submitMcqStep = async () => {
    setLoading(true);
    setError('');
    try {
      await submitMcq(sessionId, mcqAnswers);
      setStep('coding');
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const submitCodingStep = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await submitCoding(sessionId, codingAnswers);
      setInterview(res.interview);
      setInterviewHistory([]);
      setStep('interview');
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const sendInterviewAnswer = async () => {
    if (!answerDraft.trim()) {
      setError('Provide an answer (voice or text).');
      return;
    }
    setLoading(true);
    setError('');
    try {
      voice.stopListening?.();
      const recording = await recorder.finish();
      const extra = {
        gaze: { answer: proctor.takeAnswerGaze(), rounds: proctor.gazeRounds(), glasses: Boolean(proctor.glasses) },
      };
      if (recording && recording.seconds >= 1) {
        const waitMs = questionReadyAt.current ? Math.max(0, recording.startedAt - questionReadyAt.current) : 0;
        try {
          const measured = await uploadAnswerAudio(sessionId, recording.blob, waitMs);
          extra.speech = measured.speech;
          extra.speech_sig = measured.sig;
        } catch {
          // Transcription unavailable: the recording length still gives a speaking pace.
          extra.speech = { seconds: recording.seconds, wait_ms: waitMs };
        }
      }
      const res = await respondInterview(sessionId, answerDraft, interview?.question || '', extra);
      const iv = res.interview;
      setInterviewHistory((prev) => [...prev, {
        acknowledgement: interview?.acknowledgement, question: interview?.question, answer: answerDraft.trim(),
        heard: iv.heard, kind: interview?.kind,
      }]);
      if (iv.completed) {
        speak(iv.tts_text);
        let rep = res.report;
        if (!rep) {
          const fin = await finalizeReport(sessionId);
          rep = fin.report;
        }
        setReport(rep);
        saveReportToLocalProfile(user?.id, rep);
        proctor.finish();
        setStep('report');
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

  const showStepper = step !== 'intro';

  if (proctor.terminated) {
    return (
      <div className="space-y-6">
        <ProctorTerminated
          reason={proctor.terminated.reason}
          onExit={setCurrentPage ? () => setCurrentPage('dashboard') : undefined}
        />
      </div>
    );
  }

  const content = (
    <div className={`space-y-6 ${proctor.active ? 'max-w-6xl mx-auto' : ''}`}>
      <div className="glass-card p-5 md:p-6 rounded-2xl border border-slate-200 dark:border-white/10 space-y-4">
        <div className="flex flex-col gap-4">
          <div>
            <h2 className="text-xl font-extrabold text-heading flex items-center gap-2">
              <Brain className="w-6 h-6 text-purple-500" />
              Skill Analysis Studio
            </h2>
            <p className="text-sm text-subtext mt-1">
              Immersive assessment flow with a visual performance dashboard at the end.
            </p>
          </div>
          {showStepper && <JourneyStepper current={step} />}
        </div>
        {error && (
          <div className="flex items-start gap-2 text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl p-3">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}
        {loading && step !== 'intro' && step !== 'report' && (
          <div className="flex items-center gap-2 text-xs text-purple-300">
            <Loader2 className="w-4 h-4 animate-spin" /> Processing…
          </div>
        )}
      </div>

      {step === 'intro' && (
        <IntroHero onStart={startJourney} loading={loading} user={user} />
      )}

      {step === 'interests' && (
        <div className="glass-card p-6 md:p-8 rounded-3xl border border-slate-200 dark:border-white/10">
          <InterestsPicker
            presets={presets}
            selected={selectedInterests}
            onToggle={toggleInterest}
            custom={customInterest}
            onCustom={setCustomInterest}
            onContinue={saveInterests}
            loading={loading}
          />
        </div>
      )}

      {step === 'resume' && resumeProfile && (
        <div className="glass-card p-6 md:p-8 rounded-3xl border border-slate-200 dark:border-white/10">
          <ResumeProfileCard
            profile={resumeProfile}
            focusSkills={focusSkills}
            onContinue={continueFromResume}
            onReupload={() => { setResumeProfile(null); setResumeSkills([]); }}
            loading={loading}
          />
        </div>
      )}

      {step === 'resume' && !resumeProfile && (
        <div className="glass-card p-6 md:p-8 rounded-3xl border border-slate-200 dark:border-white/10">
          <ResumeDropzone
            onUpload={onResumeUpload}
            onExisting={skipWithExistingResume}
            loading={loading}
            skills={resumeSkills}
            error={resumeError}
          />
        </div>
      )}

      {step === 'proctor' && (
        <div className="glass-card p-6 md:p-8 rounded-3xl border border-slate-200 dark:border-white/10">
          <ProctorGate proctor={proctor} onBegin={beginProctoredTest} onSpeak={speak} />
        </div>
      )}

      {step === 'mcq' && assessment && (
        <div className="glass-card p-6 md:p-8 rounded-3xl border border-slate-200 dark:border-white/10">
          <McqWizard
            questions={assessment.mcq || []}
            answers={mcqAnswers}
            onAnswer={(id, i) => setMcqAnswers((prev) => ({ ...prev, [id]: i }))}
            onFinish={submitMcqStep}
            loading={loading}
          />
        </div>
      )}

      {step === 'coding' && assessment && (
        <CodingStudio
          problems={assessment.coding || []}
          answers={codingAnswers}
          onChange={(id, code) => setCodingAnswers((prev) => ({ ...prev, [id]: code }))}
          onSubmit={submitCodingStep}
          loading={loading}
        />
      )}

      {step === 'interview' && interview && (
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
      )}

      {step === 'report' && report && (
        <AssessmentReportView report={report} setCurrentPage={setCurrentPage} />
      )}
    </div>
  );

  if (!proctor.active) return content;

  // While proctored, the test covers the whole viewport (above the dashboard
  // sidebar) so navigation cannot be used to leave it; bottom padding clears the HUD.
  return createPortal(
    <div className={`${SOFT_UI} fixed inset-0 z-[60] overflow-y-auto bg-[rgb(var(--surface-page))] p-4 md:p-8 pb-48 md:pb-48`}>
      {content}
      <ProctorHud proctor={proctor} />
      <ProctorAlerts proctor={proctor} />
    </div>,
    document.body,
  );
}
