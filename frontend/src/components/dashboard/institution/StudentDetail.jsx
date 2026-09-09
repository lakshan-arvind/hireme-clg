import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  User, ArrowLeft, Brain, TrendingDown, Briefcase, Target, Award, ShieldCheck
} from 'lucide-react';
import { getInstitutionStudent } from '../../../services/institutionService';
import { PageHeader, StatusBadge, ProgressBar, LoadingState, EmptyState } from './InstitutionUI';

export default function StudentDetail() {
  const { id } = useParams();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    getInstitutionStudent(id)
      .then((data) => {
        if (!cancelled) setStudent(data);
      })
      .catch((err) => {
        if (!cancelled) {
          setStudent(null);
          setError(err.message || 'Failed to load student');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [id]);

  if (loading) return <LoadingState message="Loading student profile…" />;

  if (!student) {
    return (
      <div className="space-y-4">
        <Link to="/institution/students" className="inline-flex items-center gap-2 text-xs font-semibold text-cyan-600 hover:underline">
          <ArrowLeft className="w-4 h-4" /> Back to Students
        </Link>
        <EmptyState
          title="Student not found"
          message={error || 'The requested student profile does not exist or is not linked to your institution.'}
        />
      </div>
    );
  }

  const readinessDetails = student.readinessDetails || {
    resumeStatus: student.profileCompleteness > 40 ? 'Uploaded' : 'Draft',
    assessmentScore: student.skillScore,
    mockInterviews: student.assessedCount || 0,
    projectsCompleted: 0,
    certifications: 0,
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <Link to="/institution/students" className="inline-flex items-center gap-2 text-xs font-semibold text-cyan-600 hover:underline">
        <ArrowLeft className="w-4 h-4" /> Back to Students
      </Link>

      <PageHeader
        title={student.name}
        subtitle={`${student.department} • ${student.year} • ${student.rollNo}`}
        icon={User}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4">Profile Overview</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <Info label="Email" value={student.email} />
              <Info label="College" value={student.college || '—'} />
              <Info label="Degree" value={student.degree || '—'} />
              <Info label="CGPA" value={student.cgpa || '—'} />
              <Info label="Applications" value={String(student.applicationsCount || 0)} />
              <Info label="Assessments" value={String(student.assessedCount || 0)} />
            </div>
          </div>

          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <Brain className="w-4 h-4 text-cyan-500" /> Skills
            </h3>
            <div className="flex flex-wrap gap-2">
              {(student.skills || []).length > 0 ? student.skills.map((sk) => (
                <span key={sk} className="px-3 py-1.5 rounded-xl bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 text-xs font-semibold border border-cyan-500/20">
                  {sk}
                </span>
              )) : (
                <p className="text-sm text-slate-500">No skills listed yet.</p>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="p-6 rounded-3xl bg-gradient-to-br from-cyan-600 to-blue-700 text-white">
            <p className="text-xs uppercase tracking-wider opacity-80">Skill Score</p>
            <p className="text-5xl font-black mt-2">{student.skillScore}</p>
            <StatusBadge status={student.placementReadiness} size="sm" className="mt-3" />
          </div>

          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Placement Status</h3>
            <StatusRow icon={Target} label="Readiness" status={student.placementReadiness} />
            <StatusRow icon={ShieldCheck} label="Assessment" status={student.assessmentStatus} />
            <StatusRow icon={Briefcase} label="Placement" status={student.placementStatus} />
            <StatusRow icon={TrendingDown} label="Internship" status={student.internshipStatus} />
          </div>

          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-500" /> Readiness Details
            </h3>
            <div className="space-y-3">
              <ProgressBar label="Profile Completeness" value={student.profileCompleteness || 0} />
              <Info label="Resume" value={readinessDetails.resumeStatus} />
              <Info label="Mock Interviews" value={String(readinessDetails.mockInterviews)} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Info({ label, value }) {
  return (
    <div>
      <p className="text-[10px] uppercase tracking-wider text-slate-400">{label}</p>
      <p className="font-semibold text-slate-900 dark:text-white mt-0.5">{value}</p>
    </div>
  );
}

function StatusRow({ icon: Icon, label, status }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
        <Icon className="w-4 h-4 text-slate-400" />
        {label}
      </div>
      <StatusBadge status={status} size="xs" />
    </div>
  );
}
