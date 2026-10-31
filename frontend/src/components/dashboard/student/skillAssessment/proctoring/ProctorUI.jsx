import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bot, Camera, Mic, MonitorUp, ShieldCheck, ShieldAlert, Smartphone, Maximize,
  CheckCircle2, Loader2, XOctagon, Play,
} from 'lucide-react';
import { MAX_PHONE_WARNINGS } from './useProctoring';

export const PROCTOR_NOTICE =
  'Your resume has been verified. Your test is about to begin. '
  + 'To keep this assessment fair, I need access to your camera, your microphone, and your screen. '
  + 'Please allow all three to continue.';

const RULES = [
  { icon: ShieldAlert, text: 'Switching tabs or leaving this window ends the test immediately.' },
  { icon: Smartphone, text: `Mobile phones must stay out of view. ${MAX_PHONE_WARNINGS} detections end the test.` },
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

/** Shown after resume verification: AI notice + camera/mic/screen permission gate. */
export function ProctorGate({ proctor, onBegin, onSpeak }) {
  const { permissions, permissionError, requesting, allGranted, attachVideo } = proctor;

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
            To keep this assessment fair, I need access to your camera, your microphone, and your screen.
            Please allow all three to continue.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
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
        disabled={!allGranted}
        className="btn-brand !px-8 !py-3 disabled:opacity-40 disabled:cursor-not-allowed"
      >
        <Play className="w-4 h-4" /> Begin test
      </button>
      {!allGranted && (
        <p className="text-xs text-subtext">The test starts only after camera, microphone and screen sharing are all allowed.</p>
      )}
    </motion.div>
  );
}

/** Floating camera preview + proctoring status while the test runs. */
export function ProctorHud({ proctor }) {
  return (
    <div className="fixed bottom-4 left-4 z-40 w-36 sm:w-44 rounded-2xl overflow-hidden border border-slate-700 shadow-2xl bg-slate-900 keep-dark" data-testid="proctor-hud">
      <video ref={proctor.attachVideo} autoPlay muted playsInline className="w-full aspect-video object-cover -scale-x-100" aria-label="Proctoring camera" />
      <div className="flex items-center justify-between px-2.5 py-1.5 text-[10px] font-bold text-slate-200">
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" /> Proctored
        </span>
        <span className="flex items-center gap-1" title="Microphone and screen are being monitored">
          <Mic className="w-3 h-3 text-emerald-400" />
          <MonitorUp className="w-3 h-3 text-blue-400" />
        </span>
      </div>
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
export function ProctorAlerts({ proctor }) {
  const { phoneAlert, phoneWarnings, fullscreenLost } = proctor;
  return (
    <AnimatePresence>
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
