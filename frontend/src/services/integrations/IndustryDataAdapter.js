/**
 * IndustryDataAdapter — Mock adapter for industry skill demand data providers.
 */

import { INDUSTRY_ANALYTICS, POSTED_OPPORTUNITIES } from '../../data/companyMockData';
import { INDUSTRY_DEMAND } from '../../data/institutionMockData';

export async function fetchSkillDemand(industry = 'all') {
  await new Promise((r) => setTimeout(r, 400));
  return {
    success: true,
    topSkills: INDUSTRY_ANALYTICS.topSkillsDemanded,
    emergingSkills: INDUSTRY_DEMAND.emergingSkills,
    roleDemand: INDUSTRY_DEMAND.roleDemand || [],
    industry,
    source: 'mock',
    message: 'Industry data from mock adapter. Connect live provider for real-time demand.',
  };
}

export async function fetchHiringTrends(months = 6) {
  await new Promise((r) => setTimeout(r, 300));
  return {
    success: true,
    trends: INDUSTRY_ANALYTICS.hiringTrends.slice(-months),
    source: 'mock',
  };
}

export async function getOpportunityRequirements(opportunityId) {
  await new Promise((r) => setTimeout(r, 200));
  const opp = POSTED_OPPORTUNITIES.find((o) => o.id === opportunityId);
  if (!opp) return { success: false, error: 'Opportunity not found' };
  return {
    success: true,
    requirements: opp.skillRequirements || {},
    classification: opp.classification,
    experience: opp.experience,
    eligibility: opp.eligibility,
    source: 'mock',
  };
}

export default { fetchSkillDemand, fetchHiringTrends, getOpportunityRequirements };
