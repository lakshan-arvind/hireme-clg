import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bot, Camera, Mic, MonitorUp, ShieldCheck, ShieldAlert, Smartphone, Maximize,
  CheckCircle2, Loader2, XOctagon, Play, Users, UserX, Eye, AudioLines, ScanFace, FileCheck2, RotateCcw,
  ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Crosshair,
} from 'lucide-react';
import { MAX_PHONE_WARNINGS } from './useProctoring';
import { CHECKS } from './policy';
import { AWAY_TEXT, SCAN_POSES } from './facescan';

export const PROCTOR_NOTICE =
  'Your resume has been verified. Your test is about to begin. '
  + 'To keep this assessment fair, I need access to your camera, your microphone, and your screen, '
  + 'and a quick scan of your face. Please allow them to continue.';

const RULES = [
  { icon: ShieldAlert, text: 'Switching tabs or leaving this window ends the test immediately.' },
  { icon: Smartphone, text: `Mobile phones must stay out of view. ${MAX_PHONE_WARNINGS} detections end the test.` },
  { icon: Users, text: `Only you may be on camera, with your face visible. Another person seen ${CHECKS.multipleFaces.limit} times ends the test.` },
  { icon: Eye, text: 'Turning your head or eyes past the limits set by your face scan shows a warning straight away. Doing it for long periods, or talking during the quiz and coding rounds, is flagged for human review. It never ends the test by itself.' },
  { icon: Maximize, text: 'The test runs in full screen. Stay in full screen until you finish.' },
];

function PermissionRow({ icon: Icon, title, detail, granted, busy, onRequest, actionLabel, accent }) {
  return (
    <div className="flex items-center gap-3 p-4 rounded-2xl border border-slate-200 dark:border-white/10 bg-white/60 dark:bg-white/5">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${accent}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-bold text-heading">{title}</p>
        <p className="text-xs text-subtext">{detail}</p>
      </div>
      {granted ? (
        <span className="flex items-center gap-1 text-xs font-bold text-emerald-500">
          <CheckCircle2 className="w-4 h-4" /> Granted
        </span>
      ) : (
        <button
          type="button"
          onClick={onRequest}
          disabled={busy}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold disabled:opacity-50"
        >
          {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export const RETENTION_DAYS = 30;

const CONSENT_SECTIONS = [
  {
    title: 'What is checked during the test',
    items: [
      'Camera: a phone in view, another person, your face out of view, your head or eyes turned away from the screen, and that the same person takes the whole test.',
      'Face scan: before the test you look straight ahead, then up, down, left and right. This confirms it is you and sets how far you can turn during the test.',
      'Microphone: talking during the quiz and coding rounds. In the Skill Analyser interview, spoken answers are recorded for coaching (see below).',
      'Screen and browser: your screen is shared, and leaving the test window or tab is detected.',
    ],
  },
  {
    title: 'What is stored, and for how long',
    items: [
      'A timeline of flagged events and an integrity score, kept with your report.',
      `A camera or screen snapshot only when a rule is broken (at most 6), deleted after ${RETENTION_DAYS} days.`,
      'Your face is turned into numbers and compared inside your browser. No photo of your face, and no face data, is stored or sent.',
      'The face scan pictures are shown only to you, and are deleted when the test starts.',
      'Interviews (Skill Analyser and job applications): each spoken answer is recorded, turned into text on our server to measure pace, pauses and filler words, and the audio is deleted immediately. No video is recorded.',
    ],
  },
  {
    title: 'How AI is used',
    items: [
      'Questions, the interview and scores are produced with AI and automated checks, which can be wrong.',
      'Answers are judged on content only, never on emotion, personality, accent or appearance.',
      'Flags are reviewed by a person. Hiring decisions are made by people, not by this system.',
      'For job applications, the hiring company sees everything about this test: your answers, interview transcript, speaking measures, resume match, integrity events and any snapshots, and the reason if you are not shortlisted.',
    ],
  },
];

/** M9: what is monitored, stored and for how long, agreed before any device is turned on. */
export function ConsentPanel({ proctor }) {
  const [agreed, setAgreed] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  if (proctor.consented) {
    return (
      <p data-testid="consent-given" className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
        <FileCheck2 className="w-4 h-4" /> You agreed to the monitoring terms for this test.
      </p>
    );
  }
  return (
    <div data-testid="consent-panel" className="p-5 rounded-2xl border border-blue-500/25 bg-blue-500/5 space-y-4">
      <h4 className="text-sm font-extrabold text-heading flex items-center gap-2">
        <ShieldCheck className="w-4 h-4 text-blue-500" /> Before you start: how this test is monitored
      </h4>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {CONSENT_SECTIONS.map((sec) => (
          <div key={sec.title} className="space-y-1.5">
            <p className="text-xs font-bold text-heading">{sec.title}</p>
            <ul className="space-y-1">
              {sec.items.map((item) => <li key={item} className="text-[11px] text-subtext leading-relaxed">• {item}</li>)}
            </ul>
          </div>
        ))}
      </div>
      <label className="flex items-start gap-2 text-xs text-heading cursor-pointer">
        <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-0.5" />
        I have read how this test is monitored and I agree to it.
      </label>
      {proctor.consentError && <p role="alert" className="text-xs text-red-500">{proctor.consentError}</p>}
      <button
        type="button"
        disabled={!agreed || busy}
        onClick={async () => { setBusy(true); await proctor.giveConsent(); setBusy(false); }}
        className="btn-brand !px-6 !py-2.5 disabled:opacity-40 disabled:cursor-not-allowed"
      >
        {busy && <Loader2 className="w-4 h-4 animate-spin" />} Agree and continue
      </button>
    </div>
  );
}

const SCAN_PROBLEM = {
  noface: 'No face found. Sit facing the camera in good light.',
  multiple: 'More than one person is in view. Only you should be on camera.',
  turn: 'We could not see the turn. Move a little further, slowly, and hold for a moment.',
};
const POSE_ICON = { center: Crosshair, up: ArrowUp, down: ArrowDown, left: ArrowLeft, right: ArrowRight };
const POSE_NAME = { center: 'Straight', up: 'Up', down: 'Down', left: 'Left', right: 'Right' };

function PoseChips({ scan }) {
  const shots = Object.fromEntries((scan.captured || []).map((c) => [c.pose, c.thumb]));
  return (
    <div className="flex gap-2 flex-wrap">
      {SCAN_POSES.map(({ pose }, i) => {
        const Icon = POSE_ICON[pose];
        const done = pose in shots;
        const current = scan.status === 'running' && scan.step === i;
        return (
          <div key={pose} data-testid={`scan-pose-${pose}`} data-done={done} className="flex flex-col items-center gap-1">
            <div className={`w-12 h-12 rounded-xl overflow-hidden flex items-center justify-center border ${
              done ? 'border-emerald-500' : current ? 'border-blue-500 animate-pulse' : 'border-slate-200 dark:border-white/10'}`}>
              {done && shots[pose]
                ? <img src={shots[pose]} alt={`Face scan: ${POSE_NAME[pose]}`} className="w-full h-full object-cover -scale-x-100" />
                : <Icon className={`w-5 h-5 ${done ? 'text-emerald-500' : current ? 'text-blue-500' : 'text-subtext'}`} />}
            </div>
            <span className="text-[10px] text-subtext">{POSE_NAME[pose]}</span>
          </div>
        );
      })}
    </div>
  );
}

/** Face scan: asks for permission, then guides the student through five poses. */
function FaceScanRow({ proctor }) {
  const { identity, faceScan: scan = { status: 'idle' }, runFaceScan } = proctor;
  const step = SCAN_POSES[scan.step] || SCAN_POSES[0];
  let text;
  let tone = 'text-subtext';
  if (scan.status === 'idle') {
    text = 'Look straight at the screen, then up, down, left and right. This confirms it is you and sets how far you can turn your head during the test.';
  } else if (scan.status === 'running') {
    text = scan.problem ? SCAN_PROBLEM[scan.problem] : `${step.label}. ${step.hint}`;
    if (scan.problem) tone = 'text-amber-600 dark:text-amber-400';
  } else if (scan.status === 'done') {
    const l = scan.limits;
    text = identity === 'ready'
      ? 'Reference taken. Your face is compared with it during the test.'
      : 'Face scan complete. The identity check could not start on this device; you can still take the test.';
    if (l) text += ` Allowed turn: left ${l.left}°, right ${l.right}°, up ${l.up}°, down ${l.down}°.`;
    tone = 'text-emerald-600 dark:text-emerald-400';
  } else if (scan.status === 'failed') {
    text = SCAN_PROBLEM[scan.problem] || SCAN_PROBLEM.noface;
    tone = 'text-amber-600 dark:text-amber-400';
  } else {
    text = 'The face scan could not start on this device. You can still take the test.';
  }
  return (
    <div data-testid="face-scan" data-status={scan.status} data-pose={scan.status === 'running' ? step.pose : ''}
      className="p-4 rounded-2xl border border-slate-200 dark:border-white/10 bg-white/60 dark:bg-white/5 space-y-3">
      <div data-testid="identity-row" className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 bg-emerald-500/15 text-emerald-500">
          <ScanFace className="w-5 h-5" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-bold text-heading">
            Face scan{scan.status === 'running' ? ` · step ${scan.step + 1} of ${SCAN_POSES.length}` : ''}
          </p>
          <p role="status" className={`text-xs ${tone}`}>{text}</p>
        </div>
        {scan.status === 'done' && (
          <span className="flex items-center gap-1 text-xs font-bold text-emerald-500"><CheckCircle2 className="w-4 h-4" /> Ready</span>
        )}
        {scan.status === 'running' && <Loader2 className="w-4 h-4 animate-spin text-subtext" />}
        {scan.status === 'idle' && (
          <button type="button" onClick={runFaceScan} className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold">
            <ScanFace className="w-3.5 h-3.5" /> Allow face scan
          </button>
        )}
        {['failed', 'done'].includes(scan.status) && (
          <button type="button" onClick={runFaceScan}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold ${scan.status === 'failed' ? 'bg-blue-600 text-white' : 'border border-slate-300 dark:border-white/15 text-heading'}`}>
            <RotateCcw className="w-3.5 h-3.5" /> {scan.status === 'failed' ? 'Try again' : 'Scan again'}
          </button>
        )}
      </div>
      {scan.status !== 'idle' && scan.status !== 'unavailable' && <PoseChips scan={scan} />}
      <GlassesChoice proctor={proctor} />
    </div>
  );
}

/** P3: glasses stay on (removing them mid-test would look like cheating); the eye check then allows more. */
function GlassesChoice({ proctor }) {
  const { glasses, setGlasses } = proctor;
  if (!setGlasses) return null;
  return (
    <div data-testid="glasses-choice" className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-200/70 dark:border-white/10">
      <p className="text-xs font-bold text-heading mr-1">Do you wear glasses?</p>
      {[[false, 'No'], [true, 'Yes, I wear glasses']].map(([value, label]) => (
        <button key={label} type="button" onClick={() => setGlasses(value)} aria-pressed={glasses === value}
          className={`px-3 py-1 rounded-lg text-xs font-bold border ${glasses === value
            ? 'bg-blue-600 text-white border-blue-600' : 'border-slate-300 dark:border-white/15 text-heading'}`}>
          {label}
        </button>
      ))}
      {glasses && (
        <p className="w-full text-[11px] text-subtext" data-testid="glasses-advice">
          Keep them on for the whole test and do the face scan with them on. Tilt the screen slightly to cut reflections.
          The eye check allows a little more movement, and eye contact in your report is marked lower confidence.
        </p>
      )}
    </div>
  );
}

/** Guide drawn over the camera preview while the face scan runs. */
function ScanOverlay({ scan }) {
  if (scan?.status !== 'running') return null;
  const { pose, label } = SCAN_POSES[scan.step] || SCAN_POSES[0];
  const Icon = POSE_ICON[pose];
  const place = {
    center: 'inset-0 items-center justify-center', up: 'top-2 inset-x-0 justify-center', down: 'bottom-10 inset-x-0 justify-center',
    left: 'left-2 inset-y-0 items-center', right: 'right-2 inset-y-0 items-center',
  }[pose];
  return (
    <div className="absolute inset-0 pointer-events-none keep-dark" data-testid="scan-overlay">
      <div className={`absolute inset-[18%] rounded-[50%] border-2 border-dashed ${scan.problem ? 'border-amber-400' : 'border-emerald-400/80'}`} />
      {pose !== 'center' && (
        <div className={`absolute flex ${place}`}>
          <span className="w-10 h-10 rounded-full bg-blue-600/90 flex items-center justify-center animate-pulse">
            <Icon className="w-6 h-6 text-white" />
          </span>
        </div>
      )}
      <div className="absolute bottom-0 inset-x-0 bg-black/60 px-3 py-1.5">
        <p className="text-[11px] font-bold text-white text-center">{label}</p>
        <div className="mt-1 h-1 rounded-full bg-white/20 overflow-hidden">
          <div className="h-full bg-emerald-400 transition-all duration-150" style={{ width: `${Math.round((scan.progress || 0) * 100)}%` }} />
        </div>
      </div>
    </div>
  );
}

/** Shown after resume verification: consent, then camera/mic/screen permissions and the identity reference. */
export function ProctorGate({ proctor, onBegin, onSpeak }) {
  const { permissions, permissionError, requesting, allGranted, attachVideo, consented, faceScan } = proctor;
  const scanDone = ['done', 'unavailable'].includes(faceScan?.status);
  const canBegin = allGranted && consented && scanDone;

  React.useEffect(() => {
    onSpeak?.(PROCTOR_NOTICE);
  }, [onSpeak]);

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6" data-testid="proctor-gate">
      <div className="flex gap-3">
        <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-600 to-emerald-500 flex items-center justify-center flex-shrink-0">
          <Bot className="w-5 h-5 text-white" />
        </div>
        <div role="status" className="flex-1 p-4 rounded-2xl rounded-tl-sm bg-blue-500/10 border border-blue-500/25 space-y-1">
          <p className="text-sm font-extrabold text-heading flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Resume verified — your test is about to begin
          </p>
          <p className="text-sm text-subtext">
            To keep this assessment fair, I need access to your camera, your microphone, and your screen,
            and a quick scan of your face. Please allow them to continue.
          </p>
        </div>
      </div>

      <ConsentPanel proctor={proctor} />

      <div className={`grid grid-cols-1 lg:grid-cols-3 gap-4 ${consented ? '' : 'opacity-40 pointer-events-none'}`} aria-disabled={!consented}>
        <div className="lg:col-span-2 space-y-3">
          <PermissionRow
            icon={Camera}
            title="Camera & microphone"
            detail="Used to verify it is you and that no phone is in view."
            granted={permissions.camera}
            busy={requesting === 'camera'}
            onRequest={proctor.requestCameraMic}
            actionLabel="Allow camera & mic"
            accent="bg-rose-500/15 text-rose-500"
          />
          <PermissionRow
            icon={MonitorUp}
            title="Screen sharing"
            detail="Share your entire screen for the duration of the test."
            granted={permissions.screen}
            busy={requesting === 'screen'}
            onRequest={proctor.requestScreen}
            actionLabel="Share screen"
            accent="bg-blue-500/15 text-blue-500"
          />
          {permissions.camera && <FaceScanRow proctor={proctor} />}
          {permissionError && (
            <div role="alert" className="flex items-start gap-2 p-3 rounded-xl border border-red-500/30 bg-red-500/10 text-xs text-red-500">
              <ShieldAlert className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{permissionError}</span>
            </div>
          )}
        </div>
        <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-white/10 bg-slate-900 aspect-video lg:aspect-auto flex items-center justify-center">
          {permissions.camera ? (
            <>
              <video ref={attachVideo} autoPlay muted playsInline className="w-full h-full object-cover -scale-x-100" aria-label="Camera preview" />
              <ScanOverlay scan={faceScan} />
            </>
          ) : (
            <span className="keep-dark flex flex-col items-center gap-2 text-xs text-slate-400 p-6 text-center">
              <Camera className="w-6 h-6" /> Camera preview appears here
            </span>
          )}
        </div>
      </div>

      <ul className="space-y-2">
        {RULES.map(({ icon: Icon, text }) => (
          <li key={text} className="flex items-start gap-2 text-xs text-subtext">
            <Icon className="w-4 h-4 text-amber-500 flex-shrink-0" /> {text}
          </li>
        ))}
      </ul>

      <button
        type="button"
        onClick={onBegin}
        disabled={!canBegin}
        className="btn-brand !px-8 !py-3 disabled:opacity-40 disabled:cursor-not-allowed"
      >
        <Play className="w-4 h-4" /> Begin test
      </button>
      {!canBegin && (
        <p className="text-xs text-subtext">
          The test starts after you agree to the monitoring terms, allow camera, microphone and screen sharing, and finish the face scan.
        </p>
      )}
    </motion.div>
  );
}

const CHECK_VIEW = {
  face: { label: 'Face', states: { ok: ['1 person', 'ok'], none: ['Not visible', 'bad'], multiple: ['2+ people', 'bad'] } },
  gaze: {
    label: 'Eyes',
    states: {
      ok: ['On screen', 'ok'], away: ['Looking away', 'warn'], left: ['Turned left', 'warn'], right: ['Turned right', 'warn'],
      up: ['Looking up', 'warn'], down: ['Looking down', 'warn'], eyes: ['Eyes away', 'warn'],
    },
  },
  phone: { label: 'Phone', states: { clear: ['None seen', 'ok'], seen: ['Phone seen', 'bad'] } },
  voice: { label: 'Voice', states: { quiet: ['Quiet', 'ok'], speaking: ['Talking', 'warn'], off: ['Not checked', 'idle'] } },
  identity: { label: 'Identity', states: { match: ['Same person', 'ok'], mismatch: ['Different face?', 'warn'] } },
};
const TONE = { ok: 'text-emerald-400', warn: 'text-amber-400', bad: 'text-red-400', idle: 'text-slate-400' };

/** Floating camera preview + live Proctoring Agent checks while the test runs. */
export function ProctorHud({ proctor }) {
  const checks = proctor.checks || {};
  return (
    <div className="fixed bottom-4 left-4 z-40 w-40 sm:w-48 rounded-2xl overflow-hidden border border-slate-700 shadow-2xl bg-slate-900 keep-dark" data-testid="proctor-hud">
      <video ref={proctor.attachVideo} autoPlay muted playsInline className="w-full aspect-video object-cover -scale-x-100" aria-label="Proctoring camera" />
      <div className="flex items-center justify-between px-2.5 py-1.5 text-[10px] font-bold text-slate-200">
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" /> Proctored
        </span>
        <span data-testid="proctor-integrity" title="Integrity score: starts at 100, lowered by each flagged event">
          Integrity {proctor.integrity ?? 100}
        </span>
      </div>
      <ul data-testid="proctor-checks" className="px-2.5 pb-1.5 space-y-0.5">
        {Object.entries(CHECK_VIEW).map(([key, view]) => {
          const [text, tone] = view.states[checks[key]] || (checks[key] === 'unavailable' ? ['Unavailable', 'idle'] : ['Checking…', 'idle']);
          return (
            <li key={key} className="flex justify-between text-[10px]">
              <span className="text-slate-400">{view.label}</span>
              <span className={`font-bold ${TONE[tone]}`}>{text}</span>
            </li>
          );
        })}
      </ul>
      {(proctor.phoneWarnings > 0 || !proctor.detectorReady) && (
        <p className="px-2.5 pb-1.5 text-[10px] text-amber-400">
          {proctor.phoneWarnings > 0
            ? `Phone warnings: ${proctor.phoneWarnings}/${MAX_PHONE_WARNINGS}`
            : 'Phone detection unavailable'}
        </p>
      )}
    </div>
  );
}

function Modal({ children, label, tone = 'border-slate-200 dark:border-white/10' }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
    >
      <motion.div
        role="alertdialog"
        aria-modal="true"
        aria-label={label}
        initial={{ scale: 0.95 }}
        animate={{ scale: 1 }}
        className={`w-full max-w-md rounded-3xl bg-white dark:bg-[#0E1220] border-2 ${tone} p-6 space-y-4 text-center shadow-2xl`}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

/** Blocking alerts raised while the test is active. All share one style (P3). */
const BLOCKING_ALERTS = {
  phone: {
    icon: Smartphone, title: 'Mobile phone detected', button: 'I have put my phone away',
    text: 'A mobile phone was seen on your camera (marked in red). Phones are not allowed during the test. Put it out of view now.',
  },
  multipleFaces: {
    icon: Users, title: 'Another person detected', button: 'I understand',
    text: 'More than one person was seen on your camera. You must take this test alone.',
  },
  noFace: {
    icon: UserX, title: 'Face not visible', button: 'I understand',
    text: 'We could not see your face. Sit facing the camera in good light, and keep your face in view.',
  },
};
const NOTICES = {
  lookingAway: {
    icon: Eye,
    text: (detail) => `${AWAY_TEXT[detail] || 'You looked away from the screen'}. This has been noted for review.`,
  },
  speech: { icon: AudioLines, text: 'Please don’t talk during the quiz and coding rounds. This has been noted for review.' },
  identityMismatch: { icon: ScanFace, text: 'The face on camera did not match the one at the start. This has been noted for a person to review.' },
};

/** Seconds before an alert can be dismissed, so it is read rather than clicked away. */
const READ_DELAY_MS = 2000;

const TONES = {
  first: { ring: 'border-amber-500/60', icon: 'bg-amber-500/15 text-amber-500', text: 'text-amber-600 dark:text-amber-300', dot: 'bg-amber-500' },
  second: { ring: 'border-red-500/60', icon: 'bg-red-500/15 text-red-500', text: 'text-red-500', dot: 'bg-red-500' },
  final: { ring: 'border-red-600 ring-4 ring-red-500/30', icon: 'bg-red-600 text-white', text: 'text-red-600 dark:text-red-400', dot: 'bg-red-600' },
};

/** One warning: escalating colour, a counter of what's left, the camera evidence, and a short read delay. */
function WarningModal({ alert, info, onDismiss }) {
  const left = alert.limit - alert.count;
  const tone = left <= 1 ? TONES.final : alert.count >= 2 ? TONES.second : TONES.first;
  const [ready, setReady] = React.useState(false);
  React.useEffect(() => {
    setReady(false);
    const t = setTimeout(() => setReady(true), READ_DELAY_MS);
    return () => clearTimeout(t);
  }, [alert.count, alert.type]);
  const Icon = info.icon;
  return (
    <Modal key={alert.type} label={info.title} tone={tone.ring}>
      <div className={`w-14 h-14 mx-auto rounded-2xl flex items-center justify-center ${tone.icon} ${left <= 1 ? 'animate-pulse' : ''}`}>
        <Icon className="w-7 h-7" />
      </div>
      <h3 className="text-lg font-extrabold text-heading">{info.title}</h3>
      {alert.snapshot && (
        <img
          src={alert.snapshot}
          alt="What the camera saw"
          data-testid="alert-snapshot"
          className="w-full max-w-xs mx-auto aspect-video object-cover rounded-xl border border-slate-200 dark:border-white/10 -scale-x-100"
        />
      )}
      <p className="text-sm text-subtext">{info.text}</p>
      <div className="flex items-center justify-center gap-1.5" data-testid="warning-dots" aria-hidden="true">
        {Array.from({ length: alert.limit }, (_, i) => (
          <span key={i} className={`w-2.5 h-2.5 rounded-full ${i < alert.count ? tone.dot : 'bg-slate-300 dark:bg-white/15'}`} />
        ))}
      </div>
      <p className={`text-xs font-bold ${tone.text}`} data-testid="warning-count">
        Warning {alert.count} of {alert.limit} —{' '}
        {left <= 1 ? 'final warning: one more will end your test.' : `${left} more will end your test.`}
      </p>
      <button type="button" onClick={onDismiss} disabled={!ready} className="btn-brand !px-6 !py-2.5 disabled:opacity-50 disabled:cursor-not-allowed">
        {info.button}
      </button>
    </Modal>
  );
}

export function ProctorAlerts({ proctor }) {
  const { fullscreenLost, alert, notice, gazeHint } = proctor;
  const info = alert && BLOCKING_ALERTS[alert.type];
  const note = notice && NOTICES[notice.type];
  return (
    <AnimatePresence>
      {info && <WarningModal key={alert.type} alert={alert} info={info} onDismiss={proctor.dismissAlert} />}
      {note && !alert && (
        <motion.div
          key="proctor-notice"
          role="status"
          data-testid="proctor-notice"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="fixed top-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-4 py-2.5 rounded-2xl border-2 border-amber-500/60 bg-amber-50 dark:bg-amber-500/15 text-sm font-semibold text-amber-800 dark:text-amber-200 shadow-xl"
        >
          <note.icon className="w-4 h-4 flex-shrink-0" /> {typeof note.text === 'function' ? note.text(notice.detail) : note.text}
          {notice.count > 1 && <span className="ml-1 text-[11px] font-bold opacity-80">({notice.count} so far)</span>}
        </motion.div>
      )}
      {gazeHint && !note && !alert && (
        <motion.div
          key="gaze-hint"
          role="status"
          data-testid="gaze-hint"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="fixed top-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-4 py-2.5 rounded-2xl border-2 border-amber-500/60 bg-amber-50 dark:bg-amber-500/15 text-sm font-bold text-amber-800 dark:text-amber-200 shadow-xl"
        >
          <Eye className="w-4 h-4 flex-shrink-0 animate-pulse" /> {AWAY_TEXT[gazeHint]}. Face the screen
          {proctor.glasses && gazeHint === 'eyes' ? ' (glasses mode: a little more lenient)' : ''}.
        </motion.div>
      )}
      {!alert && fullscreenLost && (
        <Modal key="fullscreen" label="Full screen required">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-500/15 flex items-center justify-center">
            <Maximize className="w-7 h-7 text-amber-500" />
          </div>
          <h3 className="text-lg font-extrabold text-heading">Full screen required</h3>
          <p className="text-sm text-subtext">You left full screen. Return to full screen to continue your test.</p>
          <button type="button" onClick={proctor.returnToFullscreen} className="btn-brand !px-6 !py-2.5">
            Return to full screen
          </button>
        </Modal>
      )}
    </AnimatePresence>
  );
}

export function ProctorTerminated({ reason, onExit, snapshots = [], title = 'Test terminated', subtitle = 'You have violated the test rules.', children }) {
  return (
    <motion.div
      role="alert"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-3xl border border-red-500/30 bg-red-500/5 p-8 md:p-12 text-center space-y-4"
      data-testid="proctor-terminated"
    >
      <div className="w-16 h-16 mx-auto rounded-2xl bg-red-500/15 flex items-center justify-center">
        <XOctagon className="w-8 h-8 text-red-500" />
      </div>
      <h3 className="text-2xl font-extrabold text-heading">{title}</h3>
      <p className="text-sm font-bold text-red-500">{subtitle}</p>
      <p className="text-sm text-subtext max-w-md mx-auto">{reason}</p>
      <p className="text-xs text-subtext">Your camera, microphone and screen sharing have been stopped.</p>
      {snapshots.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 max-w-2xl mx-auto pt-2" data-testid="proctor-snapshots">
          {snapshots.map((snap, i) => (
            <figure key={i} className="space-y-1">
              <img
                src={snap.src || snap}
                alt={`Proctoring ${snap.kind || 'camera'} snapshot ${i + 1}`}
                className="w-full aspect-video object-cover rounded-lg border border-red-500/30"
              />
              <figcaption className="text-[10px] text-subtext capitalize">{snap.kind || 'camera'}</figcaption>
            </figure>
          ))}
        </div>
      )}
      {children}
      {onExit && (
        <button type="button" onClick={onExit} className="btn-brand !px-6 !py-2.5">
          <ShieldCheck className="w-4 h-4" /> Back to dashboard
        </button>
      )}
    </motion.div>
  );
}
