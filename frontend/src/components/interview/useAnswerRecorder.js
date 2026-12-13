import { useCallback, useRef } from 'react';

/** Opus in WebM where the browser supports it (Chrome, Edge, Firefox); about 180 KB per spoken minute. */
function pickMimeType() {
  if (typeof MediaRecorder === 'undefined') return null;
  const types = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus', 'audio/mp4'];
  return types.find((t) => MediaRecorder.isTypeSupported?.(t)) || '';
}

/**
 * P2: records one spoken interview answer from the proctoring microphone, for the server to transcribe.
 *
 * Recording follows the mic button: it starts the first time the candidate speaks an answer, pauses
 * while the mic is off and resumes when it is on again, so time spent typing or reading doesn't count
 * as silence. `finish()` returns the audio and how long the mic was on; the caller uploads it and the
 * server deletes it right after transcription.
 *
 * @param {() => MediaStream | null} getStream the microphone stream the proctoring already holds
 */
export default function useAnswerRecorder(getStream) {
  const recRef = useRef(null);
  const chunksRef = useRef([]);
  const activeMsRef = useRef(0);
  const resumedAtRef = useRef(0);
  const firstStartRef = useRef(0);

  const start = useCallback(() => {
    const rec = recRef.current;
    if (rec) {
      if (rec.state === 'paused') {
        rec.resume();
        resumedAtRef.current = performance.now();
      }
      return;
    }
    const stream = getStream?.();
    const mimeType = pickMimeType();
    if (!stream || mimeType === null || !stream.getAudioTracks().length) return;
    try {
      const next = new MediaRecorder(new MediaStream(stream.getAudioTracks()), {
        ...(mimeType ? { mimeType } : {}),
        audioBitsPerSecond: 24000,
      });
      chunksRef.current = [];
      next.ondataavailable = (e) => { if (e.data?.size) chunksRef.current.push(e.data); };
      next.start(1000);
      recRef.current = next;
      activeMsRef.current = 0;
      resumedAtRef.current = performance.now();
      firstStartRef.current = Date.now();
    } catch {
      recRef.current = null; // recording is optional: the answer still goes through without it
    }
  }, [getStream]);

  const pause = useCallback(() => {
    const rec = recRef.current;
    if (rec?.state === 'recording') {
      rec.pause();
      activeMsRef.current += performance.now() - resumedAtRef.current;
    }
  }, []);

  /** Stops and returns { blob, seconds, startedAt } (startedAt: when the mic first went on), or null. */
  const finish = useCallback(() => new Promise((resolve) => {
    const rec = recRef.current;
    recRef.current = null;
    if (!rec || rec.state === 'inactive') { resolve(null); return; }
    if (rec.state === 'recording') activeMsRef.current += performance.now() - resumedAtRef.current;
    const seconds = activeMsRef.current / 1000;
    const startedAt = firstStartRef.current;
    rec.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: rec.mimeType || 'audio/webm' });
      chunksRef.current = [];
      resolve(blob.size ? { blob, seconds, startedAt } : null);
    };
    try { rec.stop(); } catch { resolve(null); }
  }), []);

  /** Drops a recording without uploading it (e.g. the studio closed). */
  const discard = useCallback(() => {
    const rec = recRef.current;
    recRef.current = null;
    chunksRef.current = [];
    try { if (rec && rec.state !== 'inactive') rec.stop(); } catch { /* already stopped */ }
  }, []);

  return { start, pause, finish, discard };
}
