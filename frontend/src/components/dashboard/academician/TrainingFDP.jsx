import React, { useState } from 'react';
import {
  Calendar, BookOpen, Search, CheckCircle2, Clock, MapPin, Award,
  Sparkles, ExternalLink, ChevronRight, Filter
} from 'lucide-react';

export default function TrainingFDP() {
  const [activeTab, setActiveTab] = useState('catalog'); // 'catalog' | 'registered'

  const [programs, setPrograms] = useState([
    {
      id: 'fdp_01',
      title: 'National FDP on Advanced Deep Learning & MLOps Infrastructure',
      organizer: 'IISc Bangalore x AICTE',
      logo: '🎓',
      category: 'Faculty Development Program (FDP)',
      mode: 'Hybrid',
      duration: '2 Weeks (Oct 1 - Oct 14, 2026)',
      location: 'IISc Campus & Online',
      certification: 'AICTE & IISc Joint Certification',
      status: 'Registered'
    },
    {
      id: 'fdp_02',
      title: 'NVIDIA CUDA & High-Performance GPU Acceleration Workshop',
      organizer: 'NVIDIA Deep Learning Institute',
      logo: '🟢',
      category: 'Technical Certification Program',
      mode: 'Remote',
      duration: '5 Days (Nov 10 - Nov 14, 2026)',
      location: 'Virtual Classroom',
      certification: 'NVIDIA DLI Certificate of Competency',
      status: 'Open for Registration'
    },
    {
      id: 'fdp_03',
      title: 'Academic Leadership & Institutional Excellence Workshop',
      organizer: 'IIM Ahmedabad Executive Education',
      logo: '🏛️',
      category: 'Soft-Skill & Leadership Program',
      mode: 'On-site',
      duration: '3 Days (Dec 01 - Dec 03, 2026)',
      location: 'IIMA Campus, Gujarat',
      certification: 'IIMA Management Certificate',
      status: 'Completed'
    }
  ]);

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');

  const filteredPrograms = programs.filter(p => {
    const matchesSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.organizer.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = categoryFilter === 'All' || p.category.includes(categoryFilter);
    return matchesSearch && matchesCat;
  });

  const toggleRegister = (id) => {
    setPrograms(prev =>
      prev.map(p => {
        if (p.id === id) {
          const nextStatus = p.status === 'Registered' ? 'Open for Registration' : 'Registered';
          return { ...p, status: nextStatus };
        }
        return p;
      })
    );
  };

  return (
    <div className="space-y-8 animate-fadeIn max-w-7xl mx-auto">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Calendar className="w-7 h-7 text-amber-500" /> Training & Faculty Development Programs (FDP)
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Participate in AICTE/DST approved FDPs, industrial immersion & specialized technical workshops
          </p>
        </div>

        <div className="flex p-1 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
          <button
            onClick={() => setActiveTab('catalog')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'catalog'
                ? 'bg-amber-600 text-white shadow-md'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            FDP & Workshop Catalog
          </button>
          <button
            onClick={() => setActiveTab('registered')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'registered'
                ? 'bg-amber-600 text-white shadow-md'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            My Registrations
            <span className="px-2 py-0.5 rounded-full text-[10px] bg-amber-500/20 text-amber-200">
              {programs.filter(p => p.status === 'Registered' || p.status === 'Completed').length}
            </span>
          </button>
        </div>
      </div>

      {/* CATALOG TAB */}
      {activeTab === 'catalog' && (
        <div className="space-y-6">
          {/* Search & Filter */}
          <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                placeholder="Search FDPs, technical workshops, or organizers (e.g. IISc, NVIDIA, AICTE)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="w-full md:w-64">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 focus:outline-none focus:border-amber-500"
              >
                <option value="All">All Categories</option>
                <option value="Faculty Development Program">Faculty Development Program (FDP)</option>
                <option value="Technical Certification">Technical Certification</option>
                <option value="Leadership">Leadership & Soft Skills</option>
              </select>
            </div>
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPrograms.map((prog) => (
              <div
                key={prog.id}
                className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl hover:border-amber-500/40 transition-all flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <span className="text-3xl p-3 rounded-2xl bg-slate-100 dark:bg-slate-800">{prog.logo}</span>
                    <span className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                      {prog.mode}
                    </span>
                  </div>

                  <div>
                    <span className="text-xs font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider">{prog.organizer}</span>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-1">{prog.title}</h3>
                  </div>

                  <div className="space-y-1.5 text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <p><strong>Duration:</strong> {prog.duration}</p>
                    <p><strong>Venue:</strong> {prog.location}</p>
                    <p className="flex items-center gap-1 text-slate-700 dark:text-slate-300 font-semibold">
                      <Award className="w-3.5 h-3.5 text-amber-500" />
                      <span>{prog.certification}</span>
                    </p>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    onClick={() => toggleRegister(prog.id)}
                    className={`w-full py-2.5 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-2 ${
                      prog.status === 'Registered'
                        ? 'bg-emerald-600 text-white shadow-md'
                        : prog.status === 'Completed'
                        ? 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 cursor-default'
                        : 'bg-amber-600 hover:bg-amber-500 text-white shadow-lg shadow-amber-600/30'
                    }`}
                  >
                    {prog.status === 'Registered' ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" /> Registered (Click to Cancel)
                      </>
                    ) : prog.status === 'Completed' ? (
                      'Completed & Certified'
                    ) : (
                      'Register for FDP'
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MY REGISTRATIONS TAB */}
      {activeTab === 'registered' && (
        <div className="space-y-4">
          {programs.filter(p => p.status === 'Registered' || p.status === 'Completed').map((prog) => (
            <div
              key={prog.id}
              className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6"
            >
              <div className="flex items-start gap-4">
                <span className="text-3xl p-3 rounded-2xl bg-slate-100 dark:bg-slate-800 shrink-0">{prog.logo}</span>
                <div className="space-y-1">
                  <span className="text-xs font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider">{prog.organizer}</span>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">{prog.title}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Duration: {prog.duration} | Mode: {prog.mode}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <span className={`px-3 py-1.5 rounded-full text-xs font-bold ${
                  prog.status === 'Completed'
                    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                    : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'
                }`}>
                  {prog.status}
                </span>
                <button
                  onClick={() => alert(`Accessing course portal for ${prog.title}`)}
                  className="px-4 py-2 rounded-xl bg-amber-600 text-white font-bold text-xs shadow-md shadow-amber-600/20"
                >
                  Access FDP Portal
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
