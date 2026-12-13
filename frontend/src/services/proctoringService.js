import { apiRequest } from './apiClient';

/** Must match CONSENT_VERSION in backend/app/routers/proctoring.py; bump when the consent text changes. */
export const CONSENT_VERSION = '2026-12-13.2';

const base = (context, id) => `/proctoring/${context}/${id}`;

/** Report a proctoring event; the backend's policy answers with the action (warn, flag or terminate). */
export async function reportProctorEvent(context, assessmentId, event) {
  return apiRequest(`${base(context, assessmentId)}/events`, { method: 'POST', body: event });
}

export async function giveProctoringConsent(context, assessmentId) {
  return apiRequest(`${base(context, assessmentId)}/consent`, { method: 'POST', body: { version: CONSENT_VERSION } });
}

/** Records that a face reference was taken. No face data is sent: the comparison runs in the browser. */
export async function reportIdentityReference(context, assessmentId) {
  return apiRequest(`${base(context, assessmentId)}/identity`, { method: 'POST' });
}
