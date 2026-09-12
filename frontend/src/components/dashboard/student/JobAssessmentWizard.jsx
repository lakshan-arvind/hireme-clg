import React, { useState, useCallback, useRef, useEffect } from 'react';
import {
  Brain, AlertCircle, Loader2, Briefcase, Building2, CheckCircle2,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../../../context/AuthContext';
import { isMockMode } from '../../../services/apiClient';
import {
  generateAssessment,
  submitAssessment,
  finalizeApplication,
} from '../../../services/applicationService';
import { mockGenerateJobAssessment, mockEvaluateJobAssessment } from '../../../services/jobAssessmentMock';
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
import JobAssessmentReportView from './JobAssessmentReportView';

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
  const [interviewIndex, setInterviewIndex] = useState(0);
  const [interviewAnswers, setInterviewAnswers] = useState({});
  const [answerDraft, setAnswerDraft] = useState('');
  const [report, setReport] = useState(null);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [phaseDone, setPhaseDone] = useState(false);
  const recognitionRef = useRef(null);

  const interviewQuestions = assessment?.interview || [];
  const currentInterviewQ = interviewQuestions[interviewIndex];

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        if (isDemo) {
          const data = mockGenerateJobAssessment(opportunity);
          if (!cancelled) {
            setAssessment(data);
            const starters = {};
            (data.coding || []).forEach((c) => {
              starters[c.id] = c.starter_code || '';
            });
            setCodingAnswers(starters);
            setStep('brief');
          }
          return;
        }
        const data = await generateAssessment(applicationId);
        if (!cancelled) {
          setAssessment(data);
          const starters = {};
          (data.coding || []).forEach((c) => {
            starters[c.id] = c.starter_code || '';
          });
          setCodingAnswers(starters);
          setStep('brief');
        }
      } catch (err) {
        if (!cancelled) {
          const data = mockGenerateJobAssessment(opportunity);
          setAssessment(data);
          const starters = {};
          (data.coding || []).forEach((c) => {
            starters[c.id] = c.starter_code || '';
          });
          setCodingAnswers(starters);
          setStep('brief');
          setError(err.message || 'Using offline demo assessment');
        }
      }
    })();
    return () => { cancelled = true; };
  }, [applicationId, opportunity, isDemo]);

  const speak = useCallback((text) => {
    if (!text || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 0.95;
    u.pitch = 1;
    u.onstart = () => setSpeaking(true);
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(u);
  }, []);

  const toggleListen = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      setError('Speech recognition not supported — type your answer.');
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

  const finishMcq = () => setStep('coding');

  const finishCoding = () => {
    setInterviewIndex(0);
    setAnswerDraft(interviewAnswers[currentInterviewQ?.id] || '');
    setStep('interview');
  };

  const sendInterviewAnswer = () => {
    if (!currentInterviewQ) return;
    const text = answerDraft.trim();
    if (!text) {
      setError('Provide an answer (voice or text).');
      return;
    }
    setError(null);
    const nextAnswers = { ...interviewAnswers, [currentInterviewQ.id]: text };
    setInterviewAnswers(nextAnswers);

    if (interviewIndex < interviewQuestions.length - 1) {
      const next = interviewIndex + 1;
      setInterviewIndex(next);
      setAnswerDraft(nextAnswers[interviewQuestions[next].id] || '');
      return;
    }
    handleSubmitAssessment(nextAnswers);
  };

  const handleSubmitAssessment = async (finalInterviewAnswers) => {
    setSubmitting(true);
    setError(null);
    const payload = {
      mcq: mcqAnswers,
      coding: codingAnswers,
      interview: finalInterviewAnswers || interviewAnswers,
    };
    try {
      let result;
      if (isDemo) {
        result = mockEvaluateJobAssessment(assessment, payload, opportunity);
      } else {
        result = await submitAssessment(applicationId, payload);
      }
      setReport(result);
      saveReportToLocalProfile(user?.id, result);
      if (user?.id && !isDemo) {
        fetchSkillDashboard(user.id).catch(() => {});
      }
      setStep('report');
    } catch (err) {
      if (assessment) {
        const result = mockEvaluateJobAssessment(assessment, payload, opportunity);
        setReport(result);
        saveReportToLocalProfile(user?.id, result);
        setStep('report');
      } else {
        setError(err.message || 'Failed to submit assessment');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleFinalize = async () => {
    if (isDemo) {
      onEligibleApply?.();
      setPhaseDone(true);
      onComplete?.();
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await finalizeApplication(applicationId);
      setPhaseDone(true);
      onEligibleApply?.();
      onComplete?.();
    } catch (err) {
      setError(err.message || 'Failed to submit application');
    } finally {
      setSubmitting(false);
    }
  };

  if (step === 'loading') {
    return (
      <div className="p-10 text-center space-y-4">
        <Brain className="w-12 h-12 text-blue-500 mx-auto animate-pulse" />
        <p className="text-sm font-bold text-heading">Building your role assessment studio…</p>
        <p className="text-xs text-subtext">MCQ · Coding sandbox · Voice AI interview</p>
      </div>
    );
  }

  if (phaseDone) {
    return (
      <div className="p-10 text-center space-y-4">
        <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
        <h3 className="text-lg font-black text-heading">Application submitted!</h3>
        <p className="text-xs text-subtext">Your performance report is saved to Skill Gaps & Profile.</p>
      </div>
    );
  }

  if (step === 'report' && report) {
    return (
      <div className="p-4 md:p-6">
        <JobAssessmentReportView
          report={report}
          opportunity={opportunity}
          onApply={handleFinalize}
          applying={submitting}
          applyError={error}
          onViewSkillGaps={() => {
            onComplete?.();
            onNavigatePage?.('skill-gaps');
          }}
          onViewSkillProfile={() => {
            onComplete?.();
            onNavigatePage?.('skill-profile');
          }}
        />
      </div>
    );
  }

  const showStepper = step !== 'loading';

  return (
    <div className="p-4 md:p-6 space-y-5">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-xs text-subtext">
          <Briefcase className="w-4 h-4 text-blue-400" />
          <span className="font-bold text-heading">{opportunity?.title}</span>
          <span>·</span>
          <Building2 className="w-3.5 h-3.5" />
          <span>{opportunity?.company}</span>
        </div>
        <h3 className="text-lg font-extrabold text-heading">Job Assessment Studio</h3>
        {showStepper && <JobJourneyStepper current={step} />}
      </div>

      {error && (
        <div className="flex items-start gap-2 text-xs text-amber-300 bg-amber-500/10 border border-amber-500/20 rounded-xl p-3">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {submitting && step === 'interview' && (
        <div className="flex items-center gap-2 text-xs text-purple-300">
          <Loader2 className="w-4 h-4 animate-spin" /> Generating your report…
        </div>
      )}

      {step === 'brief' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-3xl border border-blue-500/30 p-8 text-center space-y-5"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-blue-600/15 via-transparent to-cyan-600/15" />
          <div className="relative space-y-4">
            <p className="text-sm text-subtext max-w-lg mx-auto">
              Three-stage studio aligned to <strong className="text-heading">{opportunity?.title}</strong>:
              adaptive quiz, live coding sandbox, and voice-enabled AI interview. Your results update Skill Gaps and Profile.
            </p>
            <button
              type="button"
              onClick={() => setStep('mcq')}
              className="px-8 py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-bold text-sm shadow-lg"
            >
              Enter assessment
            </button>
          </div>
        </motion.div>
      )}

      {step === 'mcq' && assessment && (
        <div className="glass-card p-5 md:p-6 rounded-2xl border border-slate-200 dark:border-white/10">
          <McqWizard
            questions={assessment.mcq || []}
            answers={mcqAnswers}
            onAnswer={(id, i) => setMcqAnswers((prev) => ({ ...prev, [id]: i }))}
            onFinish={finishMcq}
            loading={submitting}
          />
        </div>
      )}

      {step === 'coding' && assessment && (
        <CodingStudio
          problems={assessment.coding || []}
          answers={codingAnswers}
          onChange={(id, code) => setCodingAnswers((prev) => ({ ...prev, [id]: code }))}
          onSubmit={finishCoding}
          loading={submitting}
        />
      )}

      {step === 'interview' && currentInterviewQ && (
        <div className="glass-card p-5 md:p-6 rounded-2xl border border-slate-200 dark:border-white/10">
          <InterviewStudio
            question={currentInterviewQ.question}
            turn={interviewIndex + 1}
            total={interviewQuestions.length}
            answer={answerDraft}
            onAnswer={setAnswerDraft}
            onSubmit={sendInterviewAnswer}
            onSpeak={() => speak(currentInterviewQ.question)}
            listening={listening}
            onToggleListen={toggleListen}
            loading={submitting}
            speaking={speaking}
            speakOnLoad
          />
        </div>
      )}
    </div>
  );
}
