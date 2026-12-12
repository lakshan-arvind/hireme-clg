/**
 * voice.js — detects someone talking during the quiz and coding rounds (no recording, no upload).
 *
 * Measures energy in the speech band (300-3400 Hz) every 100 ms against an adaptive noise floor.
 * A one-second window counts as "speaking" when at least 40% of it is clearly above the floor.
 * Tests can replace it: window.__hiremeVoiceDetector = async () => boolean.
 */
const SPEECH_MARGIN_DB = 12;
const MIN_LEVEL_DB = -75;
const ACTIVE_SHARE = 0.4;

export function createVoiceMonitor(stream) {
  const fake = typeof window !== 'undefined' && typeof window.__hiremeVoiceDetector === 'function'
    ? window.__hiremeVoiceDetector : null;
  if (fake) return { speaking: async () => Boolean(await fake()), resume() {}, stop() {} };
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx || !stream?.getAudioTracks().length) return null;

  const ctx = new AudioCtx();
  const analyser = ctx.createAnalyser();
  analyser.fftSize = 1024;
  ctx.createMediaStreamSource(stream).connect(analyser);
  const bins = new Float32Array(analyser.frequencyBinCount);
  const binHz = ctx.sampleRate / analyser.fftSize;
  const lo = Math.floor(300 / binHz);
  const hi = Math.ceil(3400 / binHz);
  let floor = null;
  let active = 0;
  let total = 0;

  const timer = window.setInterval(() => {
    analyser.getFloatFrequencyData(bins);
    let power = 0;
    for (let i = lo; i <= hi; i += 1) power += 10 ** (bins[i] / 10);
    const level = 10 * Math.log10(power / (hi - lo + 1) || 1e-12);
    if (!Number.isFinite(level)) return;
    // The floor drops at once to quieter levels and rises slowly, so long speech doesn't become "noise".
    floor = floor === null || level < floor ? level : floor * 0.995 + level * 0.005;
    total += 1;
    if (level > floor + SPEECH_MARGIN_DB && level > MIN_LEVEL_DB) active += 1;
  }, 100);

  return {
    async speaking() {
      const share = total ? active / total : 0;
      active = 0;
      total = 0;
      return share >= ACTIVE_SHARE;
    },
    resume() { ctx.resume?.().catch(() => {}); },
    stop() { window.clearInterval(timer); ctx.close?.().catch(() => {}); },
  };
}
