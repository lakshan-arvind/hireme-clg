/**
 * resumeService.js — Resume upload & AI analysis via FastAPI backend.
 */

import config from '../config/env';
import { uploadFile, apiRequest, getFileUrl, ApiError } from './apiClient';
import { parseResumeDocument } from '../utils/aiResumeParser';

const DEFAULT_STUDENT_ID = 'usr_stu_001';

function mapAnalysisToSections(analysis) {
  if (!analysis) return null;
  return {
    summary: analysis.summary || '',
    education: analysis.education || [],
    experience: analysis.experience || [],
    projects: analysis.projects || [],
  };
}

function resumeFileUrls(fileUrl) {
  if (!fileUrl) return { previewUrl: null, downloadUrl: null };
  const base = fileUrl.split('?')[0];
  return {
    previewUrl: `${base}?download=false`,
    downloadUrl: `${base}?download=true`,
  };
}

function mapAnalysisToUi(analysis, fileMeta = {}) {
  const rawUrl = fileMeta.file_url ? getFileUrl(fileMeta.file_url) : fileMeta.url;
  const urls = resumeFileUrls(rawUrl);
  return {
    atsScore: analysis?.ats_score ?? 84,
    highlights: analysis?.ats_highlights || [],
    improvements: analysis?.ats_improvements || [],
    suggestedKeywords: analysis?.suggested_keywords || [],
    skills: analysis?.technical_skills || [],
    sections: mapAnalysisToSections(analysis),
    fileMeta: {
      name: fileMeta.original_filename || fileMeta.name || 'Resume',
      url: urls.previewUrl || rawUrl,
      downloadUrl: urls.downloadUrl || rawUrl,
      size: fileMeta.size_bytes,
    },
    analysis,
  };
}

/** Check if backend is reachable */
export async function checkBackendHealth() {
  try {
    const base = config.apiBaseUrl.replace(/\/api\/v1\/?$/, '');
    const res = await fetch(`${base}/health`, { method: 'GET' });
    return res.ok;
  } catch {
    return false;
  }
}

/** Fetch existing resume for student */
export async function getResume(studentId = DEFAULT_STUDENT_ID) {
  if (config.enableMockData) {
    const backendUp = await checkBackendHealth();
    if (!backendUp) return { has_resume: false };
  }

  try {
    const data = await apiRequest(`/students/resume/${studentId}`);
    if (!data.has_resume) return { has_resume: false };

    const fileUrl = getFileUrl(data.file?.file_url);
    return mapAnalysisToUi(data.analysis, {
      ...data.file,
      file_url: fileUrl,
    });
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) {
      return { has_resume: false };
    }
    throw err;
  }
}

/** Upload resume file and run AI parsing on backend */
export async function uploadResume(file, studentId = DEFAULT_STUDENT_ID, targetRole = 'Software Engineer') {
  const backendUp = await checkBackendHealth();

  if (backendUp) {
    const data = await uploadFile('/students/resume/upload', file, {
      student_id: studentId,
      target_role: targetRole,
    });
    return {
      success: true,
      ...mapAnalysisToUi(data.analysis, {
        original_filename: data.filename,
        file_url: getFileUrl(data.file_url),
        size_bytes: data.size_bytes,
      }),
    };
  }

  // Fallback when backend offline
  const mock = parseResumeDocument(file.name, `${(file.size / 1024 / 1024).toFixed(1)} MB`, { title: targetRole });
  const blobUrl = URL.createObjectURL(file);
  return {
    success: true,
    atsScore: mock.skillMapping?.matchPercentage || 84,
    highlights: ['Mock parser: backend offline'],
    improvements: mock.skillMapping?.missingSkills?.map((s) => `Missing keyword: ${s}`) || [],
    suggestedKeywords: mock.skillMapping?.missingSkills || [],
    skills: mock.extractedTechnicalSkills,
    sections: {
      summary: mock.summary,
      education: mock.extractedEducation.map((e) => ({
        degree: e.degree,
        institute: e.institution,
        duration: e.duration,
        cgpa: e.cgpa,
      })),
      experience: mock.extractedExperience.map((e) => ({
        role: e.role,
        company: e.company,
        duration: e.duration,
        desc: e.description,
      })),
      projects: mock.extractedProjects.map((p) => ({
        title: p.title,
        tech: p.tech,
        desc: p.description,
      })),
    },
    fileMeta: { name: file.name, url: blobUrl, size: file.size },
    analysis: mock,
    offline: true,
  };
}

/** Re-run ATS analysis on stored resume */
export async function reanalyzeResume(studentId = DEFAULT_STUDENT_ID, targetRole = 'Software Engineer') {
  const backendUp = await checkBackendHealth();
  if (!backendUp) {
    return { atsScore: 88, highlights: ['Mock re-analysis (backend offline)'], improvements: [] };
  }

  const data = await apiRequest(`/students/resume/${studentId}/reanalyze?target_role=${encodeURIComponent(targetRole)}`, {
    method: 'POST',
  });
  return mapAnalysisToUi(data.analysis);
}

export default { getResume, uploadResume, reanalyzeResume, checkBackendHealth };
