import { useCallback, useEffect, useRef, useState } from 'react';
import { analyzeFaces, detectPhone, PHONE_MIN_SCORE, PHONE_SURE_SCORE, preloadVision } from './vision';
import { playAlert, unlockAlertSound } from './alertSound';
import { createVoiceMonitor } from './voice';
import {
  alignedFace, averageDescriptor, faceDescriptor, MATCH_THRESHOLD, preloadIdentity, referenceDistance,
} from './identity';
import {
  CHECKS, FLAG_COOLDOWN_MS, PHONE_VOTE_LOW_TIER, SlidingVote, localDecision, localIntegrity,
} from './policy';
import { deviceTier, SLOW_TICK_MS, tierSettings, yieldToBrowser } from './device';
import {
  averagePose, awayDirection, makeCalibration, SCAN_POSES, turnReached,
} from './facescan';
import { giveProctoringConsent, reportIdentityReference, reportProctorEvent } from '../../../../../services/proctoringService';

/** Phone sightings allowed before the test is terminated (the last one terminates). */
export const MAX_PHONE_WARNINGS = CHECKS.phone.limit;
// Each check votes on the last 5 one-second frames, so one bad frame never raises a warning.
const DETECT_INTERVAL_MS = 1000;
/** Rounds where talking is flagged; the interview round is spoken. */
const SILENT_ROUNDS = ['mcq', 'coding'];
// Window blur without regaining focus for this long counts as leaving the test.
const BLUR_GRACE_MS = 1500;

export const VIOLATIONS = {
  tabSwitch: 'You switched tabs or minimised the browser during the test.',
  windowBlur: 'You left the test window during the test.',
  phone: 'A mobile phone was repeatedly detected on camera.',
  multipleFaces: 'Another person was repeatedly detected on camera.',
  noFace: 'Your face was repeatedly not visible on camera.',
  camera: 'Your camera was turned off during the test.',
  microphone: 'Your microphone was turned off during the test.',
  screen: 'Screen sharing was stopped during the test.',
  quit: 'You quit the assessment before finishing it.',
};

/** Short labels for the violation log shown in reports. */
export const VIOLATION_LABELS = {
  tabSwitch: 'Switched tab / minimised browser',
  windowBlur: 'Left the test window',
  phone: 'Mobile phone detected on camera',
  phoneWarning: 'Mobile phone seen on camera (warning)',
  multipleFaces: 'More than one person on camera',
  noFace: 'Face not visible on camera',
  lookingAway: 'Looking away from the screen',
  speech: 'Talking during the quiz or coding round',
  camera: 'Camera turned off',
  microphone: 'Microphone turned off',
  screen: 'Screen sharing stopped',
  quit: 'Candidate quit the test',
};

const MAX_SNAPSHOTS = 4;
const SNAPSHOT_WIDTH = 360;

/**
 * Grab the current frame of a playing <video> as a small JPEG data URL (null if not ready).
 * `box` (0-1 of the frame) is drawn on it in red: the phone the detector found, as evidence.
 */
function grabFrame(video, box = null) {
  try {
    if (!video || !video.videoWidth || !video.videoHeight) return null;
    const scale = Math.min(1, SNAPSHOT_WIDTH / video.videoWidth);
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);
    const g = canvas.getContext('2d');
    g.drawImage(video, 0, 0, canvas.width, canvas.height);
    if (box) {
      g.strokeStyle = '#ef4444';
      g.lineWidth = 3;
      g.strokeRect(box.x * canvas.width, box.y * canvas.height, box.w * canvas.width, box.h * canvas.height);
    }
    return canvas.toDataURL('image/jpeg', 0.6);
  } catch {
    return null;
  }
}

/** Off-screen <video> that keeps a stream decoding so frames can be captured as evidence. */
function hiddenVideo(stream) {
  const v = document.createElement('video');
  v.muted = true;
  v.playsInline = true;
  v.srcObject = stream;
  v.play?.().catch(() => {});
  return v;
}

export function isFullscreen() {
  return Boolean(document.fullscreenElement || document.webkitFullscreenElement);
}

export async function enterFullscreen() {
  if (isFullscreen()) return true;
  const el = document.documentElement;
  const request = el.requestFullscreen || el.webkitRequestFullscreen;
  if (!request) return false;
  try {
    await request.call(el);
    return true;
  } catch {
    return false;
  }
}

export async function leaveFullscreen() {
  if (!isFullscreen()) return;
  const exit = document.exitFullscreen || document.webkitExitFullscreen;
  try {
    await exit?.call(document);
  } catch {
    /* already exited */
  }
}

function stopStream(stream) {
  stream?.getTracks().forEach((t) => t.stop());
}

const INITIAL_CHECKS = { face: 'checking', gaze: 'checking', phone: 'checking', voice: 'off', identity: 'checking' };
const REFERENCE_FRAMES = 3;
/** Straight-ahead frames averaged for the calibration (more than for the reference, as pose is noisier). */
const CENTER_FRAMES = 5;
/** Frames a turn must be held before the scan step is accepted. */
const HOLD_FRAMES = 2;
const SCAN_STEP_TIMEOUT_MS = 20000;
const THUMB_SIZE = 96;
const INITIAL_SCAN = { status: 'idle', step: 0, progress: 0, problem: null, captured: [] };

/** A small picture of the aligned face, shown only to the student during the scan. */
function faceThumb(source, landmarks) {
  try {
    const crop = landmarks ? alignedFace(source, landmarks) : null;
    if (!crop) return null;
    const c = document.createElement('canvas');
    c.width = THUMB_SIZE;
    c.height = THUMB_SIZE;
    c.getContext('2d').drawImage(crop, 0, 0, THUMB_SIZE, THUMB_SIZE);
    return c.toDataURL('image/jpeg', 0.7);
  } catch {
    return null;
  }
}

/**
 * Proctoring Agent for the AI studio: camera + mic + screen share gate, then, while `active`,
 * tab-switch / focus / fullscreen monitoring and one-second camera and microphone checks
 * (phone, faces, head pose, talking). Events go to the backend, whose policy decides whether
 * to warn, flag for review or terminate.
 *
 * @param {object} options
 * @param {string} options.round current round ('mcq' | 'coding' | 'interview'); talking is only checked in mcq/coding
 * @param {'skill'|'job'} options.context which studio, for the proctoring API
 * @param {string|null} options.assessmentId session or application id; null (demo) keeps everything local
 */
export default function useProctoring({ round = '', context = 'skill', assessmentId = null } = {}) {
  const [permissions, setPermissions] = useState({ camera: false, screen: false });
  const [permissionError, setPermissionError] = useState('');
  const [requesting, setRequesting] = useState(null);
  const [active, setActive] = useState(false);
  const [terminated, setTerminated] = useState(null);
  const [alert, setAlert] = useState(null);
  const [notice, setNotice] = useState(null);
  const [counts, setCounts] = useState({});
  const [integrity, setIntegrity] = useState(100);
  const [checks, setChecks] = useState(INITIAL_CHECKS);
  const [consented, setConsented] = useState(false);
  const [consentError, setConsentError] = useState('');
  // M8: 'idle' | 'capturing' | 'ready' | 'noface' | 'multiple' | 'timeout' | 'unavailable'
  const [identity, setIdentity] = useState('idle');
  // Guided face scan: status 'idle' | 'running' | 'done' | 'failed' | 'unavailable'
  const [faceScan, setFaceScan] = useState(INITIAL_SCAN);
  // Live "turn back to the screen" hint: the direction while the head is past its limit.
  const [gazeHint, setGazeHint] = useState(null);
  const [fullscreenLost, setFullscreenLost] = useState(false);
  const [detectorReady, setDetectorReady] = useState(true);
  // P3: the candidate says whether they wear glasses; the eye check is then more lenient.
  const [glasses, setGlasses] = useState(false);
  const glassesRef = useRef(false);
  glassesRef.current = glasses;

  const cameraStreamRef = useRef(null);
  const screenStreamRef = useRef(null);
  const videoRef = useRef(null);
  const activeRef = useRef(false);
  const terminatedRef = useRef(false);
  const alertRef = useRef(null);
  const countsRef = useRef({});
  const lastFlagRef = useRef({});
  const voiceRef = useRef(null);
  // P2: eye contact, counted once a second: per round, and for the interview answer in progress.
  const gazeRef = useRef({ rounds: {}, answer: { ticks: 0, facing: 0 } });
  const roundRef = useRef(round);
  const referenceRef = useRef(null); // face descriptors, kept in memory only, never sent anywhere
  const calibrationRef = useRef(null); // straight-ahead pose and head limits from the face scan
  const scanTokenRef = useRef(0);
  const apiRef = useRef({ context, assessmentId });
  roundRef.current = round;
  apiRef.current = { context, assessmentId };
  const callApi = useCallback(async (fn, ...args) => {
    const { context: ctx, assessmentId: id } = apiRef.current;
    return id ? fn(ctx, id, ...args) : null;
  }, []);
  const cameraProbeRef = useRef(null);
  const screenProbeRef = useRef(null);
  const violationsRef = useRef([]);
  const snapshotsRef = useRef([]);

  /** Record a violation and keep camera/screen frames as evidence for the report. */
  const recordViolation = useCallback((type, { camera = true, screen = false } = {}) => {
    const at = new Date().toISOString();
    violationsRef.current = [...violationsRef.current, { type, label: VIOLATION_LABELS[type] || type, at }];
    const frames = [];
    if (camera) frames.push({ kind: 'camera', src: grabFrame(videoRef.current) || grabFrame(cameraProbeRef.current) });
    if (screen) frames.push({ kind: 'screen', src: grabFrame(screenProbeRef.current) });
    frames.filter((f) => f.src).forEach((f) => {
      snapshotsRef.current = [...snapshotsRef.current, { ...f, type, at }].slice(-MAX_SNAPSHOTS);
    });
  }, []);

  const releaseMedia = useCallback(() => {
    stopStream(cameraStreamRef.current);
    stopStream(screenStreamRef.current);
    cameraStreamRef.current = null;
    screenStreamRef.current = null;
    cameraProbeRef.current = null;
    screenProbeRef.current = null;
    setPermissions({ camera: false, screen: false });
  }, []);

  const terminate = useCallback((reason, type = 'violation') => {
    if (terminatedRef.current) return;
    terminatedRef.current = true;
    activeRef.current = false;
    // Capture evidence before the camera and screen streams are stopped.
    recordViolation(type, { camera: true, screen: true });
    window.speechSynthesis?.cancel();
    voiceRef.current?.stop();
    voiceRef.current = null;
    releaseMedia();
    leaveFullscreen();
    setActive(false);
    alertRef.current = null;
    setAlert(null);
    setFullscreenLost(false);
    setTerminated({
      reason,
      type,
      at: new Date().toISOString(),
      violations: violationsRef.current,
      snapshots: snapshotsRef.current,
      counts: countsRef.current,
    });
  }, [releaseMedia, recordViolation]);

  const onTrackEnded = useCallback((kind) => {
    if (activeRef.current) {
      terminate(VIOLATIONS[kind], kind);
      return;
    }
    setPermissions((p) => ({ ...p, [kind === 'screen' ? 'screen' : 'camera']: false }));
  }, [terminate]);

  /** Callback ref for any <video> that should show the candidate's camera. */
  const attachVideo = useCallback((el) => {
    videoRef.current = el;
    const stream = cameraStreamRef.current;
    if (el && stream && el.srcObject !== stream) {
      el.srcObject = stream;
      el.play?.().catch(() => {});
    }
  }, []);

  const requestCameraMic = useCallback(async () => {
    setPermissionError('');
    if (!navigator.mediaDevices?.getUserMedia) {
      setPermissionError('This browser cannot access a camera or microphone. Use the latest Chrome, Edge or Firefox.');
      return false;
    }
    setRequesting('camera');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        // 640x480 is enough for every check; a low-memory computer gets fewer frames per second.
        video: { width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: tierSettings().frameRate }, facingMode: 'user' },
        audio: true,
      });
      if (!stream.getVideoTracks().length || !stream.getAudioTracks().length) {
        stopStream(stream);
        setPermissionError('Both a camera and a microphone are required for this test.');
        return false;
      }
      stopStream(cameraStreamRef.current);
      cameraStreamRef.current = stream;
      cameraProbeRef.current = hiddenVideo(stream);
      stream.getVideoTracks().forEach((t) => t.addEventListener('ended', () => onTrackEnded('camera')));
      stream.getAudioTracks().forEach((t) => t.addEventListener('ended', () => onTrackEnded('microphone')));
      setPermissions((p) => ({ ...p, camera: true }));
      if (deviceTier() === 'low') {
        // One model at a time keeps peak memory low: face first (the scan needs it), then the rest.
        preloadVision({ sequential: true }).then(preloadIdentity);
      } else {
        preloadVision();
        preloadIdentity();
      }
      return true;
    } catch (err) {
      setPermissionError(
        err?.name === 'NotAllowedError'
          ? 'Camera and microphone access was blocked. Allow both in your browser\'s site settings, then try again.'
          : `Could not start your camera or microphone${err?.message ? `: ${err.message}` : '.'}`,
      );
      return false;
    } finally {
      setRequesting(null);
    }
  }, [onTrackEnded]);

  const requestScreen = useCallback(async () => {
    setPermissionError('');
    if (!navigator.mediaDevices?.getDisplayMedia) {
      setPermissionError('This browser does not support screen sharing. Use desktop Chrome, Edge or Firefox.');
      return false;
    }
    setRequesting('screen');
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { displaySurface: 'monitor' },
        audio: false,
      });
      const track = stream.getVideoTracks()[0];
      const surface = track?.getSettings?.().displaySurface;
      if (!track || (surface && surface !== 'monitor')) {
        stopStream(stream);
        setPermissionError('Please share your entire screen — not a single window or tab.');
        return false;
      }
      stopStream(screenStreamRef.current);
      screenStreamRef.current = stream;
      screenProbeRef.current = hiddenVideo(stream);
      track.addEventListener('ended', () => onTrackEnded('screen'));
      setPermissions((p) => ({ ...p, screen: true }));
      return true;
    } catch (err) {
      setPermissionError(
        err?.name === 'NotAllowedError'
          ? 'Screen sharing was declined. You must share your entire screen to take the test.'
          : `Could not start screen sharing${err?.message ? `: ${err.message}` : '.'}`,
      );
      return false;
    } finally {
      setRequesting(null);
    }
  }, [onTrackEnded]);

  /** Arms monitoring. Call from a click handler so fullscreen is allowed. */
  const begin = useCallback(async () => {
    if (!cameraStreamRef.current || !screenStreamRef.current || terminatedRef.current || !consented) return false;
    await enterFullscreen();
    unlockAlertSound(); // the click allows warning sounds for the rest of the test
    // Created inside the click so the browser lets the audio context run.
    voiceRef.current?.stop();
    voiceRef.current = createVoiceMonitor(cameraStreamRef.current);
    voiceRef.current?.resume();
    setFaceScan((sc) => ({ ...sc, captured: [] })); // the scan pictures are not kept past this point
    activeRef.current = true;
    setActive(true);
    return true;
  }, [consented]);

  /** Ends proctoring after a normal finish. */
  const finish = useCallback(() => {
    activeRef.current = false;
    setActive(false);
    alertRef.current = null;
    setAlert(null);
    setFullscreenLost(false);
    setGazeHint(null);
    voiceRef.current?.stop();
    voiceRef.current = null;
    releaseMedia();
    leaveFullscreen();
  }, [releaseMedia]);

  const dismissAlert = useCallback(() => {
    alertRef.current = null;
    setAlert(null);
  }, []);

  /** One confirmed sighting: record it, ask the backend's policy what happens, then act. */
  const raise = useCallback(async (type, detail = null) => {
    const count = (countsRef.current[type] || 0) + 1;
    countsRef.current = { ...countsRef.current, [type]: count };
    setCounts(countsRef.current);
    const at = new Date().toISOString();
    const box = type === 'phone' ? detail : null;
    const snapshot = grabFrame(videoRef.current, box) || grabFrame(cameraProbeRef.current, box) || '';
    let decision = null;
    try {
      decision = await callApi(reportProctorEvent, { type, at, snapshot });
    } catch {
      decision = null; // offline or demo: the same rules run locally
    }
    if (!decision?.action) decision = { ...localDecision(type, count), integrity: localIntegrity(countsRef.current) };
    setIntegrity(decision.integrity ?? localIntegrity(countsRef.current));
    if (!activeRef.current) return;
    if (decision.action === 'terminate') {
      playAlert('final');
      terminate(VIOLATIONS[type], type);
      return;
    }
    recordViolation(type === 'phone' ? 'phoneWarning' : type, { camera: true });
    if (decision.action === 'warn') {
      const alertCount = decision.count ?? count;
      const limit = decision.limit ?? CHECKS[type].limit;
      alertRef.current = { type, count: alertCount, limit, snapshot, shownAt: Date.now() };
      setAlert(alertRef.current);
      playAlert(limit - alertCount <= 1 ? 'final' : 'warn');
    } else {
      playAlert('soft');
      setNotice({ type, at, detail, count });
    }
  }, [recordViolation, terminate, callApi]);

  /** M9: the student read what is monitored and agreed. Required before any device is turned on. */
  const giveConsent = useCallback(async () => {
    setConsentError('');
    try {
      await callApi(giveProctoringConsent);
    } catch (err) {
      // Offline/demo keeps working locally; a changed consent text must be read again.
      if (err?.status === 409) {
        setConsentError('The monitoring terms have been updated. Reload the page to read the latest version.');
        return false;
      }
    }
    setConsented(true);
    return true;
  }, [callApi]);

  /**
   * M8 + face scan: the student looks straight ahead, then up, down, left and right. The straight
   * frames give the face reference and the straight-ahead pose; each turn gives how far this person
   * turns (which sets the limits during the test) and another reference from that angle.
   * Only numbers are kept; the small pictures are shown to the student and dropped at the start.
   */
  const runFaceScan = useCallback(async () => {
    scanTokenRef.current += 1;
    const token = scanTokenRef.current;
    const cancelled = () => scanTokenRef.current !== token;
    const wait = tierSettings().tier === 'low' ? 250 : 150;
    referenceRef.current = null;
    calibrationRef.current = null;
    setIdentity('capturing');
    setFaceScan({ ...INITIAL_SCAN, status: 'running' });

    const centerSamples = [];
    const centerDescs = [];
    const poseDescs = [];
    const turns = {};
    const signs = {};
    const captured = [];
    let base = null;
    let descriptorsWork = true;
    const describe = async (video, landmarks) => {
      if (!descriptorsWork) return null;
      try {
        return await faceDescriptor(video, landmarks);
      } catch {
        descriptorsWork = false; // recognition model unavailable: keep the scan for the head limits
        return null;
      }
    };
    const fail = (problem) => {
      setIdentity(problem === 'multiple' ? 'multiple' : problem === 'noface' ? 'noface' : 'timeout');
      setFaceScan((sc) => ({ ...sc, status: 'failed', problem }));
      return false;
    };

    try {
      for (let step = 0; step < SCAN_POSES.length; step += 1) {
        const { pose } = SCAN_POSES[step];
        setFaceScan((sc) => ({ ...sc, step, progress: 0, problem: null }));
        const started = Date.now();
        let hold = 0;
        let best = null;
        let problem = null;
        let done = null; // { face, video } of the frame that completed the step
        while (!done) {
          if (cancelled()) return false;
          if (Date.now() - started > SCAN_STEP_TIMEOUT_MS) return fail(problem || (pose === 'center' ? 'noface' : 'turn'));
          // eslint-disable-next-line no-await-in-loop
          await new Promise((r) => { window.setTimeout(r, wait); });
          const video = cameraProbeRef.current || videoRef.current;
          // eslint-disable-next-line no-await-in-loop
          const face = await analyzeFaces(video);
          if (cancelled()) return false;
          if (!face) continue;
          if (face.faces !== 1) {
            problem = face.faces > 1 ? 'multiple' : 'noface';
            hold = 0;
            setFaceScan((sc) => ({ ...sc, problem }));
            continue;
          }
          problem = null;
          if (pose === 'center') {
            centerSamples.push(face);
            if (centerDescs.length < REFERENCE_FRAMES) {
              // eslint-disable-next-line no-await-in-loop
              const d = await describe(video, face.landmarks);
              if (d) centerDescs.push(d);
            }
            const need = descriptorsWork ? REFERENCE_FRAMES : 0;
            const progress = Math.min(centerSamples.length / CENTER_FRAMES, need ? centerDescs.length / need : 1);
            setFaceScan((sc) => ({ ...sc, progress, problem: null }));
            if (progress >= 1) {
              base = averagePose(centerSamples.slice(-CENTER_FRAMES));
              done = { face, video };
            }
          } else {
            const t = turnReached(pose, face, base, signs);
            hold = t.ok ? hold + 1 : 0;
            if (t.ok && (!best || t.reach > best.reach)) best = t;
            setFaceScan((sc) => ({ ...sc, progress: t.progress, problem: null }));
            if (hold >= HOLD_FRAMES) {
              turns[pose] = { sign: best.sign, reach: best.reach };
              signs[pose] = best.sign;
              // eslint-disable-next-line no-await-in-loop
              const d = await describe(video, face.landmarks);
              if (d) poseDescs.push(d);
              done = { face, video };
            }
          }
        }
        captured.push({ pose, thumb: faceThumb(done.video, done.face.landmarks) });
        setFaceScan((sc) => ({ ...sc, captured: [...captured], progress: 1 }));
      }
    } catch {
      // The face model could not run here: the test can still go ahead with the default limits.
      if (cancelled()) return false;
      setIdentity('unavailable');
      setFaceScan((sc) => ({ ...sc, status: 'unavailable' }));
      return false;
    }

    calibrationRef.current = makeCalibration(base, turns);
    if (centerDescs.length >= REFERENCE_FRAMES) {
      referenceRef.current = { center: averageDescriptor(centerDescs), poses: poseDescs };
      setIdentity('ready');
      callApi(reportIdentityReference).catch(() => {});
    } else {
      setIdentity('unavailable');
    }
    setFaceScan((sc) => ({ ...sc, status: 'done', limits: calibrationRef.current.limits }));
    return true;
  }, [callApi]);

  const returnToFullscreen = useCallback(async () => {
    if (await enterFullscreen()) setFullscreenLost(false);
  }, []);

  // Tab switching / leaving the window terminates the test.
  useEffect(() => {
    if (!active) return undefined;
    let blurTimer = null;
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') terminate(VIOLATIONS.tabSwitch, 'tabSwitch');
    };
    const onBlur = () => {
      window.clearTimeout(blurTimer);
      blurTimer = window.setTimeout(() => {
        if (activeRef.current && !document.hasFocus()) terminate(VIOLATIONS.windowBlur, 'windowBlur');
      }, BLUR_GRACE_MS);
    };
    const onFocus = () => window.clearTimeout(blurTimer);
    const onFullscreenChange = () => setFullscreenLost(activeRef.current && !isFullscreen());

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('blur', onBlur);
    window.addEventListener('focus', onFocus);
    document.addEventListener('fullscreenchange', onFullscreenChange);
    document.addEventListener('webkitfullscreenchange', onFullscreenChange);
    return () => {
      window.clearTimeout(blurTimer);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('fullscreenchange', onFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', onFullscreenChange);
    };
  }, [active, terminate]);

  // Non-blocking notices (looking away, talking) fade after a few seconds.
  useEffect(() => {
    if (!notice) return undefined;
    const t = window.setTimeout(() => setNotice(null), 5000);
    return () => window.clearTimeout(t);
  }, [notice]);

  // The Proctoring Agent loop: one camera frame and one second of audio per tick, each check voting.
  useEffect(() => {
    if (!active) return undefined;
    let settings = tierSettings();
    let tickMs = 0; // running average of how long one second's checks take
    const votes = Object.fromEntries(Object.entries(CHECKS).map(([t, c]) => [t, new SlidingVote(...c.vote)]));
    // When the phone model runs on alternate seconds, vote over its last 3 runs (6 seconds).
    if (settings.phoneEvery > 1) votes.phone = new SlidingVote(...PHONE_VOTE_LOW_TIER);
    const canFlag = (type) => Date.now() - (lastFlagRef.current[type] || 0) >= FLAG_COOLDOWN_MS;
    let busy = false;
    let tick = 0;
    let awayStreak = 0;
    let raisedThisTick = false; // a tick that reported an event waited on the network, not the models

    const confirm = async (type, seen, detail = null, sure = false) => {
      const vote = votes[type];
      // A detection the model is sure of skips the vote (still counted toward it otherwise).
      if (!vote.push(seen) && !(seen && sure)) return false;
      vote.reset();
      if (!CHECKS[type].blocking) {
        if (!canFlag(type)) return false;
        lastFlagRef.current[type] = Date.now();
      }
      raisedThisTick = true;
      await raise(type, detail);
      return true;
    };

    const timer = window.setInterval(async () => {
      if (busy || alertRef.current || !activeRef.current) return;
      busy = true;
      tick += 1;
      const started = performance.now();
      raisedThisTick = false;
      try {
        const video = videoRef.current || cameraProbeRef.current;
        const next = {};
        if (tick % settings.phoneEvery === 0) {
          try {
            const { score, box } = await detectPhone(video, { between: yieldToBrowser });
            const found = score >= PHONE_MIN_SCORE;
            setDetectorReady(true);
            next.phone = found ? 'seen' : 'clear';
            if (await confirm('phone', found, box, score >= PHONE_SURE_SCORE)) return;
          } catch {
            // Model could not load (e.g. offline) — keep the test running, show status in the HUD.
            setDetectorReady(false);
            next.phone = 'unavailable';
          }
          await yieldToBrowser();
        }
        try {
          const face = await analyzeFaces(video);
          if (face) {
            next.face = face.faces === 0 ? 'none' : face.faces > 1 ? 'multiple' : 'ok';
            // Head past this student's limit (from the face scan), or eyes turned away.
            const direction = awayDirection(face, calibrationRef.current, { glasses: glassesRef.current });
            const away = Boolean(direction);
            next.gaze = face.faces === 1 ? (direction || 'ok') : 'checking';
            awayStreak = away ? awayStreak + 1 : 0;
            setGazeHint(awayStreak >= 2 ? direction : null);
            const facing = face.faces === 1 && !away;
            const g = gazeRef.current;
            const r = g.rounds[roundRef.current] || { ticks: 0, facing: 0, awayRun: 0, longest_away: 0 };
            r.ticks += 1;
            r.facing += facing ? 1 : 0;
            r.awayRun = facing ? 0 : r.awayRun + 1;
            r.longest_away = Math.max(r.longest_away, r.awayRun);
            g.rounds[roundRef.current] = r;
            g.answer.ticks += 1;
            g.answer.facing += facing ? 1 : 0;
            if (await confirm('multipleFaces', face.faces > 1)) return;
            if (await confirm('noFace', face.faces === 0)) return;
            if (await confirm('lookingAway', away, direction)) return;
            // Identity: every few seconds, when exactly one face faces the camera. Offset by one
            // tick so it never shares a second with the phone model on a low-memory computer.
            if (!referenceRef.current) {
              next.identity = 'unavailable';
            } else if ((tick + 1) % settings.identityEvery === 0 && face.faces === 1 && !away) {
              try {
                await yieldToBrowser();
                const d = await faceDescriptor(video, face.landmarks);
                if (d) {
                  const mismatch = referenceDistance(d, referenceRef.current) > MATCH_THRESHOLD;
                  next.identity = mismatch ? 'mismatch' : 'match';
                  if (await confirm('identityMismatch', mismatch)) return;
                }
              } catch {
                next.identity = 'unavailable';
              }
            }
          }
        } catch {
          next.face = 'unavailable';
          next.gaze = 'unavailable';
        }
        const voice = voiceRef.current;
        if (voice && SILENT_ROUNDS.includes(roundRef.current)) {
          const speaking = await voice.speaking();
          next.voice = speaking ? 'speaking' : 'quiet';
          await confirm('speech', speaking);
        } else {
          await voice?.speaking(); // drain the window so the interview's speech isn't counted later
          next.voice = 'off';
        }
        setChecks((prev) => ({ ...prev, ...next }));
      } finally {
        busy = false;
        // A computer that can't keep up moves to the low tier for the rest of the test.
        const took = performance.now() - started;
        if (!raisedThisTick) tickMs = tickMs ? tickMs * 0.8 + took * 0.2 : took;
        if (settings.tier !== 'low' && tick >= 5 && tickMs > SLOW_TICK_MS) {
          settings = tierSettings('low');
          votes.phone = new SlidingVote(...PHONE_VOTE_LOW_TIER);
        }
      }
    }, DETECT_INTERVAL_MS);
    return () => { window.clearInterval(timer); setGazeHint(null); };
  }, [active, raise]);

  // Always release devices when the studio unmounts.
  useEffect(() => () => {
    activeRef.current = false;
    scanTokenRef.current += 1; // stops a face scan in progress
    voiceRef.current?.stop();
    stopStream(cameraStreamRef.current);
    stopStream(screenStreamRef.current);
    leaveFullscreen();
  }, []);

  /** P2: eye-contact counts since the last call (one interview answer), then starts counting afresh. */
  const takeAnswerGaze = useCallback(() => {
    const { answer } = gazeRef.current;
    gazeRef.current.answer = { ticks: 0, facing: 0 };
    return answer;
  }, []);
  const gazeRounds = useCallback(() => Object.fromEntries(Object.entries(gazeRef.current.rounds)
    .map(([k, v]) => [k, { ticks: v.ticks, facing: v.facing, longest_away: v.longest_away }])), []);
  /** The proctoring microphone, so the interview can record a spoken answer without asking again. */
  const audioStream = useCallback(() => cameraStreamRef.current, []);

  return {
    takeAnswerGaze,
    gazeRounds,
    audioStream,
    permissions,
    glasses,
    setGlasses,
    permissionError,
    requesting,
    allGranted: permissions.camera && permissions.screen,
    active,
    terminated,
    alert,
    notice,
    checks,
    counts,
    integrity,
    consented,
    consentError,
    giveConsent,
    identity,
    faceScan,
    runFaceScan,
    /** Kept for callers of the earlier one-step reference. */
    captureReference: runFaceScan,
    gazeHint,
    phoneAlert: alert?.type === 'phone',
    phoneWarnings: counts.phone || 0,
    fullscreenLost,
    detectorReady,
    attachVideo,
    requestCameraMic,
    requestScreen,
    begin,
    finish,
    terminate,
    /** Candidate chose to leave mid-test: ends it like a violation so it is reported. */
    quit: () => terminate(VIOLATIONS.quit, 'quit'),
    dismissAlert,
    dismissPhoneAlert: dismissAlert,
    returnToFullscreen,
  };
}
