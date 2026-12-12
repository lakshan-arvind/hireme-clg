/**
 * Skill profile & gaps from the student's latest Skill Analyser run (API), with a
 * per-user cache so the page still shows the last result if the API is briefly
 * unreachable. Nothing is ever filled with sample skills.
 */
import { apiRequest } from './apiClient';

const CACHE_KEY = 'hireme_skill_profile_cache';
const EMPTY_PROFILE = { technical: [], soft: [], domain: [] };
const EMPTY_DASHBOARD = {
  skill_profile: EMPTY_PROFILE,
  skill_gaps: [],
  course_recommendations: [],
  last_assessment_score: null,
  last_assessment_at: null,
};

function cacheKey(userId) {
  return `${CACHE_KEY}_${userId || 'guest'}`;
}

function readCache(userId) {
  try {
    const raw = localStorage.getItem(cacheKey(userId));
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeCache(userId, data) {
  try {
    localStorage.setItem(cacheKey(userId), JSON.stringify({ ...data, cachedAt: Date.now() }));
  } catch {
    /* ignore */
  }
}

export async function fetchSkillDashboard(userId) {
  try {
    const data = await apiRequest('/students/skill-profile');
    writeCache(userId, data);
    return { ...EMPTY_DASHBOARD, ...data };
  } catch {
    return { ...EMPTY_DASHBOARD, ...(readCache(userId) || {}) };
  }
}

/** Called by the Skill Analyser when a report is ready, so open pages refresh at once. */
export function saveReportToLocalProfile(userId, report) {
  if (!report) return;
  const payload = {
    skill_profile: report.skill_profile_update || report.skill_profile || EMPTY_PROFILE,
    skill_gaps: report.skill_gaps || [],
    course_recommendations: report.course_recommendations || [],
    last_assessment_score: report.overall_score,
    last_assessment_at: new Date().toISOString(),
  };
  writeCache(userId, payload);
  window.dispatchEvent(new CustomEvent('hireme:skill-profile-updated', { detail: payload }));
}

/** Assessed skills by category ({ technical, soft, domain }), empty lists when none. */
export function getAssessedSkills(dashboard) {
  const p = dashboard?.skill_profile || {};
  return {
    technical: p.technical || [],
    soft: p.soft || [],
    domain: p.domain || [],
  };
}

export default { fetchSkillDashboard, saveReportToLocalProfile, getAssessedSkills };
