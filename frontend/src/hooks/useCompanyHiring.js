import { useCallback, useEffect, useState } from 'react';
import { getMyPostings, normalizePostedJob } from '../services/opportunityService';
import {
  getCompanyApplications, updateApplicationStage, mapApplicationToCandidate,
} from '../services/applicationService';

/** The hiring stages an application moves through (same list as the API). */
export const RECRUITMENT_STAGES = ['Applied', 'Screening', 'Shortlisted', 'Interview', 'Selected', 'Rejected', 'Placed'];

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
