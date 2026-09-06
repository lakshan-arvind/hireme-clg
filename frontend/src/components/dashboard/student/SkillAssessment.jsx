import React, { useState } from 'react';
import {
  Brain, CheckCircle2, Clock, Play, Award, Zap, BarChart2, AlertCircle, RefreshCw, ChevronRight
} from 'lucide-react';
import { SKILLS } from '../../../data/studentMockData';

const ASSESSMENTS = [
  { id: 1, title: 'Python Advanced Concepts & OOP', category: 'Technical', duration: '30 mins', questions: 25, difficulty: 'Advanced', score: 92, status: 'Passed', icon: Brain, color: 'blue' },
  { id: 2, title: 'Machine Learning & Neural Networks', category: 'Domain', duration: '45 mins', questions: 35, difficulty: 'Intermediate', score: 78, status: 'Passed', icon: Zap, color: 'purple' },
  { id: 3, title: 'System Design & Scalability', category: 'Domain', duration: '40 mins', questions: 30, difficulty: 'Advanced', score: null, status: 'Recommended', icon: BarChart2, color: 'amber' },
  { id: 4, title: 'React.js & State Management', category: 'Technical', duration: '25 mins', questions: 20, difficulty: 'Intermediate', score: 85, status: 'Passed', icon: Brain, color: 'cyan' },
  { id: 5, title: 'Cloud Engineering & Docker Basics', category: 'Technical', duration: '30 mins', questions: 25, difficulty: 'Beginner', score: null, status: 'Pending', icon: Clock, color: 'emerald' },
];

export default function SkillAssessment({ setCurrentPage }) {
  const [selectedFilter, setSelectedFilter] = useState('All');
  const [activeQuiz, setActiveQuiz] = useState(null);

  const filtered = ASSESSMENTS.filter(a => selectedFilter === 'All' || a.status === selectedFilter);

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="glass-card p-6 rounded-2xl border border-slate-200 dark:border-white/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-heading flex items-center gap-2">
            <Brain className="w-6 h-6 text-purple-500" />
            AI Skill Assessment Engine
          </h2>
          <p className="text-sm text-subtext mt-1">
            Validate your technical proficiency with adaptive AI tests and earn verified skill badges.
          </p>
        </div>
        <div className="flex items-center gap-4 bg-purple-500/10 px-4 py-2.5 rounded-xl border border-purple-500/20">
          <Award className="w-5 h-5 text-purple-400" />
          <div>
            <p className="text-xs text-subtext">Verified Badges</p>
            <p className="text-sm font-bold text-heading">5 Active Badges</p>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-white/10 pb-3">
        {['All', 'Passed', 'Recommended', 'Pending'].map((f) => (
          <button
            key={f}
            onClick={() => setSelectedFilter(f)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              selectedFilter === f
                ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/20'
                : 'text-subtext hover:bg-slate-100 dark:hover:bg-white/5'
            }`}
          >
            {f} Assessments
          </button>
        ))}
      </div>

      {/* Grid of Assessments */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((item) => {
          const ItemIcon = item.icon;
          return (
            <div key={item.id} className="glass-card p-5 rounded-2xl border border-slate-200 dark:border-white/10 flex flex-col justify-between hover:border-purple-500/40 transition-all space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
                    <ItemIcon className="w-5 h-5" />
                  </div>
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                    item.status === 'Passed' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                    item.status === 'Recommended' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                    'bg-slate-500/10 text-subtext border border-slate-500/20'
                  }`}>
                    {item.status}
                  </span>
                </div>

                <div>
                  <h3 className="font-bold text-heading text-sm line-clamp-1">{item.title}</h3>
                  <p className="text-xs text-subtext mt-0.5">{item.category} • {item.difficulty}</p>
                </div>

                <div className="flex items-center gap-4 text-xs text-subtext pt-2 border-t border-slate-200 dark:border-white/5">
                  <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {item.duration}</span>
                  <span>{item.questions} Questions</span>
                </div>
              </div>

              {item.status === 'Passed' ? (
                <div className="flex items-center justify-between bg-emerald-500/10 p-3 rounded-xl border border-emerald-500/20">
                  <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" /> Score: {item.score}%
                  </span>
                  <button className="text-xs font-bold text-emerald-400 hover:underline">
                    View Cert
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setActiveQuiz(item)}
                  className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md shadow-purple-500/20"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Start Assessment
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Quiz Modal Mock */}
      {activeQuiz && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-card max-w-lg w-full p-6 rounded-2xl border border-slate-200 dark:border-white/10 space-y-5 bg-white dark:bg-[#0E1322]">
            <div className="flex justify-between items-center border-b border-slate-200 dark:border-white/10 pb-3">
              <h3 className="text-base font-bold text-heading">{activeQuiz.title}</h3>
              <button onClick={() => setActiveQuiz(null)} className="text-subtext hover:text-heading">✕</button>
            </div>
            <p className="text-xs text-subtext">
              You are about to start a timed adaptive test of {activeQuiz.questions} questions in {activeQuiz.duration}. Ensure stable network connection.
            </p>
            <div className="p-4 rounded-xl bg-purple-500/10 border border-purple-500/20 text-xs text-purple-300 space-y-1">
              <p className="font-bold">Important Instructions:</p>
              <p>• Tab switching is monitored by proctoring engine.</p>
              <p>• Negative marking applies for incorrect answers.</p>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setActiveQuiz(null)} className="flex-1 py-2 rounded-xl bg-slate-200 dark:bg-white/5 text-subtext text-xs font-bold">
                Cancel
              </button>
              <button onClick={() => { alert('Assessment engine initialized. Redirecting to test module...'); setActiveQuiz(null); }} className="flex-1 py-2 rounded-xl bg-purple-600 text-white text-xs font-bold">
                Begin Now
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
