import { apiRequest, apiFetch, postForm, uploadFile, ApiError } from './apiClient';

export async function startApplication(opportunityId, profile) {
  return apiRequest('/applications/start', {
    method: 'POST',
    body: {
      opportunity_id: opportunityId,
      name: profile.name,
      email: profile.email,
      phone: profile.phone || '',
      college: profile.college || profile.institutionName || profile.institution_name || '',
      degree: profile.degree || '',
      cgpa: profile.cgpa || '',
      career_goal: profile.careerGoal || profile.career_goal || '',
      technical_skills: profile.technicalSkills || profile.technical_skills || [],
      soft_skills: profile.softSkills || profile.soft_skills || [],
    },
  });
}

export async function uploadApplicationResume(applicationId, file) {
  return uploadFile(`/applications/${applicationId}/upload-resume`, file);
}

export async function analyzeApplication(applicationId) {
  return apiRequest(`/applications/${applicationId}/analyze`, { method: 'POST' });
}

export async function generateAssessment(applicationId) {
  return apiRequest(`/applications/${applicationId}/assessment/generate`, { method: 'POST' });
}

export async function submitAssessmentMcq(applicationId, answers) {
  return apiRequest(`/applications/${applicationId}/assessment/submit/mcq`, {
    method: 'POST',
    body: { answers },
  });
}

export async function submitAssessmentCoding(applicationId, answers) {
  return apiRequest(`/applications/${applicationId}/assessment/submit/coding`, {
    method: 'POST',
    body: { answers },
  });
}

export async function respondAssessmentInterview(applicationId, transcript, question = '', extra = {}) {
  return apiRequest(`/applications/${applicationId}/assessment/interview/respond`, {
    method: 'POST',
    body: {
      transcript,
      question,
      speech: extra.speech || null,
      speech_sig: extra.speechSig || '',
      gaze: extra.gaze || null,
    },
  });
}

/** J4: send one spoken answer for transcription and speech measures (the audio is deleted after). */
export async function uploadAssessmentAudio(applicationId, audio, waitMs = 0) {
  return postForm(`/applications/${applicationId}/assessment/interview/audio`, { audio, wait_ms: Math.round(waitMs) });
}

/** J2: for each requirement missing from the resume, "forgot" or "dont_know". */
export async function answerMissingSkills(applicationId, answers) {
  return apiRequest(`/applications/${applicationId}/missing-skills`, { method: 'POST', body: { answers } });
}

/** J5: per posting, applicants by stage, strong matches and AI suggestions. */
export async function getCompanyInsights() {
  return apiRequest('/applications/company/insights');
}

/** Proctoring ended the test (violation) or the candidate quit: store evidence and get the report. */
export async function terminateAssessment(applicationId, payload) {
  return apiRequest(`/applications/${applicationId}/assessment/terminate`, {
    method: 'POST',
    body: payload,
  });
}

export async function submitAssessment(applicationId, answers) {
  return apiRequest(`/applications/${applicationId}/assessment/submit`, {
    method: 'POST',
    body: answers,
  });
}

export async function getPerformanceReport(applicationId) {
  return apiRequest(`/applications/${applicationId}/report`);
}

export async function finalizeApplication(applicationId) {
  return apiRequest(`/applications/${applicationId}/finalize`, { method: 'POST' });
}

export async function getMyApplications() {
  return apiRequest('/applications/my');
}

export async function getCompanyApplications(opportunityId) {
  const qs = opportunityId ? `?opportunity_id=${encodeURIComponent(opportunityId)}` : '';
  return apiRequest(`/applications/company${qs}`);
}

export async function updateApplicationStage(applicationId, stage, note = '') {
  return apiRequest(`/applications/${applicationId}/stage`, {
    method: 'PATCH',
    body: { stage, note },
  });
}

export async function downloadPlacementReport(applicationId) {
  return downloadAuthenticated(
    `/applications/${applicationId}/suggestion-report`,
    `hireme_placement_report_${applicationId.slice(0, 8)}.docx`,
  );
}

function filenameFromDisposition(header, fallback) {
  const match = /filename\*?=(?:UTF-8'')?"?([^";]+)"?/i.exec(header || '');
  return match ? decodeURIComponent(match[1]) : fallback;
}

/** Fetch an authenticated file and hand it to the browser as a download. */
async function downloadAuthenticated(path, fallbackName) {
  let response;
  try {
    response = await apiFetch(path);
  } catch (err) {
    throw new Error(err instanceof ApiError ? err.message : 'Cannot reach the API. Start the backend and try again.');
  }
  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.detail || 'Download failed');
  }
  const blob = await response.blob();
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filenameFromDisposition(response.headers.get('Content-Disposition'), fallbackName);
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => window.URL.revokeObjectURL(url), 1000);
}

/** Full AI candidate report (profile, resume match, assessment, interview) as PDF. */
export async function downloadCandidateReportPdf(applicationId, candidateName = 'candidate') {
  const safe = String(candidateName).replace(/[^a-z0-9]+/gi, '_').slice(0, 40) || 'candidate';
  return downloadAuthenticated(`/applications/${applicationId}/report/pdf`, `HireMe_Report_${safe}.pdf`);
}

/** The resume file the student uploaded with this application. */
export async function downloadApplicationResume(applicationId, filename = 'resume.pdf') {
  return downloadAuthenticated(`/applications/${applicationId}/resume`, filename);
}

export function mapApplicationToCandidate(app) {
  const perf = app.performance_report || {};
  const skills = app.skills || app.profile?.technical_skills || [];
  return {
    id: app.id,
    name: app.student_name || 'Candidate',
    email: app.student_email || '',
    phone: app.phone || '',
    cgpa: app.cgpa || '',
    college: app.college || '',
    location: app.college || '',
    headline: [app.degree, app.job_title].filter(Boolean).join(' • '),
    appliedRole: app.job_title || '',
    stage: app.stage || 'Visited',
    aiMatchScore: app.overall_score || app.match_score || 0,
    assessmentScore: perf.overall_score || app.overall_score || 0,
    aiInterviewScore: perf.interview_score || perf.section_scores?.interview || 0,
    readinessStatus: app.ai_shortlisted || app.eligible
      ? 'AI Shortlisted'
      : app.assessment_completed ? 'Below AI threshold' : 'Assessment pending',
    education: [app.degree, app.college].filter(Boolean).join(' @ '),
    experience: app.assessment_completed ? 'AI assessment completed' : 'Resume submitted',
    skills: Array.isArray(skills) ? skills : [],
    projects: Array.isArray(skills) ? skills : [],
    certifications: [],
    resume_filename: app.resume_filename || '',
    has_resume: Boolean(app.has_resume),
    application_id: app.id,
    ai_shortlisted: Boolean(app.ai_shortlisted),
    assessment_completed: Boolean(app.assessment_completed),
    section_scores: app.section_scores || perf.section_scores || {},
    matched_skills: app.matched_skills || [],
    missing_skills: app.missing_skills || [],
    recommendation: app.recommendation || perf.recommendation || '',
    match_score: app.match_score || 0,
    performance_report: perf,
    opportunity_id: app.opportunity_id,
    applied_date: app.applied_date || '',
    timeline: app.timeline || [],
    resume_match: app.resume_match || {},
    missing_answers: app.missing_answers || {},
    declared_skills: app.declared_skills || [],
    claims: app.claims || perf.claims || [],
    decision: app.decision || {},
    not_shortlisted_reason: app.not_shortlisted_reason || '',
    integrity: app.integrity || perf.integrity || {},
    coaching: app.coaching || perf.coaching || {},
    interview_coverage: app.interview_coverage || perf.interview_coverage || [],
    activity: app.activity || [],
    evidence: app.evidence || [],
    terminated: Boolean(app.terminated),
    termination: app.termination || null,
    assessment_started: Boolean(app.assessment_started),
  };
}
