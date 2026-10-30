import React, { useCallback, useEffect, useRef, useState } from 'react';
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
  finalizeReport,
} from '../../../services/skillAnalysisService';
import { saveReportToLocalProfile } from '../../../services/skillProfileService';
import AssessmentReportView from './skillAssessment/AssessmentReportView';
import {
  JourneyStepper,
  IntroHero,
  InterestsPicker,
  ResumeDropzone,
  McqWizard,
  CodingStudio,
  InterviewStudio,
} from './skillAssessment/AssessmentFlowUI';
import useProctoring, { enterFullscreen } from './skillAssessment/proctoring/useProctoring';
import {
  ProctorGate,
  ProctorHud,
  ProctorAlerts,
  ProctorTerminated,
} from './skillAssessment/proctoring/ProctorUI';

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
  const [assessment, setAssessment] = useState(null);
  const [mcqAnswers, setMcqAnswers] = useState({});
  const [codingAnswers, setCodingAnswers] = useState({});
  const [interviewQuestion, setInterviewQuestion] = useState('');
  const [interviewTurn, setInterviewTurn] = useState({ turn: 0, total: 3 });
  const [answerDraft, setAnswerDraft] = useState('');
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resumeError, setResumeError] = useState('');
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef(null);
  const proctor = useProctoring();

  useEffect(() => {
    getInterestPresets().then((r) => {
      if (r?.presets?.length) setPresets(r.presets);
    }).catch(() => {});
  }, []);

  const speak = useCallback((text) => {
    if (!text || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 1;
    window.speechSynthesis.speak(u);
  }, []);

  const toggleListen = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      setError('Speech recognition is not supported in this browser. Type your answer instead.');
      return;
    }
    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }
    const rec = new SR();
    rec.continuous = false;
    rec.interimResults = true;
    rec.onresult = (e) => {
      const text = Array.from(e.results).map((r) => r[0].transcript).join(' ');
      setAnswerDraft(text);
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    recognitionRef.current = rec;
    rec.start();
    setListening(true);
  };

  const startJourney = async () => {
    // Must run inside the click handler so the browser allows full screen.
    enterFullscreen();
    setLoading(true);
    setError('');
    try {
      const res = await startSkillAnalysisSession();
      setSessionId(res.session_id);
      setStep('interests');
    } catch (e) {
      setError(e.message || 'Could not start session. Log in as a student and ensure the backend is running.');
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

  const onResumeUpload = async (file) => {
    const err = validateFile(file, { allowedTypes: ['pdf', 'doc', 'docx'] });
    if (err) {
      setResumeError(err);
      return;
    }
    setLoading(true);
    setError('');
    setResumeError('');
    let uploaded = false;
    try {
      const res = await uploadSessionResume(sessionId, file);
      uploaded = true;
      setResumeSkills(res.parsed_skills || []);
      await buildAssessment();
    } catch (ex) {
      if (uploaded) setError(ex.message);
      else setResumeError(ex.message || 'Could not process this file. Please upload your correct resume.');
    } finally {
      setLoading(false);
    }
  };

  const skipWithExistingResume = async () => {
    setLoading(true);
    setError('');
    setResumeError('');
    let loaded = false;
    try {
      const res = await useExistingResume(sessionId);
      loaded = true;
      setResumeSkills(res.parsed_skills || []);
      await buildAssessment();
    } catch (ex) {
      if (loaded) setError(ex.message);
      else setResumeError(ex.message);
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
      const iv = res.interview;
      setInterviewQuestion(iv.question);
      setInterviewTurn({ turn: iv.turn, total: iv.total_turns });
      speak(iv.tts_text);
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
      const res = await respondInterview(sessionId, answerDraft, interviewQuestion);
      const iv = res.interview;
      if (iv.completed) {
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
        setInterviewQuestion(iv.question);
        setInterviewTurn({ turn: iv.turn, total: iv.total_turns });
        speak(iv.tts_text);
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

      {step === 'resume' && (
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

      {step === 'interview' && (
        <div className="glass-card p-6 md:p-8 rounded-3xl border border-slate-200 dark:border-white/10">
          <InterviewStudio
            question={interviewQuestion}
            turn={interviewTurn.turn}
            total={interviewTurn.total}
            answer={answerDraft}
            onAnswer={setAnswerDraft}
            onSubmit={sendInterviewAnswer}
            onSpeak={() => speak(interviewQuestion)}
            listening={listening}
            onToggleListen={toggleListen}
            loading={loading}
          />
        </div>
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
    <div className="fixed inset-0 z-[60] overflow-y-auto bg-[rgb(var(--surface-page))] p-4 md:p-8 pb-48 md:pb-48">
      {content}
      <ProctorHud proctor={proctor} />
      <ProctorAlerts proctor={proctor} />
    </div>,
    document.body,
  );
}
