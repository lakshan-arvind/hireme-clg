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
    location: jobData.location || 'Remote',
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
  const result = await apiRequest('/opportunities/jobs', { method: 'POST', body: payload });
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
    category: job.category || 'General',
    description: job.description || job.overview || '',
    deadline: job.deadline || 'Open',
    location: job.location || 'Remote',
    workMode: job.work_mode || job.workMode || 'Hybrid',
    salary: job.salary || job.package || '',
    applicantsCount: job.applicants_count ?? job.applicantsCount ?? 0,
    status: job.status || 'Active',
    skillRequirements: {
      mandatorySkills: Array.isArray(mandatory) ? mandatory : [],
      preferredSkills: Array.isArray(preferred) ? preferred : [],
      proficiencyLevel: sr.proficiency_level || sr.proficiencyLevel || 'Intermediate',
      qualification: sr.qualification || '',
      experience: sr.experience || '0-2 Years',
      softSkills: sr.soft_skills || sr.softSkills || [],
    },
  };
}

export function mapJobToOpportunity(job) {
  const normalized = normalizePostedJob(job);
  const sr = normalized.skillRequirements;
  return {
    id: normalized.id,
    title: normalized.title,
    company: job.company || job.company_name,
    type: job.type || 'Full-time Job',
    classification: job.classification,
    category: normalized.category,
    workMode: normalized.workMode,
    location: normalized.location,
    package: normalized.salary,
    deadline: normalized.deadline,
    skills: job.required_skills || job.skills || sr.mandatorySkills || [],
    matchPercentage: job.match_score || job.matchPercentage || 75,
    overview: normalized.description,
    responsibilities: job.responsibilities || [],
    experience: sr.experience || '0-2 Years',
    industry: job.industry || 'Technology',
    logo: job.logo || '🏢',
    applicantsCount: normalized.applicantsCount,
    status: normalized.status,
    companyDetails: {
      overview: normalized.description || `Opportunity at ${job.company || job.company_name}`,
      headquarters: normalized.location,
      employees: '500+',
      website: 'company.hireme.ai',
    },
    requiredQualifications: sr.qualification ? [sr.qualification] : ['Relevant degree'],
    preferredQualifications: sr.preferredSkills || [],
    postedDaysAgo: job.posted_days_ago ?? 0,
    _raw: job,
  };
}
