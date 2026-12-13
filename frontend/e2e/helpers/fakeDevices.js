import { expect } from '@playwright/test';
/**
 * Replaces camera, microphone, screen share, fullscreen, speech and the phone detector
 * with controllable fakes so the proctored AI studio runs deterministically in headless Chrome.
 * The fake camera/screen draw a moving test card so snapshot evidence has real pixels.
 */
export async function installFakeDevices(page) {
  await page.addInitScript(() => {
    const ctl = {
      denyCamera: false,
      denyScreen: false,
      displaySurface: 'monitor',
      phoneInView: false,
      face: { faces: 1, yaw: 0, pitch: 0 },
      speaking: false,
      descriptor: Array.from({ length: 128 }, () => 0.1),
      fullscreenRequests: 0,
      streams: [],
    };
    window.__proctorTest = ctl;

    const videoTrackStream = (label, color) => {
      const canvas = document.createElement('canvas');
      canvas.width = 320;
      canvas.height = 240;
      const ctx = canvas.getContext('2d');
      let tick = 0;
      const draw = () => {
        ctx.fillStyle = color;
        ctx.fillRect(0, 0, 320, 240);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 22px sans-serif';
        ctx.fillText(label, 20, 110);
        ctx.font = '14px sans-serif';
        ctx.fillText(`frame ${tick += 1}`, 20, 140);
      };
      draw();
      setInterval(draw, 200);
      return canvas.captureStream(5);
    };

    const track = (stream) => {
      ctl.streams.push(stream);
      return stream;
    };

    const md = navigator.mediaDevices || {};
    md.getUserMedia = async () => {
      if (ctl.denyCamera) throw new DOMException('Permission denied', 'NotAllowedError');
      const stream = videoTrackStream('FAKE CAMERA', '#2563eb');
      const audioCtx = new AudioContext();
      const dest = audioCtx.createMediaStreamDestination();
      audioCtx.createOscillator().connect(dest);
      dest.stream.getAudioTracks().forEach((t) => stream.addTrack(t));
      return track(stream);
    };
    md.getDisplayMedia = async () => {
      if (ctl.denyScreen) throw new DOMException('Permission denied', 'NotAllowedError');
      const stream = videoTrackStream('FAKE SCREEN', '#059669');
      const vt = stream.getVideoTracks()[0];
      const original = vt.getSettings.bind(vt);
      vt.getSettings = () => ({ ...original(), displaySurface: ctl.displaySurface });
      return track(stream);
    };
    if (!navigator.mediaDevices) Object.defineProperty(navigator, 'mediaDevices', { value: md });

    const realRequest = Element.prototype.requestFullscreen;
    Element.prototype.requestFullscreen = function requestFullscreen(...args) {
      ctl.fullscreenRequests += 1;
      return realRequest ? realRequest.apply(this, args).catch(() => {}) : Promise.resolve();
    };

    window.__hiremeProctorDetector = async () => ctl.phoneInView;
    window.__hiremeFaceDetector = async () => ctl.face;
    window.__hiremeDeviceTier = 'normal'; // a test machine's core count must not change the timings
    window.__hiremeVoiceDetector = async () => ctl.speaking;
    window.__hiremeIdentityDetector = async () => ctl.descriptor;
    if (window.speechSynthesis) window.speechSynthesis.speak = () => {};
  });
}

export async function simulateTabSwitch(page) {
  await page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' });
    document.dispatchEvent(new Event('visibilitychange'));
  });
}

export async function liveTrackCount(page) {
  return page.evaluate(() => window.__proctorTest.streams
    .flatMap((s) => s.getTracks())
    .filter((t) => t.readyState === 'live').length);
}

/** Head poses the fake face detector reports for each step of the face scan. */
export const SCAN_FACE = {
  center: { yaw: 0, pitch: 0, gaze: { x: 0, y: 0 } }, up: { yaw: 0, pitch: 20 }, down: { yaw: 0, pitch: -20 },
  left: { yaw: 25, pitch: 0 }, right: { yaw: -25, pitch: 0 },
};

/** Click "Allow face scan" and turn the fake head as each step asks, until the scan is done. */
export async function completeFaceScan(page) {
  await page.evaluate((poses) => {
    const ctl = window.__proctorTest;
    window.__hiremeFaceDetector = async () => {
      const pose = document.querySelector('[data-testid="face-scan"]')?.dataset.pose;
      return pose && poses[pose] ? { ...ctl.face, ...poses[pose] } : ctl.face;
    };
  }, SCAN_FACE);
  await page.getByRole('button', { name: /Allow face scan/i }).click();
  await expect(page.getByTestId('face-scan')).toHaveAttribute('data-status', 'done', { timeout: 30000 });
}
