import React, { useState } from 'react';
import {
  BookOpen, Calendar, Clock, Video, Users, CheckCircle2, Award, Sparkles, Search, Filter, X
} from 'lucide-react';
import { ENHANCED_TRAINING } from '../../../data/studentMockData';

export default function TrainingWorkshops() {
  const [activeTab, setActiveTab] = useState('recommended'); // 'recommended', 'registered', 'ongoing', 'completed'
  const [programs, setPrograms] = useState(ENHANCED_TRAINING);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedProgram, setSelectedProgram] = useState(null);

  const handleToggleRegister = (id) => {
    setPrograms(prev => prev.map(p => {
      if (p.id === id) {
        const nextStatus = p.status === 'Registered' ? 'Recommended' : 'Registered';
        return { ...p, status: nextStatus };
      }
      return p;
    }));
  };

  const handleMarkComplete = (id) => {
    setPrograms(prev => prev.map(p => {
      if (p.id === id) {
        return { ...p, status: 'Completed' };
      }
      return p;
    }));
  };

  const filtered = programs.filter(p => {
    const matchesTab =
      activeTab === 'recommended' ? true :
      activeTab === 'registered' ? p.status === 'Registered' :
      activeTab === 'completed' ? p.status === 'Completed' : true;

    const matchesSearch = p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.organization.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;

    return matchesTab && matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="glass-card p-6 rounded-3xl border border-slate-200 dark:border-white/10 bg-gradient-to-r from-emerald-600/10 via-teal-500/10 to-blue-600/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              Industry Upskilling & Bootcamps
            </span>
            <span className="text-xs text-subtext font-mono">• Verified Certifications</span>
          </div>
          <h2 className="text-xl font-extrabold text-heading mt-1 flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-emerald-500" />
            Training, Bootcamps & Workshops Portal
          </h2>
          <p className="text-xs text-subtext mt-1">
            Master high-demand technical and soft skills through live interactive sessions led by industry architects.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-white/10 pb-3 overflow-x-auto">
        {[
          { id: 'recommended', label: 'Recommended Programs' },
          { id: 'registered', label: 'Registered Programs' },
          { id: 'completed', label: 'Completed & Certificates' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
              activeTab === tab.id
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-500/20'
                : 'text-subtext hover:bg-slate-100 dark:hover:bg-white/5'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Filter Bar */}
      <div className="glass-card p-4 rounded-2xl border border-slate-200 dark:border-white/10 flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2 bg-slate-100 dark:bg-white/5 px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 w-full md:w-72">
          <Search className="w-4 h-4 text-subtext" />
          <input
            type="text"
            placeholder="Search program or organization..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-transparent text-xs text-heading focus:outline-none w-full"
          />
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs text-heading p-2 rounded-xl"
          >
            <option value="All">All Categories</option>
            <option value="Technical">Technical Training</option>
            <option value="Soft-skill">Soft-skill Training</option>
            <option value="Certification">Certification Programs</option>
          </select>
        </div>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 animate-fadeIn">
        {filtered.map((prog) => {
          const isRegistered = prog.status === 'Registered';
          const isCompleted = prog.status === 'Completed';

          return (
            <div key={prog.id} className="glass-card p-5 rounded-2xl border border-slate-200 dark:border-white/10 space-y-4 hover:border-emerald-500/40 transition-all flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                    prog.type === 'Bootcamp' ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20' :
                    prog.type === 'Certification Program' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' :
                    'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                  }`}>
                    {prog.type}
                  </span>
                  <span className="text-xs font-black text-blue-400 flex items-center gap-1">
                    <Sparkles className="w-3 h-3" /> {prog.aiMatchScore}% Relevance
                  </span>
                </div>

                <div>
                  <h3 className="font-bold text-heading text-sm">{prog.title}</h3>
                  <p className="text-xs text-subtext mt-1">Org: <strong className="text-heading">{prog.organization}</strong></p>
                  <p className="text-xs text-subtext">Instructor: <strong className="text-blue-400">{prog.instructor}</strong></p>
                </div>

                <div className="flex flex-col gap-1.5 text-xs text-subtext pt-2 border-t border-slate-200 dark:border-white/5">
                  <span className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5 text-emerald-400" /> {prog.date}</span>
                  <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-emerald-400" /> {prog.duration} ({prog.mode})</span>
                  <span className="flex items-center gap-1.5"><Users className="w-3.5 h-3.5 text-emerald-400" /> {prog.seatsLeft} Seats Remaining</span>
                </div>

                <div className="flex flex-wrap gap-1">
                  {prog.skillsCovered.map((sk, i) => (
                    <span key={i} className="text-[10px] px-2 py-0.5 rounded bg-slate-100 dark:bg-white/5 text-subtext">
                      +{sk}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200 dark:border-white/10 space-y-2">
                <button
                  onClick={() => handleToggleRegister(prog.id)}
                  disabled={isCompleted}
                  className={`w-full py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                    isCompleted
                      ? 'bg-emerald-500/20 text-emerald-400 cursor-default'
                      : isRegistered
                      ? 'bg-amber-500/20 text-amber-400 hover:bg-amber-500/30'
                      : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-500/20'
                  }`}
                >
                  {isCompleted ? <><CheckCircle2 className="w-4 h-4" /> Completed & Certified</> :
                   isRegistered ? <><X className="w-4 h-4" /> Registered (Click to Cancel)</> :
                   <><Video className="w-4 h-4" /> Register Free</>}
                </button>

                {isRegistered && (
                  <button
                    onClick={() => handleMarkComplete(prog.id)}
                    className="w-full py-1.5 rounded-xl bg-slate-200 dark:bg-white/10 text-heading font-bold text-[11px]"
                  >
                    Mark Program Complete
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
