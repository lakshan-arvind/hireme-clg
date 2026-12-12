/**
 * portfolioService.js
 * Mock service layer for Digital Portfolio, Skill Verification & Documents.
 * Replace fetch calls when connecting to backend API.
 */

import {
  STUDENT,
  SKILLS,
  SKILL_EVIDENCE,
  CERTIFICATIONS,
  PORTFOLIO_ENHANCED_PROJECTS,
  PORTFOLIO_PRIVACY_DEFAULT,
  VERIFIED_MENTOR_FEEDBACK,
  INTERVIEW_PERFORMANCE,
  STUDENT_DOCUMENTS,
  ACTIVE_INTERNSHIP,
  APPRENTICESHIPS,
  ENHANCED_TRAINING,
  WORKSHOPS,
  ASSESSMENTS,
} from '../data/studentMockData';
import { logAuditEvent, AuditActions } from './auditService';
import { currentUserId } from './authStorage';

// Per user, so two accounts signed in on different tabs keep separate settings.
const privacyKey = () => `hireme_portfolio_privacy_${currentUserId()}`;
const portfolioProfileKey = (userId) => `hireme_portfolio_profile_${userId || 'guest'}`;

export function getPortfolioProfileOverrides(userId) {
  try {
    const raw = localStorage.getItem(portfolioProfileKey(userId));
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function savePortfolioProfileOverrides(userId, partial) {
  const merged = { ...getPortfolioProfileOverrides(userId), ...partial };
  localStorage.setItem(portfolioProfileKey(userId), JSON.stringify(merged));
  return merged;
}

/** Build unified skill list with verification metadata */
function buildPortfolioSkills() {
  const allSkills = [
    ...SKILLS.technical.map((s) => ({ ...s, category: 'Technical' })),
    ...SKILLS.soft.map((s) => ({ ...s, category: 'Soft' })),
    ...SKILLS.domain.map((s) => ({ ...s, category: 'Domain' })),
  ];

  return allSkills.map((skill) => {
    const evidence = SKILL_EVIDENCE.filter((e) =>
      e.skill.toLowerCase() === skill.name.toLowerCase() ||
      skill.name.toLowerCase().includes(e.skill.toLowerCase()) ||
      e.skill.toLowerCase().includes(skill.name.toLowerCase().split(' ')[0])
    );
    const primaryEvidence = evidence[0];
    const verificationType = primaryEvidence?.verificationType || (skill.verified ? 'Assessment Verified' : 'Self Declared');
    return {
      skill: skill.name,
      proficiency: skill.level,
      verificationStatus: skill.verified ? verificationType : 'Self Declared',
      verificationType,
      evidence: primaryEvidence?.evidence || (skill.verified ? 'HireMe platform record' : 'Self-reported in profile'),
      lastUpdated: skill.lastAssessed,
      category: skill.category,
      evidenceRecords: evidence,
      verified: skill.verified || evidence.length > 0,
    };
  });
}

function getVerifiedSkills(skills) {
  return skills.filter((s) => s.verificationType !== 'Self Declared' && s.verified);
}

/** Get portfolio privacy settings (persisted in localStorage) */
export function getPortfolioPrivacy() {
  try {
    const stored = localStorage.getItem(privacyKey());
    if (stored) return { ...PORTFOLIO_PRIVACY_DEFAULT, ...JSON.parse(stored) };
  } catch { /* ignore */ }
  return { ...PORTFOLIO_PRIVACY_DEFAULT };
}

export function savePortfolioPrivacy(settings) {
  const merged = { ...getPortfolioPrivacy(), ...settings };
  localStorage.setItem(privacyKey(), JSON.stringify(merged));
  return merged;
}

/** Full portfolio bundle — single source for portfolio & preview */
export function getPortfolioData(user = null) {
  const skills = buildPortfolioSkills();
  const overrides = user?.id ? getPortfolioProfileOverrides(user.id) : {};
  const name = user?.name || STUDENT.name;
  const graduationYear = overrides.graduationYear || '2027';
  const careerRole = overrides.careerGoal || user?.career_goal || STUDENT.careerGoal.role;
  const targetCompanies = overrides.targetCompanies || STUDENT.careerGoal.targetCompanies;

  return {
    profile: {
      id: user?.id || STUDENT.id,
      name,
      avatar: user?.avatar ?? STUDENT.avatar,
      initials: name.split(' ').map((n) => n[0]).join('').slice(0, 2),
      email: user?.email || STUDENT.email,
      careerGoal: careerRole,
      targetRole: careerRole,
      targetCompanies,
      institution: user?.college || user?.institution_name || STUDENT.college,
      department: user?.branch || user?.department || STUDENT.branch,
      graduationYear,
      degree: user?.degree || STUDENT.degree,
      year: user?.year || STUDENT.year,
      location: user?.location || STUDENT.location,
      linkedin: user?.linkedin || STUDENT.linkedin,
      github: user?.github || STUDENT.github,
      portfolioUrl: user?.portfolio || STUDENT.portfolio,
      employabilityScore: user?.employabilityScore ?? STUDENT.employabilityScore,
      bio: overrides.bio || '',
    },
    resume: {
      lastUpdated: 'Sep 1, 2026',
      status: 'Verified',
      completeness: 92,
      downloadAvailable: true,
    },
    skills,
    verifiedSkills: getVerifiedSkills(skills),
    projects: PORTFOLIO_ENHANCED_PROJECTS,
    internships: [
      {
        id: ACTIVE_INTERNSHIP.id,
        title: ACTIVE_INTERNSHIP.title,
        company: ACTIVE_INTERNSHIP.company,
        role: 'AI Infrastructure Intern',
        startDate: ACTIVE_INTERNSHIP.startDate,
        endDate: ACTIVE_INTERNSHIP.endDate,
        status: ACTIVE_INTERNSHIP.status,
        mentor: ACTIVE_INTERNSHIP.assignedMentor.name,
        outcome: `${ACTIVE_INTERNSHIP.overallCompletion}% complete — Certificate pending Nov 2026`,
        certificate: ACTIVE_INTERNSHIP.certificate,
      },
    ],
    apprenticeships: APPRENTICESHIPS.filter((a) => a.match >= 85).slice(0, 1).map((a) => ({
      title: a.title,
      company: a.company,
      duration: a.duration,
      status: 'Applied',
      stipend: a.stipend,
    })),
    certifications: CERTIFICATIONS,
    training: ENHANCED_TRAINING.map((t) => ({
      name: t.title,
      provider: t.organization,
      duration: t.duration,
      status: t.status,
      certification: t.certification,
      skills: t.skillsCovered,
    })),
    workshops: WORKSHOPS.filter((w) => w.registered).map((w) => ({
      title: w.title,
      speaker: w.speaker,
      date: w.date,
      mode: w.mode,
      status: 'Registered',
    })),
    achievements: STUDENT.achievements,
    industryExperience: [
      ...PORTFOLIO_ENHANCED_PROJECTS.filter((p) => p.company !== 'Academic / Personal').map((p) => ({
        type: 'Industry Project',
        title: p.name,
        organization: p.company,
        role: p.role,
        duration: p.duration,
        outcome: p.evaluation,
      })),
      {
        type: 'Internship',
        title: ACTIVE_INTERNSHIP.title,
        organization: ACTIVE_INTERNSHIP.company,
        role: 'AI Infrastructure Intern',
        duration: ACTIVE_INTERNSHIP.duration,
        outcome: `Progress: ${ACTIVE_INTERNSHIP.overallCompletion}%`,
      },
    ],
    mentorFeedback: VERIFIED_MENTOR_FEEDBACK.filter((f) => f.verified && f.visibility === 'portfolio'),
    assessments: ASSESSMENTS.completed,
    interviewPerformance: INTERVIEW_PERFORMANCE,
    privacy: getPortfolioPrivacy(),
  };
}

/** Role-aware document access */
export function canAccessDocument(doc, viewerRole, viewerId) {
  if (!doc) return false;
  if (viewerRole === 'student' && viewerId === doc.ownerId) return true;
  if (viewerRole === 'admin') return true;
  if (doc.visibility === 'private') return false;
  if (doc.visibility === 'shared' && doc.sharedWith?.includes(viewerRole)) return true;
  if (doc.visibility === 'institution' && viewerRole === 'company') return true;
  if (doc.sharedWith?.includes(viewerRole)) return true;
  return false;
}

/** Log authorized document access — call when user views/downloads a document */
export function logDocumentAccess(doc, viewerRole, viewerId, viewerName = 'User') {
  if (!canAccessDocument(doc, viewerRole, viewerId)) {
    logAuditEvent({
      user: viewerName,
      role: viewerRole,
      action: AuditActions.DOCUMENT_ACCESS,
      entity: doc?.name || 'Unknown document',
      status: 'Failed',
    });
    return { success: false, error: 'Access denied' };
  }
  logAuditEvent({
    user: viewerName,
    role: viewerRole,
    action: AuditActions.DOCUMENT_ACCESS,
    entity: doc.name,
    status: 'Success',
  });
  return { success: true };
}

export function getDocuments(viewerRole = 'student', viewerId = STUDENT.id, ownerId = STUDENT.id) {
  return STUDENT_DOCUMENTS.filter((doc) => {
    if (doc.ownerId !== ownerId) return false;
    return canAccessDocument(doc, viewerRole, viewerId);
  });
}

export function getAllStudentDocuments(ownerId = STUDENT.id) {
  return STUDENT_DOCUMENTS.filter((d) => d.ownerId === ownerId);
}

export function deleteDocument(docId) {
  // Demo: returns success — in production, API call
  const doc = STUDENT_DOCUMENTS.find((d) => d.id === docId);
  if (!doc) return { success: false, error: 'Document not found' };
  return { success: true, message: `"${doc.name}" marked for deletion (demo)` };
}

export function shareDocument(docId, roles = ['company']) {
  const doc = STUDENT_DOCUMENTS.find((d) => d.id === docId);
  if (!doc) return { success: false, error: 'Document not found' };
  return {
    success: true,
    message: `Document shared with: ${roles.join(', ')} (demo)`,
    visibility: 'shared',
    sharedWith: roles,
  };
}

export function exportPortfolio(format = 'txt') {
  const data = getPortfolioData();
  const content = [
    `HireMe Digital Portfolio — ${data.profile.name}`,
    `${data.profile.degree} • ${data.profile.institution}`,
    `Career Goal: ${data.profile.careerGoal}`,
    `Target Companies: ${data.profile.targetCompanies.join(', ')}`,
    '',
    '── Verified Skills ──',
    ...data.verifiedSkills.map((s) => `• ${s.skill} (${s.proficiency}%) — ${s.verificationType}`),
    '',
    '── Projects ──',
    ...data.projects.map((p) => `• ${p.name} @ ${p.company} — ${p.status}`),
    '',
    '── Certifications ──',
    ...data.certifications.filter((c) => c.verified).map((c) => `• ${c.name} — ${c.provider}`),
    '',
    `Generated: ${new Date().toLocaleString()}`,
    'Demo export — connect backend for PDF generation.',
  ].join('\n');

  return {
    filename: `hireme-portfolio-${data.profile.name.replace(/\s+/g, '-').toLowerCase()}.${format}`,
    content,
  };
}

export function demoDownloadFile(filename, content, mimeType = 'text/plain') {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
