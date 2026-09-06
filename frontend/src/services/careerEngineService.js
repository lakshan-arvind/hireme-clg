/**
 * careerEngineService.js
 * HireMe AI Career Engine — central intelligence layer connecting existing modules.
 * Designed for future FastAPI/LLM swap; currently deterministic mock logic.
 */

import {
  STUDENT, SKILLS, SKILL_GAPS, EMPLOYABILITY_BREAKDOWN, LEARNING_PATHS,
  COURSES, ENHANCED_TRAINING, WORKSHOPS, CERTIFICATIONS, MENTORS,
  ENHANCED_MENTORS, APPRENTICESHIPS, INDUSTRY_PROJECTS, ACTIVE_INTERNSHIP,
  INTERVIEW_PERFORMANCE, ASSESSMENTS,
} from '../data/studentMockData';
import { RAW_OPPORTUNITIES, getPersonalizedRecommendations } from '../utils/aiMatchingEngine';
import { getPortfolioData } from './portfolioService';
import { getApplications } from './activityService';

const CACHE = { snapshot: null, ts: 0 };
const CACHE_TTL = 60_000;

/** Invalidate cache (call after user actions that change state) */
export function invalidateCareerEngineCache() {
  CACHE.snapshot = null;
}

function normalizeSkillName(name) {
  return name.toLowerCase().replace(/[^a-z0-9]/g, '');
}

function skillMatches(a, b) {
  const na = normalizeSkillName(a);
  const nb = normalizeSkillName(b);
  return na.includes(nb) || nb.includes(na);
}

/** Build user preferences from existing student career goal + skills */
export function getCareerPreferences() {
  const allSkills = [...SKILLS.technical, ...SKILLS.soft, ...SKILLS.domain].map((s) => s.name);
  return {
    targetRole: STUDENT.careerGoal.role,
    targetIndustry: STUDENT.careerGoal.industry,
    targetCompanies: STUDENT.careerGoal.targetCompanies,
    targetSalary: STUDENT.careerGoal.targetSalary,
    targetDate: STUDENT.careerGoal.targetDate,
    readiness: STUDENT.careerGoal.readiness,
    preferredLocation: 'Bangalore, KA',
    workMode: 'Hybrid',
    targetRoles: [STUDENT.careerGoal.role, 'Full Stack Engineer', 'Data Scientist'],
    preferredIndustries: [STUDENT.careerGoal.industry, 'E-Commerce', 'Enterprise SaaS'],
    technicalSkills: allSkills,
    workModes: ['Hybrid', 'Remote'],
    locations: ['Bangalore, KA', 'Hyderabad, TS', 'Chennai, TN'],
    dreamCompanies: STUDENT.careerGoal.targetCompanies,
  };
}

/** Unified skill profile from all existing sources — no invented skills */
export function getUnifiedSkillProfile() {
  const portfolio = getPortfolioData();
  const sources = [];

  [...SKILLS.technical, ...SKILLS.soft, ...SKILLS.domain].forEach((s) => {
    sources.push({
      name: s.name,
      level: s.level,
      verified: s.verified,
      source: s.verified ? 'Assessment Verified' : 'Self Declared',
      category: SKILLS.technical.includes(s) ? 'technical' : SKILLS.soft.includes(s) ? 'soft' : 'domain',
    });
  });

  ASSESSMENTS.completed.forEach((a) => {
    if (a.domain) {
      const existing = sources.find((s) => skillMatches(s.name, a.domain));
      if (existing) existing.source = 'Assessment Verified';
    }
  });

  portfolio.certifications?.forEach((c) => {
    c.skills?.forEach((sk) => {
      if (!sources.some((s) => skillMatches(s.name, sk))) {
        sources.push({ name: sk, level: 75, verified: true, source: 'Certification Verified', category: 'technical' });
      }
    });
  });

  portfolio.projects?.forEach((p) => {
    p.skills?.forEach((sk) => {
      const existing = sources.find((s) => skillMatches(s.name, sk));
      if (existing) existing.source = existing.verified ? existing.source : 'Project Evidence';
    });
  });

  if (ACTIVE_INTERNSHIP) {
    ['Python', 'FastAPI', 'Machine Learning'].forEach((sk) => {
      const existing = sources.find((s) => skillMatches(s.name, sk));
      if (existing) existing.source = 'Internship Verified';
    });
  }

  INTERVIEW_PERFORMANCE?.mockInterviews?.forEach((iv) => {
    iv.strengths?.forEach((sk) => {
      const existing = sources.find((s) => skillMatches(s.name, sk.split(' ')[0]));
      if (existing) existing.source = 'Interview Performance';
    });
  });

  return {
    skills: sources,
    totalSkills: sources.length,
    verifiedCount: sources.filter((s) => s.verified || s.source !== 'Self Declared').length,
    avgLevel: Math.round(sources.reduce((sum, s) => sum + s.level, 0) / sources.length),
    employabilityScore: STUDENT.employabilityScore,
    breakdown: EMPLOYABILITY_BREAKDOWN,
  };
}

/** Required skills for target role from matching opportunities */
export function getRequiredSkills() {
  const prefs = getCareerPreferences();
  const targetRole = prefs.targetRole.toLowerCase();
  const targetCompanies = prefs.targetCompanies.map((c) => c.toLowerCase());

  const matchingOpps = RAW_OPPORTUNITIES.filter((o) => {
    const roleMatch = o.category.toLowerCase().includes(targetRole.split('/')[0]) ||
      o.title.toLowerCase().includes('ml') && targetRole.includes('ml') ||
      o.title.toLowerCase().includes('engineer');
    const companyMatch = targetCompanies.some((tc) => o.companyKey.toLowerCase().includes(tc) || tc.includes(o.companyKey.toLowerCase()));
    return roleMatch || companyMatch;
  });

  const skillMap = {};
  matchingOpps.forEach((o) => {
    o.skills.forEach((sk) => {
      if (!skillMap[sk]) skillMap[sk] = { name: sk, requiredLevel: 75, demandCount: 0, opportunities: [] };
      skillMap[sk].demandCount += 1;
      skillMap[sk].opportunities.push(o.title);
      if (o.companyKey && targetCompanies.some((tc) => o.companyKey.toLowerCase().includes(tc))) {
        skillMap[sk].requiredLevel = Math.max(skillMap[sk].requiredLevel, 80);
      }
    });
  });

  const profile = getUnifiedSkillProfile();
  return Object.values(skillMap).map((req) => {
    const current = profile.skills.find((s) => skillMatches(s.name, req.name));
    const currentLevel = current?.level ?? 0;
    const gap = Math.max(0, req.requiredLevel - currentLevel);
    const demandPct = matchingOpps.length > 0 ? Math.round((req.demandCount / matchingOpps.length) * 100) : 0;
    return {
      skill: req.name,
      currentLevel,
      requiredLevel: req.requiredLevel,
      gap,
      demandPct,
      hasSkill: currentLevel > 0,
    };
  }).sort((a, b) => b.gap - a.gap);
}

/** Prioritized skill gaps using existing SKILL_GAPS data */
export function getPrioritizedSkillGaps() {
  const severityMap = { critical: 'Critical', moderate: 'High', high: 'High', medium: 'Medium', low: 'Low' };
  return SKILL_GAPS.map((g) => ({
    skill: g.skill,
    currentLevel: g.current,
    requiredLevel: g.required,
    gap: g.gap,
    priority: severityMap[g.severity] || 'Medium',
    reason: g.impact,
    recommendation: g.recommendation,
  })).sort((a, b) => {
    const order = { Critical: 0, High: 1, Medium: 2, Low: 3 };
    return (order[a.priority] ?? 2) - (order[b.priority] ?? 2);
  });
}

/** Generate cross-module recommendations with explanations */
export function getRecommendations() {
  const prefs = getCareerPreferences();
  const gaps = getPrioritizedSkillGaps();
  const topGap = gaps[0];
  const recs = [];

  COURSES.filter((c) => !c.enrolled || c.progress < 100).slice(0, 2).forEach((c) => {
    const relatedSkill = c.tags?.[0] || topGap?.skill;
    recs.push({
      id: c.id, title: c.title, type: 'Course', relatedSkill,
      relevance: c.progress > 0 ? `${c.progress}% complete` : 'New',
      eligibility: 'Eligible', reason: `Recommended because it addresses your ${relatedSkill} skill gap.`,
    });
  });

  ENHANCED_TRAINING.slice(0, 2).forEach((t) => {
    recs.push({
      id: t.id, title: t.title, type: 'Training', relatedSkill: t.skillsCovered?.[0] || 'Technical',
      relevance: `${t.aiMatchScore || 85}% match`, eligibility: 'Eligible',
      reason: `Recommended because your target role requires ${t.skillsCovered?.slice(0, 2).join(' & ') || 'these skills'}.`,
    });
  });

  CERTIFICATIONS.slice(0, 1).forEach((c) => {
    recs.push({
      id: c.id || c.name, title: c.name, type: 'Certification', relatedSkill: c.skills?.[0],
      relevance: 'Industry recognized', eligibility: 'Eligible',
      reason: 'Recommended because completing this certification strengthens your portfolio evidence.',
    });
  });

  WORKSHOPS.slice(0, 1).forEach((w) => {
    recs.push({
      id: w.id, title: w.title, type: 'Workshop', relatedSkill: w.tags?.[0],
      relevance: w.date, eligibility: 'Open', reason: 'Recommended because workshops provide hands-on experience in emerging areas.',
    });
  });

  INDUSTRY_PROJECTS.slice(0, 1).forEach((p) => {
    recs.push({
      id: p.id, title: p.title, type: 'Industry Project', relatedSkill: p.skills?.[0],
      relevance: `${p.company}`, eligibility: 'Eligible',
      reason: 'Recommended because this project provides experience in a missing skill area.',
    });
  });

  getPersonalizedRecommendations(prefs).slice(0, 3).forEach((o) => {
    recs.push({
      id: o.id, title: o.title, type: o.type.includes('Internship') ? 'Internship' : 'Job',
      relatedSkill: o.skills[0], relevance: `${o.matchPercentage}% match`, eligibility: o.matchPercentage >= 75 ? 'Eligible' : 'Needs improvement',
      reason: o.matchPercentage >= 75
        ? 'Recommended because your skills align with this opportunity.'
        : 'Recommended to build experience — some skill gaps remain.',
      organization: o.company,
    });
  });

  APPRENTICESHIPS.slice(0, 1).forEach((a) => {
    recs.push({
      id: a.id, title: a.title, type: 'Apprenticeship', relatedSkill: a.domain,
      relevance: `${a.match}% match`, eligibility: 'Eligible',
      reason: 'Recommended because apprenticeships bridge academic skills with industry practice.',
    });
  });

  ENHANCED_MENTORS.slice(0, 1).forEach((m) => {
    recs.push({
      id: m.id, title: `${m.name} — Mentorship`, type: 'Mentor', relatedSkill: m.expertise?.[0] || m.skills?.[0],
      relevance: m.company, eligibility: 'Eligible',
      reason: 'Recommended because mentorship accelerates career guidance for your target role.',
    });
  });

  LEARNING_PATHS.filter((lp) => lp.progress < 100).slice(0, 1).forEach((lp) => {
    recs.push({
      id: lp.id, title: lp.title, type: 'Learning Path', relatedSkill: lp.skills?.[0],
      relevance: `${lp.progress}% complete`, eligibility: 'Enrolled',
      reason: 'Recommended because you have completed prerequisite skills for the next module.',
    });
  });

  return recs;
}

/** Career journey stages with status from actual user state */
export function getCareerJourneyStages() {
  const profile = getUnifiedSkillProfile();
  const apps = getApplications();
  const prefs = getCareerPreferences();
  const gaps = getPrioritizedSkillGaps();
  const criticalGaps = gaps.filter((g) => g.priority === 'Critical').length;
  const learningProgress = LEARNING_PATHS.reduce((sum, lp) => sum + lp.progress, 0) / LEARNING_PATHS.length;
  const hasInternship = !!ACTIVE_INTERNSHIP;
  const interviewDone = INTERVIEW_PERFORMANCE?.mockInterviews?.length > 0;
  const assessmentsDone = ASSESSMENTS.completed.length;

  const stages = [
    { id: 'skills', label: 'Current Skills', status: profile.totalSkills >= 10 ? 'completed' : 'active', completion: Math.min(100, profile.totalSkills * 8), nextAction: profile.totalSkills >= 10 ? null : 'Complete skill assessments', link: 'skill-profile' },
    { id: 'target', label: 'Target Career', status: prefs.targetRole ? 'completed' : 'pending', completion: prefs.targetRole ? 100 : 0, nextAction: !prefs.targetRole ? 'Set career goals' : null, link: 'career-goals' },
    { id: 'gaps', label: 'Skill Gap Analysis', status: criticalGaps === 0 ? 'completed' : 'active', completion: Math.max(0, 100 - criticalGaps * 25), nextAction: criticalGaps > 0 ? `Address ${criticalGaps} critical gap(s)` : null, link: 'skill-gaps' },
    { id: 'learning', label: 'Personalized Learning', status: learningProgress >= 50 ? 'active' : 'pending', completion: Math.round(learningProgress), nextAction: learningProgress < 50 ? 'Continue learning paths' : null, link: 'learning' },
    { id: 'training', label: 'Training & Certification', status: ASSESSMENTS.completed.filter((a) => a.badge).length >= 2 ? 'active' : 'pending', completion: Math.min(100, ASSESSMENTS.completed.length * 15), nextAction: 'Enroll in recommended training', link: 'training' },
    { id: 'projects', label: 'Industry Project', status: 'pending', completion: 40, nextAction: 'Apply for industry project', link: 'industry-projects' },
    { id: 'internship', label: 'Internship', status: hasInternship ? 'completed' : 'pending', completion: hasInternship ? 100 : 20, nextAction: hasInternship ? null : 'Apply for internships', link: 'internships' },
    { id: 'interview', label: 'AI Mock Interview', status: interviewDone ? 'completed' : 'pending', completion: interviewDone ? 100 : 30, nextAction: interviewDone ? 'Retake for higher score' : 'Schedule mock interview', link: 'ai-interview' },
    { id: 'readiness', label: 'Placement Readiness', status: prefs.readiness >= 80 ? 'completed' : 'active', completion: prefs.readiness, nextAction: prefs.readiness < 80 ? 'Close remaining skill gaps' : null, link: 'skill-gaps' },
    { id: 'matching', label: 'AI Job Matching', status: 'active', completion: 75, nextAction: 'Browse matched opportunities', link: 'jobs' },
    { id: 'applications', label: 'Applications', status: apps.length >= 3 ? 'active' : 'pending', completion: Math.min(100, apps.length * 20), nextAction: 'Track application status', link: 'applications' },
    { id: 'portfolio', label: 'Digital Portfolio', status: STUDENT.profileCompleteness >= 75 ? 'completed' : 'active', completion: STUDENT.profileCompleteness, nextAction: 'Update portfolio', link: 'portfolio' },
  ];

  return stages;
}

/** Personalized roadmap from actual state */
export function getCareerRoadmap() {
  const gaps = getPrioritizedSkillGaps();
  const prefs = getCareerPreferences();
  const topGap = gaps[0];
  const steps = [
    { label: 'Current State', description: `${STUDENT.employabilityScore}/100 employability • ${prefs.targetRole}`, status: 'completed' },
  ];

  if (topGap) {
    steps.push({ label: `Improve ${topGap.skill}`, description: topGap.recommendation, status: topGap.priority === 'Critical' ? 'active' : 'pending' });
  }

  const pendingCert = CERTIFICATIONS.find((c) => !c.verified);
  if (pendingCert) {
    steps.push({ label: 'Complete certification', description: pendingCert.name, status: 'pending' });
  }

  steps.push({ label: 'Build industry project', description: 'Gain hands-on experience in target skills', status: 'pending' });

  if (!ACTIVE_INTERNSHIP) {
    steps.push({ label: 'Apply for internship', description: `Target: ${prefs.targetCompanies[0]} or similar`, status: 'pending' });
  }

  steps.push({ label: 'Complete mock interview', description: 'Aim for >85% in system design round', status: INTERVIEW_PERFORMANCE?.mockInterviews?.length ? 'completed' : 'pending' });
  steps.push({ label: 'Reach placement readiness', description: `Current: ${prefs.readiness}% — target 85%+`, status: prefs.readiness >= 85 ? 'completed' : 'active' });
  steps.push({ label: 'Apply to target companies', description: prefs.targetCompanies.join(', '), status: 'goal' });

  return steps;
}

/** Alternative career paths based on skill similarity */
export function getAlternativeCareerPaths() {
  const profile = getUnifiedSkillProfile();
  const skillNames = profile.skills.map((s) => s.name.toLowerCase());

  const roles = [
    { role: 'AI/ML Engineer', skills: ['python', 'machine learning', 'pytorch', 'tensorflow'], related: ['Data Scientist', 'MLOps Engineer', 'Research Engineer'] },
    { role: 'Full Stack Developer', skills: ['react', 'node', 'python', 'sql'], related: ['Frontend Developer', 'Backend Developer', 'QA Automation Engineer'] },
    { role: 'Data Scientist', skills: ['python', 'machine learning', 'statistics', 'sql'], related: ['Data Analyst', 'AI/ML Engineer', 'Business Intelligence'] },
    { role: 'Backend Developer', skills: ['python', 'fastapi', 'sql', 'docker'], related: ['Full Stack Developer', 'DevOps Engineer', 'Cloud Engineer'] },
  ];

  const targetRole = STUDENT.careerGoal.role;
  const current = roles.find((r) => r.role.toLowerCase().includes(targetRole.toLowerCase().split('/')[0])) || roles[0];

  const overlap = (required) => required.filter((s) => skillNames.some((sn) => sn.includes(s) || s.includes(sn))).length / required.length;

  return {
    primary: targetRole,
    alternatives: current.related.map((alt) => {
      const altRole = roles.find((r) => r.role === alt) || { skills: ['python', 'sql'] };
      const match = Math.round(overlap(altRole.skills) * 100);
      return {
        role: alt,
        skillMatch: match,
        note: match >= 70
          ? `Your current skills align well with ${alt} based on overlapping technical competencies.`
          : `Partial skill overlap — additional learning may be needed for ${alt}.`,
        disclaimer: 'This is guidance based on skill similarity, not a guarantee of career suitability.',
      };
    }),
  };
}

/** Deterministic career guidance — mock AI abstraction */
export function askCareerGuidance(question) {
  const q = question.toLowerCase().trim();
  const gaps = getPrioritizedSkillGaps();
  const prefs = getCareerPreferences();
  const profile = getUnifiedSkillProfile();
  const recs = getRecommendations();
  const topGap = gaps[0];
  const stages = getCareerJourneyStages();
  const nextStage = stages.find((s) => s.status === 'active' || s.status === 'pending');

  if (q.includes('learn next') || q.includes('what should i')) {
    return {
      answer: topGap
        ? `Based on your profile, prioritize **${topGap.skill}** (${topGap.priority} priority). ${topGap.reason}. Start with: ${topGap.recommendation}.`
        : 'Your skill gaps are manageable. Focus on mock interviews and applying to matched opportunities.',
      sources: ['SKILL_GAPS', 'LEARNING_PATHS'],
      confidence: 'high',
    };
  }

  if (q.includes('prioritize') || q.includes('which skill')) {
    const critical = gaps.filter((g) => g.priority === 'Critical');
    return {
      answer: critical.length
        ? `Critical priorities: ${critical.map((g) => g.skill).join(', ')}. ${critical[0].reason}`
        : `Top priority: ${topGap?.skill || 'Communication'} — ${topGap?.reason || 'minor improvement for leadership roles'}.`,
      sources: ['SKILL_GAPS'],
      confidence: 'high',
    };
  }

  if (q.includes('ready') || q.includes('am i eligible')) {
    const role = q.match(/ready for (.+)\?/i)?.[1] || prefs.targetRole;
    const readiness = prefs.readiness;
    return {
      answer: readiness >= 80
        ? `You are ${readiness}% placement-ready for ${role}. ${readiness >= 85 ? 'You can start applying to target companies.' : 'Close remaining gaps before high-competition roles.'}`
        : `Current readiness: ${readiness}%. Focus on ${topGap?.skill || 'core skills'} before applying to ${role}.`,
      sources: ['careerGoal.readiness', 'SKILL_GAPS'],
      confidence: 'medium',
    };
  }

  if (q.includes('match') || q.includes('opportunities')) {
    const jobRecs = recs.filter((r) => r.type === 'Job' || r.type === 'Internship').slice(0, 3);
    return {
      answer: jobRecs.length
        ? `Top matches: ${jobRecs.map((r) => `${r.title} (${r.relevance})`).join('; ')}. Browse Jobs & Matching for the full list.`
        : 'Complete your skill profile and career preferences to unlock personalized matching.',
      sources: ['aiMatchingEngine', 'RAW_OPPORTUNITIES'],
      confidence: 'high',
    };
  }

  if (q.includes('not eligible') || q.includes('why am i')) {
    return {
      answer: topGap
        ? `Eligibility gaps likely relate to **${topGap.skill}** (current: ${topGap.currentLevel}%, required: ${topGap.requiredLevel}%). ${topGap.reason}`
        : 'Review individual opportunity requirements in Jobs & Matching for specific eligibility criteria.',
      sources: ['SKILL_GAPS', 'RAW_OPPORTUNITIES'],
      confidence: 'medium',
    };
  }

  if (q.includes('improve') || q.includes('what can i do')) {
    return {
      answer: `Next recommended step: ${nextStage?.nextAction || 'Update your portfolio'}. Current employability: ${profile.employabilityScore}/100. Top gap: ${topGap?.skill || 'none'}.`,
      sources: ['Career Journey', 'EMPLOYABILITY_BREAKDOWN'],
      confidence: 'high',
    };
  }

  return {
    answer: `Based on your profile (${prefs.targetRole}, ${prefs.readiness}% readiness): prioritize ${topGap?.skill || 'skill development'}, then explore matched opportunities. Ask about learning, readiness, matching, or eligibility.`,
    sources: ['careerEngine'],
    confidence: 'medium',
  };
}

/** Full engine snapshot — cached */
export function getCareerEngineSnapshot() {
  const now = Date.now();
  if (CACHE.snapshot && now - CACHE.ts < CACHE_TTL) return CACHE.snapshot;

  CACHE.snapshot = {
    preferences: getCareerPreferences(),
    skillProfile: getUnifiedSkillProfile(),
    requiredSkills: getRequiredSkills(),
    prioritizedGaps: getPrioritizedSkillGaps(),
    recommendations: getRecommendations(),
    journeyStages: getCareerJourneyStages(),
    roadmap: getCareerRoadmap(),
    alternativePaths: getAlternativeCareerPaths(),
    matchedOpportunities: getPersonalizedRecommendations(getCareerPreferences()).slice(0, 5),
    disclaimer: 'AI recommendations are guidance and do not guarantee employment, selection, or placement.',
    generatedAt: new Date().toISOString(),
  };
  CACHE.ts = now;
  return CACHE.snapshot;
}

export const CAREER_ENGINE_DISCLAIMER = 'AI recommendations are guidance and do not guarantee employment, selection, or placement.';
