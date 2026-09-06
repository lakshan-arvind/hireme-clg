import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase } from 'lucide-react';
import { INSTITUTION_INTERNSHIPS } from '../../../data/institutionMockData';
import { PageHeader, SearchInput, FilterSelect, StatusBadge, ProgressBar, EmptyState, LoadingState, useSimulatedLoad } from './InstitutionUI';

export default function InternshipMonitoring() {
  const { loading } = useSimulatedLoad();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');
  const [company, setCompany] = useState('All');

  const companies = ['All', ...new Set(INSTITUTION_INTERNSHIPS.map((i) => i.company))];

  const filtered = useMemo(() => {
    return INSTITUTION_INTERNSHIPS.filter((i) => {
      const q = search.toLowerCase();
      const matchSearch = !q || i.student.toLowerCase().includes(q) || i.company.toLowerCase().includes(q) || i.role.toLowerCase().includes(q);
      const matchStatus = status === 'All' || i.status === status;
      const matchCompany = company === 'All' || i.company === company;
      return matchSearch && matchStatus && matchCompany;
    });
  }, [search, status, company]);

  if (loading) return <LoadingState message="Loading internship records…" />;

  return (
    <div className="space-y-6 animate-fadeIn">
      <PageHeader title="Internship Monitoring" subtitle="Track student internships across partner companies" icon={Briefcase} />

      <div className="p-4 lg:p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <SearchInput value={search} onChange={setSearch} placeholder="Search student, company, role…" />
          <FilterSelect label="Status" value={status} onChange={setStatus} options={['All', 'Applied', 'Selected', 'Active', 'Completed', 'Withdrawn']} />
          <FilterSelect label="Company" value={company} onChange={setCompany} options={companies} />
        </div>

        {filtered.length === 0 ? (
          <EmptyState title="No internships found" />
        ) : (
          <>
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-700 text-left">
                    {['Student', 'Company', 'Role', 'Start', 'End', 'Status', 'Mentor', 'Progress', 'Evaluation', 'Completion'].map((h) => (
                      <th key={h} className="py-2 px-2 font-bold text-slate-500 uppercase text-[10px]">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((i) => (
                    <tr key={i.id} className="border-b border-slate-100 dark:border-slate-800">
                      <td className="py-2.5 px-2">
                        <Link to={`/institution/students/${i.studentId}`} className="font-bold text-cyan-600 hover:underline">{i.student}</Link>
                      </td>
                      <td className="py-2.5 px-2">{i.company}</td>
                      <td className="py-2.5 px-2">{i.role}</td>
                      <td className="py-2.5 px-2">{i.startDate}</td>
                      <td className="py-2.5 px-2">{i.endDate}</td>
                      <td className="py-2.5 px-2"><StatusBadge status={i.status} size="xs" /></td>
                      <td className="py-2.5 px-2 text-slate-500">{i.mentor}</td>
                      <td className="py-2.5 px-2 w-24"><ProgressBar value={i.progress} label="" /></td>
                      <td className="py-2.5 px-2 text-slate-500 max-w-[120px] truncate">{i.evaluation}</td>
                      <td className="py-2.5 px-2"><StatusBadge status={i.completion} size="xs" /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="lg:hidden space-y-3">
              {filtered.map((i) => (
                <div key={i.id} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                  <div className="flex justify-between items-start">
                    <div>
                      <Link to={`/institution/students/${i.studentId}`} className="font-bold text-cyan-600">{i.student}</Link>
                      <p className="text-xs text-slate-500">{i.company} — {i.role}</p>
                    </div>
                    <StatusBadge status={i.status} size="xs" />
                  </div>
                  <p className="text-[10px] text-slate-400 mt-2">{i.startDate} → {i.endDate}</p>
                  <div className="mt-2"><ProgressBar value={i.progress} label="Progress" /></div>
                  <p className="text-xs text-slate-500 mt-2">{i.evaluation}</p>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
