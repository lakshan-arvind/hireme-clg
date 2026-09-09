import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Users, ChevronRight } from 'lucide-react';
import { getInstitutionStudents } from '../../../services/institutionService';
import {
  PageHeader, SearchInput, FilterSelect, StatusBadge, EmptyState,
  LoadingState, Pagination,
} from './InstitutionUI';

const PAGE_SIZE = 6;

export default function StudentDirectory() {
  const [searchParams] = useSearchParams();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [department, setDepartment] = useState('All');
  const [year, setYear] = useState('All');
  const [readiness, setReadiness] = useState('All');
  const [assessment, setAssessment] = useState('All');
  const [internship, setInternship] = useState('All');
  const [placement, setPlacement] = useState('All');
  const [page, setPage] = useState(1);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    getInstitutionStudents()
      .then((data) => {
        if (!cancelled) setStudents(data.students || []);
      })
      .catch((err) => {
        if (!cancelled) {
          setStudents([]);
          setError(err.message || 'Failed to load students');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, []);

  const filtered = useMemo(() => {
    return students.filter((s) => {
      const q = search.toLowerCase();
      const matchSearch = !q
        || (s.name || '').toLowerCase().includes(q)
        || (s.email || '').toLowerCase().includes(q)
        || (s.rollNo || '').toLowerCase().includes(q);
      const matchDept = department === 'All' || s.department === department;
      const matchYear = year === 'All' || s.year === year;
      const matchReadiness = readiness === 'All' || s.placementReadiness === readiness;
      const matchAssessment = assessment === 'All' || s.assessmentStatus === assessment;
      const matchInternship = internship === 'All' || s.internshipStatus === internship;
      const matchPlacement = placement === 'All' || s.placementStatus === placement;
      return matchSearch && matchDept && matchYear && matchReadiness && matchAssessment && matchInternship && matchPlacement;
    });
  }, [students, search, department, year, readiness, assessment, internship, placement]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const departments = ['All', ...new Set(students.map((s) => s.department).filter(Boolean))];
  const years = ['All', ...new Set(students.map((s) => s.year).filter(Boolean))];

  if (loading) return <LoadingState message="Loading student directory…" />;

  return (
    <div className="space-y-6 animate-fadeIn">
      <PageHeader
        title="Student Directory"
        subtitle={`Monitor ${students.length} registered student${students.length !== 1 ? 's' : ''} at your institution`}
        icon={Users}
      />

      {error && (
        <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-sm">
          {error}
        </div>
      )}

      <div className="p-4 lg:p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search by name, email, or roll number…" />

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          <FilterSelect label="Department" value={department} onChange={(v) => { setDepartment(v); setPage(1); }} options={departments} />
          <FilterSelect label="Year" value={year} onChange={(v) => { setYear(v); setPage(1); }} options={years} />
          <FilterSelect label="Readiness" value={readiness} onChange={(v) => { setReadiness(v); setPage(1); }} options={['All', 'Ready', 'Nearly Ready', 'Needs Improvement', 'Not Ready']} />
          <FilterSelect label="Assessment" value={assessment} onChange={(v) => { setAssessment(v); setPage(1); }} options={['All', 'Completed', 'Partial', 'Not Started']} />
          <FilterSelect label="Internship" value={internship} onChange={(v) => { setInternship(v); setPage(1); }} options={['All', 'Active', 'Completed', 'Applied', 'Not Applied']} />
          <FilterSelect label="Placement" value={placement} onChange={(v) => { setPlacement(v); setPage(1); }} options={['All', 'Placed', 'In Pipeline', 'Not Applied']} />
        </div>

        <p className="text-xs text-slate-500">{filtered.length} student{filtered.length !== 1 ? 's' : ''} found</p>

        {filtered.length === 0 ? (
          <EmptyState
            title="No students found"
            message={students.length === 0
              ? 'Students who register and select your institution will appear here.'
              : 'No students match your filters.'}
          />
        ) : (
          <>
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-700 text-left">
                    {['Name', 'Department', 'Year', 'Skills', 'Score', 'Assessment', 'Readiness', 'Internship', 'Placement', ''].map((h) => (
                      <th key={h} className="py-3 px-2 font-bold text-slate-500 uppercase text-[10px]">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {paginated.map((s) => (
                    <tr key={s.id} className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50">
                      <td className="py-3 px-2">
                        <p className="font-bold text-slate-900 dark:text-white">{s.name}</p>
                        <p className="text-[10px] text-slate-400">{s.rollNo}</p>
                      </td>
                      <td className="py-3 px-2 text-slate-600 dark:text-slate-300">{s.department}</td>
                      <td className="py-3 px-2 text-slate-600 dark:text-slate-300">{s.year}</td>
                      <td className="py-3 px-2">
                        <div className="flex flex-wrap gap-1">
                          {(s.skills || []).slice(0, 3).map((sk) => (
                            <span key={sk} className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px]">{sk}</span>
                          ))}
                          {(s.skills || []).length > 3 && <span className="text-[10px] text-slate-400">+{s.skills.length - 3}</span>}
                        </div>
                      </td>
                      <td className="py-3 px-2 font-bold text-cyan-600">{s.skillScore}</td>
                      <td className="py-3 px-2"><StatusBadge status={s.assessmentStatus} size="xs" /></td>
                      <td className="py-3 px-2"><StatusBadge status={s.placementReadiness} size="xs" /></td>
                      <td className="py-3 px-2"><StatusBadge status={s.internshipStatus} size="xs" /></td>
                      <td className="py-3 px-2"><StatusBadge status={s.placementStatus} size="xs" /></td>
                      <td className="py-3 px-2">
                        <Link to={`/institution/students/${s.id}`} className="text-cyan-600 font-bold hover:underline flex items-center gap-0.5">
                          View <ChevronRight className="w-3 h-3" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="lg:hidden space-y-3">
              {paginated.map((s) => (
                <Link
                  key={s.id}
                  to={`/institution/students/${s.id}`}
                  className="block p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 hover:border-cyan-500/40 transition-all"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-bold text-slate-900 dark:text-white">{s.name}</p>
                      <p className="text-xs text-slate-500">{s.department} • {s.year}</p>
                    </div>
                    <span className="text-lg font-black text-cyan-600">{s.skillScore}</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    <StatusBadge status={s.placementReadiness} size="xs" />
                    <StatusBadge status={s.internshipStatus} size="xs" />
                    <StatusBadge status={s.placementStatus} size="xs" />
                  </div>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {(s.skills || []).slice(0, 4).map((sk) => (
                      <span key={sk} className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 text-[10px] border border-slate-200 dark:border-slate-700">{sk}</span>
                    ))}
                  </div>
                </Link>
              ))}
            </div>

            <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
          </>
        )}
      </div>
    </div>
  );
}
