'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import {
  ArrowLeft, Mail, Lock, Eye, EyeOff,
  AlertCircle, CheckCircle2, ChevronRight, Info, GraduationCap, Building2,
} from 'lucide-react';
import BrandLogo from '../ui/BrandLogo';
import ThemeToggle from '../ui/ThemeToggle';
import AuthShowcase from './AuthShowcase';
import { useAuth } from '../../context/AuthContext';
import { ROLES, getDemoCredentials, getDashboardPath, getRoleMeta, isPortalRole, portalPrefixForRole } from '../../services/roles';
import { requestPasswordReset } from '../../services/authService';
import { validateEmail, validatePassword } from '../../utils/validation';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { fadeUp, easeSmooth } from '../ui/motionPresets';
import { StaggerReveal, StaggerItem } from '../ui/StaggerReveal';
import { SOFT_UI } from '../../styles/designMode';

const ROLE_ICONS = { student: GraduationCap, company: Building2 };
const LOGIN_ROLE_LABELS = { student: 'Employee login', company: 'Employer login' };

/** Only return to a path inside the signed-in role's own portal. */
function safeNextPath(next, role) {
  if (!next || !next.startsWith('/') || next.startsWith('//')) return null;
  return next.startsWith(portalPrefixForRole(role)) ? next : null;
}

export default function LoginPage({ theme, onToggleTheme }) {
  const { role: roleParam } = useParams() || {};
  const searchParams = useSearchParams();
  const router = useRouter();
  const { login, isAuthenticated, user } = useAuth();
  const authNotice = searchParams.get('notice');
  const nextParam = searchParams.get('next');
  const [resetNotice, setResetNotice] = useState('');
  const reduced = useReducedMotion();

  const [selectedRole, setSelectedRole] = useState('student');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const demoCreds = getDemoCredentials(selectedRole);

  useEffect(() => {
    if (isAuthenticated && user && !success) {
      router.replace(safeNextPath(nextParam, user.role) || getDashboardPath(user.role));
    }
  }, [isAuthenticated, user, success, nextParam, router]);

  useEffect(() => {
    const queryRole = searchParams.get('role');
    if (isPortalRole(roleParam)) setSelectedRole(roleParam);
    else if (isPortalRole(queryRole)) setSelectedRole(queryRole);
    else if (roleParam) router.replace('/auth');
  }, [roleParam, searchParams, router]);

  useEffect(() => {
    let remembered = '';
    try { remembered = localStorage.getItem(`hireme_remember_${selectedRole}`) || ''; } catch { /* storage unavailable */ }
    setEmail(remembered);
    setRememberMe(!!remembered);
    setPassword('');
    setError('');
    setEmailError('');
    setPasswordError('');
    setResetNotice('');
  }, [selectedRole]);

  const handleForgotPassword = async () => {
    setError('');
    setResetNotice('');
    if (validateEmail(email)) {
      setEmailError('Enter your email above, then choose "Forgot password?"');
      return;
    }
    try {
      await requestPasswordReset(email);
      setResetNotice(`If an account exists for ${email.trim()}, a password reset link is on its way.`);
    } catch (err) {
      setError(err.message || 'Could not send the reset email. Try again shortly.');
    }
  };

  const handleAutoFill = () => {
    if (demoCreds) {
      setEmail(demoCreds.email);
      setPassword(demoCreds.password);
      setEmailError('');
      setPasswordError('');
      setError('');
    }
  };

  const validate = () => {
    let valid = true;
    const emailErr = validateEmail(email);
    if (emailErr) {
      setEmailError(emailErr);
      valid = false;
    } else {
      setEmailError('');
    }
    const passwordErr = validatePassword(password);
    if (passwordErr) {
      setPasswordError(passwordErr);
      valid = false;
    } else {
      setPasswordError('');
    }
    return valid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!validate()) return;

    setIsSubmitting(true);

    try {
      if (rememberMe) localStorage.setItem(`hireme_remember_${selectedRole}`, email);
      else localStorage.removeItem(`hireme_remember_${selectedRole}`);
    } catch { /* storage unavailable */ }

    const result = await login(selectedRole, email, password, rememberMe);
    setIsSubmitting(false);

    if (result.success) {
      setSuccess(true);
      setTimeout(() => {
        router.replace(safeNextPath(nextParam, selectedRole) || getDashboardPath(selectedRole));
      }, 400);
    } else {
      setError(result.error || 'Authentication failed. Please try again.');
    }
  };

  const heroMotion = reduced
    ? {}
    : { initial: fadeUp.initial, animate: fadeUp.animate, transition: fadeUp.transition };

  const registerPath = `/auth/register/${selectedRole}`;

  const fieldIconClass = 'absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 dark:text-slate-300 pointer-events-none z-10';

  return (
    <div className={`${SOFT_UI} min-h-screen bg-section-main flex flex-col relative overflow-hidden`}>
      {!reduced && (
        <>
          <motion.div
            className="absolute top-[18%] left-1/2 w-[520px] h-[320px] rounded-full blur-[120px] pointer-events-none bg-gradient-to-r from-blue-600/30 via-rose-500/20 to-emerald-500/25"
            initial={{ opacity: 0.12, x: '-50%', y: 0 }}
            animate={{ opacity: [0.12, 0.2, 0.12], y: [0, -12, 0] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.div
            className="absolute bottom-[10%] right-[8%] w-[280px] h-[280px] rounded-full blur-[100px] pointer-events-none bg-rose-500/20"
            initial={{ opacity: 0.08 }}
            animate={{ opacity: [0.08, 0.16, 0.08], scale: [1, 1.06, 1] }}
            transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
          />
        </>
      )}
      {reduced && (
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[520px] h-[320px] rounded-full blur-[120px] pointer-events-none opacity-15 bg-gradient-to-r from-blue-600/35 to-sky-500/25" />
      )}

      <header className="relative z-10 flex items-center justify-between px-6 py-5 max-w-6xl mx-auto w-full">
        <button
          type="button"
          onClick={() => router.push('/')}
          className="flex items-center gap-2 px-4 py-2 rounded-xl glass-panel border border-slate-300 dark:border-white/10 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </button>

        <div className="flex items-center gap-3">
          {onToggleTheme && <ThemeToggle theme={theme} onToggle={onToggleTheme} />}
          <BrandLogo />
        </div>
      </header>

      <main className="flex-1 grid lg:grid-cols-2 gap-12 items-center max-w-6xl mx-auto w-full px-4 sm:px-6 py-8 relative z-10">
        <AuthShowcase role={selectedRole} />
        <div className="flex justify-center">
        <motion.div
          className="w-full max-w-md space-y-6"
          {...heroMotion}
        >
          <div className="text-center space-y-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-heading">Sign in to HireMe</h1>
            <p className="text-subtext text-sm">
              Skill-based hiring for job seekers and employers.
            </p>
          </div>

          <AnimatePresence mode="wait">
            {success ? (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.35, ease: easeSmooth }}
                className="flex flex-col items-center gap-3 py-12 glass-panel rounded-2xl border border-slate-200 dark:border-white/10"
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 18 }}
                >
                  <CheckCircle2 className="w-16 h-16 text-emerald-500" />
                </motion.div>
                <p className="text-lg font-bold text-heading">Authenticated!</p>
                <p className="text-subtext text-sm">Redirecting to your dashboard…</p>
              </motion.div>
            ) : (
              <motion.form
                key="form"
                onSubmit={handleSubmit}
                noValidate
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35, ease: easeSmooth }}
                className="glass-panel rounded-2xl p-6 sm:p-8 border border-slate-200 dark:border-white/10 shadow-xl"
              >
                <StaggerReveal className="space-y-5">
                  <AnimatePresence>
                    {resetNotice && !error && (
                      <StaggerItem>
                        <div className="flex items-start gap-3 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                          <p className="text-emerald-800 dark:text-emerald-200 text-sm">{resetNotice}</p>
                        </div>
                      </StaggerItem>
                    )}
                    {authNotice && !error && (
                      <StaggerItem>
                        <div className="flex items-start gap-3 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30">
                          <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                          <p className="text-amber-800 dark:text-amber-200 text-sm">{authNotice}</p>
                        </div>
                      </StaggerItem>
                    )}
                    {error && (
                      <StaggerItem>
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="flex items-start gap-3 p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 overflow-hidden"
                        >
                          <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                          <p className="text-red-500 dark:text-red-400 text-sm">{error}</p>
                        </motion.div>
                      </StaggerItem>
                    )}
                  </AnimatePresence>

                  <StaggerItem>
                    <div className="space-y-1.5">
                      <span id="sign-in-role-label" className="block text-xs font-semibold text-subtext uppercase tracking-wider">
                        Sign in as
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
                              onClick={() => setSelectedRole(opt.id)}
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
                  </StaggerItem>

                  <AnimatePresence mode="wait">
                    {demoCreds && (
                      <motion.div
                          key={selectedRole}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          transition={{ duration: 0.28, ease: easeSmooth }}
                          className="p-3.5 rounded-xl bg-blue-500/10 dark:bg-blue-500/15 border border-blue-500/25 flex items-start gap-3"
                        >
                          <Info className="w-4 h-4 text-blue-500 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                          <div className="flex-1 min-w-0">
                            <p className="text-xs text-blue-600 dark:text-blue-300 font-semibold mb-1">
                              Demo — {getRoleMeta(selectedRole)?.label}
                            </p>
                            <p className="text-xs text-subtext font-mono truncate">
                              {demoCreds.email} / {demoCreds.password}
                            </p>
                          </div>
                          <motion.button
                            type="button"
                            onClick={handleAutoFill}
                            whileHover={{ scale: 1.03 }}
                            whileTap={{ scale: 0.97 }}
                            className="flex-shrink-0 px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-bold hover:bg-blue-500 transition-colors"
                          >
                            Auto-fill
                          </motion.button>
                        </motion.div>
                    )}
                  </AnimatePresence>

                  <StaggerItem>
                    <div className="space-y-1.5">
                      <label htmlFor="email" className="block text-xs font-semibold text-subtext uppercase tracking-wider">
                        Email address
                      </label>
                      <div className="relative">
                        <Mail className={fieldIconClass} />
                        <input
                          id="email"
                          type="email"
                          autoComplete="email"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            setEmailError('');
                            setError('');
                          }}
                          placeholder="you@example.com"
                          className={`input-hireme pl-10 pr-4 py-3 ${emailError ? 'input-hireme--error' : ''}`}
                        />
                      </div>
                      {emailError && <p className="text-red-500 text-xs">{emailError}</p>}
                    </div>
                  </StaggerItem>

                  <StaggerItem>
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label htmlFor="password" className="block text-xs font-semibold text-subtext uppercase tracking-wider">
                          Password
                        </label>
                        <button
                          type="button"
                          className="text-xs text-blue-500 hover:text-blue-400 font-semibold transition-colors"
                          onClick={handleForgotPassword}
                        >
                          Forgot password?
                        </button>
                      </div>
                      <div className="relative">
                        <Lock className={fieldIconClass} />
                        <input
                          id="password"
                          type={showPassword ? 'text' : 'password'}
                          autoComplete="current-password"
                          value={password}
                          onChange={(e) => {
                            setPassword(e.target.value);
                            setPasswordError('');
                            setError('');
                          }}
                          placeholder="••••••••"
                          className={`input-hireme pl-10 pr-11 py-3 ${passwordError ? 'input-hireme--error' : ''}`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((v) => !v)}
                          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-300 hover:text-slate-700 dark:hover:text-white transition-colors"
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                      {passwordError && <p className="text-red-500 text-xs">{passwordError}</p>}
                    </div>
                  </StaggerItem>

                  <StaggerItem>
                    <label className="flex items-center gap-2.5 cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="w-4 h-4 rounded border-slate-400 dark:border-slate-500 accent-blue-500"
                      />
                      <span className="text-sm text-subtext group-hover:text-heading transition-colors">Remember me</span>
                    </label>
                  </StaggerItem>

                  <StaggerItem>
                    <motion.button
                      type="submit"
                      disabled={isSubmitting}
                      whileHover={reduced ? {} : { scale: 1.01 }}
                      whileTap={reduced ? {} : { scale: 0.98 }}
                      transition={{ duration: 0.18, ease: easeSmooth }}
                      className="btn-brand w-full !py-3.5 !rounded-xl"
                    >
                      {isSubmitting ? (
                        <>
                          <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                          <span>Signing in…</span>
                        </>
                      ) : (
                        <>
                          <span>Sign in</span>
                          <ChevronRight className="w-4 h-4" />
                        </>
                      )}
                    </motion.button>
                  </StaggerItem>

                  <StaggerItem>
                    <p className="text-center text-sm text-subtext pt-1">
                      Don&apos;t have an account?{' '}
                      <Link href={registerPath} className="text-accent-blue hover:underline font-semibold transition-colors">
                        Create one
                      </Link>
                    </p>
                  </StaggerItem>
                </StaggerReveal>
              </motion.form>
            )}
          </AnimatePresence>

          <p className="text-center text-xs text-subtext">
            Secured by Supabase Auth
          </p>
        </motion.div>
        </div>
      </main>
    </div>
  );
}
