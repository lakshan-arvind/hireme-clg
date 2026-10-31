import { useCallback, useEffect, useRef, useState } from 'react';
import { detectPhone, preloadPhoneDetector } from './phoneDetector';

/** Phone sightings allowed before the test is terminated (the last one terminates). */
export const MAX_PHONE_WARNINGS = 3;
const DETECT_INTERVAL_MS = 2000;
// Window blur without regaining focus for this long counts as leaving the test.
const BLUR_GRACE_MS = 1500;

export const VIOLATIONS = {
  tabSwitch: 'You switched tabs or minimised the browser during the test.',
  windowBlur: 'You left the test window during the test.',
  phone: 'A mobile phone was repeatedly detected on camera.',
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
  camera: 'Camera turned off',
  microphone: 'Microphone turned off',
  screen: 'Screen sharing stopped',
  quit: 'Candidate quit the test',
};

const MAX_SNAPSHOTS = 4;
const SNAPSHOT_WIDTH = 360;

/** Grab the current frame of a playing <video> as a small JPEG data URL (null if not ready). */
function grabFrame(video) {
  try {
    if (!video || !video.videoWidth || !video.videoHeight) return null;
    const scale = Math.min(1, SNAPSHOT_WIDTH / video.videoWidth);
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);
    canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);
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

/**
 * Proctoring for the AI studio: camera + mic + screen share gate, then
 * tab-switch / focus / fullscreen / phone monitoring while `active`.
 */
export default function useProctoring() {
  const [permissions, setPermissions] = useState({ camera: false, screen: false });
  const [permissionError, setPermissionError] = useState('');
  const [requesting, setRequesting] = useState(null);
  const [active, setActive] = useState(false);
  const [terminated, setTerminated] = useState(null);
  const [phoneAlert, setPhoneAlert] = useState(false);
  const [phoneWarnings, setPhoneWarnings] = useState(0);
  const [fullscreenLost, setFullscreenLost] = useState(false);
  const [detectorReady, setDetectorReady] = useState(true);

  const cameraStreamRef = useRef(null);
  const screenStreamRef = useRef(null);
  const videoRef = useRef(null);
  const activeRef = useRef(false);
  const terminatedRef = useRef(false);
  const phoneAlertRef = useRef(false);
  const phoneWarningsRef = useRef(0);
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
    releaseMedia();
    leaveFullscreen();
    setActive(false);
    setPhoneAlert(false);
    setFullscreenLost(false);
    setTerminated({
      reason,
      type,
      at: new Date().toISOString(),
      violations: violationsRef.current,
      snapshots: snapshotsRef.current,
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
        video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' },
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
      preloadPhoneDetector();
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
    if (!cameraStreamRef.current || !screenStreamRef.current || terminatedRef.current) return false;
    await enterFullscreen();
    activeRef.current = true;
    setActive(true);
    return true;
  }, []);

  /** Ends proctoring after a normal finish. */
  const finish = useCallback(() => {
    activeRef.current = false;
    setActive(false);
    setPhoneAlert(false);
    setFullscreenLost(false);
    releaseMedia();
    leaveFullscreen();
  }, [releaseMedia]);

  const dismissPhoneAlert = useCallback(() => {
    phoneAlertRef.current = false;
    setPhoneAlert(false);
  }, []);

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

  // Periodic phone detection on the camera feed.
  useEffect(() => {
    if (!active) return undefined;
    let busy = false;
    const timer = window.setInterval(async () => {
      if (busy || phoneAlertRef.current || !activeRef.current) return;
      busy = true;
      try {
        const found = await detectPhone(videoRef.current);
        setDetectorReady(true);
        if (!found || !activeRef.current) return;
        phoneWarningsRef.current += 1;
        setPhoneWarnings(phoneWarningsRef.current);
        if (phoneWarningsRef.current >= MAX_PHONE_WARNINGS) {
          terminate(VIOLATIONS.phone, 'phone');
        } else {
          recordViolation('phoneWarning', { camera: true });
          phoneAlertRef.current = true;
          setPhoneAlert(true);
        }
      } catch {
        // Model could not load (e.g. offline) — keep the test running, show status in the HUD.
        setDetectorReady(false);
      } finally {
        busy = false;
      }
    }, DETECT_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [active, terminate, recordViolation]);

  // Always release devices when the studio unmounts.
  useEffect(() => () => {
    activeRef.current = false;
    stopStream(cameraStreamRef.current);
    stopStream(screenStreamRef.current);
    leaveFullscreen();
  }, []);

  return {
    permissions,
    permissionError,
    requesting,
    allGranted: permissions.camera && permissions.screen,
    active,
    terminated,
    phoneAlert,
    phoneWarnings,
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
    dismissPhoneAlert,
    returnToFullscreen,
  };
}
