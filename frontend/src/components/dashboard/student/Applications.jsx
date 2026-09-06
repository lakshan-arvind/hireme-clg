import React, { useState, useMemo } from 'react';
import {
  ClipboardList, ChevronRight, Clock, ArrowRight, Eye, Filter
} from 'lucide-react';
import {
  getApplications, getApplicationTabs, filterApplications, getNotifications
} from '../../../services/activityService';
import ApplicationDetailModal from './ApplicationDetailModal';

const STATUS_STYLES = {
  Applied: 'bg-blue-500/15 text-blue-500 border-blue-500/20',
  'Under Review': 'bg-slate-500/15 text-slate-500 border-slate-500/20',
  Shortlisted: 'bg-amber-500/15 text-amber-600 border-amber-500/20',
  Interview: 'bg-purple-500/15 text-purple-500 border-purple-500/20',
  Selected: 'bg-emerald-500/15 text-emerald-500 border-emerald-500/20',
  Placed: 'bg-emerald-500/15 text-emerald-600 border-emerald-500/20',
  Completed: 'bg-cyan-500/15 text-cyan-500 border-cyan-500/20',
  Rejected: 'bg-red-500/15 text-red-500 border-red-500/20',
  Withdrawn: 'bg-slate-500/15 text-slate-400 border-slate-500/20',
};

export default function Applications({ setCurrentPage }) {
  const [activeTab, setActiveTab] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedApp, setSelectedApp] = useState(null);
  const applications = useMemo(() => getApplications(), []);
  const notifications = useMemo(() => getNotifications('student'), []);
  const tabs = getApplicationTabs();

  const filtered = useMemo(() => {
    let apps = filterApplications(applications, activeTab);
    if (statusFilter !== 'All') apps = apps.filter((a) => a.status === statusFilter);
    return apps;
  }, [applications, activeTab, statusFilter]);

  const statusCounts = applications.reduce((acc, a) => {
    acc[a.status] = (acc[a.status] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h2 className="text-xl font-extrabold text-heading flex items-center gap-2">
          <ClipboardList className="w-6 h-6 text-blue-500" /> Application Center
        </h2>
        <p className="text-subtext text-sm">{applications.length} total applications across all opportunity types</p>
      </div>

      {/* Type Tabs */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 custom-scrollbar">
        {tabs.map((tab) => {
          const count = tab === 'All' ? applications.length : filterApplications(applications, tab).length;
          return (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${activeTab === tab ? 'bg-blue-600 text-white shadow-md' : 'glass-panel border border-slate-200 dark:border-white/10 text-subtext hover:text-heading'}`}
            >
              {tab} ({count})
            </button>
          );
        })}
      </div>

      {/* Status pipeline summary */}
      <div className="glass-panel rounded-2xl p-4 border border-slate-200 dark:border-white/8">
        <div className="flex items-center gap-2 mb-3">
          <Filter className="w-4 h-4 text-subtext" />
          <p className="text-xs font-bold text-subtext uppercase">Filter by Status</p>
        </div>
        <div className="flex gap-1.5 flex-wrap">
          {['All', 'Applied', 'Under Review', 'Shortlisted', 'Interview', 'Selected', 'Rejected'].map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all ${statusFilter === s ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-white/5 text-subtext'}`}
            >
              {s} {s !== 'All' && `(${statusCounts[s] || 0})`}
            </button>
          ))}
        </div>
      </div>

      {/* Application list */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="text-center py-12 text-subtext text-sm">No applications match the selected filters.</div>
        ) : filtered.map((app) => (
          <div key={app.id} className="glass-panel rounded-2xl p-4 border border-slate-200 dark:border-white/8 hover:border-blue-500/30 transition-all">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-white/10 flex items-center justify-center text-2xl shrink-0">{app.logo}</div>
              <div className="flex-1 min-w-0">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                  <div>
                    <p className="font-bold text-heading text-sm">{app.jobTitle}</p>
                    <p className="text-subtext text-xs">{app.company} • {app.opportunityType || app.type}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {app.matchScore && <span className="text-[10px] font-bold text-blue-500">{app.matchScore}%</span>}
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${STATUS_STYLES[app.status] || STATUS_STYLES.Applied}`}>{app.status}</span>
                  </div>
                </div>
                <div className="mt-2 flex flex-wrap gap-2 text-[10px] text-subtext">
                  <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> Applied {app.appliedDate}</span>
                  <span>{app.location}</span>
                  <span>{app.workMode}</span>
                </div>
                {app.skills?.slice(0, 4).map((s) => (
                  <span key={s} className="inline-block mr-1 mt-1.5 px-1.5 py-0.5 rounded bg-slate-100 dark:bg-white/5 text-[10px]">{s}</span>
                ))}
                {app.nextAction && (
                  <div className="mt-2 p-2 rounded-lg bg-blue-500/8 border border-blue-500/15 flex items-start gap-2">
                    <ArrowRight className="w-3 h-3 text-blue-500 mt-0.5 shrink-0" />
                    <span className="text-[11px] font-semibold text-blue-500">{app.nextAction}</span>
                  </div>
                )}
                <button
                  onClick={() => setSelectedApp(app)}
                  className="mt-3 flex items-center gap-1 text-xs font-bold text-blue-500 hover:underline"
                >
                  <Eye className="w-3.5 h-3.5" /> View Details & Timeline
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <button onClick={() => setCurrentPage('search')} className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-bold text-sm flex items-center justify-center gap-2">
        Search More Opportunities <ChevronRight className="w-4 h-4" />
      </button>

      {selectedApp && (
        <ApplicationDetailModal
          application={selectedApp}
          notifications={notifications}
          onClose={() => setSelectedApp(null)}
        />
      )}
    </div>
  );
}
