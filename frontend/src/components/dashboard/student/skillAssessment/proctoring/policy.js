/**
 * Proctoring Agent rules, as the browser shows them. The backend (app/services/proctoring_policy.py)
 * is the authority: the studio asks it what each event leads to and uses these values only when
 * the server can't be reached.
 */
export const CHECKS = {
  phone: { label: 'Mobile phone seen on camera', limit: 3, penalty: 15, blocking: true, vote: [3, 5] },
  multipleFaces: { label: 'More than one person on camera', limit: 3, penalty: 15, blocking: true, vote: [3, 5] },
  noFace: { label: 'Face not visible on camera', limit: 5, penalty: 6, blocking: true, vote: [3, 5] },
  lookingAway: { label: 'Looking away from the screen', limit: null, penalty: 3, blocking: false, vote: [4, 5] },
  speech: { label: 'Talking during the quiz or coding round', limit: null, penalty: 3, blocking: false, vote: [3, 5] },
  identityMismatch: { label: 'Face did not match the one at the start', limit: null, penalty: 20, blocking: false, vote: [2, 3] },
};
export const LOOK_AWAY_YAW = 30;
export const LOOK_AWAY_PITCH = 25;
/** The identity check runs every this many ticks (seconds), since it is the heaviest model. */
export const IDENTITY_EVERY_TICKS = 5;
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
