'use client';

/**
 * Email-first sign-in with one-time codes, all on this page.
 *
 *   1. Portal (Employee / Employer) + email, or "Click here for New Registration".
 *   2a. Returning user: password. "Forgot password?" emails a code -> code -> new password.
 *   2b. New address: a 6-digit code is emailed -> code -> name + password -> dashboard.
 */
import React, { useState, useEffect, useRef } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import {
  ArrowLeft, Mail, Lock, Eye, EyeOff, AlertCircle, CheckCircle2, ChevronRight, MailCheck, Pencil, UserPlus,
  GraduationCap, Building2, User, KeyRound,
} from 'lucide-react';
import BrandLogo from '../ui/BrandLogo';
import ThemeToggle from '../ui/ThemeToggle';
import AuthShowcase from './AuthShowcase';
import { useAuth } from '../../context/AuthContext';
import { ROLES, getDashboardPath, isPortalRole, portalPrefixForRole } from '../../services/roles';
import { checkEmailApi, sendCodeApi, verifyCodeApi, formatLoginError } from '../../services/authService';
import { validateEmail, validatePassword } from '../../utils/validation';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { fadeUp, easeSmooth } from '../ui/motionPresets';
import { SOFT_UI } from '../../styles/designMode';

const REMEMBER_KEY = 'hireme_remember_email';
const ROLE_ICONS = { student: GraduationCap, company: Building2 };
const LOGIN_ROLE_LABELS = { student: 'Employee login', company: 'Employer login' };
const ROLE_NAMES = { student: 'Employee', company: 'Employer' };

/** Only return to a path inside the signed-in role's own portal. */
function safeNextPath(next, role) {
  if (!next || !next.startsWith('/') || next.startsWith('//')) return null;
  return next.startsWith(portalPrefixForRole(role)) ? next : null;
}

function Notice({ tone = 'error', children }) {
  const styles = {
    error: 'bg-red-500/10 border-red-500/30 text-red-600 dark:text-red-400',
    success: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-800 dark:text-emerald-200',
    warn: 'bg-amber-500/10 border-amber-500/30 text-amber-800 dark:text-amber-200',
  };
  const Icon = tone === 'success' ? CheckCircle2 : AlertCircle;
  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      role={tone === 'error' ? 'alert' : 'status'}
      className={`flex items-start gap-3 p-3.5 rounded-xl border overflow-hidden ${styles[tone]}`}
    >
      <Icon className="w-4 h-4 flex-shrink-0 mt-0.5" />
      <p className="text-sm break-words min-w-0">{children}</p>
    </motion.div>
  );
}

function Spinner() {
  return <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />;
}

function PasswordInput({ id, label, value, onChange, show, onToggle, autoComplete, hint, inputRef, action }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="block text-xs font-semibold text-subtext uppercase tracking-wider">{label}</label>
        {action}
      </div>
      <div className="relative">
        <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 dark:text-slate-300 pointer-events-none z-10" />
        <input
          id={id}
          ref={inputRef}
          type={show ? 'text' : 'password'}
          autoComplete={autoComplete}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="••••••••"
          className="input-hireme pl-10 pr-11 py-3"
        />
        {onToggle && (
          <button
            type="button"
            onClick={onToggle}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-300 hover:text-slate-700 dark:hover:text-white transition-colors"
            aria-label={show ? 'Hide password' : 'Show password'}
          >
            {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        )}
      </div>
      {hint && <p className="text-[11px] text-subtext">{hint}</p>}
    </div>
  );
}

export default function LoginPage({ theme, onToggleTheme, initialMode = 'signin' }) {
  const { role: roleParam } = useParams() || {};
  const searchParams = useSearchParams();
  const router = useRouter();
  const { login, completeSignup, resetPassword, isAuthenticated, user } = useAuth();
  const authNotice = searchParams.get('notice');
  const nextParam = searchParams.get('next');
  const reduced = useReducedMotion();

  const registering = initialMode === 'register' || searchParams.get('mode') === 'register';
  const queryRole = searchParams.get('role');
  const roleHint = isPortalRole(roleParam) ? roleParam : (isPortalRole(queryRole) ? queryRole : 'student');

  // step: email -> password | code (signup / reset) -> profile (signup) | newpass (reset)
  const [step, setStep] = useState('email');
  const [mode, setMode] = useState(registering ? 'register' : 'signin');
  const [selectedRole, setSelectedRole] = useState(roleHint);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [purpose, setPurpose] = useState('signup');
  const [challenge, setChallenge] = useState('');
  const [verifiedToken, setVerifiedToken] = useState('');
  const [devCode, setDevCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [emailError, setEmailError] = useState('');
  const [success, setSuccess] = useState(false);
  const focusRef = useRef(null);

  useEffect(() => {
    if (isAuthenticated && user && !success) {
      router.replace(safeNextPath(nextParam, user.role) || getDashboardPath(user.role));
    }
  }, [isAuthenticated, user, success, nextParam, router]);

  useEffect(() => {
    try {
      const remembered = localStorage.getItem(REMEMBER_KEY) || '';
      if (remembered && !registering) {
        setEmail(remembered);
        setRememberMe(true);
      }
    } catch { /* storage unavailable */ }
  }, [registering]);

  // Old per-portal URLs (/auth/login/<role>) for portals that do not exist go back to /auth.
  useEffect(() => {
    if (roleParam && !isPortalRole(roleParam)) router.replace('/auth');
  }, [roleParam, router]);

  useEffect(() => {
    focusRef.current?.focus();
  }, [step]);

  const resetMessages = () => {
    setError('');
    setNotice('');
    setEmailError('');
  };

  const finish = (signedInUser) => {
    setSuccess(true);
    const role = signedInUser?.role || selectedRole;
    setTimeout(() => router.replace(safeNextPath(nextParam, role) || getDashboardPath(role)), 400);
  };

  const sendCode = async (why) => {
    setBusy('send');
    try {
      const res = await sendCodeApi(email, why, selectedRole);
      setPurpose(why);
      setChallenge(res.challenge);
      setDevCode(res.dev_code || '');
      setCode('');
      setStep('code');
      setNotice(`We sent a 6-digit code to ${email.trim()}.`);
    } catch (err) {
      if (err.status === 409) {
        setNotice('This email already has an account. Enter your password to sign in.');
        setStep('password');
      } else {
        setError(err.message || 'Could not send the code. Try again shortly.');
      }
    } finally {
      setBusy('');
    }
  };

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    resetMessages();
    const emailErr = validateEmail(email);
    if (emailErr) {
      setEmailError(emailErr);
      return;
    }
    setBusy('email');
    let found;
    try {
      found = await checkEmailApi(email);
    } catch (err) {
      setBusy('');
      setError(formatLoginError(err));
      return;
    }
    setBusy('');
    if (found.exists) {
      if (found.role && found.role !== selectedRole) {
        setError(`This email is registered as an ${ROLE_NAMES[found.role]}. Choose "${LOGIN_ROLE_LABELS[found.role]}" above.`);
        return;
      }
      if (mode === 'register') setNotice('This email already has an account. Enter your password to sign in.');
      setStep('password');
      return;
    }
    await sendCode('signup');
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    resetMessages();
    if (!password) {
      setError('Enter your password');
      return;
    }
    setBusy('signin');
    try {
      if (rememberMe) localStorage.setItem(REMEMBER_KEY, email.trim());
      else localStorage.removeItem(REMEMBER_KEY);
    } catch { /* storage unavailable */ }
    const result = await login(selectedRole, email.trim(), password, rememberMe);
    setBusy('');
    if (result.success) finish(result.user);
    else setError(result.error || 'Authentication failed. Please try again.');
  };

  const handleCodeSubmit = async (e) => {
    e.preventDefault();
    resetMessages();
    if (!/^\d{6}$/.test(code.trim())) {
      setError('Enter the 6-digit code from the email');
      return;
    }
    setBusy('verify');
    try {
      const res = await verifyCodeApi(challenge, code);
      setVerifiedToken(res.token);
      setPassword('');
      setConfirm('');
      setStep(purpose === 'signup' ? 'profile' : 'newpass');
    } catch (err) {
      setError(err.message || 'That code is not right.');
    } finally {
      setBusy('');
    }
  };

  const checkNewPassword = () => {
    const pwErr = validatePassword(password, 8);
    if (pwErr) return pwErr;
    if (password !== confirm) return 'Passwords do not match';
    return '';
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    resetMessages();
    const problem = !name.trim() ? 'Please enter your name' : checkNewPassword();
    if (problem) {
      setError(problem);
      return;
    }
    setBusy('finish');
    const result = await completeSignup({ token: verifiedToken, name, password });
    setBusy('');
    if (result.success) finish(result.user);
    else setError(result.error);
  };

  const handleNewPasswordSubmit = async (e) => {
    e.preventDefault();
    resetMessages();
    const problem = checkNewPassword();
    if (problem) {
      setError(problem);
      return;
    }
    setBusy('finish');
    const result = await resetPassword(verifiedToken, password);
    setBusy('');
    if (result.success) finish(result.user);
    else setError(result.error);
  };

  const changeEmail = () => {
    resetMessages();
    setPassword('');
    setConfirm('');
    setCode('');
    setDevCode('');
    setStep('email');
  };

  const switchMode = (next) => {
    resetMessages();
    setMode(next);
    setStep('email');
  };

  const heroMotion = reduced ? {} : { initial: fadeUp.initial, animate: fadeUp.animate, transition: fadeUp.transition };
  const stepMotion = {
    initial: { opacity: 0, x: reduced ? 0 : 16 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: reduced ? 0 : -16 },
    transition: { duration: 0.28, ease: easeSmooth },
  };
  const heading = {
    email: mode === 'register' ? 'Create your HireMe account' : 'Sign in to HireMe',
    password: 'Welcome back',
    code: 'Check your email',
    profile: 'Set up your profile',
    newpass: 'Choose a new password',
  }[step];
  const sub = {
    email: mode === 'register'
      ? "Choose your portal and enter your email. We'll send you a 6-digit code to verify it."
      : 'Skill-based hiring for job seekers and employers.',
    password: 'Enter your password to continue.',
    code: purpose === 'signup' ? 'Enter the code to verify your email.' : 'Enter the code to reset your password.',
    profile: 'Email verified. Tell us your name and choose a password.',
    newpass: 'Code verified. Pick a new password for your account.',
  }[step];

  const emailChip = (
    <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10">
      <span className="flex items-center gap-2 min-w-0 text-sm font-semibold text-heading">
        <Mail className="w-4 h-4 text-blue-500 shrink-0" />
        <span className="truncate" data-testid="auth-email-chip">{email.trim()}</span>
        <span className="hidden sm:inline shrink-0 text-[11px] font-medium text-subtext">· {ROLE_NAMES[selectedRole]}</span>
      </span>
      <button type="button" onClick={changeEmail} className="shrink-0 text-xs font-semibold text-blue-500 hover:text-blue-400 flex items-center gap-1">
        <Pencil className="w-3 h-3" /> Change
      </button>
    </div>
  );

  const messages = (
    <AnimatePresence>
      {notice && !error && <Notice tone="success">{notice}</Notice>}
      {error && <Notice>{error}</Notice>}
    </AnimatePresence>
  );

  const submitButton = (label, busyLabel, isBusy) => (
    <button type="submit" disabled={isBusy} className="btn-brand w-full !py-3.5 !rounded-xl">
      {isBusy ? <><Spinner /><span>{busyLabel}</span></> : <><span>{label}</span><ChevronRight className="w-4 h-4" /></>}
    </button>
  );

  let body;
  if (success) {
    body = (
      <motion.div key="success" {...stepMotion} className="flex flex-col items-center gap-3 py-8">
        <CheckCircle2 className="w-16 h-16 text-emerald-500" />
        <p className="text-lg font-bold text-heading">Signed in</p>
        <p className="text-subtext text-sm">Redirecting to your dashboard…</p>
      </motion.div>
    );
  } else if (step === 'email') {
    body = (
      <motion.form key={`email-${mode}`} {...stepMotion} onSubmit={handleEmailSubmit} noValidate className="space-y-5">
        <AnimatePresence>
          {authNotice && !error && <Notice tone="warn">{authNotice}</Notice>}
          {notice && !error && <Notice tone="success">{notice}</Notice>}
          {error && <Notice>{error}</Notice>}
        </AnimatePresence>
        <div className="space-y-1.5">
          <span id="sign-in-role-label" className="block text-xs font-semibold text-subtext uppercase tracking-wider">
            {mode === 'register' ? 'Register as' : 'Sign in as'}
          </span>
          <div role="radiogroup" aria-labelledby="sign-in-role-label" className="grid grid-cols-2 gap-2">
            {ROLES.map((opt) => {
              const RoleIcon = ROLE_ICONS[opt.id];
              const active = selectedRole === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  data-testid={`sign-in-role-${opt.id}`}
                  onClick={() => { setSelectedRole(opt.id); setError(''); }}
                  className={`flex items-center gap-2 px-3 py-3 rounded-xl border text-sm font-semibold transition-all ${
                    active
                      ? 'border-blue-500 bg-blue-500/10 text-heading shadow-sm'
                      : 'border-slate-300 dark:border-white/10 text-subtext hover:text-heading hover:border-slate-400'
                  }`}
                >
                  <RoleIcon className={`w-4 h-4 shrink-0 ${active ? 'text-blue-500' : ''}`} />
                  <span className="min-w-0 text-left leading-tight">{LOGIN_ROLE_LABELS[opt.id] || opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>
        <div className="space-y-1.5">
          <label htmlFor="email" className="block text-xs font-semibold text-subtext uppercase tracking-wider">
            Email address
          </label>
          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 dark:text-slate-300 pointer-events-none z-10" />
            <input
              id="email"
              ref={focusRef}
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setEmailError(''); setError(''); }}
              placeholder="you@example.com"
              className={`input-hireme pl-10 pr-4 py-3 ${emailError ? 'input-hireme--error' : ''}`}
            />
          </div>
          {emailError && <p className="text-red-500 text-xs">{emailError}</p>}
        </div>
        {submitButton(
          mode === 'register' ? 'Send verification code' : 'Continue',
          busy === 'send' ? 'Sending code…' : 'Checking…',
          Boolean(busy),
        )}
        <p className="text-center text-sm text-subtext">
          {mode === 'register' ? (
            <>
              Already have an account?{' '}
              <button type="button" onClick={() => switchMode('signin')} className="text-accent-blue hover:underline font-semibold">
                Sign in
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => switchMode('register')}
              className="text-accent-blue hover:underline font-semibold inline-flex items-center gap-1.5"
            >
              <UserPlus className="w-4 h-4" /> Click here for New Registration
            </button>
          )}
        </p>
      </motion.form>
    );
  } else if (step === 'password') {
    body = (
      <motion.form key="password" {...stepMotion} onSubmit={handlePasswordSubmit} noValidate className="space-y-5">
        {emailChip}
        {messages}
        <PasswordInput
          id="password"
          label="Password"
          value={password}
          onChange={(v) => { setPassword(v); setError(''); }}
          show={showPassword}
          onToggle={() => setShowPassword((v) => !v)}
          autoComplete="current-password"
          inputRef={focusRef}
          action={(
            <button
              type="button"
              onClick={() => { resetMessages(); sendCode('reset'); }}
              disabled={Boolean(busy)}
              className="text-xs text-blue-500 hover:text-blue-400 font-semibold transition-colors flex items-center gap-1"
            >
              {busy === 'send' && <Spinner />} Forgot password?
            </button>
          )}
        />
        <label className="flex items-center gap-2.5 cursor-pointer group">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="w-4 h-4 rounded border-slate-400 dark:border-slate-500 accent-blue-500"
          />
          <span className="text-sm text-subtext group-hover:text-heading transition-colors">Remember me</span>
        </label>
        {submitButton('Sign in', 'Signing in…', busy === 'signin')}
      </motion.form>
    );
  } else if (step === 'code') {
    body = (
      <motion.form key="code" {...stepMotion} onSubmit={handleCodeSubmit} noValidate className="space-y-5">
        {emailChip}
        <div className="mx-auto w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center">
          <MailCheck className="w-6 h-6 text-blue-500" />
        </div>
        {messages}
        {devCode && (
          <p className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-800 dark:text-amber-200">
            Development server without email (SMTP): your code is{' '}
            <strong className="font-mono tracking-widest" data-testid="auth-dev-code">{devCode}</strong>
          </p>
        )}
        <div className="space-y-1.5">
          <label htmlFor="otp-code" className="block text-xs font-semibold text-subtext uppercase tracking-wider">
            6-digit code
          </label>
          <div className="relative">
            <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 dark:text-slate-300 pointer-events-none z-10" />
            <input
              id="otp-code"
              ref={focusRef}
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={code}
              onChange={(e) => { setCode(e.target.value.replace(/\D/g, '').slice(0, 6)); setError(''); }}
              placeholder="••••••"
              className="input-hireme pl-10 pr-4 py-3 font-mono text-lg tracking-[0.5em]"
            />
          </div>
          <p className="text-[11px] text-subtext">The code works for 10 minutes. Check your spam folder if you can&apos;t see it.</p>
        </div>
        {submitButton('Verify code', 'Checking…', busy === 'verify')}
        <div className="flex justify-center">
          <button
            type="button"
            disabled={Boolean(busy)}
            onClick={() => { resetMessages(); sendCode(purpose); }}
            className="text-sm font-semibold text-blue-500 hover:text-blue-400 flex items-center gap-2"
          >
            {busy === 'send' && <Spinner />} Send a new code
          </button>
        </div>
      </motion.form>
    );
  } else if (step === 'profile') {
    body = (
      <motion.form key="profile" {...stepMotion} onSubmit={handleProfileSubmit} noValidate className="space-y-4">
        {emailChip}
        {messages}
        <div className="space-y-1.5">
          <label htmlFor="profile-name" className="block text-xs font-semibold text-subtext uppercase tracking-wider">
            {selectedRole === 'company' ? 'Your name or company name' : 'Your full name'}
          </label>
          <div className="relative">
            <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 dark:text-slate-300 pointer-events-none z-10" />
            <input
              id="profile-name"
              ref={focusRef}
              autoComplete="name"
              value={name}
              maxLength={120}
              onChange={(e) => { setName(e.target.value); setError(''); }}
              placeholder="Shown on your profile"
              className="input-hireme pl-10 pr-4 py-3"
            />
          </div>
        </div>
        <PasswordInput
          id="new-password"
          label="Create a password"
          value={password}
          onChange={(v) => { setPassword(v); setError(''); }}
          show={showPassword}
          onToggle={() => setShowPassword((v) => !v)}
          autoComplete="new-password"
          hint="At least 8 characters. You'll use it to sign in next time."
        />
        <PasswordInput id="confirm-password" label="Confirm password" value={confirm} onChange={setConfirm} show={showPassword} autoComplete="new-password" />
        {submitButton('Continue to dashboard', 'Creating your account…', busy === 'finish')}
      </motion.form>
    );
  } else {
    body = (
      <motion.form key="newpass" {...stepMotion} onSubmit={handleNewPasswordSubmit} noValidate className="space-y-4">
        {emailChip}
        {messages}
        <PasswordInput
          id="new-password"
          label="New password"
          value={password}
          onChange={(v) => { setPassword(v); setError(''); }}
          show={showPassword}
          onToggle={() => setShowPassword((v) => !v)}
          autoComplete="new-password"
          hint="At least 8 characters."
          inputRef={focusRef}
        />
        <PasswordInput id="confirm-password" label="Confirm new password" value={confirm} onChange={setConfirm} show={showPassword} autoComplete="new-password" />
        {submitButton('Update password', 'Saving…', busy === 'finish')}
      </motion.form>
    );
  }

  return (
    <div className={`${SOFT_UI} min-h-screen bg-section-main flex flex-col relative overflow-hidden`}>
      {!reduced && (
        <motion.div
          className="absolute top-[18%] left-1/2 w-[520px] max-w-[100vw] h-[320px] rounded-full blur-[120px] pointer-events-none bg-gradient-to-r from-blue-600/30 via-rose-500/20 to-emerald-500/25"
          initial={{ opacity: 0.12, x: '-50%', y: 0 }}
          animate={{ opacity: [0.12, 0.2, 0.12], y: [0, -12, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}

      <header className="relative z-10 flex items-center justify-between gap-3 px-4 sm:px-6 py-4 sm:py-5 max-w-6xl mx-auto w-full">
        <button
          type="button"
          onClick={() => router.push('/')}
          className="flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl glass-panel border border-slate-300 dark:border-white/10 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="hidden sm:inline">Back to Home</span>
          <span className="sm:hidden">Home</span>
        </button>
        <div className="flex items-center gap-3">
          {onToggleTheme && <ThemeToggle theme={theme} onToggle={onToggleTheme} />}
          <BrandLogo />
        </div>
      </header>

      <main className="flex-1 grid lg:grid-cols-2 gap-8 lg:gap-12 items-center max-w-6xl mx-auto w-full px-4 sm:px-6 py-6 sm:py-8 relative z-10">
        <AuthShowcase role={selectedRole} />
        <div className="flex justify-center">
          <motion.div className="w-full max-w-md space-y-6" {...heroMotion}>
            <div className="text-center space-y-2">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-heading">{heading}</h1>
              <p className="text-subtext text-sm">{sub}</p>
            </div>
            <div className="glass-panel rounded-2xl p-5 sm:p-8 border border-slate-200 dark:border-white/10 shadow-xl">
              <AnimatePresence mode="wait">{body}</AnimatePresence>
            </div>
            <p className="text-center text-xs text-subtext">Secured with email verification codes</p>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
