/**
 * resumeService.js — resume upload & AI analysis via the FastAPI backend.
 *
 * Files are stored privately (Supabase Storage); the API hands back short-lived
 * signed links for preview/download. Failures are surfaced to the user instead
 * of being replaced with mock results (FRD NFR-09, FR-RES-05).
 */

import { uploadFile, apiRequest, getFileUrl, ApiError } from './apiClient';

function mapAnalysisToSections(analysis) {
  if (!analysis) return null;
  return {
    summary: analysis.summary || '',
    education: analysis.education || [],
    experience: analysis.experience || [],
    projects: analysis.projects || [],
  };
}

function mapAnalysisToUi(analysis, file = {}) {
  return {
    atsScore: analysis?.ats_score ?? 0,
    highlights: analysis?.ats_highlights || [],
    improvements: analysis?.ats_improvements || [],
    suggestedKeywords: analysis?.suggested_keywords || [],
    skills: analysis?.technical_skills || [],
    sections: mapAnalysisToSections(analysis),
    fileMeta: {
      id: file.id,
      name: file.original_filename || 'Resume',
      url: getFileUrl(file.preview_url),
      downloadUrl: getFileUrl(file.download_url),
      size: file.size_bytes,
      uploadedAt: file.uploaded_at,
    },
    analysis,
  };
}

/** The signed-in student's latest resume (or { has_resume: false }). */
export async function getResume() {
  try {
    const data = await apiRequest('/students/resume');
    if (!data.has_resume) return { has_resume: false };
    return { has_resume: true, ...mapAnalysisToUi(data.analysis, data.file) };
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return { has_resume: false };
    throw err;
  }
}

/** Upload a resume file, store it privately and run AI parsing. */
export async function uploadResume(file, _studentId, targetRole = 'Software Engineer') {
  const data = await uploadFile('/students/resume/upload', file, { target_role: targetRole });
  return { success: true, ...mapAnalysisToUi(data.analysis, data.file) };
}

/** Re-run ATS analysis on the stored resume (retry after a failure). */
export async function reanalyzeResume(_studentId, targetRole = 'Software Engineer') {
  const data = await apiRequest(`/students/resume/reanalyze?target_role=${encodeURIComponent(targetRole)}`, {
    method: 'POST',
  });
  return mapAnalysisToUi(data.analysis);
}

export default { getResume, uploadResume, reanalyzeResume };
