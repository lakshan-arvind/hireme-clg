import { apiRequest } from './apiClient';

export async function getAiStatus() {
  return apiRequest('/ai/status');
}

export async function runSkillGapAnalysis(payload) {
  return apiRequest('/ai/skill-gap-analysis', { method: 'POST', body: payload });
}

/** Live interview sessions with Aria (backend/app/services/interviewer.py). */
export async function startInterviewSession({ role, company = '', skills = [] }) {
  return apiRequest('/ai/interview/sessions', { method: 'POST', body: { role, company, skills } });
}

export async function respondInterviewSession(sessionId, transcript) {
  return apiRequest(`/ai/interview/sessions/${sessionId}/respond`, { method: 'POST', body: { transcript } });
}

export async function finishInterviewSession(sessionId) {
  return apiRequest(`/ai/interview/sessions/${sessionId}/finish`, { method: 'POST' });
}

export async function listInterviewSessions() {
  return apiRequest('/ai/interview/sessions');
}

export async function startMockInterview(payload) {
  return apiRequest('/ai/mock-interview/start', { method: 'POST', body: payload });
}

export async function evaluateInterviewResponse(sessionId, responseText, question = '') {
  return apiRequest(`/ai/mock-interview/${sessionId}/evaluate`, {
    method: 'POST',
    body: { response_text: responseText, question },
  });
}

export async function getCareerGuidance(studentId) {
  return apiRequest(`/ai/career-guidance/${studentId}`);
}
