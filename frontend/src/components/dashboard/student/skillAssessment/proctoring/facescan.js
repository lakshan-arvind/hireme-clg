/**
 * facescan.js — the guided face scan taken before the test, and the head and eye limits it sets.
 *
 * The student looks straight at the screen, then turns their head up, down, left and right. That
 * gives three things:
 *  1. Their straight-ahead pose. A laptop camera below the eyes makes "straight" read as looking
 *     up; measuring it means the test compares against this person's real straight-ahead pose.
 *  2. How far the face tracker sees them turn. The limit in each direction is a share of that,
 *     never more than the default, so a camera that under-reads angles still catches a turned head.
 *  3. A face reference from each angle, so a slightly turned head still matches the same person.
 * Only numbers are kept. The small pictures in the scan are shown to the student and dropped when
 * the test starts.
 */

export const SCAN_POSES = [
  { pose: 'center', label: 'Look straight at the screen', hint: 'Keep your face inside the frame.' },
  { pose: 'up', label: 'Slowly tilt your head up', hint: 'Then come back to the centre.' },
  { pose: 'down', label: 'Slowly tilt your head down', hint: 'Then come back to the centre.' },
  { pose: 'left', label: 'Slowly turn your head to your left', hint: 'Then come back to the centre.' },
  { pose: 'right', label: 'Slowly turn your head to your right', hint: 'Then come back to the centre.' },
];

/** Degrees a turn must reach (from the straight pose) before the scan accepts it. */
export const MIN_TURN = { yaw: 15, pitch: 10 };
/** Default limits, used without a scan and as the most a scan can allow. */
export const DEFAULT_LIMIT = { yaw: 30, pitch: 25 };
/** Lowest limit a scan can set, so small movements while reading are never flagged. */
export const MIN_LIMIT = { yaw: 18, pitch: 14 };
/** The limit is this share of how far the student turned when asked. */
export const LIMIT_SHARE = 0.7;
/**
 * Eyes turned sideways while the head stays still (reading notes beside the screen). The iris moves
 * about 0.25 of the eye's width at its widest, so 0.2 means the eyes are near their corner.
 */
export const EYE_LIMIT = 0.2;
/** With glasses, lens reflections move the iris points, so the eye check allows a little more. */
export const EYE_LIMIT_GLASSES = 0.28;

const axisOf = (pose) => (pose === 'left' || pose === 'right' ? 'yaw' : 'pitch');
const OPPOSITE = { up: 'down', down: 'up', left: 'right', right: 'left' };

/**
 * Whether a frame completes a turn step. The first step on an axis (up, then left) accepts either
 * direction and records it; the second must go the other way. This does not rely on the tracker's
 * sign convention, which differs between cameras and mirrored set-ups.
 * @returns {{ ok: boolean, sign: number, reach: number, progress: number }}
 */
export function turnReached(pose, face, base, signs = {}) {
  const axis = axisOf(pose);
  const delta = face[axis] - base[axis];
  const known = signs[pose] ?? (signs[OPPOSITE[pose]] ? -signs[OPPOSITE[pose]] : 0);
  const sign = known || Math.sign(delta) || 1;
  const reach = delta * sign;
  return { ok: reach >= MIN_TURN[axis], sign, reach, progress: Math.max(0, Math.min(1, reach / MIN_TURN[axis])) };
}

/** Limits per direction from the scan, each between MIN_LIMIT and DEFAULT_LIMIT. */
export function limitsFrom(reach = {}) {
  const limit = (pose) => {
    const axis = axisOf(pose);
    const r = reach[pose];
    if (!r) return DEFAULT_LIMIT[axis];
    return Math.round(Math.min(DEFAULT_LIMIT[axis], Math.max(MIN_LIMIT[axis], r * LIMIT_SHARE)));
  };
  return { up: limit('up'), down: limit('down'), left: limit('left'), right: limit('right') };
}

/**
 * Builds the calibration kept for the test.
 * @param {{yaw:number,pitch:number,gaze?:{x:number,y:number}|null}} base straight-ahead pose
 * @param {{[pose:string]: {sign:number, reach:number}}} turns result of each turn step
 */
export function makeCalibration(base, turns = {}) {
  const signs = {};
  const reach = {};
  Object.entries(turns).forEach(([pose, t]) => { signs[pose] = t.sign; reach[pose] = t.reach; });
  return { base: { yaw: base.yaw, pitch: base.pitch, gaze: base.gaze || null }, signs, reach, limits: limitsFrom(reach) };
}

/**
 * Is the student looking away, and which way?
 * Without a calibration it uses the default limits around a straight pose (the old behaviour).
 * @returns {null | 'left' | 'right' | 'up' | 'down' | 'eyes'}
 */
export function awayDirection(face, calibration, { glasses = false } = {}) {
  if (!face || face.faces !== 1) return null;
  const base = calibration?.base || { yaw: 0, pitch: 0, gaze: null };
  const limits = calibration?.limits || limitsFrom();
  const signs = calibration?.signs || {};
  const dy = face.yaw - base.yaw;
  const dp = face.pitch - base.pitch;
  const leftSign = signs.left || (signs.right ? -signs.right : 1);
  const upSign = signs.up || (signs.down ? -signs.down : 1);
  const yawDir = dy * leftSign >= 0 ? 'left' : 'right';
  const pitchDir = dp * upSign >= 0 ? 'up' : 'down';
  const yawOver = Math.abs(dy) - limits[yawDir];
  const pitchOver = Math.abs(dp) - limits[pitchDir];
  if (yawOver > 0 || pitchOver > 0) return yawOver / limits[yawDir] >= pitchOver / limits[pitchDir] ? yawDir : pitchDir;
  // Eyes only once the head is facing the screen, and only with a straight-ahead reference.
  const eyeLimit = glasses ? EYE_LIMIT_GLASSES : EYE_LIMIT;
  if (face.gaze && base.gaze && Math.abs(face.gaze.x - base.gaze.x) > eyeLimit) return 'eyes';
  return null;
}

/** Average of the straight-ahead samples (pose and eyes). */
export function averagePose(samples) {
  if (!samples.length) return null;
  const mean = (get) => samples.reduce((s, x) => s + get(x), 0) / samples.length;
  const gazes = samples.map((s) => s.gaze).filter(Boolean);
  return {
    yaw: mean((s) => s.yaw),
    pitch: mean((s) => s.pitch),
    gaze: gazes.length ? { x: gazes.reduce((s, g) => s + g.x, 0) / gazes.length, y: gazes.reduce((s, g) => s + g.y, 0) / gazes.length } : null,
  };
}

export const AWAY_TEXT = {
  left: 'Your head is turned too far to the left',
  right: 'Your head is turned too far to the right',
  up: 'Your head is tilted too far up',
  down: 'Your head is tilted too far down',
  eyes: 'Your eyes are turned away from the screen',
};
