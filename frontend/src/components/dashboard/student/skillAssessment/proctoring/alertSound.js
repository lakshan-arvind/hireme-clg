/**
 * alertSound.js — short warning tones for proctoring alerts, made with Web Audio (no sound files).
 *
 *   'soft'    one low tone: a note for review (looking away, talking)
 *   'warn'    two tones: a warning that counts toward the limit
 *   'final'   three higher tones: the next one ends the test, or the test has ended
 *
 * Browsers only allow sound after a click on the page; the studio's "Begin test" click unlocks it.
 * Tests can silence it with window.__hiremeMuteAlerts = true.
 */

let ctx = null;

function context() {
  if (typeof window === 'undefined' || window.__hiremeMuteAlerts) return null;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  if (!ctx) {
    try { ctx = new AC(); } catch { return null; }
  }
  if (ctx.state === 'suspended') ctx.resume?.().catch(() => {});
  return ctx;
}

const PATTERNS = {
  soft: [[440, 0, 0.18]],
  warn: [[740, 0, 0.16], [740, 0.24, 0.16]],
  final: [[880, 0, 0.14], [880, 0.2, 0.14], [1046, 0.4, 0.3]],
};

/** Call from a click handler once, so later alerts are allowed to play. */
export function unlockAlertSound() {
  context();
}

export function playAlert(level = 'warn') {
  const ac = context();
  if (!ac) return;
  const now = ac.currentTime;
  for (const [freq, at, length] of PATTERNS[level] || PATTERNS.warn) {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, now + at);
    gain.gain.exponentialRampToValueAtTime(level === 'soft' ? 0.08 : 0.18, now + at + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + at + length);
    osc.connect(gain).connect(ac.destination);
    osc.start(now + at);
    osc.stop(now + at + length + 0.05);
  }
}
