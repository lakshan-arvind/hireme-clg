import React, { useState } from 'react';
import { Brain, Sparkles, CheckCircle2, Mic } from 'lucide-react';

export default function AiCapabilities() {
  const [activeWidget, setActiveWidget] = useState('gap');
  const [selectedTargetRole, setSelectedTargetRole] = useState('ai-engineer');
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  const targetRoles = [
    {
      id: 'ai-engineer',
      name: 'Full Stack AI Engineer',
      company: 'TechCorp AI Labs',
      matchScore: 92,
      skills: [
        { name: 'Python & PyTorch', level: 95, status: 'Verified', color: 'bg-emerald-500' },
        { name: 'FastAPI Microservices', level: 88, status: 'Mastered', color: 'bg-blue-500' },
        { name: 'System Architecture & Docker', level: 65, status: 'Skill Gap (-25%)', color: 'bg-amber-500' },
        { name: 'LLM Fine-Tuning & RAG', level: 75, status: 'Learning', color: 'bg-purple-500' },
      ],
      recommendation: 'Complete "System Architecture & RAG Workshop" to reach 98% eligibility.'
    },
    {
      id: 'cloud-architect',
      name: 'Cloud Infrastructure Architect',
      company: 'CloudScale Systems',
      matchScore: 84,
      skills: [
        { name: 'AWS & Terraform', level: 90, status: 'Verified', color: 'bg-emerald-500' },
        { name: 'Kubernetes Orchestration', level: 82, status: 'Mastered', color: 'bg-blue-500' },
        { name: 'Cybersecurity Compliance', level: 55, status: 'High Priority Gap', color: 'bg-rose-500' },
        { name: 'CI/CD Pipeline Automation', level: 85, status: 'Verified', color: 'bg-emerald-500' },
      ],
      recommendation: 'Complete "AWS Security Specialist Certification" to boost eligibility.'
    },
    {
      id: 'data-scientist',
      name: 'Senior Data Scientist',
      company: 'DataGenix Corp',
      matchScore: 89,
      skills: [
        { name: 'SQL & Data Warehousing', level: 94, status: 'Verified', color: 'bg-emerald-500' },
        { name: 'Statistical Modeling (R/Python)', level: 86, status: 'Mastered', color: 'bg-blue-500' },
        { name: 'Apache Spark / Big Data', level: 60, status: 'Skill Gap (-20%)', color: 'bg-amber-500' },
        { name: 'A/B Testing & Metrics', level: 92, status: 'Verified', color: 'bg-emerald-500' },
      ],
      recommendation: 'Take "Distributed Big Data Processing" module for 96% match.'
    }
  ];

  const currentRole = targetRoles.find(r => r.id === selectedTargetRole) || targetRoles[0];

  return (
    <section id="ai-capabilities" className="py-24 relative bg-section-alt transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-600 dark:text-cyan-400 text-xs font-semibold uppercase tracking-wider">
            <Brain className="w-3.5 h-3.5" />
            <span>AI Capabilities Live Preview</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-heading tracking-tight">
            Experience the Intelligence of <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500">HireMe AI</span>
          </h2>
          <p className="text-subtext text-base sm:text-lg">
            Interact with our simulated AI engine tools below to see how skill-gap scoring, interview evaluation, and resume parsing operate.
          </p>
        </div>

        {/* Feature Selector Pills */}
        <div className="mt-10 flex justify-center">
          <div className="glass-panel p-1.5 rounded-2xl border border-slate-300 dark:border-white/10 flex flex-wrap justify-center gap-2">
            <button
              onClick={() => setActiveWidget('gap')}
              className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                activeWidget === 'gap' ? 'bg-blue-600 text-white shadow-md' : 'text-subtext hover:text-heading'
              }`}
            >
              ⚡ Interactive Skill-Gap Analyzer
            </button>
            <button
              onClick={() => setActiveWidget('interview')}
              className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                activeWidget === 'interview' ? 'bg-purple-600 text-white shadow-md' : 'text-subtext hover:text-heading'
              }`}
            >
              🎙️ AI Mock Interview Simulator
            </button>
            <button
              onClick={() => setActiveWidget('parser')}
              className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                activeWidget === 'parser' ? 'bg-cyan-600 text-white shadow-md' : 'text-subtext hover:text-heading'
              }`}
            >
              📄 AI Resume Parser Visualizer
            </button>
          </div>
        </div>

        {/* Dynamic Widget Container */}
        <div className="mt-10 max-w-5xl mx-auto">
          
          {/* WIDGET 1: Skill Gap Analyzer */}
          {activeWidget === 'gap' && (
            <div className="glass-panel rounded-3xl p-6 sm:p-10 border border-slate-300 dark:border-blue-500/30 space-y-6 shadow-2xl animate-fadeIn">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-white/10 pb-4">
                <div>
                  <div className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider">AI Tool #1: Skill-Gap Analyzer</div>
                  <h3 className="text-xl font-bold text-heading">Select a Target Dream Role</h3>
                </div>

                <div className="flex flex-wrap gap-2">
                  {targetRoles.map((r) => (
                    <button
                      key={r.id}
                      onClick={() => setSelectedTargetRole(r.id)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                        selectedTargetRole === r.id
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-slate-100 dark:bg-white/5 border-slate-200 dark:border-white/10 text-subtext hover:text-heading'
                      }`}
                    >
                      {r.name.split(' ')[0]} {r.name.split(' ')[1]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Metric Bar */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold text-subtext">Target Role Benchmark</div>
                  <div className="text-lg font-bold text-heading">{currentRole.name} <span className="text-subtext font-normal">at {currentRole.company}</span></div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-black text-emerald-500">{currentRole.matchScore}%</div>
                  <div className="text-[10px] text-subtext uppercase tracking-widest font-semibold">Match Score</div>
                </div>
              </div>

              {/* Progress Bars */}
              <div className="space-y-4">
                {currentRole.skills.map((s) => (
                  <div key={s.name} className="space-y-1.5">
                    <div className="flex justify-between text-xs sm:text-sm">
                      <span className="font-semibold text-heading">{s.name}</span>
                      <span className="font-bold text-subtext">{s.status} ({s.level}%)</span>
                    </div>
                    <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-2.5 overflow-hidden">
                      <div className={`${s.color} h-2.5 rounded-full transition-all duration-500`} style={{ width: `${s.level}%` }} />
                    </div>
                  </div>
                ))}
              </div>

              {/* Recommendation Alert */}
              <div className="p-4 rounded-2xl bg-blue-500/10 border border-blue-500/30 flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-cyan-500 shrink-0 mt-0.5" />
                <div className="space-y-0.5 text-xs sm:text-sm">
                  <div className="font-bold text-blue-600 dark:text-cyan-300">AI Recommendation Engine Action Plan</div>
                  <div className="text-subtext">{currentRole.recommendation}</div>
                </div>
              </div>
            </div>
          )}

          {/* WIDGET 2: AI Mock Interview Simulator */}
          {activeWidget === 'interview' && (
            <div className="glass-panel rounded-3xl p-6 sm:p-10 border border-slate-300 dark:border-purple-500/30 space-y-6 shadow-2xl animate-fadeIn">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/10 pb-4">
                <div>
                  <div className="text-xs font-bold text-purple-600 dark:text-purple-400 uppercase tracking-wider">AI Tool #2: Speech-to-Text Mock Interview</div>
                  <h3 className="text-xl font-bold text-heading">Live Voice Technical Session Preview</h3>
                </div>
                <span className="px-3 py-1 rounded-full bg-purple-500/20 text-purple-600 dark:text-purple-300 border border-purple-500/30 text-xs font-semibold">
                  NLP Evaluated
                </span>
              </div>

              <div className="space-y-4 font-sans text-xs sm:text-sm">
                <div className="p-4 rounded-2xl bg-purple-500/10 border border-purple-500/20 space-y-2">
                  <div className="flex items-center justify-between text-purple-600 dark:text-purple-300 font-bold text-xs">
                    <span className="flex items-center gap-1.5"><Brain className="w-4 h-4 text-purple-500" /> HireMe AI Interviewer</span>
                    <span>Q2 / 5 • Technical Architecture</span>
                  </div>
                  <p className="text-heading">
                    "Explain how you would design a resilient, low-latency microservices architecture for real-time video streaming using Docker and Redis caching."
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-blue-500/10 border border-blue-500/20 space-y-2">
                  <div className="flex items-center justify-between text-blue-600 dark:text-blue-300 font-bold text-xs">
                    <span>Student Speech-to-Text Audio Stream</span>
                    <button
                      onClick={() => setIsPlayingAudio(!isPlayingAudio)}
                      className="flex items-center gap-1 text-cyan-500 font-semibold"
                    >
                      <Mic className={`w-3.5 h-3.5 ${isPlayingAudio ? 'animate-bounce text-rose-500' : ''}`} />
                      <span>{isPlayingAudio ? 'Listening...' : 'Simulate Audio Playback'}</span>
                    </button>
                  </div>
                  <p className="text-subtext italic">
                    "I would place API Gateways at the edge for load balancing, utilize Redis cluster nodes for caching video segment manifests..."
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* WIDGET 3: AI Resume Parser */}
          {activeWidget === 'parser' && (
            <div className="glass-panel rounded-3xl p-6 sm:p-10 border border-slate-300 dark:border-cyan-500/30 space-y-6 shadow-2xl animate-fadeIn">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/10 pb-4">
                <div>
                  <div className="text-xs font-bold text-cyan-600 dark:text-cyan-400 uppercase tracking-wider">AI Tool #3: Resume Parser & Skill Extractor</div>
                  <h3 className="text-xl font-bold text-heading">Automated Profile Builder</h3>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-900 text-slate-100 border border-slate-800 font-mono text-xs space-y-2 overflow-x-auto shadow-inner">
                <div className="text-slate-400">// AI Extraction Output from resume_rahul_dev.pdf</div>
                <div className="text-cyan-400">&#123;</div>
                <div className="pl-4"><span className="text-blue-300">"candidate"</span>: <span className="text-emerald-300">"Rahul Sharma"</span>,</div>
                <div className="pl-4"><span className="text-blue-300">"extracted_skills"</span>: [ "Python", "FastAPI", "React.js", "Docker", "PyTorch" ]</div>
                <div className="text-cyan-400">&#125;</div>
              </div>

              <div className="text-xs text-subtext flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span>Extracted data automatically populates the candidate's verified digital profile.</span>
              </div>
            </div>
          )}

        </div>

      </div>
    </section>
  );
}
