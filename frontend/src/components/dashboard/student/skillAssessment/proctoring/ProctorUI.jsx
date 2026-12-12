import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bot, Camera, Mic, MonitorUp, ShieldCheck, ShieldAlert, Smartphone, Maximize,
  CheckCircle2, Loader2, XOctagon, Play, Users, UserX, Eye, AudioLines, ScanFace, FileCheck2, RotateCcw,
} from 'lucide-react';
import { MAX_PHONE_WARNINGS } from './useProctoring';
import { CHECKS } from './policy';

export const PROCTOR_NOTICE =
  'Your resume has been verified. Your test is about to begin. '
  + 'To keep this assessment fair, I need access to your camera, your microphone, and your screen. '
  + 'Please allow all three to continue.';

const RULES = [
  { icon: ShieldAlert, text: 'Switching tabs or leaving this window ends the test immediately.' },
  { icon: Smartphone, text: `Mobile phones must stay out of view. ${MAX_PHONE_WARNINGS} detections end the test.` },
  { icon: Users, text: `Only you may be on camera, with your face visible. Another person seen ${CHECKS.multipleFaces.limit} times ends the test.` },
  { icon: Eye, text: 'Looking away for long periods, or talking during the quiz and coding rounds, is flagged for human review. It never ends the test by itself.' },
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
      'Camera: a phone in view, another person, your face out of view, looking away for long periods, and that the same person takes the whole test.',
      'Microphone: talking during the quiz and coding rounds. Nothing is recorded.',
      'Screen and browser: your screen is shared, and leaving the test window or tab is detected.',
    ],
  },
  {
    title: 'What is stored, and for how long',
    items: [
      'A timeline of flagged events and an integrity score, kept with your report.',
      `A camera or screen snapshot only when a rule is broken (at most 6), deleted after ${RETENTION_DAYS} days.`,
      'Your face is turned into numbers and compared inside your browser. No photo of your face, and no face data, is stored or sent.',
      'No audio or video recording is made.',
    ],
  },
  {
    title: 'How AI is used',
    items: [
      'Questions, the interview and scores are produced with AI and automated checks, which can be wrong.',
      'Answers are judged on content only, never on emotion, personality, accent or appearance.',
      'Flags are reviewed by a person. Hiring decisions are made by people, not by this system.',
      'For job applications, the hiring company sees your report, integrity score and any snapshots.',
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

const IDENTITY_TEXT = {
  idle: ['Waiting for your camera.', 'text-subtext'],
  capturing: ['Look at the camera for a moment…', 'text-subtext'],
  ready: ['Reference taken. Your face is compared with it during the test.', 'text-emerald-600 dark:text-emerald-400'],
  noface: ['No face found. Sit facing the camera in good light.', 'text-amber-600 dark:text-amber-400'],
  multiple: ['More than one person is in view. Only you should be on camera.', 'text-amber-600 dark:text-amber-400'],
  unavailable: ['The identity check could not start on this device. You can still take the test.', 'text-subtext'],
};

function IdentityRow({ proctor }) {
  const { identity, captureReference } = proctor;
  const [text, tone] = IDENTITY_TEXT[identity] || IDENTITY_TEXT.idle;
  return (
    <div data-testid="identity-row" className="flex items-center gap-3 p-4 rounded-2xl border border-slate-200 dark:border-white/10 bg-white/60 dark:bg-white/5">
      <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 bg-emerald-500/15 text-emerald-500">
        <ScanFace className="w-5 h-5" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-bold text-heading">Identity reference</p>
        <p className={`text-xs ${tone}`}>{text}</p>
      </div>
      {identity === 'ready' && (
        <span className="flex items-center gap-1 text-xs font-bold text-emerald-500"><CheckCircle2 className="w-4 h-4" /> Ready</span>
      )}
      {identity === 'capturing' && <Loader2 className="w-4 h-4 animate-spin text-subtext" />}
      {['noface', 'multiple'].includes(identity) && (
        <button type="button" onClick={captureReference} className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold">
          <RotateCcw className="w-3.5 h-3.5" /> Try again
        </button>
      )}
    </div>
  );
}

/** Shown after resume verification: consent, then camera/mic/screen permissions and the identity reference. */
export function ProctorGate({ proctor, onBegin, onSpeak }) {
  const { permissions, permissionError, requesting, allGranted, attachVideo, consented, identity, captureReference } = proctor;
  const identityDone = ['ready', 'unavailable'].includes(identity);
  const canBegin = allGranted && consented && identityDone;

  React.useEffect(() => {
    onSpeak?.(PROCTOR_NOTICE);
  }, [onSpeak]);

  // Take the face reference as soon as the camera is on.
  React.useEffect(() => {
    if (consented && permissions.camera && identity === 'idle') captureReference();
  }, [consented, permissions.camera, identity, captureReference]);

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
            To keep this assessment fair, I need access to your camera, your microphone, and your screen.
            Please allow all three to continue.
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
          {permissions.camera && <IdentityRow proctor={proctor} />}
          {permissionError && (
            <div role="alert" className="flex items-start gap-2 p-3 rounded-xl border border-red-500/30 bg-red-500/10 text-xs text-red-500">
              <ShieldAlert className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{permissionError}</span>
            </div>
          )}
        </div>
        <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-white/10 bg-slate-900 aspect-video lg:aspect-auto flex items-center justify-center">
          {permissions.camera ? (
            <video ref={attachVideo} autoPlay muted playsInline className="w-full h-full object-cover -scale-x-100" aria-label="Camera preview" />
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
          The test starts after you agree to the monitoring terms, allow camera, microphone and screen sharing, and the identity reference is taken.
        </p>
      )}
    </motion.div>
  );
}

const CHECK_VIEW = {
  face: { label: 'Face', states: { ok: ['1 person', 'ok'], none: ['Not visible', 'bad'], multiple: ['2+ people', 'bad'] } },
  gaze: { label: 'Eyes', states: { ok: ['On screen', 'ok'], away: ['Looking away', 'warn'] } },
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

function Modal({ children, label }) {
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
        className="w-full max-w-md rounded-3xl bg-white dark:bg-[#0E1220] border border-slate-200 dark:border-white/10 p-6 space-y-4 text-center shadow-2xl"
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

/** Blocking alerts raised while the test is active. */
const PERSON_ALERTS = {
  multipleFaces: {
    icon: Users, title: 'Another person detected',
    text: 'More than one person was seen on your camera. You must take this test alone.',
  },
  noFace: {
    icon: UserX, title: 'Face not visible',
    text: 'We could not see your face. Sit facing the camera in good light, and keep your face in view.',
  },
};
const NOTICES = {
  lookingAway: { icon: Eye, text: 'Please keep your eyes on the screen. This has been noted for review.' },
  speech: { icon: AudioLines, text: 'Please don’t talk during the quiz and coding rounds. This has been noted for review.' },
  identityMismatch: { icon: ScanFace, text: 'The face on camera did not match the one at the start. This has been noted for a person to review.' },
};

export function ProctorAlerts({ proctor }) {
  const { phoneAlert, phoneWarnings, fullscreenLost, alert, notice } = proctor;
  const person = alert && PERSON_ALERTS[alert.type];
  const note = notice && NOTICES[notice.type];
  return (
    <AnimatePresence>
      {person && (
        <Modal key={alert.type} label={person.title}>
          <div className="w-14 h-14 mx-auto rounded-2xl bg-red-500/15 flex items-center justify-center">
            <person.icon className="w-7 h-7 text-red-500" />
          </div>
          <h3 className="text-lg font-extrabold text-heading">{person.title}</h3>
          <p className="text-sm text-subtext">{person.text}</p>
          <p className="text-xs font-bold text-red-500">
            Warning {alert.count} of {alert.limit} —{' '}
            {alert.limit - alert.count === 1 ? 'one more will terminate your test.' : `${alert.limit - alert.count} more will terminate your test.`}
          </p>
          <button type="button" onClick={proctor.dismissAlert} className="btn-brand !px-6 !py-2.5">
            I understand
          </button>
        </Modal>
      )}
      {note && !alert && (
        <motion.div
          key="proctor-notice"
          role="status"
          data-testid="proctor-notice"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="fixed top-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-4 py-2.5 rounded-2xl border border-amber-500/40 bg-amber-50 dark:bg-amber-500/15 text-sm text-amber-800 dark:text-amber-200 shadow-xl"
        >
          <note.icon className="w-4 h-4 flex-shrink-0" /> {note.text}
        </motion.div>
      )}
      {phoneAlert && (
        <Modal key="phone" label="Mobile phone detected">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-red-500/15 flex items-center justify-center">
            <Smartphone className="w-7 h-7 text-red-500" />
          </div>
          <h3 className="text-lg font-extrabold text-heading">Mobile phone detected</h3>
          <p className="text-sm text-subtext">
            A mobile phone was detected on your camera. Taking photos of the test or using a phone is not allowed.
            Put it away now.
          </p>
          <p className="text-xs font-bold text-red-500">
            Warning {phoneWarnings} of {MAX_PHONE_WARNINGS} —{' '}
            {MAX_PHONE_WARNINGS - phoneWarnings === 1
              ? 'one more detection will terminate your test.'
              : `${MAX_PHONE_WARNINGS - phoneWarnings} more detections will terminate your test.`}
          </p>
          <button type="button" onClick={proctor.dismissPhoneAlert} className="btn-brand !px-6 !py-2.5">
            I have put my phone away
          </button>
        </Modal>
      )}
      {!phoneAlert && fullscreenLost && (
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
