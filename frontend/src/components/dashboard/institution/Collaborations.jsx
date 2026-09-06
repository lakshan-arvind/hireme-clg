import React, { useState } from 'react';
import { Handshake, X, Building2 } from 'lucide-react';
import { INSTITUTION_COLLABORATIONS } from '../../../data/institutionMockData';
import { PageHeader, StatusBadge, LoadingState, useSimulatedLoad } from './InstitutionUI';

export default function Collaborations() {
  const { loading } = useSimulatedLoad();
  const [selected, setSelected] = useState(null);

  if (loading) return <LoadingState message="Loading collaborations…" />;

  return (
    <div className="space-y-6 animate-fadeIn">
      <PageHeader
        title="Industry Collaborations"
        subtitle="Partner companies, MoUs, and collaborative activities"
        icon={Handshake}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {INSTITUTION_COLLABORATIONS.map((col) => (
          <button
            key={col.id}
            onClick={() => setSelected(col)}
            className="text-left p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:border-cyan-500/40 transition-all"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-3">
                <span className="text-2xl">🏢</span>
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">{col.partner}</p>
                  <p className="text-xs text-slate-500">{col.type}</p>
                </div>
              </div>
              <StatusBadge status={col.status} />
            </div>
            <p className="text-xs text-slate-500 mt-3">Since {col.since}</p>
            <div className="flex flex-wrap gap-2 mt-3">
              {Object.entries(col.activities).filter(([, v]) => v > 0).slice(0, 4).map(([key, val]) => (
                <span key={key} className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-semibold capitalize">
                  {key.replace(/([A-Z])/g, ' $1')}: {val}
                </span>
              ))}
            </div>
          </button>
        ))}
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={() => setSelected(null)}>
          <div className="w-full max-w-lg max-h-[85vh] overflow-y-auto rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <Building2 className="w-8 h-8 text-cyan-500" />
                <div>
                  <h3 className="text-lg font-black text-slate-900 dark:text-white">{selected.partner}</h3>
                  <p className="text-xs text-slate-500">{selected.type}</p>
                </div>
              </div>
              <button onClick={() => setSelected(null)} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800">
                <X className="w-5 h-5" />
              </button>
            </div>

            <StatusBadge status={selected.status} />
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-4">{selected.description}</p>
            <p className="text-xs text-slate-500 mt-2">Contact: {selected.contact}</p>

            <h4 className="text-sm font-bold text-slate-900 dark:text-white mt-6 mb-3">Collaboration Activities</h4>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Industry Projects', key: 'projects' },
                { label: 'Internships', key: 'internships' },
                { label: 'Apprenticeships', key: 'apprenticeships' },
                { label: 'Training Programs', key: 'training' },
                { label: 'Workshops', key: 'workshops' },
                { label: 'Recruitment Drives', key: 'recruitmentDrives' },
                { label: 'Faculty Collaboration', key: 'facultyCollaboration' },
              ].map(({ label, key }) => (
                <div key={key} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-center">
                  <p className="text-2xl font-black text-cyan-600">{selected.activities[key]}</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
