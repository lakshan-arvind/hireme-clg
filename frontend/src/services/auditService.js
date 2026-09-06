/**
 * auditService.js — Unified platform audit logging.
 * Does NOT log passwords, tokens, or sensitive secrets.
 */

import { AUDIT_LOG } from '../data/adminMockData';

const AUDIT_KEY = 'hireme_platform_audit';
const MAX_ENTRIES = 500;

function load() {
  try {
    const stored = localStorage.getItem(AUDIT_KEY);
    if (stored) return JSON.parse(stored);
  } catch { /* ignore */ }
  return [...AUDIT_LOG];
}

function save(entries) {
  localStorage.setItem(AUDIT_KEY, JSON.stringify(entries.slice(0, MAX_ENTRIES)));
}

/**
 * Log an audit event.
 * @param {object} entry
 * @param {string} entry.user - Display name
 * @param {string} [entry.role] - User role
 * @param {string} entry.action - Action type
 * @param {string} entry.entity - Entity affected
 * @param {string} [entry.status='Success'] - Success | Failed
 * @param {object} [entry.metadata] - Non-sensitive extra context
 */
export function logAuditEvent({ user, role, action, entity, status = 'Success', metadata = {} }) {
  const entry = {
    id: `aud_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    user: user || 'System',
    role: role || 'system',
    action,
    entity,
    timestamp: new Date().toLocaleString('en-IN', {
      day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
    }),
    status,
    metadata,
  };

  const logs = load();
  logs.unshift(entry);
  save(logs);
  return entry;
}

export function getPlatformAuditLog() {
  return load();
}

export function getAuditLogByRole(role) {
  return load().filter((l) => l.role === role || role === 'all');
}

export function searchAuditLog(query, filters = {}) {
  let logs = load();
  const q = query?.toLowerCase().trim();
  if (q) {
    logs = logs.filter((l) =>
      l.user.toLowerCase().includes(q) ||
      l.action.toLowerCase().includes(q) ||
      l.entity.toLowerCase().includes(q)
    );
  }
  if (filters.status && filters.status !== 'All') {
    logs = logs.filter((l) => l.status === filters.status);
  }
  if (filters.action && filters.action !== 'All') {
    logs = logs.filter((l) => l.action === filters.action);
  }
  return logs;
}

/** Convenience helpers — never pass sensitive data */
export const AuditActions = {
  LOGIN: 'Login',
  LOGOUT: 'Logout',
  PROFILE_UPDATE: 'Profile Update',
  RESUME_UPLOAD: 'Resume Upload',
  ASSESSMENT: 'Assessment Activity',
  APPLICATION: 'Application Submitted',
  OPPORTUNITY_CREATE: 'Opportunity Created',
  OPPORTUNITY_UPDATE: 'Opportunity Updated',
  SHORTLIST: 'Candidate Shortlisted',
  RECRUITMENT: 'Recruitment Action',
  DOCUMENT_ACCESS: 'Document Access',
  VERIFICATION: 'Verification',
  ADMIN_CHANGE: 'Admin Change',
};

export default { logAuditEvent, getPlatformAuditLog, searchAuditLog, AuditActions };
