import { useCallback, useEffect, useRef, useState } from 'react';
import { listJobs, mapJobToOpportunity, OPPORTUNITIES_CHANNEL } from '../services/opportunityService';
import { isMockMode } from '../services/apiClient';

const POLL_MS = 15000;

/**
 * Company postings, kept live for the student portal: refetched every 15s, whenever
 * the tab regains focus, and instantly when a company posts or deletes in another tab.
 * `type` narrows to one opportunity_type (job, internship, apprenticeship, project).
 */
export default function useLiveOpportunities({ type = '', enabled = true } = {}) {
  const live = enabled && !isMockMode();
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(live);
  const [error, setError] = useState('');
  const [lastUpdated, setLastUpdated] = useState(null);
  const inFlight = useRef(false);

  const refresh = useCallback(async () => {
    if (!live || inFlight.current) return;
    inFlight.current = true;
    try {
      const res = await listJobs(type ? { opportunity_type: type } : {});
      setOpportunities((res.opportunities || []).map(mapJobToOpportunity));
      setError('');
      setLastUpdated(new Date());
    } catch (e) {
      // Keep the last good list on screen; just report the problem.
      setError(e.message || 'Could not load opportunities');
    } finally {
      inFlight.current = false;
      setLoading(false);
    }
  }, [live, type]);

  useEffect(() => {
    if (!live) return undefined;
    refresh();
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') refresh();
    }, POLL_MS);
    const onFocus = () => refresh();
    const onVisible = () => { if (document.visibilityState === 'visible') refresh(); };
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisible);

    let channel;
    const onStorage = (e) => { if (e.key === OPPORTUNITIES_CHANNEL) refresh(); };
    if (typeof BroadcastChannel !== 'undefined') {
      channel = new BroadcastChannel(OPPORTUNITIES_CHANNEL);
      channel.onmessage = () => refresh();
    } else {
      window.addEventListener('storage', onStorage);
    }

    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('storage', onStorage);
      channel?.close();
    };
  }, [live, refresh]);

  return { opportunities, loading, error, lastUpdated, refresh, live };
}
