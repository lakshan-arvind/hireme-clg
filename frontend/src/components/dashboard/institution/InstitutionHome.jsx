import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Users, Target, Briefcase, Award, TrendingUp, Sparkles, ArrowUpRight,
  Landmark, GraduationCap, BarChart3
} from 'lucide-react';
import {
  INSTITUTION_STATS, DASHBOARD_CHARTS, INSTITUTION_NOTIFICATIONS
} from '../../../data/institutionMockData';
import { useAuth } from '../../../context/AuthContext';
import { getInstitutionProfile } from '../../../utils/institutionProfile';
import { KpiCard, BarChartPanel } from './InstitutionUI';

export default function InstitutionHome() {
  const { user } = useAuth();
  const institutionProfile = useMemo(() => getInstitutionProfile(user), [user]);
  const studentKpis = [
    { label: 'Total Students', value: INSTITUTION_STATS.totalStudents, icon: Users, color: 'from-cyan-500 to-teal-600' },
    { label: 'Active Students', value: INSTITUTION_STATS.activeStudents, icon: Users, color: 'from-blue-500 to-indigo-600' },
    { label: 'Assessed Students', value: INSTITUTION_STATS.assessedStudents, icon: BarChart3, color: 'from-purple-500 to-pink-600' },
    { label: 'Complete Profiles', value: INSTITUTION_STATS.completeProfiles, icon: GraduationCap, color: 'from-emerald-500 to-teal-600' },
  ];

  const readinessKpis = [
    { label: 'Average Skill Score', value: INSTITUTION_STATS.averageSkillScore, icon: BarChart3, color: 'from-indigo-500 to-purple-600' },
    { label: 'Placement Ready', value: INSTITUTION_STATS.placementReady, icon: Target, color: 'from-emerald-500 to-teal-600' },
    { label: 'Nearly Ready', value: INSTITUTION_STATS.nearlyReady, icon: Target, color: 'from-blue-500 to-cyan-600' },
    { label: 'Needs Improvement', value: INSTITUTION_STATS.needsImprovement, icon: Target, color: 'from-amber-500 to-orange-600' },
    { label: 'Not Ready', value: INSTITUTION_STATS.notReady, icon: Target, color: 'from-rose-500 to-red-600' },
  ];

  const opportunityKpis = [
    { label: 'Active Internships', value: INSTITUTION_STATS.activeInternships, icon: Briefcase, color: 'from-cyan-500 to-blue-600' },
    { label: 'Active Apprenticeships', value: INSTITUTION_STATS.activeApprenticeships, icon: Briefcase, color: 'from-violet-500 to-purple-600' },
    { label: 'Active Projects', value: INSTITUTION_STATS.activeProjects, icon: Sparkles, color: 'from-amber-500 to-orange-600' },
    { label: 'Students Engaged', value: INSTITUTION_STATS.studentsEngaged, icon: Users, color: 'from-emerald-500 to-green-600' },
  ];

  const placementKpis = [
    { label: 'Students Placed', value: INSTITUTION_STATS.studentsPlaced, icon: Award, color: 'from-emerald-500 to-teal-600' },
    { label: 'Placement Rate', value: INSTITUTION_STATS.placementRate, icon: TrendingUp, color: 'from-blue-500 to-indigo-600' },
    { label: 'Participating Companies', value: INSTITUTION_STATS.participatingCompanies, icon: Landmark, color: 'from-purple-500 to-pink-600' },
    { label: 'Active Recruitment Drives', value: INSTITUTION_STATS.activeRecruitmentDrives, icon: Briefcase, color: 'from-cyan-500 to-teal-600' },
  ];

  const skillChartData = DASHBOARD_CHARTS.skillDistribution.map((s) => ({
    label: s.skill,
    count: s.proficiency,
    suffix: '% avg',
  }));

  const readinessChartData = DASHBOARD_CHARTS.placementReadiness.map((r) => ({
    label: r.category,
    count: r.count,
  }));

  const trendChartData = DASHBOARD_CHARTS.placementTrends.map((t) => ({
    label: t.period,
    count: t.placed,
    suffix: ' placed',
  }));

  const participationData = DASHBOARD_CHARTS.participationStatus.map((p) => ({
    label: p.status,
    count: p.count,
  }));

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-cyan-950 to-teal-950 p-8 text-white border border-cyan-500/20 shadow-xl">
        <div className="absolute right-0 top-0 -mr-16 -mt-16 w-96 h-96 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <span className="text-4xl p-3.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10">{institutionProfile.logo}</span>
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/20 border border-cyan-400/30 text-cyan-300 text-xs font-semibold uppercase tracking-wider">
                <Landmark className="w-3.5 h-3.5" /> Institution Portal
              </div>
              <h1 className="text-2xl lg:text-3xl font-extrabold tracking-tight mt-2">{institutionProfile.name}</h1>
              <p className="text-slate-300 text-xs mt-1">
                {institutionProfile.placementOfficer && `${institutionProfile.placementOfficer} • `}
                {institutionProfile.type}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/institution/students" className="px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-sm transition-all shadow-lg shadow-cyan-600/30 flex items-center gap-2">
              <Users className="w-4 h-4" /> View Students
            </Link>
            <Link to="/institution/reports" className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm transition-all border border-white/10 flex items-center gap-2">
              <BarChart3 className="w-4 h-4" /> Generate Reports
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Sections */}
      {[
        { title: 'Student KPIs', kpis: studentKpis },
        { title: 'Skill & Readiness KPIs', kpis: readinessKpis },
        { title: 'Opportunity KPIs', kpis: opportunityKpis },
        { title: 'Placement KPIs', kpis: placementKpis },
      ].map((section) => (
        <div key={section.title}>
          <h2 className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">{section.title}</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {section.kpis.map((kpi) => (
              <KpiCard key={kpi.label} {...kpi} />
            ))}
          </div>
        </div>
      ))}

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <BarChartPanel title="Skill Distribution" subtitle="Major skills and average student proficiency" data={skillChartData} valueKey="count" labelKey="label" />
        <BarChartPanel title="Placement Readiness" subtitle="Students by readiness category" data={readinessChartData} valueKey="count" labelKey="label" maxValue={INSTITUTION_STATS.totalStudents} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <BarChartPanel title="Placement Trends" subtitle="Monthly placement outcomes in 2026" data={trendChartData} valueKey="count" labelKey="label" />
        <BarChartPanel title="Internship & Apprenticeship Participation" subtitle="Participation by status" data={participationData} valueKey="count" labelKey="label" />
      </div>

      {/* Recent Notifications */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Recent Activity</h2>
          <Link to="/institution/notifications" className="text-xs font-semibold text-cyan-600 hover:underline flex items-center gap-1">
            View All <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="space-y-2">
          {INSTITUTION_NOTIFICATIONS.slice(0, 4).map((n) => (
            <div key={n.id} className={`p-3 rounded-xl border text-xs ${n.unread ? 'bg-cyan-50/50 dark:bg-cyan-950/20 border-cyan-200 dark:border-cyan-800/40' : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700'}`}>
              <p className="font-bold text-slate-900 dark:text-white">{n.title}</p>
              <p className="text-slate-500 dark:text-slate-400 mt-0.5">{n.message}</p>
            </div>
          ))}
        </div>
      </div>

      <p className="text-[10px] text-slate-400 text-center italic">
        Placement readiness scores are indicators only and do not guarantee employment.
      </p>
    </div>
  );
}
