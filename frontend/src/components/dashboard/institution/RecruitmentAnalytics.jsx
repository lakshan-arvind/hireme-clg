import React, { useState, useEffect } from 'react';
import { Briefcase, Users, UserCheck, TrendingUp } from 'lucide-react';
import { RECRUITMENT_FUNNEL } from '../../../data/institutionMockData';
import { getRecruitmentAnalytics, getInstitutionOpportunities, getInstitutionApplications } from '../../../services/institutionService';
import { isMockMode } from '../../../services/apiClient';
import { PageHeader, BarChartPanel, LoadingState, useSimulatedLoad } from './InstitutionUI';

export default function RecruitmentAnalytics() {
  const { loading: simLoading } = useSimulatedLoad();
  const [funnel, setFunnel] = useState(RECRUITMENT_FUNNEL);
  const [openings, setOpenings] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(!isMockMode());

  useEffect(() => {
    if (isMockMode()) return;
    (async () => {
      try {
        const [analytics, opps, apps] = await Promise.all([
          getRecruitmentAnalytics(),
          getInstitutionOpportunities(),
          getInstitutionApplications(),
        ]);
        setFunnel({
          totalApplications: analytics.totalApplications,
          shortlisted: analytics.shortlisted,
          interviews: analytics.interviews,
          selected: analytics.selected,
          placed: analytics.placed,
          stages: analytics.stages,
          companies: analytics.companies,
          conversionRates: analytics.conversionRates,
        });
        setOpenings(opps.opportunities || []);
        setApplications(apps.applications || []);
      } catch {
        // keep defaults
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (simLoading || loading) return <LoadingState message="Loading recruitment analytics…" />;

  const funnelData = Object.entries(funnel.stages || {}).map(([stage, count]) => ({
    label: stage,
    count,
    suffix: ' candidates',
  }));

  const maxFunnel = Math.max(...Object.values(funnel.stages || { Applied: 1 }), 1);

  return (
    <div className="space-y-6 animate-fadeIn">
      <PageHeader
        title="Recruitment Analytics & Job Tracking"
        subtitle="View industry job openings and track your students' application status"
        icon={UserCheck}
      />

      {/* Job Openings from Companies */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <h2 className="text-base font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
          <Briefcase className="w-5 h-5 text-cyan-500" /> Active Job Openings ({openings.length})
        </h2>
        {openings.length === 0 ? (
          <p className="text-xs text-slate-500">No active job postings yet. Companies can post via the Industry Recruitment Portal.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {openings.map((job) => (
              <div key={job.id} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">{job.title}</h3>
                <p className="text-xs text-slate-500 mt-1">{job.company} • {job.location} ({job.work_mode})</p>
                <div className="flex flex-wrap gap-1 mt-2">
                  {(job.required_skills || []).slice(0, 4).map((s) => (
                    <span key={s} className="text-[10px] px-2 py-0.5 rounded bg-cyan-100 dark:bg-cyan-900/40 text-cyan-700 dark:text-cyan-400">{s}</span>
                  ))}
                </div>
                <p className="text-[10px] text-slate-400 mt-2">{job.applicants_count || 0} applicants • Deadline: {job.deadline || 'Open'}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Student Applications Tracking */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <h2 className="text-base font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
          <Users className="w-5 h-5 text-indigo-500" /> Student Applications ({applications.length})
        </h2>
        {applications.length === 0 ? (
          <p className="text-xs text-slate-500">No student applications tracked yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500">
                  <th className="py-2 px-3 text-left">Student</th>
                  <th className="py-2 px-3 text-left">Company</th>
                  <th className="py-2 px-3 text-left">Role</th>
                  <th className="py-2 px-3 text-center">AI Score</th>
                  <th className="py-2 px-3 text-center">Status</th>
                </tr>
              </thead>
              <tbody>
                {applications.map((app) => (
                  <tr key={app.id} className="border-b border-slate-100 dark:border-slate-800">
                    <td className="py-2.5 px-3 font-semibold">{app.student_name}</td>
                    <td className="py-2.5 px-3">{app.company}</td>
                    <td className="py-2.5 px-3">{app.job_title}</td>
                    <td className="py-2.5 px-3 text-center font-bold text-emerald-600">{app.overall_score}%</td>
                    <td className="py-2.5 px-3 text-center">
                      <span className="px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-400 font-bold">{app.stage}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {[
          { label: 'Total Applications', value: funnel.totalApplications },
          { label: 'Shortlisted', value: funnel.shortlisted },
          { label: 'Interviews', value: funnel.interviews },
          { label: 'Selected', value: funnel.selected },
          { label: 'Placed', value: funnel.placed },
          { label: 'Companies', value: (funnel.companies || []).length },
        ].map((kpi) => (
          <div key={kpi.label} className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center">
            <p className="text-2xl font-black text-cyan-600">{kpi.value}</p>
            <p className="text-[10px] text-slate-500 mt-1">{kpi.label}</p>
          </div>
        ))}
      </div>

      {/* Funnel Visualization */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <h2 className="text-base font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-cyan-500" /> Recruitment Funnel
        </h2>
        <div className="flex flex-col items-center gap-2">
          {['Applied', 'Screening', 'Shortlisted', 'Interview', 'Selected', 'Placed'].map((stage, idx) => {
            const count = (funnel.stages || {})[stage] || 0;
            const width = Math.max(30, (count / maxFunnel) * 100);
            return (
              <div key={stage} className="w-full flex items-center gap-3">
                <span className="w-24 text-xs font-bold text-slate-600 dark:text-slate-400 text-right shrink-0">{stage}</span>
                <div className="flex-1 flex justify-center">
                  <div
                    className="h-10 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-600 flex items-center justify-center text-white text-xs font-bold transition-all"
                    style={{ width: `${width}%`, minWidth: '80px' }}
                  >
                    {count}
                  </div>
                </div>
                {idx < 5 && <span className="text-slate-300 hidden md:block">→</span>}
              </div>
            );
          })}
        </div>
      </div>

      <BarChartPanel title="Stage Distribution" subtitle="Candidates at each recruitment stage" data={funnelData} valueKey="count" labelKey="label" maxValue={maxFunnel} />

      {(funnel.companies || []).length > 0 && (
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-3">Participating Companies</h2>
          <div className="flex flex-wrap gap-2">
            {funnel.companies.map((c) => (
              <span key={c} className="px-3 py-1.5 rounded-xl bg-cyan-50 dark:bg-cyan-950/40 border border-cyan-200 dark:border-cyan-800 text-xs font-semibold text-cyan-700 dark:text-cyan-400">{c}</span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
