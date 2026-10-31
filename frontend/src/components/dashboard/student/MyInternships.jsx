import React, { useState } from 'react';
import {
  Layers, MapPin, Clock, Building2, CheckCircle2, Search, FileText, Upload,
  Award, UserCheck, Calendar, CheckSquare, Plus, ChevronRight, X, Sparkles, ExternalLink, Bookmark
} from 'lucide-react';
import LiveCompanyOpenings from './LiveCompanyOpenings';
import { ACTIVE_INTERNSHIP, JOBS } from '../../../data/studentMockData';

export default function MyInternships({ setCurrentPage }) {
  const [activeTab, setActiveTab] = useState('active'); // 'recommended', 'applied', 'active', 'completed', 'saved', 'applications'
  const [activeInternship, setActiveInternship] = useState(ACTIVE_INTERNSHIP);
  const [selectedInternship, setSelectedInternship] = useState(null);
  const [reports, setReports] = useState(ACTIVE_INTERNSHIP.reports);
  const [tasks, setTasks] = useState(ACTIVE_INTERNSHIP.tasks);
  const [newReportTitle, setNewReportTitle] = useState('');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [addedToPortfolio, setAddedToPortfolio] = useState(false);

  const toggleTaskStatus = (taskId) => {
    setTasks(prev => prev.map(t => {
      if (t.id === taskId) {
        const nextStatus = t.status === 'Completed' ? 'In Progress' : 'Completed';
        return { ...t, status: nextStatus };
      }
      return t;
    }));
  };

  const handleUploadReport = (e) => {
    e.preventDefault();
    if (!newReportTitle) return;
    setReports([
      ...reports,
      {
        title: newReportTitle,
        date: new Date().toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' }),
        status: 'Under Review',
        file: `${newReportTitle.replace(/\s+/g, '_')}.pdf`
      }
    ]);
    setNewReportTitle('');
    setShowUploadModal(false);
  };

  const handleAddToPortfolio = () => {
    setAddedToPortfolio(true);
    setTimeout(() => {
      if (setCurrentPage) setCurrentPage('portfolio');
    }, 1200);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="glass-card p-6 rounded-3xl border border-slate-200 dark:border-white/10 bg-gradient-to-r from-blue-600/10 via-cyan-500/10 to-indigo-600/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-blue-500/10 text-blue-500 border border-blue-500/20">
              Internship Lifecycle Manager
            </span>
            <span className="text-xs text-subtext font-mono">• 1 Active Internship</span>
          </div>
          <h2 className="text-xl font-extrabold text-heading mt-1 flex items-center gap-2">
            <Layers className="w-6 h-6 text-blue-500" />
            My Internships & Progress Dashboard
          </h2>
          <p className="text-xs text-subtext mt-1">
            Track applications, update active milestone deliverables, submit mentor reports, and issue verified portfolio certificates.
          </p>
        </div>
      </div>

      <LiveCompanyOpenings type="internship" title="Internships posted by companies" setCurrentPage={setCurrentPage} />

      {/* Tab Navigation */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-white/10 pb-3 overflow-x-auto">
        {[
          { id: 'active', label: 'Active Internship (1)' },
          { id: 'recommended', label: 'Recommended Internships' },
          { id: 'applied', label: 'Applied (3)' },
          { id: 'completed', label: 'Completed (1)' },
          { id: 'saved', label: 'Saved' },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
              activeTab === tab.id
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'
                : 'text-subtext hover:bg-slate-100 dark:hover:bg-white/5'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB: ACTIVE INTERNSHIP DASHBOARD */}
      {activeTab === 'active' && (
        <div className="space-y-6 animate-fadeIn">
          {/* Active Banner & Progress Gauge */}
          <div className="glass-card p-6 rounded-3xl border border-blue-500/30 bg-white/90 dark:bg-[#0B0F19]/90 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-white/10 pb-4">
              <div className="flex items-start gap-3">
                <div className="w-14 h-14 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-3xl flex-shrink-0">
                  {activeInternship.logo}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">
                      {activeInternship.status}
                    </span>
                    <span className="text-xs text-subtext font-mono">{activeInternship.duration}</span>
                  </div>
                  <h3 className="text-lg font-black text-heading mt-1">{activeInternship.title}</h3>
                  <p className="text-xs text-subtext font-medium flex items-center gap-1.5 mt-0.5">
                    <Building2 className="w-3.5 h-3.5" /> <strong>{activeInternship.company}</strong> • {activeInternship.location}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 bg-slate-100 dark:bg-white/5 p-4 rounded-2xl border border-slate-200 dark:border-white/10">
                <div className="text-right">
                  <p className="text-[10px] font-bold text-subtext uppercase">Completion Progress</p>
                  <p className="text-xl font-black text-blue-500">{activeInternship.overallCompletion}%</p>
                </div>
                <div className="w-12 h-12 rounded-full bg-blue-500/20 border border-blue-500/40 flex items-center justify-center text-blue-400 font-bold text-xs">
                  {activeInternship.overallCompletion}%
                </div>
              </div>
            </div>

            {/* Quick Details Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10">
                <p className="text-[10px] font-bold text-subtext uppercase">Stipend</p>
                <p className="font-bold text-blue-400 mt-0.5">{activeInternship.stipend}</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10">
                <p className="text-[10px] font-bold text-subtext uppercase">Start / End Dates</p>
                <p className="font-bold text-heading mt-0.5">{activeInternship.startDate} - {activeInternship.endDate}</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10">
                <p className="text-[10px] font-bold text-subtext uppercase">Assigned Industry Mentor</p>
                <p className="font-bold text-blue-500 mt-0.5">{activeInternship.assignedMentor.name}</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10">
                <p className="text-[10px] font-bold text-subtext uppercase">Certificate Status</p>
                <p className="font-bold text-amber-400 mt-0.5">In Progress</p>
              </div>
            </div>
          </div>

          {/* Grid Layout: Tasks & Mentor Feedback vs Reports & Milestones */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

            {/* Left: Tasks & Mentor Feedback */}
            <div className="space-y-6">
              {/* Task Checklist */}
              <div className="glass-card p-6 rounded-2xl border border-slate-200 dark:border-white/10 space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-sm font-bold text-heading flex items-center gap-2">
                    <CheckSquare className="w-4 h-4 text-blue-500" /> Active Tasks Checklist
                  </h3>
                  <span className="text-xs text-subtext font-mono">
                    {tasks.filter(t => t.status === 'Completed').length} / {tasks.length} Done
                  </span>
                </div>

                <div className="space-y-2.5">
                  {tasks.map(t => (
                    <div
                      key={t.id}
                      onClick={() => toggleTaskStatus(t.id)}
                      className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                        t.status === 'Completed'
                          ? 'bg-blue-500/10 border-blue-500/20 text-subtext line-through'
                          : 'bg-slate-100 dark:bg-white/5 border-slate-200 dark:border-white/10 text-heading hover:border-blue-500/40'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div className={`w-5 h-5 rounded-md flex items-center justify-center text-xs font-bold ${
                          t.status === 'Completed' ? 'bg-emerald-500 text-white' : 'border border-slate-400 dark:border-white/20'
                        }`}>
                          {t.status === 'Completed' && '✓'}
                        </div>
                        <span className="text-xs font-semibold">{t.title}</span>
                      </div>

                      <span className="text-[10px] font-mono text-subtext">Due: {t.dueDate}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Mentor Feedback & Reviews */}
              <div className="glass-card p-6 rounded-2xl border border-slate-200 dark:border-white/10 space-y-4">
                <h3 className="text-sm font-bold text-heading flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-purple-500" /> Assigned Mentor Evaluation Feedback
                </h3>

                <div className="space-y-3">
                  {activeInternship.mentorFeedback.map((fb, i) => (
                    <div key={i} className="p-4 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 space-y-1 text-xs">
                      <div className="flex justify-between items-center font-bold text-heading">
                        <span>{fb.author} ({activeInternship.assignedMentor.role})</span>
                        <span className="text-[10px] font-mono text-subtext">{fb.date}</span>
                      </div>
                      <p className="text-subtext leading-relaxed mt-1">"{fb.text}"</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Reports Submission & Milestones */}
            <div className="space-y-6">
              {/* Reports & Document Submissions */}
              <div className="glass-card p-6 rounded-2xl border border-slate-200 dark:border-white/10 space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-sm font-bold text-heading flex items-center gap-2">
                    <FileText className="w-4 h-4 text-blue-500" /> Internship Reports & Documents
                  </h3>
                  <button
                    onClick={() => setShowUploadModal(true)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs"
                  >
                    <Plus className="w-3.5 h-3.5" /> Submit Report
                  </button>
                </div>

                <div className="space-y-2.5">
                  {reports.map((rep, i) => (
                    <div key={i} className="p-3.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-3">
                        <FileText className="w-5 h-5 text-blue-500" />
                        <div>
                          <p className="font-bold text-heading">{rep.title}</p>
                          <p className="text-[10px] text-subtext">{rep.file} • Submitted {rep.date}</p>
                        </div>
                      </div>

                      <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                        rep.status === 'Approved' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                      }`}>
                        {rep.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Milestones & Portfolio Sync */}
              <div className="glass-card p-6 rounded-2xl border border-slate-200 dark:border-white/10 space-y-4">
                <h3 className="text-sm font-bold text-heading flex items-center gap-2">
                  <Award className="w-4 h-4 text-amber-400" /> Milestone Completion Roadmap
                </h3>

                <div className="space-y-3">
                  {activeInternship.milestones.map((m, i) => (
                    <div key={i} className="flex items-center justify-between text-xs p-3 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className={`w-4 h-4 ${m.completed ? 'text-emerald-400' : 'text-slate-400'}`} />
                        <span className={`font-semibold ${m.completed ? 'text-heading' : 'text-subtext'}`}>{m.title}</span>
                      </div>
                      <span className="text-[10px] font-mono text-subtext">{m.date}</span>
                    </div>
                  ))}
                </div>

                <div className="pt-2">
                  <button
                    onClick={handleAddToPortfolio}
                    disabled={addedToPortfolio}
                    className={`w-full py-2.5 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-2 ${
                      addedToPortfolio
                        ? 'bg-blue-500/20 text-blue-400 cursor-default'
                        : 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-lg shadow-blue-500/20'
                    }`}
                  >
                    {addedToPortfolio ? <><CheckCircle2 className="w-4 h-4" /> Added to Digital Portfolio!</> : <><Award className="w-4 h-4" /> Add Active Internship to Digital Portfolio</>}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB: RECOMMENDED & APPLIED INTERNSHIPS LISTINGS */}
      {activeTab !== 'active' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 animate-fadeIn">
          {JOBS.filter(o => o.type === 'Internship').map(item => (
            <div key={item.id} className="glass-card p-5 rounded-2xl border border-slate-200 dark:border-white/10 space-y-3 flex flex-col justify-between hover:border-blue-500/30 transition-all">
              <div className="space-y-2">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">
                      {item.company}
                    </span>
                    <h3 className="text-base font-bold text-heading mt-1">{item.title}</h3>
                  </div>
                  <span className="text-xs font-bold text-blue-400 bg-blue-500/10 px-2.5 py-1 rounded-xl">
                    {item.salary}
                  </span>
                </div>

                <div className="flex flex-wrap gap-3 text-xs text-subtext pt-1">
                  <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {item.location}</span>
                  <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {item.type}</span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200 dark:border-white/10 flex justify-between items-center text-xs">
                <span className="text-subtext">Match: <strong className="text-blue-500">{item.matchScore}%</strong></span>
                <button className="px-4 py-2 rounded-xl bg-blue-600 text-white font-bold text-xs hover:bg-blue-500">
                  Apply Now
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Report Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4">
          <form onSubmit={handleUploadReport} className="glass-card max-w-md w-full p-6 rounded-2xl border border-slate-200 dark:border-white/10 space-y-4 bg-white dark:bg-[#0E1322]">
            <div className="flex justify-between items-center border-b border-slate-200 dark:border-white/10 pb-3">
              <h3 className="text-sm font-bold text-heading">Submit Internship Progress Report</h3>
              <button type="button" onClick={() => setShowUploadModal(false)} className="text-subtext hover:text-heading">✕</button>
            </div>

            <div>
              <label className="text-xs text-subtext font-medium block mb-1">Report Title</label>
              <input
                type="text"
                required
                placeholder="e.g. Monthly Deliverable Report - Month 4"
                value={newReportTitle}
                onChange={(e) => setNewReportTitle(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs text-heading"
              />
            </div>

            <div>
              <label className="text-xs text-subtext font-medium block mb-1">Attach Supporting PDF Document</label>
              <input type="file" className="text-xs text-subtext" />
            </div>

            <div className="flex gap-2 pt-2">
              <button type="button" onClick={() => setShowUploadModal(false)} className="flex-1 py-2 rounded-xl bg-slate-200 dark:bg-white/5 text-subtext text-xs font-bold">
                Cancel
              </button>
              <button type="submit" className="flex-1 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold">
                Upload Report
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
