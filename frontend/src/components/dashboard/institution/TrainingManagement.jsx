import React, { useState } from 'react';
import { GraduationCap, Plus } from 'lucide-react';
import { TRAINING_PROGRAMS } from '../../../data/institutionMockData';
import { PageHeader, StatusBadge, ProgressBar, LoadingState, EmptyState, useSimulatedLoad } from './InstitutionUI';

export default function TrainingManagement() {
  const { loading } = useSimulatedLoad();
  const [filter, setFilter] = useState('All');
  const [showCreate, setShowCreate] = useState(false);
  const [newTraining, setNewTraining] = useState({ name: '', skills: '', provider: '' });

  const filtered = TRAINING_PROGRAMS.filter((t) => {
    if (filter === 'All') return true;
    if (filter === 'Recommended') return t.type === 'Recommended';
    if (filter === 'Active') return t.status === 'Active';
    if (filter === 'Upcoming') return t.status === 'Upcoming';
    if (filter === 'Completed') return t.status === 'Completed';
    return true;
  });

  if (loading) return <LoadingState message="Loading training programs…" />;

  return (
    <div className="space-y-6 animate-fadeIn">
      <PageHeader
        title="Training & Development"
        subtitle="Recommended, active, upcoming, and completed training programs"
        icon={GraduationCap}
        actions={
          <button
            onClick={() => setShowCreate(!showCreate)}
            className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Assign Training
          </button>
        }
      />

      {showCreate && (
        <div className="p-4 rounded-2xl bg-cyan-50 dark:bg-cyan-950/30 border border-cyan-200 dark:border-cyan-800 space-y-3">
          <p className="text-xs font-bold text-cyan-700 dark:text-cyan-400">Demo: Create Training Assignment</p>
          <input placeholder="Training name" value={newTraining.name} onChange={(e) => setNewTraining({ ...newTraining, name: e.target.value })} className="w-full px-3 py-2 rounded-xl border text-xs bg-white dark:bg-slate-900" />
          <input placeholder="Skills covered" value={newTraining.skills} onChange={(e) => setNewTraining({ ...newTraining, skills: e.target.value })} className="w-full px-3 py-2 rounded-xl border text-xs bg-white dark:bg-slate-900" />
          <input placeholder="Provider" value={newTraining.provider} onChange={(e) => setNewTraining({ ...newTraining, provider: e.target.value })} className="w-full px-3 py-2 rounded-xl border text-xs bg-white dark:bg-slate-900" />
          <button onClick={() => { setShowCreate(false); setNewTraining({ name: '', skills: '', provider: '' }); }} className="px-4 py-2 rounded-xl bg-cyan-600 text-white text-xs font-bold">Save (Demo)</button>
        </div>
      )}

      <div className="flex gap-2 flex-wrap">
        {['All', 'Recommended', 'Active', 'Upcoming', 'Completed'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              filter === f ? 'bg-cyan-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState title="No training programs" message="No programs match the selected filter." />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filtered.map((t) => (
            <div key={t.id} className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
              <div className="flex justify-between items-start gap-2">
                <h3 className="font-bold text-slate-900 dark:text-white">{t.name}</h3>
                <StatusBadge status={t.status} />
              </div>
              <div className="flex flex-wrap gap-1">
                {t.skills.map((s) => (
                  <span key={s} className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-[10px] font-semibold">{s}</span>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div><p className="text-slate-400">Provider</p><p className="font-medium">{t.provider}</p></div>
                <div><p className="text-slate-400">Duration</p><p className="font-medium">{t.duration}</p></div>
                <div><p className="text-slate-400">Schedule</p><p className="font-medium">{t.schedule}</p></div>
                <div><p className="text-slate-400">Capacity</p><p className="font-medium">{t.targetStudents}/{t.capacity}</p></div>
              </div>
              {t.completionRate && (
                <div>
                  <ProgressBar value={parseInt(t.completionRate)} label={`Completion: ${t.completionRate}`} />
                  {t.avgImprovement && <p className="text-xs text-emerald-600 mt-1">Avg improvement: {t.avgImprovement}</p>}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
