/**
 * Skill profile & gaps synced from skill assessment (API + local cache).
 */
import { apiRequest } from './apiClient';
import { SKILLS, SKILL_GAPS } from '../data/studentMockData';
const CACHE_KEY = 'hireme_skill_profile_cache';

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

/** Merge assessment skills into base mock (assessment wins on same name). */
export function mergeSkillLists(base, incoming) {
  const out = {
    technical: [...(base.technical || [])],
    soft: [...(base.soft || [])],
    domain: [...(base.domain || [])],
  };
  ['technical', 'soft', 'domain'].forEach((cat) => {
    (incoming[cat] || []).forEach((sk) => {
      const idx = out[cat].findIndex((x) => x.name.toLowerCase() === sk.name.toLowerCase());
      if (idx >= 0) out[cat][idx] = { ...out[cat][idx], ...sk, verified: true };
      else out[cat].push(sk);
    });
  });
  return out;
}

export async function fetchSkillDashboard(userId) {
  try {
    const data = await apiRequest('/students/skill-profile');
    writeCache(userId, data);
    return data;
  } catch {
    const cached = readCache(userId);
    if (cached) return cached;
    return {
      skill_profile: SKILLS,
      skill_gaps: SKILL_GAPS,
      course_recommendations: [],
      last_assessment_score: null,
    };
  }
}

export function saveReportToLocalProfile(userId, report) {
  if (!report) return;
  const payload = {
    skill_profile: report.skill_profile_update || report.skill_profile,
    skill_gaps: report.skill_gaps || [],
    course_recommendations: report.course_recommendations || [],
    last_assessment_score: report.overall_score,
    last_assessment_at: new Date().toISOString(),
  };
  writeCache(userId, payload);
  window.dispatchEvent(new CustomEvent('hireme:skill-profile-updated', { detail: payload }));
}

export function getMergedSkills(dashboard) {
  const incoming = dashboard?.skill_profile;
  if (!incoming || (!incoming.technical?.length && !incoming.soft?.length && !incoming.domain?.length)) {
    return SKILLS;
  }
  return mergeSkillLists(SKILLS, incoming);
}

export function getActiveSkillGaps(dashboard) {
  if (dashboard?.skill_gaps?.length) return dashboard.skill_gaps;
  return SKILL_GAPS;
}

export function gapsToLearningResources(dashboard) {
  const recs = dashboard?.course_recommendations;
  if (recs?.length) {
    return recs.map((block) => ({
      gapSkill: block.gap_skill,
      gapSeverity: `${block.severity} (−${block.gap_points}% gap)`,
      resources: (block.courses || []).map((c) => ({
        id: c.id,
        title: c.title,
        platform: `${c.platform} (${c.provider})`,
        logo: c.platform === 'Udemy' ? '🟣' : c.platform === 'Coursera' ? '🎓' : '📘',
        difficulty: c.level,
        duration: c.duration,
        certificate: c.certificate ? 'Certificate included' : 'Completion badge',
        skillsCovered: c.skills_covered || [],
        link: c.url,
      })),
    }));
  }
  return null;
}

export default {
  fetchSkillDashboard,
  saveReportToLocalProfile,
  getMergedSkills,
  getActiveSkillGaps,
  gapsToLearningResources,
};
