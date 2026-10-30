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
};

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

  const releaseMedia = useCallback(() => {
    stopStream(cameraStreamRef.current);
    stopStream(screenStreamRef.current);
    cameraStreamRef.current = null;
    screenStreamRef.current = null;
    setPermissions({ camera: false, screen: false });
  }, []);

  const terminate = useCallback((reason) => {
    if (terminatedRef.current) return;
    terminatedRef.current = true;
    activeRef.current = false;
    window.speechSynthesis?.cancel();
    releaseMedia();
    leaveFullscreen();
    setActive(false);
    setPhoneAlert(false);
    setFullscreenLost(false);
    setTerminated({ reason, at: new Date().toISOString() });
  }, [releaseMedia]);

  const onTrackEnded = useCallback((kind) => {
    if (activeRef.current) {
      terminate(VIOLATIONS[kind]);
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
      if (document.visibilityState === 'hidden') terminate(VIOLATIONS.tabSwitch);
    };
    const onBlur = () => {
      window.clearTimeout(blurTimer);
      blurTimer = window.setTimeout(() => {
        if (activeRef.current && !document.hasFocus()) terminate(VIOLATIONS.windowBlur);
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
          terminate(VIOLATIONS.phone);
        } else {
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
  }, [active, terminate]);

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
    dismissPhoneAlert,
    returnToFullscreen,
  };
}
