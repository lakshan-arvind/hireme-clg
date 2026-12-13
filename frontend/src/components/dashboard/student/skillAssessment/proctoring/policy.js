/**
 * Proctoring Agent rules, as the browser shows them. The backend (app/services/proctoring_policy.py)
 * is the authority: the studio asks it what each event leads to and uses these values only when
 * the server can't be reached.
 */
export const CHECKS = {
  phone: { label: 'Mobile phone seen on camera', limit: 3, penalty: 15, blocking: true, vote: [2, 3] },
  multipleFaces: { label: 'More than one person on camera', limit: 3, penalty: 15, blocking: true, vote: [2, 3] },
  noFace: { label: 'Face not visible on camera', limit: 5, penalty: 6, blocking: true, vote: [3, 5] },
  lookingAway: { label: 'Looking away from the screen', limit: null, penalty: 3, blocking: false, vote: [4, 5] },
  speech: { label: 'Talking during the quiz or coding round', limit: null, penalty: 3, blocking: false, vote: [3, 5] },
  identityMismatch: { label: 'Face did not match the one at the start', limit: null, penalty: 20, blocking: false, vote: [2, 3] },
};
/**
 * P3, quick and accurate: a phone or a second person seen in 2 of 3 seconds raises a warning (was 3 of 5),
 * and a phone the model is sure of (PHONE_SURE_SCORE) raises it at once. A face out of view keeps 3 of 5,
 * so glancing down at the keyboard doesn't trigger it.
 *
 * Phone vote on a low-memory computer, where the phone model runs on alternate seconds: 2 of its
 * last 3 runs (6 seconds). With 80% of phones found per frame, a phone held up for 6 seconds is
 * caught about 90% of the time; [3, 5] every second catches about 94% in 5 seconds.
 * Head and eye limits come from the face scan (facescan.js); how often the identity check runs
 * depends on the computer (device.js).
 */
export const PHONE_VOTE_LOW_TIER = [2, 3];
/** A flag-only check (looking away, talking) is recorded at most this often. */
export const FLAG_COOLDOWN_MS = 20000;

export function localDecision(type, count) {
  const { limit, label } = CHECKS[type];
  const action = limit === null ? 'flag' : count >= limit ? 'terminate' : 'warn';
  return { type, label, count, limit, action };
}

export function localIntegrity(counts) {
  const penalty = Object.entries(counts).reduce((sum, [t, n]) => sum + (CHECKS[t]?.penalty || 0) * n, 0);
  return Math.max(0, 100 - penalty);
}

/** True when at least k of the last n observations were positive. */
export class SlidingVote {
  constructor(k, n) { this.k = k; this.n = n; this.window = []; }

  push(value) {
    this.window = [...this.window, Boolean(value)].slice(-this.n);
    return this.window.filter(Boolean).length >= this.k;
  }

  reset() { this.window = []; }
}
