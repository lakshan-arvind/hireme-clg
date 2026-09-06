import React from 'react';
import { BarChart3 } from 'lucide-react';
import { getPlatformStats, PLATFORM_CHARTS } from '../../../services/adminService';
import { PageHeader, BarChartPanel, ActionButton } from './AdminUI';

export default function AdminReports() {
  const stats = getPlatformStats();

  const handleExport = () => {
    const report = `HireMe Platform Report — ${new Date().toLocaleDateString()}\n\nTotal Users: ${stats.totalUsers}\nStudents: ${stats.students}\nCompanies: ${stats.companies}\nActive Opportunities: ${stats.activeOpportunities}\nApplications: ${stats.applications}\nPlacements: ${stats.placements}\nPending Verifications: ${stats.pendingVerifications}`;
    const blob = new Blob([report], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'hireme-platform-report.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Platform Reports" subtitle="Analytics and exportable compliance reports" icon={BarChart3} actions={<ActionButton label="Export Report" variant="primary" onClick={handleExport} />} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <BarChartPanel title="User Growth" data={PLATFORM_CHARTS.userGrowth} color="bg-rose-500" />
        <BarChartPanel title="Applications by Type" data={PLATFORM_CHARTS.applicationsByType} color="bg-blue-500" />
        <BarChartPanel title="Verification Queue Breakdown" data={PLATFORM_CHARTS.verificationQueue} color="bg-amber-500" />
        <BarChartPanel title="Weekly Activity" data={PLATFORM_CHARTS.activityTrend} color="bg-emerald-500" />
      </div>

      <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        <h3 className="text-sm font-bold mb-3">Platform Summary</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
          {[
            ['Total Users', stats.totalUsers], ['Students', stats.students], ['Companies', stats.companies],
            ['Institutions', stats.institutions], ['Active Opportunities', stats.activeOpportunities],
            ['Applications', stats.applications], ['Placements', stats.placements], ['Pending Verifications', stats.pendingVerifications],
          ].map(([label, value]) => (
            <div key={label} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800">
              <p className="text-xs text-slate-500">{label}</p>
              <p className="text-lg font-black text-slate-900 dark:text-white">{typeof value === 'number' ? value.toLocaleString() : value}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
