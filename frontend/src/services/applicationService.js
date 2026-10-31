import { apiRequest, uploadFile } from './apiClient';
import config from '../config/env';

export async function startApplication(opportunityId, profile) {
  return apiRequest('/applications/start', {
    method: 'POST',
    body: {
      opportunity_id: opportunityId,
      name: profile.name,
      email: profile.email,
      phone: profile.phone || '',
      institution_name: profile.institutionName || profile.institution_name || profile.college || '',
      college: profile.college || profile.institutionName || profile.institution_name || '',
      degree: profile.degree || '',
      cgpa: profile.cgpa || '',
      career_goal: profile.careerGoal || profile.career_goal || '',
      technical_skills: profile.technicalSkills || profile.technical_skills || [],
      soft_skills: profile.softSkills || profile.soft_skills || [],
    },
  });
}

export async function uploadApplicationResume(applicationId, file) {
  const formData = new FormData();
  formData.append('file', file);
  const token = localStorage.getItem(config.jwtStorageKey) || sessionStorage.getItem(config.jwtStorageKey);
  const response = await fetch(`${config.apiBaseUrl}/applications/${applicationId}/upload-resume`, {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: formData,
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.detail || 'Upload failed');
  return data;
}

export async function analyzeApplication(applicationId) {
  return apiRequest(`/applications/${applicationId}/analyze`, { method: 'POST' });
}

export async function generateAssessment(applicationId) {
  return apiRequest(`/applications/${applicationId}/assessment/generate`, { method: 'POST' });
}

export async function submitAssessmentMcq(applicationId, answers) {
  return apiRequest(`/applications/${applicationId}/assessment/submit/mcq`, {
    method: 'POST',
    body: { answers },
  });
}

export async function submitAssessmentCoding(applicationId, answers) {
  return apiRequest(`/applications/${applicationId}/assessment/submit/coding`, {
    method: 'POST',
    body: { answers },
  });
}

export async function respondAssessmentInterview(applicationId, transcript, question = '') {
  return apiRequest(`/applications/${applicationId}/assessment/interview/respond`, {
    method: 'POST',
    body: { transcript, question },
  });
}

/** Proctoring ended the test (violation) or the candidate quit: store evidence and get the report. */
export async function terminateAssessment(applicationId, payload) {
  return apiRequest(`/applications/${applicationId}/assessment/terminate`, {
    method: 'POST',
    body: payload,
  });
}

export async function submitAssessment(applicationId, answers) {
  return apiRequest(`/applications/${applicationId}/assessment/submit`, {
    method: 'POST',
    body: answers,
  });
}

export async function getPerformanceReport(applicationId) {
  return apiRequest(`/applications/${applicationId}/report`);
}

export async function finalizeApplication(applicationId) {
  return apiRequest(`/applications/${applicationId}/finalize`, { method: 'POST' });
}

export async function getMyApplications() {
  return apiRequest('/applications/my');
}

export async function getCompanyApplications(opportunityId) {
  const qs = opportunityId ? `?opportunity_id=${encodeURIComponent(opportunityId)}` : '';
  return apiRequest(`/applications/company${qs}`);
}

export async function updateApplicationStage(applicationId, stage, note = '') {
  return apiRequest(`/applications/${applicationId}/stage`, {
    method: 'PATCH',
    body: { stage, note },
  });
}

export async function downloadPlacementReport(applicationId) {
  const token = localStorage.getItem(config.jwtStorageKey) || sessionStorage.getItem(config.jwtStorageKey);
  const response = await fetch(`${config.apiBaseUrl}/applications/${applicationId}/suggestion-report`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.detail || 'Download failed');
  }
  const blob = await response.blob();
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `hireme_placement_report_${applicationId.slice(0, 8)}.docx`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.URL.revokeObjectURL(url);
}

function authHeader() {
  const token = localStorage.getItem(config.jwtStorageKey) || sessionStorage.getItem(config.jwtStorageKey);
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function filenameFromDisposition(header, fallback) {
  const match = /filename\*?=(?:UTF-8'')?"?([^";]+)"?/i.exec(header || '');
  return match ? decodeURIComponent(match[1]) : fallback;
}

/** Fetch an authenticated file and hand it to the browser as a download. */
async function downloadAuthenticated(path, fallbackName) {
  let response;
  try {
    response = await fetch(`${config.apiBaseUrl}${path}`, { headers: authHeader() });
  } catch {
    throw new Error('Cannot reach the API. Start the backend and try again.');
  }
  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.detail || 'Download failed');
  }
  const blob = await response.blob();
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filenameFromDisposition(response.headers.get('Content-Disposition'), fallbackName);
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => window.URL.revokeObjectURL(url), 1000);
}

/** Full AI candidate report (profile, resume match, assessment, interview) as PDF. */
export async function downloadCandidateReportPdf(applicationId, candidateName = 'candidate') {
  const safe = String(candidateName).replace(/[^a-z0-9]+/gi, '_').slice(0, 40) || 'candidate';
  return downloadAuthenticated(`/applications/${applicationId}/report/pdf`, `HireMe_Report_${safe}.pdf`);
}

/** The resume file the student uploaded with this application. */
export async function downloadApplicationResume(applicationId, filename = 'resume.pdf') {
  return downloadAuthenticated(`/applications/${applicationId}/resume`, filename);
}

export function mapApplicationToCandidate(app) {
  const perf = app.performance_report || {};
  const skills = app.skills || app.profile?.technical_skills || [];
  return {
    id: app.id,
    name: app.student_name || 'Candidate',
    email: app.student_email || '',
    phone: app.phone || 'N/A',
    cgpa: app.cgpa || '',
    location: app.college || 'N/A',
    headline: `${app.degree || 'Student'} • ${app.job_title || 'Role'}`,
    appliedRole: app.job_title || '',
    stage: app.stage || 'Applied',
    aiMatchScore: app.overall_score || app.match_score || 0,
    assessmentScore: perf.overall_score || app.overall_score || 0,
    aiInterviewScore: perf.interview_score || perf.section_scores?.interview || 0,
    readinessStatus: app.ai_shortlisted || app.eligible
      ? 'AI Shortlisted'
      : app.assessment_completed ? 'Below AI threshold' : 'Assessment pending',
    education: `${app.degree || 'N/A'} @ ${app.college || 'N/A'}`,
    experience: app.assessment_completed ? 'AI assessment completed' : 'Resume submitted',
    projects: Array.isArray(skills) ? skills : [],
    certifications: [],
    resumeUrl: '#',
    resume_filename: app.resume_filename || '',
    has_resume: Boolean(app.has_resume),
    application_id: app.id,
    ai_shortlisted: Boolean(app.ai_shortlisted),
    assessment_completed: Boolean(app.assessment_completed),
    section_scores: app.section_scores || perf.section_scores || {},
    matched_skills: app.matched_skills || [],
    missing_skills: app.missing_skills || [],
    recommendation: app.recommendation || perf.recommendation || '',
    match_score: app.match_score || 0,
    performance_report: perf,
    opportunity_id: app.opportunity_id,
    applied_date: app.applied_date || '',
  };
}
