'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AlertCircle, CheckCircle2, Lock } from 'lucide-react';
import BrandLogo from '../ui/BrandLogo';
import ThemeToggle from '../ui/ThemeToggle';
import MotionAuthCard from '../ui/MotionAuthCard';
import { completePasswordReset } from '../../services/authService';
import { validatePassword } from '../../utils/validation';
import { SOFT_UI } from '../../styles/designMode';

/** Landing page for the Supabase password-recovery email link. */
export default function ResetPasswordPage({ theme, onToggleTheme }) {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const pwErr = validatePassword(password, 8);
    if (pwErr) return setError(pwErr);
    if (password !== confirm) return setError('Passwords do not match');
    setBusy(true);
    try {
      await completePasswordReset(password);
      setDone(true);
    } catch (err) {
      setError(err.message || 'Could not update the password.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={`${SOFT_UI} min-h-screen bg-section-main flex flex-col`}>
      <header className="flex items-center justify-between px-6 py-5 max-w-6xl mx-auto w-full">
        <BrandLogo />
        {onToggleTheme && <ThemeToggle theme={theme} onToggle={onToggleTheme} />}
      </header>
      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <MotionAuthCard className="w-full max-w-md glass-panel rounded-3xl p-8 border border-slate-200 dark:border-white/10 shadow-2xl">
          <h1 className="text-2xl font-extrabold text-heading text-center">Choose a new password</h1>
          {done ? (
            <div className="flex flex-col items-center gap-3 py-8 text-center">
              <CheckCircle2 className="w-14 h-14 text-emerald-500" />
              <p className="font-bold text-heading">Password updated</p>
              <Link href="/auth" className="btn-brand !rounded-xl mt-2">Sign in</Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4 mt-6">
              {error && (
                <div role="alert" className="flex items-start gap-3 p-3.5 rounded-xl bg-red-500/10 border border-red-500/30">
                  <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                  <p className="text-red-500 dark:text-red-400 text-sm">{error}</p>
                </div>
              )}
              {[
                { id: 'new-password', label: 'New password', value: password, set: setPassword },
                { id: 'confirm-password', label: 'Confirm new password', value: confirm, set: setConfirm },
              ].map((f) => (
                <div key={f.id} className="space-y-1.5">
                  <label htmlFor={f.id} className="block text-xs font-semibold text-subtext uppercase tracking-wider">{f.label}</label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                    <input
                      id={f.id}
                      type="password"
                      autoComplete="new-password"
                      value={f.value}
                      onChange={(e) => f.set(e.target.value)}
                      className="input-hireme pl-10 pr-4 py-3"
                    />
                  </div>
                </div>
              ))}
              <button type="submit" disabled={busy} className="btn-brand w-full !py-3.5 !rounded-xl">
                {busy ? 'Saving…' : 'Update password'}
              </button>
              <p className="text-center text-sm text-subtext">
                <Link href="/auth" className="text-accent-blue hover:underline font-semibold">Back to sign in</Link>
              </p>
            </form>
          )}
        </MotionAuthCard>
      </main>
    </div>
  );
}
