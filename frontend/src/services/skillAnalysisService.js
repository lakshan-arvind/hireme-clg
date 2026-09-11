import { apiRequest, uploadFile } from './apiClient';

export async function getInterestPresets() {
  return apiRequest('/skill-analysis/interest-presets');
}

export async function startSkillAnalysisSession() {
  return apiRequest('/skill-analysis/sessions', { method: 'POST' });
}

export async function getSkillAnalysisSession(sessionId) {
  return apiRequest(`/skill-analysis/sessions/${sessionId}`);
}

export async function updateInterests(sessionId, interests, targetRoles = []) {
  return apiRequest(`/skill-analysis/sessions/${sessionId}/interests`, {
    method: 'PATCH',
    body: { interests, target_roles: targetRoles },
  });
}

export async function uploadSessionResume(sessionId, file) {
  return uploadFile(`/skill-analysis/sessions/${sessionId}/resume`, file);
}

export async function useExistingResume(sessionId) {
  return apiRequest(`/skill-analysis/sessions/${sessionId}/use-existing-resume`, { method: 'POST' });
}

export async function generateSessionAssessment(sessionId) {
  return apiRequest(`/skill-analysis/sessions/${sessionId}/generate-assessment`, { method: 'POST' });
}

export async function submitMcq(sessionId, answers) {
  return apiRequest(`/skill-analysis/sessions/${sessionId}/submit/mcq`, {
    method: 'POST',
    body: { answers },
  });
}

export async function submitCoding(sessionId, answers) {
  return apiRequest(`/skill-analysis/sessions/${sessionId}/submit/coding`, {
    method: 'POST',
    body: { answers },
  });
}

export async function respondInterview(sessionId, transcript, question = '') {
  return apiRequest(`/skill-analysis/sessions/${sessionId}/interview/respond`, {
    method: 'POST',
    body: { transcript, question },
  });
}

export async function finalizeReport(sessionId) {
  return apiRequest(`/skill-analysis/sessions/${sessionId}/finalize`, { method: 'POST' });
}
