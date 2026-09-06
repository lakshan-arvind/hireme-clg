import React, { useState } from 'react';
import { MessageSquare, Play, Mic, Video, Brain, Award, Sparkles, CheckCircle2, RefreshCw, FileText } from 'lucide-react';
import { STUDENT } from '../../../data/studentMockData';
import InitialSkillQuiz from './InitialSkillQuiz';
import AIVirtualInterviewRoom from './AIVirtualInterviewRoom';
import AIInterviewReport from './AIInterviewReport';

const PAST_MOCKS = [
  { id: 1, title: 'Python & FastAPI System Design', company: 'Google India', role: 'AI / ML Engineer', date: 'Yesterday', score: 78, feedback: 'Strong technical depth, clear modular logic. Needs System Design gap bridge.', status: 'Completed' },
  { id: 2, title: 'Machine Learning Behavioral & HR Round', company: 'Microsoft', role: 'Software Engineer', date: '3 days ago', score: 84, feedback: 'Good communication and STAR response structure. High confidence level.', status: 'Completed' },
  { id: 3, title: 'Data Structures & Algorithms Live Coding', company: 'Amazon', role: 'SDE Intern', date: '1 week ago', score: 91, feedback: 'Optimal time complexity solution presented with clear explanations.', status: 'Completed' },
];

export default function AIInterview({ setCurrentPage }) {
  const [activeMode, setActiveMode] = useState('dashboard'); // 'dashboard', 'quiz', 'interview', 'report'
  const [selectedCompany, setSelectedCompany] = useState('Google India');
  const [selectedRole, setSelectedRole] = useState(STUDENT.careerGoal.role);

  const [activeEvaluation, setActiveEvaluation] = useState(null);

  const handleCompleteInterview = (result) => {
    setActiveEvaluation(result);
    setActiveMode('report');
  };

  const handleViewPastReport = (mock) => {
    setActiveEvaluation({
      candidateName: STUDENT.name,
      company: mock.company,
      role: mock.role,
      evaluatedAt: mock.date,
      overallScore: mock.score,
      isReady: mock.score >= 85,
      verdictTitle: mock.score >= 85 ? `Ready for ${mock.company} ${mock.role}` : `Not Yet Ready for ${mock.company} ${mock.role}`,
      verdictExplanation: mock.feedback,
      scoreBreakdown: {
        technicalKnowledge: mock.score + 2,
        problemSolving: mock.score - 4,
        communication: 90,
        domainKnowledge: mock.score - 8,
        behavioralSTAR: 86,
        roleReadiness: mock.score
      },
      keyStrengths: [
        'Strong technical foundation & framework understanding',
        'Clear, structured communication with natural articulation',
        'Effective problem solving & logic steps'
      ],
      areasForImprovement: [
        'System Design & Microservices Scalability',
        'Cloud Infrastructure & Containerization'
      ],
      skillMatrixComparison: [
        { skill: 'Python & Frameworks', current: 92, required: 85, status: 'Exceeds' },
        { skill: 'System Design', current: 55, required: 80, status: 'Critical Gap', impact: 'Required for high-scale architectural rounds' },
        { skill: 'Cloud (AWS)', current: 58, required: 70, status: 'Moderate Gap', impact: 'Required for deployment pipelines' }
      ]
    });
    setActiveMode('report');
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="glass-card p-6 rounded-2xl border border-slate-200 dark:border-white/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-heading flex items-center gap-2">
            <MessageSquare className="w-6 h-6 text-blue-500" />
            AI Mock Interview & Evaluation Engine
          </h2>
          <p className="text-sm text-subtext mt-1">
            Simulate realistic technical and behavioral interview rounds with instant AI scoring & skill-gap diagnostics.
          </p>
        </div>
        <div className="flex items-center gap-3 bg-blue-500/10 px-4 py-2.5 rounded-xl border border-blue-500/20">
          <Brain className="w-5 h-5 text-blue-400" />
          <div>
            <p className="text-xs text-subtext">Avg Candidate Score</p>
            <p className="text-sm font-bold text-heading">84.2 / 100</p>
          </div>
        </div>
      </div>

      {/* Start New Mock Interview Configuration */}
      <div className="glass-card p-6 rounded-2xl border border-slate-200 dark:border-white/10 space-y-5">
        <h3 className="text-sm font-bold text-heading flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-400" /> Configure & Start Interview Session
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="text-xs text-subtext font-medium block mb-1.5">Target Company</label>
            <select
              value={selectedCompany}
              onChange={(e) => setSelectedCompany(e.target.value)}
              className="w-full p-2.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs text-heading focus:outline-none focus:border-blue-500 font-bold"
            >
              <option value="Google India">Google India</option>
              <option value="Microsoft">Microsoft</option>
              <option value="Amazon">Amazon</option>
              <option value="TCS">TCS Digital</option>
              <option value="Zoho">Zoho Corporation</option>
              <option value="Zepto">Zepto Tech</option>
            </select>
          </div>

          <div>
            <label className="text-xs text-subtext font-medium block mb-1.5">Target Role</label>
            <input
              type="text"
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="w-full p-2.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs text-heading focus:outline-none focus:border-blue-500 font-bold"
            />
          </div>

          <div className="flex items-end gap-2">
            <button
              onClick={() => setActiveMode('quiz')}
              className="flex-1 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs transition-all shadow-md shadow-purple-500/20"
            >
              1. Take Skill Quiz
            </button>

            <button
              onClick={() => setActiveMode('interview')}
              className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-lg shadow-blue-500/20"
            >
              <Play className="w-3.5 h-3.5 fill-current" /> 2. Start AI Interview
            </button>
          </div>
        </div>
      </div>

      {/* Past Interview Performance Log */}
      <div className="glass-card p-6 rounded-2xl border border-slate-200 dark:border-white/10 space-y-4">
        <h3 className="text-sm font-bold text-heading">Recent Mock Performance & Saved Evaluation Reports</h3>

        <div className="space-y-3">
          {PAST_MOCKS.map((mock) => (
            <div key={mock.id} className="p-4 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h4 className="text-xs font-bold text-heading">{mock.title}</h4>
                  <span className="text-[10px] text-subtext font-mono">({mock.date})</span>
                </div>
                <p className="text-xs text-subtext">{mock.feedback}</p>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-xs font-black text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-xl border border-emerald-500/20">
                  {mock.score}% Score
                </span>
                <button
                  onClick={() => handleViewPastReport(mock)}
                  className="px-3 py-1.5 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 font-bold text-xs border border-blue-500/20 flex items-center gap-1"
                >
                  <FileText className="w-3.5 h-3.5" /> View AI Report
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* MODALS */}
      {activeMode === 'quiz' && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full relative my-auto">
            <InitialSkillQuiz
              company={selectedCompany}
              role={selectedRole}
              onCompleteQuiz={() => setActiveMode('interview')}
              onStartInterview={() => setActiveMode('interview')}
            />
          </div>
        </div>
      )}

      {activeMode === 'interview' && (
        <AIVirtualInterviewRoom
          company={selectedCompany}
          role={selectedRole}
          onClose={() => setActiveMode('dashboard')}
          onCompleteInterview={handleCompleteInterview}
          setCurrentPage={setCurrentPage}
        />
      )}

      {activeMode === 'report' && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full relative my-auto">
            <AIInterviewReport
              evaluation={activeEvaluation}
              onClose={() => setActiveMode('dashboard')}
              setCurrentPage={setCurrentPage}
            />
          </div>
        </div>
      )}
    </div>
  );
}
