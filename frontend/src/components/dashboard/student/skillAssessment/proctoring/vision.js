/**
 * vision.js — on-device camera analysis for the Proctoring Agent (MediaPipe, runs in the browser).
 *
 * - Phone: EfficientDet-Lite2 object detector (COCO "cell phone"). On a 120-image COCO benchmark it
 *   found 70-77% of phones at a 0.35-0.4 cut-off, against 27% for the COCO-SSD lite model it replaces.
 * - Faces and head pose: Face Landmarker (BlazeFace inside), up to 3 faces, with a head-pose matrix.
 *
 * Model files are served from this site (/models, /mediapipe); frames never leave the browser.
 * Tests can replace the models: window.__hiremeProctorDetector = async (video) => boolean (phone),
 * window.__hiremeFaceDetector = async (video) => ({ faces, yaw, pitch }).
 */

const WASM_PATH = '/mediapipe';
const PHONE_MODEL = '/models/efficientdet_lite2.tflite';
const FACE_MODEL = '/models/face_landmarker.task';
export const PHONE_MIN_SCORE = 0.35;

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

/** Start downloading the models early (while permissions are being granted). */
export function preloadVision() {
  if (!override('__hiremeProctorDetector')) phoneDetector().catch(() => {});
  if (!override('__hiremeFaceDetector')) faceLandmarker().catch(() => {});
}

/** A playing <video>, a loaded <img> or a drawn <canvas>. */
const ready = (el) => Boolean(el) && (
  (el.videoWidth > 0 && el.readyState >= 2) || el.naturalWidth > 0 || (el.tagName === 'CANVAS' && el.width > 0));
let lastTs = 0;
const timestamp = () => { lastTs = Math.max(lastTs + 1, Math.round(performance.now())); return lastTs; };

/** @returns {Promise<number>} highest "cell phone" score in the frame (0 if none) */
export async function phoneScore(video) {
  const fake = override('__hiremeProctorDetector');
  if (fake) return (await fake(video)) ? 1 : 0;
  if (!ready(video)) return 0;
  const detector = await phoneDetector();
  const { detections } = detector.detectForVideo(video, timestamp());
  return Math.max(0, ...detections.flatMap((d) => d.categories)
    .filter((c) => c.categoryName === 'cell phone').map((c) => c.score));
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

/**
 * @returns {Promise<{faces:number, yaw:number, pitch:number, landmarks?: Array}|null>} null when the frame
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
    landmarks: result.faceLandmarks?.[0],
  };
}
