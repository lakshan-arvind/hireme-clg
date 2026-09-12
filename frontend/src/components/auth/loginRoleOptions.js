import { ROLES } from '../../services/mockAuth';

/** Roles available on the unified sign-in dropdown (actual auth role ids). */
export const SIGN_IN_ROLE_OPTIONS = [
  { id: 'student', label: 'Student' },
  { id: 'company', label: 'Company / Industry' },
  { id: 'institution', label: 'Institution Admin' },
  { id: 'academician', label: 'Faculty Member' },
  { id: 'admin', label: 'Platform Admin' },
];

export function getSignInRoleLabel(roleId) {
  const opt = SIGN_IN_ROLE_OPTIONS.find((r) => r.id === roleId);
  if (opt) return opt.label;
  return ROLES.find((r) => r.id === roleId)?.label || roleId;
}

export function normalizeLoginRoleParam(roleParam) {
  if (!roleParam) return null;
  if (roleParam === 'institution-faculty') return null;
  if (SIGN_IN_ROLE_OPTIONS.some((r) => r.id === roleParam)) return roleParam;
  return null;
}
