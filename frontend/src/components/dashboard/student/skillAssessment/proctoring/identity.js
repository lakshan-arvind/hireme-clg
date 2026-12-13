/**
 * identity.js — face identity check for the Proctoring Agent (runs in the browser).
 *
 * At the camera step the studio takes a reference: a face descriptor (128 numbers, from the face-api
 * recognition network, MIT licence) averaged over a few frames. During the test the current face is
 * compared with it every few seconds. Only the numbers are kept, never a photo, and a mismatch is
 * flagged for a person to review; it never ends the test.
 *
 * The face is cropped and straightened with the Face Landmarker points already computed for the
 * other checks, so no second face detector is needed.
 * Tests can replace it: window.__hiremeIdentityDetector = async (source) => number[] | null.
 */

import { deviceTier } from './device.js';

const MODEL_URL = '/models/face-recognition';
/** On a low-memory computer, GPU memory the network no longer uses is freed past this many bytes. */
const LOW_TIER_TEXTURE_CACHE = 64 * 1024 * 1024;
const CROP_SIZE = 150;
const LEFT_EYE = 33;
const RIGHT_EYE = 263;
/**
 * Euclidean distance above which two descriptors count as different people. Calibrated on LFW
 * (see scripts/face-benchmark); a mismatch also needs 2 of 3 consecutive checks to agree.
 */
export const MATCH_THRESHOLD = 0.6;

let apiPromise = null;

function faceApi() {
  if (!apiPromise) {
    apiPromise = import('@vladmandic/face-api')
      .then(async (faceapi) => {
        await faceapi.tf.ready();
        if (deviceTier() === 'low') faceapi.tf.env().set('WEBGL_DELETE_TEXTURE_THRESHOLD', LOW_TIER_TEXTURE_CACHE);
        await faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL);
        return faceapi;
      })
      .catch((err) => { apiPromise = null; throw err; });
  }
  return apiPromise;
}

export function preloadIdentity() {
  if (!(typeof window !== 'undefined' && window.__hiremeIdentityDetector)) faceApi().catch(() => {});
}

const size = (el) => ({
  w: el.videoWidth || el.naturalWidth || el.width,
  h: el.videoHeight || el.naturalHeight || el.height,
});

/** Square, upright crop of the face around the landmarks, drawn onto a canvas. */
export function alignedFace(source, landmarks) {
  const { w, h } = size(source);
  if (!w || !h || !landmarks?.length) return null;
  const xs = landmarks.map((p) => p.x * w);
  const ys = landmarks.map((p) => p.y * h);
  const [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const side = Math.max(maxX - minX, maxY - minY) * 1.1;
  if (side < 24) return null; // too small to recognise
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const l = landmarks[LEFT_EYE];
  const r = landmarks[RIGHT_EYE];
  const angle = Math.atan2((r.y - l.y) * h, (r.x - l.x) * w);
  const canvas = document.createElement('canvas');
  canvas.width = CROP_SIZE;
  canvas.height = CROP_SIZE;
  const ctx = canvas.getContext('2d');
  ctx.translate(CROP_SIZE / 2, CROP_SIZE / 2);
  ctx.rotate(-angle);
  ctx.scale(CROP_SIZE / side, CROP_SIZE / side);
  ctx.drawImage(source, -cx, -cy);
  return canvas;
}

/** @returns {Promise<number[]|null>} 128-number face descriptor, or null when no usable face */
export async function faceDescriptor(source, landmarks) {
  const fake = typeof window !== 'undefined' && window.__hiremeIdentityDetector;
  if (typeof fake === 'function') return fake(source);
  const crop = alignedFace(source, landmarks);
  if (!crop) return null;
  const faceapi = await faceApi();
  const descriptor = await faceapi.computeFaceDescriptor(crop);
  return Array.from(descriptor);
}

export function distance(a, b) {
  if (!a || !b || a.length !== b.length) return Infinity;
  return Math.sqrt(a.reduce((sum, v, i) => sum + (v - b[i]) ** 2, 0));
}

/**
 * Distance to the nearest face reference. `reference` is one descriptor, or the face scan's set
 * ({ center, poses }), so a head turned slightly still matches the same person.
 */
export function referenceDistance(d, reference) {
  if (!reference) return Infinity;
  if (Array.isArray(reference)) return distance(d, reference);
  return Math.min(distance(d, reference.center), ...(reference.poses || []).map((p) => distance(d, p)));
}

export function averageDescriptor(list) {
  const valid = list.filter(Boolean);
  if (!valid.length) return null;
  return valid[0].map((_, i) => valid.reduce((sum, d) => sum + d[i], 0) / valid.length);
}
