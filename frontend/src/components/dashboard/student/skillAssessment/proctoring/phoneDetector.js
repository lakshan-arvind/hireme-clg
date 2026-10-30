/**
 * phoneDetector.js — on-device mobile phone detection for the proctored studio.
 * Uses TensorFlow.js COCO-SSD (class "cell phone"), loaded lazily so the model
 * never ships in the main bundle. Frames never leave the browser.
 *
 * Tests (and future server-side detectors) can replace the model by assigning
 * `window.__hiremeProctorDetector = async (video) => boolean`.
 */

const PHONE_CLASS = 'cell phone';
const MIN_SCORE = 0.6;

let modelPromise = null;

function loadModel() {
  if (!modelPromise) {
    modelPromise = Promise.all([
      import('@tensorflow/tfjs'),
      import('@tensorflow-models/coco-ssd'),
    ])
      .then(([, cocoSsd]) => cocoSsd.load({ base: 'lite_mobilenet_v2' }))
      .catch((err) => {
        modelPromise = null;
        throw err;
      });
  }
  return modelPromise;
}

function getOverride() {
  return typeof window !== 'undefined' && typeof window.__hiremeProctorDetector === 'function'
    ? window.__hiremeProctorDetector
    : null;
}

/** Start downloading the model early (e.g. while permissions are being granted). */
export function preloadPhoneDetector() {
  if (getOverride()) return;
  loadModel().catch(() => {});
}

/** @returns {Promise<boolean>} true when a phone is visible in the camera frame */
export async function detectPhone(video) {
  const override = getOverride();
  if (override) return Boolean(await override(video));
  if (!video || video.readyState < 2 || !video.videoWidth) return false;
  const model = await loadModel();
  const predictions = await model.detect(video, 10, 0.4);
  return predictions.some((p) => p.class === PHONE_CLASS && p.score >= MIN_SCORE);
}
