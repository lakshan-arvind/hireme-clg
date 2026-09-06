/**
 * searchService.js
 * Global HireMe search across all opportunity entity types.
 */

import { RAW_OPPORTUNITIES, MOCK_COMPANIES } from '../utils/aiMatchingEngine';
import {
  JOBS, APPRENTICESHIPS, INDUSTRY_PROJECTS, WORKSHOPS, COURSES,
  MENTORS, ENHANCED_MENTORS, ENHANCED_TRAINING, CERTIFICATIONS,
} from '../data/studentMockData';
import { RESEARCH_OPPORTUNITIES, FACULTY_OPPORTUNITIES } from '../data/academicianMockData';
import { POSTED_OPPORTUNITIES } from '../data/companyMockData';

const ENTITY_TYPES = [
  'All', 'Job', 'Internship', 'Apprenticeship', 'Industry Project',
  'Training', 'Workshop', 'Certification', 'Mentor', 'Research', 'Faculty Opportunity',
];

function normalizeOpp(item) {
  return {
    id: item.id,
    title: item.title,
    organization: item.organization || item.company || item.companyKey || item.provider || item.name,
    opportunityType: item.opportunityType || item.type || item.category || 'Opportunity',
    entityType: item.entityType || mapEntityType(item),
    skills: item.skills || item.tags || item.skillRequirements?.mandatorySkills || [],
    eligibility: item.eligibility || item.requiredQualifications?.[0] || 'See details',
    location: item.location || 'Remote',
    workMode: item.workMode || item.mode || 'Hybrid',
    deadline: item.deadline || item.date || 'Open',
    matchScore: item.matchScore ?? item.match ?? item.matchPercentage ?? null,
    industry: item.industry || item.researchArea || item.category || '',
    qualification: item.qualification || item.requiredQualifications?.[0] || '',
    experience: item.experience || '',
    duration: item.duration || '',
    classification: item.classification || inferClassification(item),
    studentEligible: item.studentEligible ?? inferStudentEligible(item),
    entryLevel: item.entryLevel ?? inferEntryLevel(item),
    description: item.description || item.overview || item.problemStatement || '',
    logo: item.logo || (item.companyKey && MOCK_COMPANIES[item.companyKey]?.logo) || '💼',
    raw: item,
  };
}

function inferClassification(item) {
  if (item.classification) return item.classification;
  const exp = (item.experience || '').toLowerCase();
  if (exp.includes('fresher') || exp.includes('0-1') || exp.includes('0-2') || exp.includes('student')) return 'Entry-level';
  if (exp.includes('intern')) return 'Internship';
  return 'Mid-level';
}

function inferStudentEligible(item) {
  const exp = (item.experience || item.type || '').toLowerCase();
  return exp.includes('fresher') || exp.includes('student') || exp.includes('intern') || item.type === 'Internship';
}

function inferEntryLevel(item) {
  return inferClassification(item) === 'Entry-level' || inferStudentEligible(item);
}

function mapEntityType(item) {
  const t = (item.type || item.category || '').toLowerCase();
  if (t.includes('full-time') || t.includes('job')) return 'Job';
  if (t.includes('internship') && !t.includes('faculty')) return 'Internship';
  if (t.includes('apprentice')) return 'Apprenticeship';
  if (t.includes('project') || t.includes('live')) return 'Industry Project';
  if (t.includes('training') || t.includes('bootcamp') || t.includes('fdp')) return 'Training';
  if (t.includes('workshop')) return 'Workshop';
  if (t.includes('certif')) return 'Certification';
  if (t.includes('mentor')) return 'Mentor';
  if (t.includes('research')) return 'Research';
  if (t.includes('faculty')) return 'Faculty Opportunity';
  return 'Other';
}

/** Build unified searchable index from all data sources */
export function buildSearchIndex() {
  const index = [];

  RAW_OPPORTUNITIES.forEach((o) => index.push(normalizeOpp({ ...o, organization: MOCK_COMPANIES[o.companyKey]?.name || o.companyKey, logo: MOCK_COMPANIES[o.companyKey]?.logo })));
  JOBS.forEach((j) => index.push(normalizeOpp({ ...j, title: j.title, organization: j.company, opportunityType: j.type, entityType: j.type === 'Internship' ? 'Internship' : 'Job', skills: j.tags, matchScore: j.match })));
  APPRENTICESHIPS.forEach((a) => index.push(normalizeOpp({ ...a, entityType: 'Apprenticeship', opportunityType: 'Apprenticeship', skills: [a.domain], matchScore: a.match })));
  INDUSTRY_PROJECTS.forEach((p) => index.push(normalizeOpp({ ...p, organization: p.company, entityType: 'Industry Project', opportunityType: 'Live Project', skills: p.skills })));
  ENHANCED_TRAINING.forEach((t) => index.push(normalizeOpp({ ...t, organization: t.organization, entityType: 'Training', opportunityType: t.type, skills: t.skillsCovered, matchScore: t.aiMatchScore })));
  WORKSHOPS.forEach((w) => index.push(normalizeOpp({ ...w, organization: w.speaker?.split(',')[0] || 'HireMe', entityType: 'Workshop', opportunityType: 'Workshop', skills: w.tags, deadline: w.date })));
  COURSES.forEach((c) => index.push(normalizeOpp({ ...c, organization: c.provider, entityType: 'Training', opportunityType: 'Course', skills: c.tags, duration: c.duration })));
  CERTIFICATIONS.forEach((c) => index.push(normalizeOpp({ ...c, title: c.name, organization: c.provider, entityType: 'Certification', opportunityType: 'Certification', skills: c.skills })));
  MENTORS.forEach((m) => index.push(normalizeOpp({ ...m, title: `${m.name} — ${m.designation}`, organization: m.company, entityType: 'Mentor', opportunityType: 'Mentorship', skills: m.expertise })));
  ENHANCED_MENTORS.forEach((m) => index.push(normalizeOpp({ ...m, title: `${m.name} — ${m.role}`, organization: m.company, entityType: 'Mentor', opportunityType: 'Mentorship', skills: m.skills || m.expertise })));
  RESEARCH_OPPORTUNITIES.forEach((r) => index.push(normalizeOpp({ ...r, title: r.title, organization: r.organization, entityType: 'Research', opportunityType: 'Research', skills: r.requiredExpertise })));
  FACULTY_OPPORTUNITIES.forEach((f) => index.push(normalizeOpp({ ...f, title: f.title, organization: f.organization, entityType: 'Faculty Opportunity', opportunityType: f.category, skills: f.skills })));
  POSTED_OPPORTUNITIES.forEach((p) => index.push(normalizeOpp({ ...p, organization: 'Google India', entityType: mapEntityType(p), skills: p.skillRequirements?.mandatorySkills })));

  return index;
}

let cachedIndex = null;
export function getSearchIndex() {
  if (!cachedIndex) cachedIndex = buildSearchIndex();
  return cachedIndex;
}

export function searchOpportunities(query = '', filters = {}) {
  const index = getSearchIndex();
  const q = query.toLowerCase().trim();

  return index.filter((item) => {
    const matchQuery = !q ||
      item.title.toLowerCase().includes(q) ||
      item.organization.toLowerCase().includes(q) ||
      item.skills.some((s) => s.toLowerCase().includes(q)) ||
      item.entityType.toLowerCase().includes(q) ||
      (item.industry && item.industry.toLowerCase().includes(q));

    const matchType = !filters.entityType || filters.entityType === 'All' || item.entityType === filters.entityType;
    const matchSkill = !filters.skill || item.skills.some((s) => s.toLowerCase().includes(filters.skill.toLowerCase()));
    const matchLocation = !filters.location || filters.location === 'All' || item.location.toLowerCase().includes(filters.location.toLowerCase());
    const matchWorkMode = !filters.workMode || filters.workMode === 'All' || item.workMode === filters.workMode;
    const matchIndustry = !filters.industry || filters.industry === 'All' || (item.industry && item.industry.toLowerCase().includes(filters.industry.toLowerCase()));
    const matchOrg = !filters.organization || item.organization.toLowerCase().includes(filters.organization.toLowerCase());
    const matchEligibility = !filters.eligibility || filters.eligibility === 'All' || item.eligibility.toLowerCase().includes(filters.eligibility.toLowerCase());

    return matchQuery && matchType && matchSkill && matchLocation && matchWorkMode && matchIndustry && matchOrg && matchEligibility;
  }).sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0));
}

export function getFilterOptions() {
  const index = getSearchIndex();
  return {
    entityTypes: ENTITY_TYPES,
    skills: [...new Set(index.flatMap((i) => i.skills))].slice(0, 20),
    locations: [...new Set(index.map((i) => i.location))].slice(0, 15),
    industries: [...new Set(index.map((i) => i.industry).filter(Boolean))].slice(0, 12),
    workModes: ['All', 'Hybrid', 'Remote', 'On-site', 'Online'],
    eligibilities: ['All', 'Eligible', 'B.Tech', 'M.Tech', 'Faculty', 'Fresher'],
  };
}

export { ENTITY_TYPES };
