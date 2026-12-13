import { apiRequest, postForm, uploadFile } from './apiClient';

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

/**
 * @param {object} [extra] P2: `speech` + `speech_sig` from uploadAnswerAudio, and `gaze` (eye-contact counts)
 */
export async function respondInterview(sessionId, transcript, question = '', extra = {}) {
  return apiRequest(`/skill-analysis/sessions/${sessionId}/interview/respond`, {
    method: 'POST',
    body: { transcript, question, ...extra },
  });
}

/** P2: the server transcribes a spoken answer, measures it, deletes the audio and returns signed measures. */
export async function uploadAnswerAudio(sessionId, audio, waitMs = 0) {
  return postForm(`/skill-analysis/sessions/${sessionId}/interview/audio`, { audio, wait_ms: Math.round(waitMs) });
}

export async function finalizeReport(sessionId) {
  return apiRequest(`/skill-analysis/sessions/${sessionId}/finalize`, { method: 'POST' });
}
