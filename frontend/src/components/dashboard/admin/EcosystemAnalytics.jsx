import React, { useMemo } from 'react';
import { BarChart3, TrendingUp, Users, Building2, Landmark, Shield } from 'lucide-react';
import { getFullEcosystemSnapshot } from '../../../services/ecosystemAnalyticsService';
import { PageHeader, KpiCard, BarChartPanel } from './AdminUI';

export default function EcosystemAnalytics() {
  const data = useMemo(() => getFullEcosystemSnapshot(), []);
  const { overview, skillTrends, institution, industry, policy, recruitment } = data;

  return (
    <div className="space-y-6">
      <PageHeader title="Ecosystem Analytics" subtitle="Platform-wide aggregated analytics — no PII exposed" icon={BarChart3} />

      <div className="p-4 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-start gap-3">
        <Shield className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
        <p className="text-xs text-blue-700 dark:text-blue-400">{policy.piiNotice}</p>
      </div>

      {/* Overview KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4">
        <KpiCard label="Total Users" value={overview.users.toLocaleString()} icon={Users} />
        <KpiCard label="Students" value={overview.students.toLocaleString()} icon={Users} color="from-blue-500 to-cyan-600" />
        <KpiCard label="Opportunities" value={overview.opportunities} icon={TrendingUp} color="from-emerald-500 to-green-600" />
        <KpiCard label="Applications" value={overview.applications.toLocaleString()} icon={BarChart3} color="from-amber-500 to-orange-600" />
        <KpiCard label="Placements" value={overview.placements.toLocaleString()} icon={TrendingUp} color="from-teal-500 to-cyan-600" />
        <KpiCard label="Active Applications" value={overview.activeApplications} icon={BarChart3} color="from-purple-500 to-pink-600" />
      </div>

      {/* Skill Trends */}
      <h3 className="text-sm font-black text-slate-900 dark:text-white">Skill Trend Analytics</h3>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <BarChartPanel title="Most Demanded Skills" data={skillTrends.mostDemanded.map((d) => ({ label: d.skill, value: d.demand }))} color="bg-rose-500" />
        <BarChartPanel title="Growing Skills" data={skillTrends.growing.map((g) => ({ label: g.skill, value: g.demand }))} color="bg-emerald-500" />
        <BarChartPanel title="Declining Skills" data={skillTrends.declining.map((d) => ({ label: d.skill, value: d.demand }))} color="bg-slate-500" />
        <BarChartPanel title="Institution Avg Proficiency" data={skillTrends.institutionAvgProficiency.map((s) => ({ label: s.skill, value: s.avg }))} color="bg-blue-500" />
      </div>

      {/* Institution Analytics */}
      <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2"><Landmark className="w-4 h-4 text-cyan-500" /> Institution Performance</h3>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <KpiCard label="Total Students" value={institution.totalStudents} icon={Users} color="from-cyan-500 to-teal-600" />
        <KpiCard label="Avg Skill Score" value={institution.avgSkillScore} icon={TrendingUp} color="from-blue-500 to-indigo-600" />
        <KpiCard label="Placement Ready" value={institution.placementReady} icon={TrendingUp} color="from-emerald-500 to-green-600" />
        <KpiCard label="Placement Rate" value={institution.placementRate} icon={BarChart3} color="from-purple-500 to-pink-600" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <BarChartPanel title="Common Skill Gaps" data={institution.commonGaps.map((g) => ({ label: g.skill, value: g.affected }))} color="bg-amber-500" />
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <h4 className="text-sm font-bold mb-3">Participation</h4>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-slate-500">Internships</span><span className="font-bold">{institution.internshipParticipation}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Apprenticeships</span><span className="font-bold">{institution.apprenticeshipParticipation}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Projects</span><span className="font-bold">{institution.projectParticipation}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Placed</span><span className="font-bold text-emerald-600">{institution.placementOutcomes.placed}</span></div>
          </div>
        </div>
      </div>

      {/* Industry Analytics */}
      <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2"><Building2 className="w-4 h-4 text-indigo-500" /> Industry Analytics</h3>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <BarChartPanel title="Industry Skill Demand" data={industry.skillDemand.map((d) => ({ label: d.skill, value: d.demand }))} color="bg-indigo-500" />
        <BarChartPanel title="Hiring Trends" data={industry.hiringTrends.map((h) => ({ label: h.month, value: h.hires }))} color="bg-purple-500" />
        <BarChartPanel title="Recruitment Funnel" data={industry.recruitmentFunnel.map((f) => ({ label: f.stage, value: f.count }))} color="bg-blue-500" />
        <BarChartPanel title="Emerging Skills" data={industry.emergingSkills.map((e) => ({ label: e.skill, value: e.demand }))} color="bg-emerald-500" />
      </div>

      {/* Policy / Ecosystem */}
      <h3 className="text-sm font-black text-slate-900 dark:text-white">Policy & Ecosystem Analytics</h3>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <BarChartPanel title="Regional Opportunity Demand" data={policy.regionalSkillDemand.map((r) => ({ label: r.region, value: r.opportunities }))} color="bg-rose-500" />
        <BarChartPanel title="Internship Trends" data={policy.internshipTrends.map((t) => ({ label: t.period, value: t.count }))} color="bg-cyan-500" />
        <BarChartPanel title="Apprenticeship Trends" data={policy.apprenticeshipTrends.map((t) => ({ label: t.period, value: t.count }))} color="bg-amber-500" />
        <BarChartPanel title="Placement Trends" data={policy.placementTrends.map((t) => ({ label: t.period || t.label, value: t.placed || t.value }))} color="bg-emerald-500" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <p className="text-xs text-slate-500 mb-1">Academia-Industry Collaboration</p>
          <p className="text-sm font-bold">Active Projects: {policy.academiaIndustryCollaboration.activeProjects}</p>
          <p className="text-sm font-bold">Industry Partners: {policy.academiaIndustryCollaboration.industryPartners}</p>
        </div>
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <p className="text-xs text-slate-500 mb-1">Industry Participation</p>
          <p className="text-sm font-bold">Companies: {policy.industryParticipation.activeCompanies}</p>
          <p className="text-sm font-bold">Recruitment Drives: {policy.industryParticipation.recruitmentDrives}</p>
        </div>
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <p className="text-xs text-slate-500 mb-1">Recruitment Conversion</p>
          {recruitment.conversionRates && Object.entries(recruitment.conversionRates).map(([k, v]) => (
            <p key={k} className="text-xs font-semibold">{k.replace(/([A-Z])/g, ' $1')}: {v}</p>
          ))}
        </div>
      </div>
    </div>
  );
}
