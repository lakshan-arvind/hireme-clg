import { useCallback, useEffect, useState } from 'react';
import { getMyPostings, normalizePostedJob } from '../services/opportunityService';
import {
  getCompanyApplications, updateApplicationStage, mapApplicationToCandidate,
} from '../services/applicationService';

/** The hiring stages an application moves through (same list as the API, job_pipeline.STAGES). */
export const RECRUITMENT_STAGES = ['Visited', 'Attended', 'Screening', 'Shortlisted', 'Failed', 'Interview', 'Selected', 'Rejected'];

/** Stages the AI sets on its own, then the stages the company decides. */
export const AUTO_STAGES = ['Visited', 'Attended', 'Screening', 'Shortlisted', 'Failed'];
export const DECISION_STAGES = ['Interview', 'Selected', 'Rejected'];

export const STAGE_HELP = {
  Visited: 'Started the application',
  Attended: 'Taking or took the assessment',
  Screening: 'Passed, needs a person to check',
  Shortlisted: 'Passed with no flags',
  Failed: 'Below the pass mark or ended early',
  Interview: 'You invited them to interview',
  Selected: 'You made an offer',
  Rejected: 'Not moving forward',
};

const POLL_MS = 20000;

/**
 * The company's own postings and everyone who applied to them, live from the API
 * (refetched on focus and every 20s). `moveStage` updates an applicant's stage on the
 * server first and only then on screen, so the student's tracker always agrees.
 */
export default function useCompanyHiring() {
  const [postings, setPostings] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    try {
      const [jobsRes, appsRes] = await Promise.all([getMyPostings(), getCompanyApplications()]);
      setPostings((jobsRes.opportunities || []).map(normalizePostedJob));
      setApplications(appsRes.applications || appsRes.candidates || []);
      setError('');
    } catch (err) {
      setError(err.message || 'Could not load your hiring data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') refresh();
    }, POLL_MS);
    const onFocus = () => refresh();
    window.addEventListener('focus', onFocus);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', onFocus);
    };
  }, [refresh]);

  const moveStage = useCallback(async (applicationId, stage, note) => {
    await updateApplicationStage(applicationId, stage, note);
    const entry = { status: stage, date: new Date().toISOString().slice(0, 10), note: note || `Status updated to ${stage}` };
    setApplications((prev) => prev.map((a) => (
      a.id === applicationId ? { ...a, stage, status: stage, timeline: [...(a.timeline || []), entry] } : a
    )));
  }, []);

  return {
    postings,
    applications,
    candidates: applications.map(mapApplicationToCandidate),
    loading,
    error,
    refresh,
    moveStage,
  };
}
