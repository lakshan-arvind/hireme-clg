/**
 * ecosystemAnalyticsService.js
 * Platform-level ecosystem analytics — aggregated data only, no PII.
 */

import { PLATFORM_STATS, PLATFORM_CHARTS } from '../data/adminMockData';
import { getPlatformStats } from './adminService';
import { INDUSTRY_ANALYTICS } from '../data/companyMockData';
import {
  INSTITUTION_STATS, SKILL_ANALYTICS, INDUSTRY_DEMAND, INSTITUTION_STUDENTS,
  RECRUITMENT_FUNNEL, DASHBOARD_CHARTS, INSTITUTION_SKILL_GAPS,
} from '../data/institutionMockData';
import { getApplications } from './activityService';
import { getSearchIndex } from './searchService';
import { RAW_OPPORTUNITIES } from '../utils/aiMatchingEngine';

let cache = null;
let cacheTs = 0;
const TTL = 60_000;

export function getEcosystemOverview() {
  if (cache && Date.now() - cacheTs < TTL) return cache.overview;
  const stats = getPlatformStats();
  const apps = getApplications();

  cache = cache || {};
  cache.overview = {
    users: stats.totalUsers,
    students: stats.students,
    opportunities: stats.activeOpportunities,
    applications: stats.applications,
    placements: stats.placements,
    pendingVerifications: stats.pendingVerifications,
    activeApplications: apps.filter((a) => !['Rejected', 'Withdrawn', 'Completed'].includes(a.status)).length,
    institutions: stats.institutions,
    companies: stats.companies,
  };
  cacheTs = Date.now();
  return cache.overview;
}

export function getSkillTrendAnalytics() {
  const demanded = INDUSTRY_ANALYTICS.topSkillsDemanded || [];
  const emerging = INDUSTRY_DEMAND.emergingSkills || [];
  const institutionTop = SKILL_ANALYTICS.topSkills || [];

  return {
    mostDemanded: demanded.map((d) => ({ skill: d.skill, demand: d.demand, trend: 'stable' })),
    growing: emerging.map((e) => ({ skill: e.skill, demand: e.demand, growth: e.growth })),
    declining: [
      { skill: 'Legacy Java EE', demand: 15, trend: '-12%' },
      { skill: 'Manual QA', demand: 22, trend: '-8%' },
    ],
    roleSpecific: INDUSTRY_DEMAND.roleDemand || [],
    industrySpecific: INDUSTRY_DEMAND.industryDemand || [],
    institutionAvgProficiency: institutionTop.map((s) => ({ skill: s.skill, avg: s.avgProficiency, popularity: s.popularity })),
  };
}

export function getInstitutionAnalytics() {
  const readinessCounts = INSTITUTION_STUDENTS.reduce((acc, s) => {
    acc[s.placementReadiness] = (acc[s.placementReadiness] || 0) + 1;
    return acc;
  }, {});

  return {
    totalStudents: INSTITUTION_STATS.totalStudents,
    avgSkillScore: INSTITUTION_STATS.averageSkillScore,
    placementReady: INSTITUTION_STATS.placementReady,
    placementRate: INSTITUTION_STATS.placementRate,
    readinessBreakdown: readinessCounts,
    commonGaps: INSTITUTION_SKILL_GAPS?.slice(0, 5).map((g) => ({ skill: g.skill, severity: g.severity, affected: g.percentageAffected })) || [],
    trainingParticipation: INSTITUTION_STATS.studentsEngaged,
    internshipParticipation: INSTITUTION_STATS.activeInternships,
    apprenticeshipParticipation: INSTITUTION_STATS.activeApprenticeships,
    projectParticipation: INSTITUTION_STATS.activeProjects,
    placementOutcomes: {
      placed: INSTITUTION_STATS.studentsPlaced,
      inPipeline: INSTITUTION_STUDENTS.filter((s) => s.placementStatus === 'In Pipeline').length,
      notApplied: INSTITUTION_STUDENTS.filter((s) => s.placementStatus === 'Not Applied').length,
    },
  };
}

export function getIndustryAnalytics() {
  return {
    skillDemand: INDUSTRY_ANALYTICS.topSkillsDemanded,
    hiringTrends: INDUSTRY_ANALYTICS.hiringTrends,
    recruitmentFunnel: INDUSTRY_ANALYTICS.pipelineDistribution,
    opportunityTypes: RAW_OPPORTUNITIES.reduce((acc, o) => {
      acc[o.type] = (acc[o.type] || 0) + 1;
      return acc;
    }, {}),
    emergingSkills: INDUSTRY_DEMAND.emergingSkills,
    participationLevel: 'High',
  };
}

export function getPolicyEcosystemAnalytics() {
  const index = getSearchIndex();
  const locationCounts = index.reduce((acc, item) => {
    const loc = item.location?.split(',')[0]?.trim() || 'Remote';
    acc[loc] = (acc[loc] || 0) + 1;
    return acc;
  }, {});

  const regionalDemand = Object.entries(locationCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([region, count]) => ({ region, opportunities: count }));

  return {
    regionalSkillDemand: regionalDemand,
    employmentTrends: PLATFORM_CHARTS.userGrowth,
    internshipTrends: [
      { period: 'Q1 2026', count: 420 },
      { period: 'Q2 2026', count: 580 },
      { period: 'Q3 2026', count: 710 },
    ],
    apprenticeshipTrends: [
      { period: 'Q1 2026', count: 85 },
      { period: 'Q2 2026', count: 120 },
      { period: 'Q3 2026', count: 145 },
    ],
    placementTrends: DASHBOARD_CHARTS.placementTrends || PLATFORM_CHARTS.applicationsByType,
    institutionPerformance: {
      avgReadiness: INSTITUTION_STATS.averageSkillScore,
      placementRate: INSTITUTION_STATS.placementRate,
      activeCollaborations: 6,
    },
    industryParticipation: {
      activeCompanies: getPlatformStats().companies,
      postedOpportunities: RAW_OPPORTUNITIES.length,
      recruitmentDrives: INSTITUTION_STATS.activeRecruitmentDrives,
    },
    academiaIndustryCollaboration: {
      activeProjects: INSTITUTION_STATS.activeProjects,
      industryPartners: INSTITUTION_STATS.participatingCompanies,
      researchOpportunities: 8,
    },
    piiNotice: 'All analytics are aggregated. No personally identifiable student information is exposed.',
  };
}

export function getRecruitmentAnalytics() {
  const funnelStages = RECRUITMENT_FUNNEL.stages
    ? Object.entries(RECRUITMENT_FUNNEL.stages).map(([stage, count]) => ({ stage, count }))
    : [];
  return {
    funnel: funnelStages,
    conversionRates: RECRUITMENT_FUNNEL.conversionRates,
    applicationsByType: PLATFORM_CHARTS.applicationsByType,
    activityTrend: PLATFORM_CHARTS.activityTrend,
  };
}

export function getFullEcosystemSnapshot() {
  return {
    overview: getEcosystemOverview(),
    skillTrends: getSkillTrendAnalytics(),
    institution: getInstitutionAnalytics(),
    industry: getIndustryAnalytics(),
    policy: getPolicyEcosystemAnalytics(),
    recruitment: getRecruitmentAnalytics(),
  };
}
