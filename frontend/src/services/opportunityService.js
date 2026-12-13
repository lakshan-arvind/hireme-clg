import { apiRequest } from './apiClient';

/** Same-browser sync channel: company pages announce changes, student pages refetch at once. */
export const OPPORTUNITIES_CHANNEL = 'hireme:opportunities-updated';

export function announceOpportunitiesChanged() {
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      const channel = new BroadcastChannel(OPPORTUNITIES_CHANNEL);
      channel.postMessage({ at: Date.now() });
      channel.close();
    } else {
      localStorage.setItem(OPPORTUNITIES_CHANNEL, String(Date.now()));
    }
  } catch {
    // Other tabs still pick the change up on their next poll.
  }
}

export async function listJobs(params = {}) {
  const qs = new URLSearchParams();
  if (params.search) qs.set('search', params.search);
  if (params.opportunity_type) qs.set('opportunity_type', params.opportunity_type);
  const query = qs.toString();
  return apiRequest(`/opportunities/jobs${query ? `?${query}` : ''}`);
}

export async function getJob(jobId) {
  return apiRequest(`/opportunities/jobs/${jobId}`);
}

export async function createJob(jobData) {
  const mandatoryFromForm = (jobData.mandatorySkills || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const payload = {
    title: jobData.title,
    description: jobData.description || '',
    required_skills: jobData.required_skills?.length
      ? jobData.required_skills
      : mandatoryFromForm,
    location: jobData.location || '',
    salary: jobData.salary || jobData.salaryOrStipend || '',
    opportunity_type: mapClassificationToType(jobData.classification),
    classification: jobData.classification || 'Entry-level job',
    category: jobData.category || '',
    work_mode: jobData.workMode || jobData.work_mode || 'Hybrid',
    duration: jobData.duration || 'Full Time',
    deadline: jobData.deadline || '',
    responsibilities: Array.isArray(jobData.responsibilities)
      ? jobData.responsibilities
      : (jobData.responsibilities || '').split('\n').filter(Boolean),
    skill_requirements: jobData.skillRequirements || {
      mandatory_skills: (jobData.mandatorySkills || '').split(',').map((s) => s.trim()).filter(Boolean),
      preferred_skills: (jobData.preferredSkills || '').split(',').map((s) => s.trim()).filter(Boolean),
      proficiency_level: jobData.proficiencyLevel || 'Intermediate',
      qualification: jobData.qualification || '',
      certifications: jobData.certifications ? [jobData.certifications] : [],
      experience: jobData.experience || '',
      soft_skills: (jobData.softSkills || '').split(',').map((s) => s.trim()).filter(Boolean),
    },
  };
  if (jobData.jd) payload.jd = jobData.jd;
  if (jobData.hiring_need !== undefined) payload.hiring_need = jobData.hiring_need;
  const result = await apiRequest('/opportunities/jobs', { method: 'POST', body: payload });
  announceOpportunitiesChanged();
  return result;
}

/** J1: a pasted job description (any form) as the structured JSON plus the posting's fields. */
export async function extractJobDescription(text) {
  return apiRequest('/opportunities/jobs/extract-jd', { method: 'POST', body: { text } });
}

/** Edit a posting (applicants are notified of what changed). Only the fields given are sent. */
export async function updateJob(jobId, changes) {
  const result = await apiRequest(`/opportunities/jobs/${jobId}`, { method: 'PATCH', body: changes });
  announceOpportunitiesChanged();
  return result;
}

export async function getMyPostings() {
  return apiRequest('/opportunities/my-postings');
}

export async function deleteJob(jobId) {
  const result = await apiRequest(`/opportunities/jobs/${jobId}`, { method: 'DELETE' });
  announceOpportunitiesChanged();
  return result;
}

function mapClassificationToType(classification) {
  const map = {
    'Entry-level job': 'job',
    'Experienced job': 'job',
    Internship: 'internship',
    Apprenticeship: 'apprenticeship',
    'Live project': 'project',
    'Training opportunity': 'training',
  };
  return map[classification] || 'job';
}

export function normalizePostedJob(job) {
  const sr = job.skill_requirements || job.skillRequirements || {};
  const mandatory = sr.mandatory_skills || sr.mandatorySkills || job.required_skills || [];
  const preferred = sr.preferred_skills || sr.preferredSkills || [];
  return {
    ...job,
    id: job.id || job.job_id,
    category: job.category || '',
    description: job.description || job.overview || '',
    deadline: job.deadline || 'Open',
    location: job.location || '',
    workMode: job.work_mode || job.workMode || 'Hybrid',
    salary: job.salary || job.package || '',
    applicantsCount: job.applicants_count ?? job.applicantsCount ?? 0,
    status: job.status || 'Active',
    skillRequirements: {
      mandatorySkills: Array.isArray(mandatory) ? mandatory : [],
      preferredSkills: Array.isArray(preferred) ? preferred : [],
      proficiencyLevel: sr.proficiency_level || sr.proficiencyLevel || 'Intermediate',
      qualification: sr.qualification || '',
      experience: sr.experience || '',
      softSkills: sr.soft_skills || sr.softSkills || [],
    },
  };
}

function postedLabel(days) {
  if (days == null) return '';
  if (days === 0) return 'Posted today';
  if (days === 1) return 'Posted yesterday';
  return `Posted ${days} days ago`;
}

/** An API job in the shape the student pages use. Missing facts stay empty, never invented. */
export function mapJobToOpportunity(job) {
  const normalized = normalizePostedJob(job);
  const sr = normalized.skillRequirements;
  const company = job.company_details || {};
  const match = job.match_score ?? job.matchPercentage;
  return {
    id: normalized.id,
    title: normalized.title,
    company: job.company || job.company_name || '',
    type: job.type || 'Full-time Job',
    classification: job.classification,
    category: job.category || '',
    workMode: job.work_mode || job.workMode || '',
    location: job.location || '',
    package: normalized.salary,
    deadline: job.deadline || '',
    skills: job.required_skills || job.skills || sr.mandatorySkills || [],
    matchPercentage: typeof match === 'number' ? match : null,
    overview: normalized.description,
    responsibilities: job.responsibilities || [],
    experience: (job.skill_requirements || {}).experience || job.experience || '',
    industry: job.industry || company.industry || '',
    applicantsCount: normalized.applicantsCount,
    status: normalized.status,
    companyDetails: {
      overview: company.overview || '',
      headquarters: company.headquarters || '',
      employees: company.employees || '',
      website: company.website || '',
    },
    requiredQualifications: sr.qualification ? [sr.qualification] : [],
    preferredQualifications: sr.preferredSkills || [],
    postedDaysAgo: job.posted_days_ago ?? 0,
    postedLabel: postedLabel(job.posted_days_ago),
    _raw: job,
  };
}
