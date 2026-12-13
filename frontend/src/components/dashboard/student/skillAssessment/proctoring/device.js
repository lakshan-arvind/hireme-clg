/**
 * device.js — picks how hard the Proctoring Agent may work on this computer.
 *
 * A 4 GB laptop with a dual-core CPU can run every check, just not all of them every second. The
 * "low" tier keeps the same models (so accuracy is the same) but spreads them out: the camera runs
 * at 15 fps, the heavy checks run on alternate seconds, and the models load one after another
 * instead of all at once, which keeps peak memory down.
 *
 * Browsers that don't report memory (Firefox, Safari) start on "normal"; the studio switches to "low"
 * by itself if the checks turn out to be slow (see SLOW_TICK_MS).
 * Tests can force a tier with window.__hiremeDeviceTier = 'low' | 'normal'.
 */

let cached = null;

export function deviceTier() {
  if (typeof window !== 'undefined' && window.__hiremeDeviceTier) return window.__hiremeDeviceTier;
  if (cached) return cached;
  const nav = typeof navigator !== 'undefined' ? navigator : {};
  const memory = nav.deviceMemory; // GB, rounded down; Chrome and Edge only (capped at 8)
  const cores = nav.hardwareConcurrency;
  const low = (memory && memory <= 4) || (cores && cores <= 2);
  cached = low ? 'low' : 'normal';
  return cached;
}

/** Settings per tier. Intervals are in one-second ticks. */
export function tierSettings(tier = deviceTier()) {
  if (tier === 'low') {
    return {
      tier,
      frameRate: 15,
      phoneEvery: 2, // phone model (the heaviest) on alternate seconds
      identityEvery: 10,
    };
  }
  return { tier, frameRate: 24, phoneEvery: 1, identityEvery: 5 };
}

/** Average time for one second's checks above which the studio moves to the low tier. */
export const SLOW_TICK_MS = 600;

/** Let the browser handle clicks and keys between two model runs. */
export const yieldToBrowser = () => new Promise((resolve) => { window.setTimeout(resolve, 0); });
