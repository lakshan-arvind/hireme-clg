import React, { useState, useEffect, useRef } from 'react';
import {
  Mic, MicOff, Video, Brain, Play, Square, CheckCircle2, Clock, Volume2,
  Send, Sparkles, AlertCircle, ArrowRight, X, ShieldCheck, UserCheck
} from 'lucide-react';
import {
  INTERVIEW_STAGES,
  generateInitialInterviewQuestion,
  generateAIFollowUpResponse,
  evaluateInterviewPerformance
} from '../../../utils/aiInterviewEngine';
import { STUDENT } from '../../../data/studentMockData';
import AIInterviewReport from './AIInterviewReport';

export default function AIVirtualInterviewRoom({ company = 'Google', role = 'AI/ML Engineer', onClose, onCompleteInterview, setCurrentPage }) {
  const [turnIndex, setTurnIndex] = useState(0);
  const [currentStageIndex, setCurrentStageIndex] = useState(0);
  const [isAiSpeaking, setIsAiSpeaking] = useState(true);
  const [isMicActive, setIsMicActive] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [textInput, setTextInput] = useState('');
  const [secondsElapsed, setSecondsElapsed] = useState(0);

  const [conversation, setConversation] = useState(() => {
    const init = generateInitialInterviewQuestion(company, role, STUDENT.name.split(' ')[0]);
    return [{
      sender: 'ai',
      text: init.aiText,
      stageName: init.stageName,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }];
  });

  const [isAnalyzingPerformance, setIsAnalyzingPerformance] = useState(false);
  const [analysisProgressText, setAnalysisProgressText] = useState('Analyzing technical responses & architectural depth...');
  const [evaluationData, setEvaluationData] = useState(null);

  const chatBottomRef = useRef(null);

  // Timer counter
  useEffect(() => {
    const timer = setInterval(() => setSecondsElapsed(s => s + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  // Auto-scroll conversation
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversation]);

  // AI speaking visualizer simulation
  useEffect(() => {
    setIsAiSpeaking(true);
    const timeout = setTimeout(() => setIsAiSpeaking(false), 2800);
    return () => clearTimeout(timeout);
  }, [conversation]);

  const handleSendResponse = (responseText) => {
    const finalAnswer = responseText || textInput;
    if (!finalAnswer.trim()) return;

    const candidateMsg = {
      sender: 'candidate',
      text: finalAnswer,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const updatedLog = [...conversation, candidateMsg];
    setConversation(updatedLog);
    setTextInput('');
    setIsRecording(false);
    setIsMicActive(false);

    const nextTurn = turnIndex + 1;
    setTurnIndex(nextTurn);

    // Generate AI Follow-up
    setTimeout(() => {
      const aiResponse = generateAIFollowUpResponse(
        conversation[conversation.length - 1]?.text,
        finalAnswer,
        nextTurn,
        company,
        role
      );

      setCurrentStageIndex(aiResponse.stageIndex);

      setConversation(prev => [
        ...prev,
        {
          sender: 'ai',
          text: aiResponse.aiText,
          commentary: aiResponse.aiFeedbackCommentary,
          stageName: aiResponse.stageName,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);

      if (aiResponse.isComplete) {
        handleEndAndAnalyzeInterview();
      }
    }, 1200);
  };

  const toggleVoiceRecording = () => {
    if (!isRecording) {
      setIsRecording(true);
      setIsMicActive(true);
      // Simulate voice-to-text transcript typing
      setTimeout(() => {
        setTextInput('In my recent project, I designed a microservices architecture using FastAPI and PyTorch with FAISS vector indexing. We reduced inference latency by 35% under peak traffic.');
      }, 1500);
    } else {
      setIsRecording(false);
      setIsMicActive(false);
    }
  };

  const handleEndAndAnalyzeInterview = () => {
    setIsAnalyzingPerformance(true);

    setTimeout(() => {
      setAnalysisProgressText('Evaluating communication clarity, confidence & STAR structure...');
    }, 900);

    setTimeout(() => {
      setAnalysisProgressText('Scoring problem solving & technical accuracy metrics...');
    }, 1800);

    setTimeout(() => {
      const result = evaluateInterviewPerformance(conversation, company, role);
      setEvaluationData(result);
      setIsAnalyzingPerformance(false);
      if (onCompleteInterview) {
        onCompleteInterview(result);
      }
    }, 2700);
  };

  const formatTimer = (totalSec) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (evaluationData) {
    return (
      <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
        <div className="w-full relative my-auto">
          <AIInterviewReport
            evaluation={evaluationData}
            onClose={onClose}
            setCurrentPage={setCurrentPage}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-[#070A12] text-slate-100 flex flex-col overflow-hidden">
      {/* ── Top Bar ─────────────────────────────────────────────── */}
      <header className="flex-shrink-0 flex items-center justify-between px-6 py-3.5 bg-[#0C101D] border-b border-white/10 z-20">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-red-500 animate-pulse" />
            <span className="text-xs font-bold uppercase tracking-wider text-red-400">Live AI Interview Session</span>
          </div>
          <span className="text-white/20">|</span>
          <h2 className="text-sm font-extrabold text-heading">
            {role} @ <span className="text-blue-400">{company}</span>
          </h2>
        </div>

        {/* Stage & Timer */}
        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-2 bg-white/5 px-3 py-1.5 rounded-xl border border-white/10 text-xs">
            <Sparkles className="w-3.5 h-3.5 text-purple-400" />
            <span className="text-subtext">Stage:</span>
            <span className="font-bold text-blue-400">{INTERVIEW_STAGES[currentStageIndex]?.name}</span>
          </div>

          <div className="flex items-center gap-1.5 bg-white/5 px-3 py-1.5 rounded-xl border border-white/10 text-xs font-mono font-bold text-amber-400">
            <Clock className="w-3.5 h-3.5" /> {formatTimer(secondsElapsed)}
          </div>

          <button
            onClick={handleEndAndAnalyzeInterview}
            className="px-4 py-1.5 rounded-xl bg-red-500/20 hover:bg-red-500/30 text-red-400 font-bold text-xs border border-red-500/30 transition-all"
          >
            End Interview
          </button>
        </div>
      </header>

      {/* ── Main Virtual Interview Body ────────────────────────── */}
      {isAnalyzingPerformance ? (
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-6">
          <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-blue-600 via-purple-600 to-emerald-400 p-1 animate-spin">
            <div className="w-full h-full rounded-full bg-slate-950 flex items-center justify-center text-blue-400">
              <Brain className="w-8 h-8 animate-pulse" />
            </div>
          </div>
          <div>
            <h3 className="text-lg font-black text-heading">{analysisProgressText}</h3>
            <p className="text-xs text-subtext mt-1">Generating personalized candidate feedback report for {company} recruitment board...</p>
          </div>
          <div className="w-72 bg-white/10 h-2 rounded-full overflow-hidden">
            <div className="bg-gradient-to-r from-blue-500 via-purple-500 to-emerald-400 h-full rounded-full animate-pulse w-4/5" />
          </div>
        </div>
      ) : (
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-4 p-4 min-h-0 overflow-hidden">
          {/* Left Col (2/3): Video Feeds & Dialogue Log */}
          <div className="lg:col-span-2 flex flex-col space-y-4 min-h-0">
            {/* Video Feeds Grid (AI Avatar + Candidate) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-shrink-0">
              {/* AI Interviewer Video Box */}
              <div className="h-52 rounded-2xl bg-[#0E1322] border border-white/10 p-4 flex flex-col justify-between relative overflow-hidden shadow-xl">
                <div className="flex items-center justify-between z-10">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-500/20 text-blue-400 border border-blue-500/30 flex items-center gap-1">
                    <UserCheck className="w-3 h-3" /> AI Lead Interviewer
                  </span>
                  {isAiSpeaking && (
                    <span className="text-[10px] font-bold text-emerald-400 flex items-center gap-1">
                      <Volume2 className="w-3 h-3 animate-pulse" /> Speaking...
                    </span>
                  )}
                </div>

                {/* AI Avatar Face */}
                <div className="my-auto text-center space-y-2">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-blue-600 to-purple-600 mx-auto flex items-center justify-center text-white font-black text-2xl shadow-lg ring-4 ring-blue-500/20">
                    <Brain className={`w-8 h-8 ${isAiSpeaking ? 'animate-bounce' : ''}`} />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-heading">Dr. Sarah Vance</h4>
                    <p className="text-[10px] text-subtext">Principal Technical Lead @ {company}</p>
                  </div>
                </div>

                {/* Audio Wave Visualizer Simulation */}
                {isAiSpeaking && (
                  <div className="flex items-center justify-center gap-1 h-3 z-10">
                    {[1, 2, 3, 4, 5, 4, 3, 2, 1].map((h, i) => (
                      <div key={i} className="w-1 bg-blue-400 rounded-full animate-pulse" style={{ height: `${h * 4}px` }} />
                    ))}
                  </div>
                )}
              </div>

              {/* Candidate Self Video Box */}
              <div className="h-52 rounded-2xl bg-[#0E1322] border border-white/10 p-4 flex flex-col justify-between relative overflow-hidden shadow-xl">
                <div className="flex items-center justify-between z-10">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-white/10 text-slate-300 border border-white/10">
                    Candidate Self View
                  </span>
                  {isRecording && (
                    <span className="text-[10px] font-bold text-rose-400 flex items-center gap-1 animate-pulse">
                      <Mic className="w-3 h-3" /> Recording Audio...
                    </span>
                  )}
                </div>

                <div className="my-auto text-center space-y-2">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 mx-auto flex items-center justify-center text-white font-black text-lg shadow-lg">
                    {STUDENT.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-heading">{STUDENT.name}</h4>
                    <p className="text-[10px] text-subtext">{STUDENT.college}</p>
                  </div>
                </div>

                <div className="flex items-center justify-center gap-2 text-[10px] text-subtext z-10">
                  <span className="flex items-center gap-1"><Video className="w-3 h-3 text-emerald-400" /> HD Cam</span>
                  <span>•</span>
                  <span className="flex items-center gap-1"><Mic className="w-3 h-3 text-emerald-400" /> Mic Online</span>
                </div>
              </div>
            </div>

            {/* Response Input Controls */}
            <div className="p-4 rounded-2xl bg-[#0E1322] border border-white/10 space-y-3 flex-shrink-0">
              <div className="flex items-center gap-2">
                <button
                  onClick={toggleVoiceRecording}
                  className={`px-4 py-2.5 rounded-xl font-bold text-xs transition-all flex items-center gap-2 ${
                    isRecording
                      ? 'bg-rose-600 text-white animate-pulse shadow-lg shadow-rose-500/30'
                      : 'bg-white/10 hover:bg-white/20 text-slate-200'
                  }`}
                >
                  {isRecording ? <><MicOff className="w-4 h-4" /> Stop Recording</> : <><Mic className="w-4 h-4 text-emerald-400" /> Voice Answer (Mic)</>}
                </button>

                <span className="text-xs text-subtext hidden sm:inline">Or type response below:</span>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Type your technical answer..."
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendResponse()}
                  className="flex-1 p-3 rounded-xl bg-slate-900 border border-white/10 text-xs text-heading focus:outline-none focus:border-blue-500"
                />
                <button
                  onClick={() => handleSendResponse()}
                  className="px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition-all shadow-md shadow-blue-500/20 flex items-center gap-1.5"
                >
                  Submit <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Right Col (1/3): Conversation Log & Turn History */}
          <div className="lg:col-span-1 rounded-2xl bg-[#0E1322] border border-white/10 p-4 flex flex-col justify-between min-h-0 overflow-hidden shadow-xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3 flex-shrink-0">
              <h3 className="text-xs font-bold text-heading flex items-center gap-1.5">
                <Brain className="w-4 h-4 text-blue-400" /> Live Interview Dialogue Transcript
              </h3>
              <span className="text-[10px] text-subtext font-mono">Turn {turnIndex + 1}</span>
            </div>

            {/* Dialogue Feed Scroll */}
            <div className="flex-1 overflow-y-auto space-y-3 py-3 pr-1 text-xs">
              {conversation.map((msg, i) => (
                <div
                  key={i}
                  className={`p-3.5 rounded-2xl space-y-1.5 ${
                    msg.sender === 'ai'
                      ? 'bg-blue-500/10 border border-blue-500/20 text-blue-100'
                      : 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-100 ml-4'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] opacity-75">
                    <span className="font-bold">{msg.sender === 'ai' ? `AI Lead (${msg.stageName})` : 'Rahul Sharma'}</span>
                    <span>{msg.timestamp}</span>
                  </div>

                  {msg.commentary && (
                    <p className="text-[11px] font-semibold text-purple-300 bg-purple-500/10 p-2 rounded-lg border border-purple-500/20">
                      💡 {msg.commentary}
                    </p>
                  )}

                  <p className="leading-relaxed">{msg.text}</p>
                </div>
              ))}
              <div ref={chatBottomRef} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
