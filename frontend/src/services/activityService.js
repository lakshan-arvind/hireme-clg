/**
 * activityService.js
 * Central activity, notification & application state with synchronization.
 * Replace localStorage persistence with API calls when connecting backend.
 */

import {
  STUDENT, APPLICATIONS as SEED_APPLICATIONS, NOTIFICATIONS as SEED_NOTIFICATIONS,
  ACTIVITIES as SEED_ACTIVITIES, INTERVIEWS,
} from '../data/studentMockData';
import { COMPANY_NOTIFICATIONS } from '../data/companyMockData';
import { FACULTY_NOTIFICATIONS } from '../data/academicianMockData';
import { INSTITUTION_NOTIFICATIONS } from '../data/institutionMockData';
import { logAuditEvent, AuditActions } from './auditService';

const KEYS = {
  applications: 'hireme_applications',
  notifications: 'hireme_notifications',
  activities: 'hireme_activities',
};

export const APPLICATION_STATUSES = [
  'Applied', 'Under Review', 'Shortlisted', 'Interview', 'Selected',
  'Rejected', 'Withdrawn', 'Completed', 'Placed',
];

export const NOTIFICATION_CATEGORIES = [
  'Applications', 'Interviews', 'Jobs', 'Internships', 'Projects',
  'Learning', 'Training', 'Mentorship', 'Recruitment', 'Verification', 'System',
];

/** Build rich application records with timeline from seed data */
function buildSeedApplications() {
  const timelines = {
    app_001: [
      { status: 'Applied', date: 'Sep 3, 2026', note: 'Application submitted successfully' },
      { status: 'Under Review', date: 'Sep 4, 2026', note: 'HR team reviewing profile' },
      { status: 'Shortlisted', date: 'Sep 5, 2026', note: 'Shortlisted for online assessment' },
    ],
    app_002: [
      { status: 'Applied', date: 'Aug 28, 2026', note: 'Application submitted' },
      { status: 'Under Review', date: 'Aug 29, 2026', note: 'Resume screened by ATS' },
      { status: 'Shortlisted', date: 'Sep 1, 2026', note: 'Moved to technical round' },
      { status: 'Interview', date: 'Sep 5, 2026', note: 'Technical interview scheduled Sep 8' },
    ],
    app_003: [
      { status: 'Applied', date: 'Aug 20, 2026', note: 'Application submitted' },
      { status: 'Under Review', date: 'Aug 22, 2026', note: 'Awaiting recruiter review' },
    ],
    app_004: [
      { status: 'Applied', date: 'Aug 15, 2026', note: 'Application submitted' },
      { status: 'Under Review', date: 'Aug 17, 2026', note: 'Profile reviewed' },
      { status: 'Shortlisted', date: 'Aug 20, 2026', note: 'Shortlisted for coding round' },
      { status: 'Interview', date: 'Aug 25, 2026', note: 'Technical interview completed' },
      { status: 'Rejected', date: 'Aug 28, 2026', note: 'System Design gap identified' },
    ],
    app_005: [
      { status: 'Applied', date: 'Sep 1, 2026', note: 'Application submitted' },
    ],
    app_006: [
      { status: 'Applied', date: 'Sep 2, 2026', note: 'Applied for industry project' },
      { status: 'Under Review', date: 'Sep 3, 2026', note: 'Project mentor reviewing' },
      { status: 'Shortlisted', date: 'Sep 4, 2026', note: 'Selected for project team' },
      { status: 'Completed', date: 'Sep 5, 2026', note: 'Project assignment confirmed' },
    ],
    app_007: [
      { status: 'Applied', date: 'Aug 30, 2026', note: 'Mentorship request sent' },
      { status: 'Under Review', date: 'Sep 1, 2026', note: 'Mentor reviewing profile' },
      { status: 'Selected', date: 'Sep 2, 2026', note: 'Mentorship session confirmed' },
    ],
    app_008: [
      { status: 'Applied', date: 'Sep 4, 2026', note: 'Registered for training bootcamp' },
      { status: 'Under Review', date: 'Sep 5, 2026', note: 'Seat allocation pending' },
    ],
  };

  const stageMap = {
    Applied: 'Applied', Shortlisted: 'Shortlisted', Interview: 'Interview',
    Offer: 'Selected', Rejected: 'Rejected', Selected: 'Selected',
    Completed: 'Completed', Placed: 'Placed',
  };

  const typeCategoryMap = {
    'Full-time': 'Jobs', Internship: 'Internships', Apprenticeship: 'Apprenticeships',
    Project: 'Projects', Training: 'Training', Mentorship: 'Mentorship', Research: 'Research',
  };

  const base = SEED_APPLICATIONS.map((app) => ({
    ...app,
    status: stageMap[app.stage] || app.stage,
    category: typeCategoryMap[app.type] || app.type || 'Other',
    opportunityType: app.type,
    location: app.location || 'Bangalore, KA',
    workMode: app.workMode || 'Hybrid',
    eligibility: app.eligibility || 'Eligible',
    skills: app.skills || ['Python', 'Machine Learning'],
    matchScore: app.matchScore || 85,
    documentsSubmitted: app.documentsSubmitted || ['Resume — Rahul Sharma.pdf'],
    interview: INTERVIEWS.find((iv) => iv.company === app.company && iv.role.includes(app.jobTitle.split(' ')[0])) || null,
    timeline: timelines[app.id] || [{ status: 'Applied', date: app.appliedDate, note: 'Application submitted' }],
    relatedNotifications: [],
  }));

  const extra = [
    {
      id: 'app_006', jobTitle: 'Campus Placement Analytics Dashboard', company: 'HireMe Platform',
      logo: '🎓', appliedDate: 'Sep 2, 2026', stage: 'Completed', type: 'Project',
      nextAction: 'Project kickoff Sep 10', location: 'Remote', workMode: 'Remote',
      eligibility: 'Eligible', skills: ['React', 'Node.js', 'PostgreSQL'], matchScore: 91,
    },
    {
      id: 'app_007', jobTitle: 'AI/ML Career Mentorship', company: 'Google DeepMind',
      logo: '🌐', appliedDate: 'Aug 30, 2026', stage: 'Selected', type: 'Mentorship',
      nextAction: 'Session on Sep 9 at 6:00 PM', location: 'Online', workMode: 'Remote',
      eligibility: 'Eligible', skills: ['Career Guidance', 'System Design'], matchScore: 94,
    },
    {
      id: 'app_008', jobTitle: 'System Design Bootcamp', company: 'Educative.io x HireMe',
      logo: '📚', appliedDate: 'Sep 4, 2026', stage: 'Applied', type: 'Training',
      nextAction: 'Awaiting seat confirmation', location: 'Online', workMode: 'Remote',
      eligibility: 'Eligible', skills: ['System Design', 'Microservices'], matchScore: 96,
    },
  ].map((app) => {
    const mapped = base.find((b) => b.id === app.id);
    if (mapped) return mapped;
    return {
      ...app,
      status: stageMap[app.stage] || app.stage,
      category: typeCategoryMap[app.type] || 'Other',
      opportunityType: app.type,
      documentsSubmitted: ['Resume — Rahul Sharma.pdf'],
      interview: null,
      timeline: timelines[app.id] || [{ status: 'Applied', date: app.appliedDate, note: 'Application submitted' }],
      relatedNotifications: [],
    };
  });

  const ids = new Set(base.map((b) => b.id));
  return [...base, ...extra.filter((e) => !ids.has(e.id))];
}

function buildSeedActivities() {
  return SEED_ACTIVITIES.map((a, i) => ({
    id: `act_${i + 1}`,
    userId: STUDENT.id,
    type: a.type,
    title: a.text.split('—')[0]?.trim() || a.text,
    description: a.text,
    entityType: a.type,
    entityId: null,
    timestamp: a.time,
    metadata: { color: a.color },
  }));
}

function buildSeedNotifications(role = 'student') {
  if (role === 'company') {
    return COMPANY_NOTIFICATIONS.map((n, i) => ({
      id: n.id || `cn_${i}`, userId: 'usr_cmp_001', role: 'company',
      category: n.title.includes('Interview') ? 'Interviews' : n.title.includes('Applicant') ? 'Applications' : 'Recruitment',
      title: n.title, message: n.message, timestamp: n.time, read: !n.unread,
      type: 'recruitment', entityType: 'application', entityId: null,
    }));
  }
  if (role === 'academician') {
    return FACULTY_NOTIFICATIONS.map((n, i) => ({
      id: n.id || `fn_${i}`, userId: 'usr_fac_001', role: 'academician',
      category: n.title?.includes('Research') ? 'Applications' : 'Training',
      title: n.title, message: n.message, timestamp: n.time, read: !n.unread,
      type: 'research', entityType: 'opportunity', entityId: null,
    }));
  }
  if (role === 'institution') {
    return INSTITUTION_NOTIFICATIONS.map((n) => ({
      id: n.id, userId: 'usr_ins_001', role: 'institution',
      category: n.type === 'placed' ? 'Recruitment' : n.type === 'internship' ? 'Internships' : 'Applications',
      title: n.title, message: n.message, timestamp: n.time, read: !n.unread,
      type: n.type, entityType: 'student', entityId: null,
    }));
  }
  const categoryMap = {
    interview: 'Interviews', job: 'Jobs', assessment: 'Verification', shortlist: 'Applications',
    learning: 'Learning', mentor: 'Mentorship', profile: 'System', deadline: 'Jobs',
  };
  return SEED_NOTIFICATIONS.map((n) => ({
    id: n.id, userId: STUDENT.id, role: 'student',
    category: categoryMap[n.type] || 'System',
    title: n.title, message: n.message, timestamp: n.time, read: n.read,
    type: n.type, entityType: 'application', entityId: null, color: n.color,
  }));
}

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

// ── Applications ────────────────────────────────────────────────
export function getApplications() {
  return load(KEYS.applications, buildSeedApplications());
}

export function getApplicationById(id) {
  return getApplications().find((a) => a.id === id) || null;
}

export function updateApplicationStatus(appId, newStatus, note = '') {
  const apps = getApplications();
  const idx = apps.findIndex((a) => a.id === appId);
  if (idx === -1) return { success: false };

  const app = apps[idx];
  const date = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  app.status = newStatus;
  app.stage = newStatus === 'Selected' ? 'Offer' : newStatus;
  app.timeline = [...(app.timeline || []), { status: newStatus, date, note: note || `Status updated to ${newStatus}` }];
  app.nextAction = note || `Status: ${newStatus}`;
  apps[idx] = app;
  save(KEYS.applications, apps);

  // Sync: create notification + activity
  addNotification({
    category: 'Applications',
    title: `Application Update — ${app.company}`,
    message: `${app.jobTitle}: ${newStatus}`,
    type: 'application',
    entityType: 'application',
    entityId: appId,
  });
  addActivity({
    type: 'application',
    title: `Application ${newStatus}`,
    description: `${app.jobTitle} @ ${app.company} — ${newStatus}`,
    entityType: 'application',
    entityId: appId,
  });

  logAuditEvent({
    user: STUDENT.name,
    role: 'student',
    action: AuditActions.RECRUITMENT,
    entity: `${app.jobTitle} @ ${app.company} → ${newStatus}`,
    status: 'Success',
  });

  return { success: true, application: app };
}

export function applyToOpportunity(opportunity) {
  const apps = getApplications();
  const newApp = {
    id: `app_${Date.now()}`,
    jobTitle: opportunity.title,
    company: opportunity.organization || opportunity.company,
    logo: opportunity.logo || '💼',
    appliedDate: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
    status: 'Applied',
    stage: 'Applied',
    type: opportunity.opportunityType || opportunity.type,
    category: opportunity.entityType || 'Jobs',
    opportunityType: opportunity.opportunityType || opportunity.type,
    location: opportunity.location || 'Remote',
    workMode: opportunity.workMode || 'Hybrid',
    eligibility: opportunity.eligibility || 'Eligible',
    skills: opportunity.skills || [],
    matchScore: opportunity.matchScore || opportunity.match || null,
    nextAction: 'Awaiting review',
    documentsSubmitted: ['Resume — Rahul Sharma.pdf'],
    interview: null,
    timeline: [{ status: 'Applied', date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }), note: 'Application submitted' }],
    relatedNotifications: [],
  };
  apps.unshift(newApp);
  save(KEYS.applications, apps);

  addNotification({
    category: 'Applications',
    title: 'Application Submitted',
    message: `Applied to ${newApp.jobTitle} at ${newApp.company}`,
    type: 'application',
    entityType: 'application',
    entityId: newApp.id,
  });
  addActivity({
    type: 'application',
    title: 'New Application',
    description: `Applied to ${newApp.jobTitle} @ ${newApp.company}`,
    entityType: 'application',
    entityId: newApp.id,
  });

  logAuditEvent({
    user: STUDENT.name,
    role: 'student',
    action: AuditActions.APPLICATION,
    entity: `${newApp.jobTitle} @ ${newApp.company}`,
    status: 'Success',
  });

  return newApp;
}

// ── Notifications ───────────────────────────────────────────────
export function getNotifications(role = 'student') {
  const stored = load(KEYS.notifications, null);
  if (stored) return stored.filter((n) => n.role === role);
  return buildSeedNotifications(role);
}

function addNotification(partial) {
  const all = load(KEYS.notifications, buildSeedNotifications('student'));
  const note = {
    id: `n_${Date.now()}`,
    userId: STUDENT.id,
    role: 'student',
    read: false,
    timestamp: 'Just now',
    ...partial,
  };
  all.unshift(note);
  save(KEYS.notifications, all);
  return note;
}

export function markNotificationRead(id, role = 'student') {
  const all = load(KEYS.notifications, buildSeedNotifications(role));
  const updated = all.map((n) => n.id === id ? { ...n, read: true } : n);
  save(KEYS.notifications, updated);
  return updated.filter((n) => n.role === role);
}

export function markAllNotificationsRead(role = 'student') {
  const all = load(KEYS.notifications, buildSeedNotifications(role));
  const updated = all.map((n) => n.role === role ? { ...n, read: true } : n);
  save(KEYS.notifications, updated);
  return updated.filter((n) => n.role === role);
}

export function deleteNotification(id, role = 'student') {
  const all = load(KEYS.notifications, buildSeedNotifications(role));
  const updated = all.filter((n) => n.id !== id);
  save(KEYS.notifications, updated);
  return updated.filter((n) => n.role === role);
}

export function getUnreadCount(role = 'student') {
  return getNotifications(role).filter((n) => !n.read).length;
}

// ── Activities ──────────────────────────────────────────────────
export function getActivities(userId = STUDENT.id) {
  const stored = load(KEYS.activities, null);
  if (stored) return stored.filter((a) => a.userId === userId);
  return buildSeedActivities();
}

function addActivity(partial) {
  const all = load(KEYS.activities, buildSeedActivities());
  const activity = {
    id: `act_${Date.now()}`,
    userId: STUDENT.id,
    timestamp: 'Just now',
    ...partial,
  };
  all.unshift(activity);
  save(KEYS.activities, all);
  return activity;
}

export function getApplicationTabs() {
  return ['All', 'Jobs', 'Internships', 'Apprenticeships', 'Projects', 'Training', 'Mentorship', 'Research', 'Other'];
}

export function filterApplications(apps, tab) {
  if (tab === 'All') return apps;
  const map = {
    Jobs: ['Full-time', 'Jobs', 'Full-time Job'],
    Internships: ['Internship', 'Internships'],
    Apprenticeships: ['Apprenticeship', 'Apprenticeships'],
    Projects: ['Project', 'Projects'],
    Training: ['Training'],
    Mentorship: ['Mentorship'],
    Research: ['Research'],
  };
  const types = map[tab] || [tab];
  return apps.filter((a) => types.includes(a.category) || types.includes(a.opportunityType) || types.includes(a.type));
}
