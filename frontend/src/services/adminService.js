/**
 * adminService.js — Platform administration state with localStorage persistence.
 */

import {
  PLATFORM_STATS, PLATFORM_USERS, ROLE_DEFINITIONS, ADMIN_INSTITUTIONS,
  ADMIN_INDUSTRIES, SKILL_TAXONOMY, ADMIN_ASSESSMENTS, ADMIN_QUESTIONS,
  MODERATION_OPPORTUNITIES, VERIFICATION_QUEUE, CONTENT_ITEMS, AUDIT_LOG,
  ADMIN_NOTIFICATIONS, PROFICIENCY_LEVELS, SKILL_CATEGORIES,
} from '../data/adminMockData';
import { logAuditEvent, getPlatformAuditLog } from './auditService';

const KEYS = {
  users: 'hireme_admin_users',
  institutions: 'hireme_admin_institutions',
  industries: 'hireme_admin_industries',
  skills: 'hireme_admin_skills',
  assessments: 'hireme_admin_assessments',
  questions: 'hireme_admin_questions',
  opportunities: 'hireme_admin_opportunities',
  verifications: 'hireme_admin_verifications',
  content: 'hireme_admin_content',
  audit: 'hireme_admin_audit',
  notifications: 'hireme_admin_notifications',
};

function load(key, fallback) {
  try {
    const stored = localStorage.getItem(key);
    if (stored) return JSON.parse(stored);
  } catch { /* ignore */ }
  return fallback;
}

function save(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

function addAuditEntry(action, entity, user = 'System Administrator', status = 'Success') {
  return logAuditEvent({ user, role: 'admin', action, entity, status });
}

// ── Platform Stats ──────────────────────────────────────────────
export function getPlatformStats() {
  const users = getUsers();
  const verifications = getVerifications();
  const opportunities = getOpportunities();
  return {
    ...PLATFORM_STATS,
    totalUsers: users.length,
    students: users.filter((u) => u.role === 'student').length,
    academicians: users.filter((u) => u.role === 'academician').length,
    institutions: getInstitutions().length,
    companies: users.filter((u) => u.role === 'company').length,
    pendingVerifications: verifications.filter((v) => v.status === 'Pending' || v.status === 'Under Review').length,
    activeOpportunities: opportunities.filter((o) => o.status === 'Approved').length,
  };
}

export function getPlatformCharts() {
  return PLATFORM_STATS;
}

export { PLATFORM_CHARTS } from '../data/adminMockData';

// ── Users ───────────────────────────────────────────────────────
export function getUsers() {
  return load(KEYS.users, PLATFORM_USERS);
}

export function updateUserStatus(userId, status) {
  const users = getUsers();
  const idx = users.findIndex((u) => u.id === userId);
  if (idx === -1) return { success: false };
  if (users[idx].role === 'admin') return { success: false, error: 'Cannot modify admin accounts.' };
  users[idx].status = status;
  save(KEYS.users, users);
  addAuditEntry('Account Status Changed', `${users[idx].name} → ${status}`);
  return { success: true, user: users[idx] };
}

export function searchUsers(query, filters = {}) {
  let users = getUsers();
  const q = query.toLowerCase().trim();
  if (q) {
    users = users.filter((u) =>
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.association.toLowerCase().includes(q)
    );
  }
  if (filters.role && filters.role !== 'All') users = users.filter((u) => u.role === filters.role);
  if (filters.status && filters.status !== 'All') users = users.filter((u) => u.status === filters.status);
  return users;
}

// ── Roles ───────────────────────────────────────────────────────
export function getRoles() {
  return ROLE_DEFINITIONS;
}

// ── Institutions ────────────────────────────────────────────────
export function getInstitutions() {
  return load(KEYS.institutions, ADMIN_INSTITUTIONS);
}

export function updateInstitutionStatus(id, field, value) {
  const items = getInstitutions();
  const idx = items.findIndex((i) => i.id === id);
  if (idx === -1) return { success: false };
  items[idx][field] = value;
  save(KEYS.institutions, items);
  addAuditEntry('Institution Updated', `${items[idx].name} — ${field}: ${value}`);
  return { success: true, institution: items[idx] };
}

// ── Industries ──────────────────────────────────────────────────
export function getIndustries() {
  return load(KEYS.industries, ADMIN_INDUSTRIES);
}

export function updateIndustryStatus(id, field, value) {
  const items = getIndustries();
  const idx = items.findIndex((i) => i.id === id);
  if (idx === -1) return { success: false };
  items[idx][field] = value;
  save(KEYS.industries, items);
  addAuditEntry('Industry Updated', `${items[idx].organization} — ${field}: ${value}`);
  return { success: true, industry: items[idx] };
}

// ── Skills / Taxonomy ───────────────────────────────────────────
export function getSkills() {
  return load(KEYS.skills, SKILL_TAXONOMY);
}

export function createSkill(skill) {
  const skills = getSkills();
  const newSkill = {
    id: `sk_${Date.now()}`,
    proficiencyLevels: PROFICIENCY_LEVELS,
    active: true,
    relatedSkills: [],
    usageCount: 0,
    metadata: {},
    ...skill,
  };
  skills.unshift(newSkill);
  save(KEYS.skills, skills);
  addAuditEntry('Skill Created', newSkill.name);
  return newSkill;
}

export function updateSkill(id, updates) {
  const skills = getSkills();
  const idx = skills.findIndex((s) => s.id === id);
  if (idx === -1) return { success: false };
  skills[idx] = { ...skills[idx], ...updates };
  save(KEYS.skills, skills);
  addAuditEntry('Skill Updated', skills[idx].name);
  return { success: true, skill: skills[idx] };
}

export function toggleSkillActive(id) {
  const skills = getSkills();
  const idx = skills.findIndex((s) => s.id === id);
  if (idx === -1) return { success: false };
  skills[idx].active = !skills[idx].active;
  save(KEYS.skills, skills);
  addAuditEntry(skills[idx].active ? 'Skill Activated' : 'Skill Deactivated', skills[idx].name);
  return { success: true, skill: skills[idx] };
}

export function searchSkills(query, filters = {}) {
  let skills = getSkills();
  const q = query.toLowerCase().trim();
  if (q) skills = skills.filter((s) => s.name.toLowerCase().includes(q) || s.description.toLowerCase().includes(q));
  if (filters.category && filters.category !== 'All') skills = skills.filter((s) => s.category === filters.category);
  if (filters.active === 'Active') skills = skills.filter((s) => s.active);
  if (filters.active === 'Inactive') skills = skills.filter((s) => !s.active);
  return skills;
}

export { PROFICIENCY_LEVELS, SKILL_CATEGORIES };

// ── Assessments ─────────────────────────────────────────────────
export function getAssessments() {
  return load(KEYS.assessments, ADMIN_ASSESSMENTS);
}

export function updateAssessment(id, updates) {
  const items = getAssessments();
  const idx = items.findIndex((a) => a.id === id);
  if (idx === -1) return { success: false };
  items[idx] = { ...items[idx], ...updates };
  save(KEYS.assessments, items);
  addAuditEntry('Assessment Updated', items[idx].title);
  return { success: true, assessment: items[idx] };
}

export function toggleAssessmentActive(id) {
  const items = getAssessments();
  const idx = items.findIndex((a) => a.id === id);
  if (idx === -1) return { success: false };
  items[idx].active = !items[idx].active;
  save(KEYS.assessments, items);
  addAuditEntry(items[idx].active ? 'Assessment Activated' : 'Assessment Deactivated', items[idx].title);
  return { success: true, assessment: items[idx] };
}

// ── Questions ───────────────────────────────────────────────────
export function getQuestions() {
  return load(KEYS.questions, ADMIN_QUESTIONS);
}

export function createQuestion(question) {
  const items = getQuestions();
  const newQ = { id: `q_${Date.now()}`, active: true, ...question };
  items.unshift(newQ);
  save(KEYS.questions, items);
  addAuditEntry('Question Created', newQ.text.slice(0, 50));
  return newQ;
}

export function updateQuestion(id, updates) {
  const items = getQuestions();
  const idx = items.findIndex((q) => q.id === id);
  if (idx === -1) return { success: false };
  items[idx] = { ...items[idx], ...updates };
  save(KEYS.questions, items);
  addAuditEntry('Question Updated', items[idx].text.slice(0, 50));
  return { success: true, question: items[idx] };
}

export function deactivateQuestion(id) {
  const items = getQuestions();
  const idx = items.findIndex((q) => q.id === id);
  if (idx === -1) return { success: false };
  items[idx].active = false;
  save(KEYS.questions, items);
  addAuditEntry('Question Deactivated', items[idx].text.slice(0, 50));
  return { success: true };
}

// ── Opportunity Moderation ────────────────────────────────────────
export function getOpportunities() {
  return load(KEYS.opportunities, MODERATION_OPPORTUNITIES);
}

export function moderateOpportunity(id, status) {
  const items = getOpportunities();
  const idx = items.findIndex((o) => o.id === id);
  if (idx === -1) return { success: false };
  items[idx].status = status;
  save(KEYS.opportunities, items);
  addAuditEntry('Opportunity Moderated', `${items[idx].title} → ${status}`);
  return { success: true, opportunity: items[idx] };
}

// ── Verifications ─────────────────────────────────────────────────
export function getVerifications() {
  return load(KEYS.verifications, VERIFICATION_QUEUE);
}

export function processVerification(id, decision, note = '') {
  const items = getVerifications();
  const idx = items.findIndex((v) => v.id === id);
  if (idx === -1) return { success: false };
  const statusMap = { approve: 'Approved', reject: 'Rejected', review: 'Under Review' };
  items[idx].status = statusMap[decision] || decision;
  if (note) items[idx].note = note;
  save(KEYS.verifications, items);
  addAuditEntry(`Verification ${items[idx].status}`, items[idx].entity);
  return { success: true, verification: items[idx] };
}

// ── Content ───────────────────────────────────────────────────────
export function getContent() {
  return load(KEYS.content, CONTENT_ITEMS);
}

export function updateContentStatus(id, status) {
  const items = getContent();
  const idx = items.findIndex((c) => c.id === id);
  if (idx === -1) return { success: false };
  items[idx].status = status;
  save(KEYS.content, items);
  addAuditEntry('Content Updated', `${items[idx].title} → ${status}`);
  return { success: true, content: items[idx] };
}

// ── Audit ─────────────────────────────────────────────────────────
export function getAuditLog() {
  return getPlatformAuditLog();
}

// ── Admin Notifications ───────────────────────────────────────────
export function getAdminNotifications() {
  return load(KEYS.notifications, ADMIN_NOTIFICATIONS);
}

export function markAdminNotificationRead(id) {
  const items = getAdminNotifications();
  const updated = items.map((n) => n.id === id ? { ...n, read: true } : n);
  save(KEYS.notifications, updated);
  return updated;
}

export function markAllAdminNotificationsRead() {
  const updated = getAdminNotifications().map((n) => ({ ...n, read: true }));
  save(KEYS.notifications, updated);
  return updated;
}

export function getAdminUnreadCount() {
  return getAdminNotifications().filter((n) => !n.read).length;
}
