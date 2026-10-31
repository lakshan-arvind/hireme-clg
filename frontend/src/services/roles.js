/**
 * roles.js — the two HireMe portals: job seekers (students) and employers (companies).
 */
import config from '../config/env';

export const ROLES = [
  {
    id: 'student',
    label: 'Student / Job Seeker',
    shortLabel: 'Student',
    description: 'Showcase your skills, take assessments, practise interviews and apply to matched jobs.',
    gradient: 'from-blue-500 to-cyan-500',
    border: 'border-blue-500/40',
    bg: 'bg-blue-500/10',
    text: 'text-blue-400',
    dashboardPath: '/student/dashboard',
  },
  {
    id: 'company',
    label: 'Company / Employer',
    shortLabel: 'Company',
    description: 'Post jobs with required skills, review matched candidates and manage your hiring pipeline.',
    gradient: 'from-indigo-500 to-purple-500',
    border: 'border-indigo-500/40',
    bg: 'bg-indigo-500/10',
    text: 'text-indigo-400',
    dashboardPath: '/dashboard/company',
  },
];

export const ROLE_IDS = ROLES.map((r) => r.id);

export function isPortalRole(roleId) {
  return ROLE_IDS.includes(roleId);
}

export function getRoleMeta(roleId) {
  return ROLES.find((r) => r.id === roleId) || null;
}

export function getDashboardPath(role) {
  return getRoleMeta(role)?.dashboardPath || '/auth';
}

/** Path prefix a signed-in role may visit. */
export function portalPrefixForRole(role) {
  return role === 'company' ? '/dashboard/company' : '/student';
}

// Seeded by the backend in development only (SEED_DEMO_USERS).
const DEMO_CREDENTIALS = {
  student: { email: 'student@hireme.ai', password: 'student123' },
  company: { email: 'company@hireme.ai', password: 'company123' },
};

export function getDemoCredentials(role) {
  return config.isDev ? DEMO_CREDENTIALS[role] || null : null;
}
