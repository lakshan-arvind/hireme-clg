import React, { useMemo, useState } from 'react';
import { FolderGit2 } from 'lucide-react';
import { INSTITUTION_PROJECTS } from '../../../data/institutionMockData';
import { PageHeader, SearchInput, FilterSelect, StatusBadge, ProgressBar, EmptyState, LoadingState, useSimulatedLoad } from './InstitutionUI';

export default function ProjectMonitoring() {
  const { loading } = useSimulatedLoad();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');

  const filtered = useMemo(() => {
    return INSTITUTION_PROJECTS.filter((p) => {
      const q = search.toLowerCase();
      const matchSearch = !q || p.project.toLowerCase().includes(q) || p.company.toLowerCase().includes(q) || p.students.some((s) => s.toLowerCase().includes(q));
      const matchStatus = status === 'All' || p.status === status;
      return matchSearch && matchStatus;
    });
  }, [search, status]);

  if (loading) return <LoadingState message="Loading industry projects…" />;

  return (
    <div className="space-y-6 animate-fadeIn">
      <PageHeader title="Industry Project Monitoring" subtitle="Live industry projects with faculty mentorship" icon={FolderGit2} />

      <div className="p-4 lg:p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <SearchInput value={search} onChange={setSearch} placeholder="Search project, company, student…" />
          <FilterSelect label="Status" value={status} onChange={setStatus} options={['All', 'Applied', 'Selected', 'Assigned', 'In Progress', 'Submitted', 'Evaluated', 'Completed']} />
        </div>

        {filtered.length === 0 ? (
          <EmptyState title="No projects found" />
        ) : (
          <>
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-700 text-left">
                    {['Project', 'Company', 'Students', 'Faculty Mentor', 'Start', 'Deadline', 'Progress', 'Status', 'Submission', 'Evaluation'].map((h) => (
                      <th key={h} className="py-2 px-2 font-bold text-slate-500 uppercase text-[10px]">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((p) => (
                    <tr key={p.id} className="border-b border-slate-100 dark:border-slate-800">
                      <td className="py-2.5 px-2 font-bold">{p.project}</td>
                      <td className="py-2.5 px-2">{p.company}</td>
                      <td className="py-2.5 px-2">{p.students.join(', ')}</td>
                      <td className="py-2.5 px-2 text-slate-500">{p.facultyMentor}</td>
                      <td className="py-2.5 px-2">{p.startDate}</td>
                      <td className="py-2.5 px-2">{p.deadline}</td>
                      <td className="py-2.5 px-2 w-20"><ProgressBar value={p.progress} label="" /></td>
                      <td className="py-2.5 px-2"><StatusBadge status={p.status} size="xs" /></td>
                      <td className="py-2.5 px-2 text-slate-500">{p.submission}</td>
                      <td className="py-2.5 px-2 text-slate-500">{p.evaluation}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="lg:hidden space-y-3">
              {filtered.map((p) => (
                <div key={p.id} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                  <div className="flex justify-between items-start">
                    <p className="font-bold text-slate-900 dark:text-white">{p.project}</p>
                    <StatusBadge status={p.status} size="xs" />
                  </div>
                  <p className="text-xs text-slate-500 mt-1">{p.company} • {p.students.join(', ')}</p>
                  <ProgressBar value={p.progress} label="Progress" />
                  <p className="text-[10px] text-slate-400 mt-2">Deadline: {p.deadline}</p>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
