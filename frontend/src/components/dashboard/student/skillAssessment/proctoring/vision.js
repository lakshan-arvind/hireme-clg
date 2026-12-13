/**
 * vision.js — on-device camera analysis for the Proctoring Agent (MediaPipe, runs in the browser).
 *
 * - Phone: EfficientDet-Lite2 object detector (COCO "cell phone"), run on two overlapping halves of
 *   the frame. On a 120-image COCO benchmark (resized to 640x480) it found 80% of phones per frame at
 *   a 0.35 cut-off with no false alarms, against 72% on the whole frame and 27% for COCO-SSD lite.
 * - Faces, head pose and eyes: Face Landmarker (BlazeFace inside), up to 3 faces, a head-pose matrix
 *   and iris points.
 *
 * Model files are served from this site (/models, /mediapipe); frames never leave the browser.
 * Tests can replace the models: window.__hiremeProctorDetector = async (video) => boolean (phone),
 * window.__hiremeFaceDetector = async (video) => ({ faces, yaw, pitch }).
 */

const WASM_PATH = '/mediapipe';
const PHONE_MODEL = '/models/efficientdet_lite2.tflite';
const FACE_MODEL = '/models/face_landmarker.task';
export const PHONE_MIN_SCORE = 0.35;
/**
 * A single frame this sure is warned about at once, without waiting for the vote. On the benchmark no
 * phone-free photo scored above 0.19, so 0.6 leaves a wide margin.
 */
export const PHONE_SURE_SCORE = 0.6;

let filesetPromise = null;

/**
 * MediaPipe's WebAssembly prints routine start-up logs (glog "I…"/"W…" lines and TensorFlow Lite
 * "INFO:" lines) through console.error, which Next.js shows as errors. Drop exactly those; real
 * errors ("E…"/"F…" lines and everything else) still reach the console.
 */
const ROUTINE_WASM_LOG = /^(INFO: |[IW]\d{4} \d{2}:\d{2}:\d{2}\.\d+\s+\d+ \S+\.cc:\d+\])/;
let consoleFiltered = false;

export function isRoutineWasmLog(first) {
  return typeof first === 'string' && ROUTINE_WASM_LOG.test(first);
}

function filterWasmLogs() {
  if (consoleFiltered || typeof console === 'undefined') return;
  consoleFiltered = true;
  for (const level of ['error', 'warn', 'info', 'log']) {
    const original = console[level].bind(console);
    console[level] = (...args) => { if (!isRoutineWasmLog(args[0])) original(...args); };
  }
}
let phonePromise = null;
let facePromise = null;

function fileset() {
  filterWasmLogs();
  if (!filesetPromise) {
    filesetPromise = import('@mediapipe/tasks-vision')
      .then(({ FilesetResolver }) => FilesetResolver.forVisionTasks(WASM_PATH))
      .catch((err) => { filesetPromise = null; throw err; });
  }
  return filesetPromise;
}

/** Create a MediaPipe task on the GPU, falling back to the CPU. */
async function createTask(kind, options) {
  const vision = await fileset();
  const tasks = await import('@mediapipe/tasks-vision');
  const Task = tasks[kind];
  try {
    return await Task.createFromOptions(vision, { ...options, baseOptions: { ...options.baseOptions, delegate: 'GPU' } });
  } catch {
    return Task.createFromOptions(vision, { ...options, baseOptions: { ...options.baseOptions, delegate: 'CPU' } });
  }
}

function phoneDetector() {
  if (!phonePromise) {
    phonePromise = createTask('ObjectDetector', {
      baseOptions: { modelAssetPath: PHONE_MODEL },
      runningMode: 'VIDEO',
      scoreThreshold: 0.2,
      maxResults: 10,
    }).catch((err) => { phonePromise = null; throw err; });
  }
  return phonePromise;
}

function faceLandmarker() {
  if (!facePromise) {
    facePromise = createTask('FaceLandmarker', {
      baseOptions: { modelAssetPath: FACE_MODEL },
      runningMode: 'VIDEO',
      numFaces: 3,
      outputFacialTransformationMatrixes: true,
    }).catch((err) => { facePromise = null; throw err; });
  }
  return facePromise;
}

const override = (name) => (typeof window !== 'undefined' && typeof window[name] === 'function' ? window[name] : null);

/**
 * Start downloading the models early (while permissions are being granted). The face model comes
 * first because the face scan needs it; on a low-memory computer the phone model waits for it, so
 * two models are never being compiled at the same time.
 */
export function preloadVision({ sequential = false } = {}) {
  const face = override('__hiremeFaceDetector') ? Promise.resolve() : faceLandmarker().catch(() => {});
  const phone = () => { if (!override('__hiremeProctorDetector')) phoneDetector().catch(() => {}); };
  if (sequential) face.then(phone); else phone();
  return face;
}

/** A playing <video>, a loaded <img> or a drawn <canvas>. */
const ready = (el) => Boolean(el) && (
  (el.videoWidth > 0 && el.readyState >= 2) || el.naturalWidth > 0 || (el.tagName === 'CANVAS' && el.width > 0));
let lastTs = 0;
const timestamp = () => { lastTs = Math.max(lastTs + 1, Math.round(performance.now())); return lastTs; };

/**
 * The phone model sees a 448x448 picture, so a phone held low in a 640x480 frame is only a few
 * pixels wide. Running it on two overlapping halves (each 62.5% of the width) doubles the phone's
 * size. On the benchmark this found 80% of phones per frame instead of 72%, still with no false
 * alarms (the highest score on a phone-free photo was 0.19). See scripts/phone-benchmark.
 */
export const PHONE_HALF_WIDTH = 0.625;
const halves = [null, null];

function half(video, side) {
  const w = video.videoWidth || video.naturalWidth || video.width;
  const h = video.videoHeight || video.naturalHeight || video.height;
  const cw = Math.round(w * PHONE_HALF_WIDTH);
  if (!halves[side]) halves[side] = document.createElement('canvas');
  const canvas = halves[side];
  if (canvas.width !== cw || canvas.height !== h) { canvas.width = cw; canvas.height = h; }
  canvas.getContext('2d').drawImage(video, side ? w - cw : 0, 0, cw, h, 0, 0, cw, h);
  return canvas;
}

/** Best "cell phone" detection in one half, with its box as a share of the whole frame. */
function phoneIn(detector, video, side) {
  const canvas = half(video, side);
  const w = video.videoWidth || video.naturalWidth || video.width;
  const h = video.videoHeight || video.naturalHeight || video.height;
  const offset = side ? w - canvas.width : 0;
  let best = { score: 0, box: null };
  for (const d of detector.detectForVideo(canvas, timestamp()).detections) {
    const phone = d.categories.find((c) => c.categoryName === 'cell phone');
    if (phone && phone.score > best.score) {
      const b = d.boundingBox || {};
      best = {
        score: phone.score,
        box: b.width ? { x: (b.originX + offset) / w, y: b.originY / h, w: b.width / w, h: b.height / h } : null,
      };
    }
  }
  return best;
}

/**
 * @param {{ between?: () => Promise<void> }} [options] `between` runs after the first half, so a slow
 *   computer can handle clicks and keys before the second.
 * @returns {Promise<{score: number, box: {x,y,w,h}|null}>} the most likely phone in the frame; box is
 *   relative to the frame (0-1), for drawing it on the warning.
 */
export async function detectPhone(video, { between } = {}) {
  const fake = override('__hiremeProctorDetector');
  if (fake) {
    const seen = await fake(video);
    return seen ? { score: 1, box: typeof seen === 'object' ? seen : { x: 0.6, y: 0.55, w: 0.15, h: 0.3 } } : { score: 0, box: null };
  }
  if (!ready(video)) return { score: 0, box: null };
  const detector = await phoneDetector();
  const left = phoneIn(detector, video, 0);
  if (left.score >= PHONE_MIN_SCORE) return left; // already found: skip the second half
  if (between) await between();
  const right = phoneIn(detector, video, 1);
  return right.score > left.score ? right : left;
}

/** @returns {Promise<number>} highest "cell phone" score in the frame (0 if none) */
export async function phoneScore(video, options) {
  return (await detectPhone(video, options)).score;
}

/** Head yaw/pitch in degrees from a 4x4 column-major facial transformation matrix. */
export function headPose(matrix) {
  const m = matrix?.data;
  if (!m || m.length < 16) return { yaw: 0, pitch: 0 };
  const r = (row, col) => m[col * 4 + row];
  const yaw = (Math.asin(Math.max(-1, Math.min(1, -r(2, 0)))) * 180) / Math.PI;
  const pitch = (Math.atan2(r(2, 1), r(2, 2)) * 180) / Math.PI;
  return { yaw, pitch };
}

// Face Landmarker points (478 with the iris). Eye corners are listed image-left to image-right.
const EYES = [
  { from: 33, to: 133, iris: 468, top: 159, bottom: 145 },
  { from: 362, to: 263, iris: 473, top: 386, bottom: 374 },
];

/**
 * Where the eyes point inside the head, from the iris position between the eye corners.
 * x: -0.5..0.5 (0 = centre, sign follows the image), y: iris below (+) or above (-) the corner line,
 * as a share of the eye's width. null when the eyes are closed or the iris points are missing.
 */
export function eyeGaze(landmarks) {
  if (!landmarks || landmarks.length < 478) return null;
  const xs = [];
  const ys = [];
  for (const e of EYES) {
    const a = landmarks[e.from];
    const b = landmarks[e.to];
    const i = landmarks[e.iris];
    const width = Math.hypot(b.x - a.x, b.y - a.y);
    if (!width) return null;
    const open = Math.hypot(landmarks[e.top].x - landmarks[e.bottom].x, landmarks[e.top].y - landmarks[e.bottom].y) / width;
    if (open < 0.12) return null; // blinking: the iris points are guesses
    xs.push((i.x - a.x) / (b.x - a.x) - 0.5);
    ys.push((i.y - (a.y + b.y) / 2) / width);
  }
  return { x: (xs[0] + xs[1]) / 2, y: (ys[0] + ys[1]) / 2 };
}

/**
 * @returns {Promise<{faces:number, yaw:number, pitch:number, gaze?: {x:number,y:number}|null, landmarks?: Array}|null>} null when the frame
 *   isn't ready. `landmarks` (normalised points of the first face) feed the identity check.
 */
export async function analyzeFaces(video) {
  const fake = override('__hiremeFaceDetector');
  if (fake) return fake(video);
  if (!ready(video)) return null;
  const landmarker = await faceLandmarker();
  const result = landmarker.detectForVideo(video, timestamp());
  const faces = result.faceLandmarks?.length || 0;
  return {
    faces,
    ...(faces ? headPose(result.facialTransformationMatrixes?.[0]) : { yaw: 0, pitch: 0 }),
    gaze: faces ? eyeGaze(result.faceLandmarks[0]) : null,
    landmarks: result.faceLandmarks?.[0],
  };
}
