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

export async function getCompanyApplications() {
  return apiRequest('/applications/company');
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

export function mapApplicationToCandidate(app) {
  const perf = app.performance_report || {};
  const skills = app.skills || app.profile?.technical_skills || [];
  return {
    id: app.id,
    name: app.student_name || 'Candidate',
    email: app.student_email || '',
    phone: app.phone || 'N/A',
    location: app.college || 'N/A',
    headline: `${app.degree || 'Student'} • ${app.job_title || 'Role'}`,
    appliedRole: app.job_title || '',
    stage: app.stage || 'Applied',
    aiMatchScore: app.overall_score || app.match_score || 0,
    assessmentScore: perf.overall_score || app.overall_score || 0,
    aiInterviewScore: perf.interview_score || perf.section_scores?.interview || 0,
    readinessStatus: app.eligible ? 'Placement Ready' : 'Under Review',
    education: `${app.degree || 'N/A'} @ ${app.college || 'N/A'}`,
    experience: app.assessment_completed ? 'AI assessment completed' : 'Resume submitted',
    projects: Array.isArray(skills) ? skills : [],
    certifications: [],
    resumeUrl: '#',
    resume_filename: app.resume_filename || '',
    performance_report: perf,
    opportunity_id: app.opportunity_id,
    applied_date: app.applied_date || '',
  };
}
