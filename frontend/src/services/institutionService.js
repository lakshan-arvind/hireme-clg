import { apiRequest } from './apiClient';
import config from '../config/env';

export async function listRegisteredInstitutions() {
  return apiRequest('/institutions/registry');
}

export async function getInstitutionStudents() {
  return apiRequest('/institutions/students');
}

export async function getInstitutionStudent(studentId) {
  const data = await apiRequest(`/institutions/students/${studentId}`);
  return data.student;
}

export async function getInstitutionOpportunities() {
  return apiRequest('/institutions/opportunities');
}

export async function getInstitutionApplications() {
  return apiRequest('/institutions/applications');
}

export async function getRecruitmentAnalytics() {
  return apiRequest('/institutions/recruitment-analytics');
}

export async function getInstitutionDashboard(institutionId) {
  return apiRequest(`/institutions/dashboard/${institutionId}`);
}

export async function getPlacements() {
  return apiRequest('/institutions/placements');
}

export async function sendPlacementReport(applicationId) {
  return apiRequest(`/institutions/placements/${applicationId}/send-report`, { method: 'POST' });
}

export async function downloadPlacementReport(applicationId) {
  const token = localStorage.getItem(config.jwtStorageKey) || sessionStorage.getItem(config.jwtStorageKey);
  const base = config.apiBaseUrl;
  const response = await fetch(`${base}/applications/${applicationId}/suggestion-report`, {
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
