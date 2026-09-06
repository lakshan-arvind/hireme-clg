import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Layers } from 'lucide-react';
import { INSTITUTION_APPRENTICESHIPS } from '../../../data/institutionMockData';
import { PageHeader, SearchInput, FilterSelect, StatusBadge, ProgressBar, EmptyState, LoadingState, useSimulatedLoad } from './InstitutionUI';

export default function ApprenticeshipMonitoring() {
  const { loading } = useSimulatedLoad();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');

  const filtered = useMemo(() => {
    return INSTITUTION_APPRENTICESHIPS.filter((a) => {
      const q = search.toLowerCase();
      const matchSearch = !q || a.student.toLowerCase().includes(q) || a.company.toLowerCase().includes(q);
      const matchStatus = status === 'All' || a.status === status;
      return matchSearch && matchStatus;
    });
  }, [search, status]);

  if (loading) return <LoadingState message="Loading apprenticeship records…" />;

  return (
    <div className="space-y-6 animate-fadeIn">
      <PageHeader title="Apprenticeship Monitoring" subtitle="Track structured apprenticeship programs" icon={Layers} />

      <div className="p-4 lg:p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <SearchInput value={search} onChange={setSearch} placeholder="Search student or company…" />
          <FilterSelect label="Status" value={status} onChange={setStatus} options={['All', 'Applied', 'Active', 'Completed', 'Withdrawn']} />
        </div>

        {filtered.length === 0 ? (
          <EmptyState title="No apprenticeships found" />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {filtered.map((a) => (
              <div key={a.id} className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <Link to={`/institution/students/${a.studentId}`} className="font-bold text-cyan-600 hover:underline">{a.student}</Link>
                    <p className="text-xs text-slate-500">{a.company} — {a.role}</p>
                  </div>
                  <StatusBadge status={a.status} />
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div><p className="text-slate-400">Duration</p><p className="font-medium">{a.duration}</p></div>
                  <div><p className="text-slate-400">Mentor</p><p className="font-medium">{a.mentor}</p></div>
                </div>
                <ProgressBar value={a.progress} label="Progress" />
                <p className="text-xs text-slate-500">{a.evaluation}</p>
                <StatusBadge status={a.completion} size="xs" />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
