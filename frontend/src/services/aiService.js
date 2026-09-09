import { apiRequest } from './apiClient';

export async function getAiStatus() {
  return apiRequest('/ai/status');
}

export async function runSkillGapAnalysis(payload) {
  return apiRequest('/ai/skill-gap-analysis', { method: 'POST', body: payload });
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
