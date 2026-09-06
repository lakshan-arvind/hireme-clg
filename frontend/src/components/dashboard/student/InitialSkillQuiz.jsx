import React, { useState } from 'react';
import {
  Brain, Clock, CheckCircle2, AlertCircle, ArrowRight, Play, Award, HelpCircle, RefreshCw
} from 'lucide-react';
import { generateQuizQuestions } from '../../../utils/aiInterviewEngine';

export default function InitialSkillQuiz({ company = 'Google', role = 'AI/ML Engineer', onCompleteQuiz, onStartInterview }) {
  const [questions] = useState(() => generateQuizQuestions(company, role));
  const [currentIdx, setCurrentIdx] = useState(0);
  const [userAnswers, setUserAnswers] = useState({});
  const [showExplanation, setShowExplanation] = useState(false);
  const [quizFinished, setQuizFinished] = useState(false);

  const currentQ = questions[currentIdx];
  const selectedOpt = userAnswers[currentIdx];

  const handleSelectOption = (optIdx) => {
    if (userAnswers[currentIdx] !== undefined) return; // already answered
    setUserAnswers({ ...userAnswers, [currentIdx]: optIdx });
    setShowExplanation(true);
  };

  const handleNextQuestion = () => {
    setShowExplanation(false);
    if (currentIdx < questions.length - 1) {
      setCurrentIdx(i => i + 1);
    } else {
      setQuizFinished(true);
    }
  };

  const calculateScore = () => {
    let correct = 0;
    questions.forEach((q, i) => {
      if (userAnswers[i] === q.correctAnswer) correct++;
    });
    return Math.round((correct / questions.length) * 100);
  };

  return (
    <div className="glass-card p-6 md:p-8 rounded-3xl border border-slate-200 dark:border-white/10 space-y-6 max-w-3xl mx-auto shadow-2xl bg-white/90 dark:bg-[#0B0F19]/90 backdrop-blur-2xl">
      {/* Quiz Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-white/10 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-purple-500/10 text-purple-400 border border-purple-500/20">
              Personalized Assessment
            </span>
            <span className="text-xs text-subtext font-mono">• {questions.length} Questions</span>
          </div>
          <h2 className="text-xl font-extrabold text-heading mt-1">
            Skill Assessment — {company} ({role})
          </h2>
        </div>

        <button
          onClick={onStartInterview}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white font-bold text-xs shadow-lg shadow-blue-500/25 transition-all"
        >
          <Play className="w-4 h-4 fill-current" />
          Skip to AI Mock Interview
        </button>
      </div>

      {!quizFinished ? (
        <div className="space-y-6 animate-fadeIn">
          {/* Progress Bar & Category */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold text-blue-500 uppercase tracking-wider">
                Question {currentIdx + 1} of {questions.length} — {currentQ.category}
              </span>
              <span className="text-subtext font-mono flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-amber-400" /> Untimed Assessment
              </span>
            </div>
            <div className="w-full bg-slate-200 dark:bg-white/10 h-2 rounded-full overflow-hidden">
              <div
                className="bg-gradient-to-r from-blue-500 to-purple-600 h-full rounded-full transition-all duration-300"
                style={{ width: `${((currentIdx + 1) / questions.length) * 100}%` }}
              />
            </div>
          </div>

          {/* Question Text */}
          <div className="p-5 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 space-y-2">
            <h3 className="text-base font-bold text-heading leading-relaxed">{currentQ.question}</h3>
          </div>

          {/* Option Choices */}
          <div className="space-y-3">
            {currentQ.options.map((opt, idx) => {
              const isSelected = selectedOpt === idx;
              const isCorrect = idx === currentQ.correctAnswer;
              const showResult = selectedOpt !== undefined;

              let btnStyle = 'bg-slate-100 dark:bg-white/5 border-slate-200 dark:border-white/10 text-subtext hover:border-blue-500/50 hover:text-heading';
              if (showResult) {
                if (isCorrect) btnStyle = 'bg-emerald-500/20 border-emerald-500 text-emerald-300 font-bold';
                else if (isSelected) btnStyle = 'bg-rose-500/20 border-rose-500 text-rose-300 font-bold';
                else btnStyle = 'bg-slate-100/50 dark:bg-white/[0.02] border-transparent text-subtext opacity-50';
              }

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelectOption(idx)}
                  disabled={showResult}
                  className={`w-full p-4 rounded-2xl text-xs text-left border transition-all flex items-start gap-3 ${btnStyle}`}
                >
                  <span className="w-6 h-6 rounded-lg bg-slate-200 dark:bg-white/10 flex items-center justify-center font-bold text-xs flex-shrink-0">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span className="flex-1 mt-0.5">{opt}</span>
                  {showResult && isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />}
                </button>
              );
            })}
          </div>

          {/* Explanation Box */}
          {showExplanation && (
            <div className="p-4 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-xs text-blue-300 space-y-1 animate-fadeIn">
              <p className="font-bold flex items-center gap-1.5">
                <HelpCircle className="w-4 h-4" /> Solution Explanation:
              </p>
              <p>{currentQ.explanation}</p>
            </div>
          )}

          {/* Next Button */}
          {selectedOpt !== undefined && (
            <div className="flex justify-end pt-2">
              <button
                onClick={handleNextQuestion}
                className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-2 transition-all shadow-lg shadow-blue-500/20"
              >
                {currentIdx < questions.length - 1 ? (
                  <>Next Question <ArrowRight className="w-4 h-4" /></>
                ) : (
                  <>Complete Assessment <CheckCircle2 className="w-4 h-4" /></>
                )}
              </button>
            </div>
          )}
        </div>
      ) : (
        /* Quiz Summary Screen */
        <div className="p-8 text-center space-y-6 animate-fadeIn">
          <div className="w-20 h-20 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 mx-auto text-3xl font-black">
            {calculateScore()}%
          </div>

          <div>
            <h3 className="text-xl font-black text-heading">Initial Assessment Complete!</h3>
            <p className="text-xs text-subtext mt-1 max-w-md mx-auto">
              Your score has been integrated into candidate evaluation for {company} ({role}). You are now ready for the live AI Mock Interview.
            </p>
          </div>

          <div className="pt-4 flex justify-center">
            <button
              onClick={onStartInterview}
              className="px-8 py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white font-black text-sm transition-all shadow-xl shadow-blue-500/25 flex items-center gap-2"
            >
              <Play className="w-5 h-5 fill-current" /> Start Virtual AI Mock Interview
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
