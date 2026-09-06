import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users, GraduationCap, Building2, Landmark, Briefcase, ClipboardList,
  UserCheck, BadgeCheck, Brain, Activity, TrendingUp, Plug
} from 'lucide-react';
import { getPlatformStats, PLATFORM_CHARTS } from '../../../services/adminService';
import { getIntegrationSummary } from '../../../services/integrations';
import { PageHeader, KpiCard, BarChartPanel } from './AdminUI';

export default function AdminHome() {
  const navigate = useNavigate();
  const stats = getPlatformStats();
  const integrations = getIntegrationSummary();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Platform Dashboard"
        subtitle="Overview of HireMe platform health and activity"
        icon={TrendingUp}
      />

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <KpiCard label="Total Users" value={stats.totalUsers.toLocaleString()} icon={Users} onClick={() => navigate('/admin/users')} />
        <KpiCard label="Students" value={stats.students.toLocaleString()} icon={GraduationCap} color="from-blue-500 to-cyan-600" onClick={() => navigate('/admin/users')} />
        <KpiCard label="Academicians" value={stats.academicians.toLocaleString()} icon={Users} color="from-purple-500 to-pink-600" />
        <KpiCard label="Institutions" value={stats.institutions} icon={Landmark} color="from-cyan-500 to-teal-600" onClick={() => navigate('/admin/institutions')} />
        <KpiCard label="Companies" value={stats.companies} icon={Building2} color="from-indigo-500 to-purple-600" onClick={() => navigate('/admin/industries')} />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <KpiCard label="Active Opportunities" value={stats.activeOpportunities.toLocaleString()} icon={Briefcase} color="from-emerald-500 to-green-600" onClick={() => navigate('/admin/opportunities')} />
        <KpiCard label="Applications" value={stats.applications.toLocaleString()} icon={ClipboardList} color="from-amber-500 to-orange-600" />
        <KpiCard label="Placements" value={stats.placements.toLocaleString()} icon={UserCheck} color="from-teal-500 to-cyan-600" />
        <KpiCard label="Pending Verifications" value={stats.pendingVerifications} icon={BadgeCheck} color="from-rose-500 to-red-600" onClick={() => navigate('/admin/verifications')} />
        <KpiCard label="Assessments" value={stats.assessments} icon={Brain} color="from-violet-500 to-purple-600" onClick={() => navigate('/admin/assessments')} />
      </div>

      <KpiCard label="Platform Activity (7-day)" value={stats.platformActivity.toLocaleString()} icon={Activity} color="from-slate-600 to-slate-800" />

      <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
        <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Plug className="w-4 h-4 text-indigo-500" />
          External Integration Status
        </h3>
        <p className="text-xs text-slate-500">Mock adapters active — connect real APIs via environment configuration when credentials are available.</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {integrations.map((item) => (
            <div key={item.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs">
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-slate-800 dark:text-white">{item.label}</span>
                <span className="px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 font-bold uppercase">{item.status}</span>
              </div>
              <p className="text-slate-500">{item.providers.join(' • ')}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <BarChartPanel title="User Growth (6 months)" data={PLATFORM_CHARTS.userGrowth} color="bg-rose-500" />
        <BarChartPanel title="Applications by Type" data={PLATFORM_CHARTS.applicationsByType} color="bg-blue-500" />
        <BarChartPanel title="Verification Queue" data={PLATFORM_CHARTS.verificationQueue} color="bg-amber-500" />
        <BarChartPanel title="Weekly Activity Trend" data={PLATFORM_CHARTS.activityTrend} color="bg-emerald-500" />
      </div>
    </div>
  );
}
