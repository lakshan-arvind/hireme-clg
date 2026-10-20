import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, useSearchParams, Link, useLocation } from 'react-router-dom';
import {
  Sparkles, ArrowLeft, Mail, Lock, Eye, EyeOff, Sun, Moon,
  AlertCircle, CheckCircle2, ChevronRight, Info, ChevronDown, UserCircle2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getDemoCredentials, getDashboardPath, isLoginAllowedRole } from '../../services/mockAuth';
import { validateEmail, validatePassword } from '../../utils/validation';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { fadeUp, easeSmooth } from '../ui/motionPresets';
import { StaggerReveal, StaggerItem } from '../ui/StaggerReveal';
import {
  SIGN_IN_ROLE_OPTIONS,
  normalizeLoginRoleParam,
  getSignInRoleLabel,
} from './loginRoleOptions';

export default function LoginPage({ theme, onToggleTheme }) {
  const { role: roleParam } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isAuthenticated, user } = useAuth();
  const authNotice = location.state?.authNotice;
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
    if (isAuthenticated && user) {
      navigate(getDashboardPath(user.role), { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  useEffect(() => {
    const fromParam = normalizeLoginRoleParam(roleParam);
    const fromQuery = normalizeLoginRoleParam(searchParams.get('role'));
    const next = fromParam || fromQuery;
    if (next) setSelectedRole(next);
    else if (roleParam && !isLoginAllowedRole(roleParam)) {
      navigate('/auth', { replace: true });
    }
  }, [roleParam, searchParams, navigate]);

  useEffect(() => {
    const remembered = localStorage.getItem(`hireme_remember_${selectedRole}`) || '';
    setEmail(remembered);
    setRememberMe(!!remembered);
    setPassword('');
    setError('');
    setEmailError('');
    setPasswordError('');
  }, [selectedRole]);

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

    if (rememberMe) {
      localStorage.setItem(`hireme_remember_${selectedRole}`, email);
    } else {
      localStorage.removeItem(`hireme_remember_${selectedRole}`);
    }

    const result = await login(selectedRole, email, password, rememberMe);
    setIsSubmitting(false);

    if (result.success) {
      setSuccess(true);
      setTimeout(() => {
        navigate(getDashboardPath(selectedRole), { replace: true });
      }, 400);
    } else {
      setError(result.error || 'Authentication failed. Please try again.');
    }
  };

  const heroMotion = reduced
    ? {}
    : { initial: fadeUp.initial, animate: fadeUp.animate, transition: fadeUp.transition };

  const registerPath =
    selectedRole === 'admin'
      ? '/auth/register/student'
      : `/auth/register/${selectedRole}`;

  const fieldIconClass = 'absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 dark:text-slate-300 pointer-events-none z-10';

  return (
    <div className="min-h-screen bg-section-main flex flex-col relative overflow-hidden">
      {!reduced && (
        <>
          <motion.div
            className="absolute top-[18%] left-1/2 w-[520px] h-[320px] rounded-full blur-[120px] pointer-events-none bg-gradient-to-r from-emerald-600/40 to-teal-500/30"
            initial={{ opacity: 0.12, x: '-50%', y: 0 }}
            animate={{ opacity: [0.12, 0.2, 0.12], y: [0, -12, 0] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.div
            className="absolute bottom-[10%] right-[8%] w-[280px] h-[280px] rounded-full blur-[100px] pointer-events-none bg-teal-600/20"
            initial={{ opacity: 0.08 }}
            animate={{ opacity: [0.08, 0.16, 0.08], scale: [1, 1.06, 1] }}
            transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
          />
        </>
      )}
      {reduced && (
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[520px] h-[320px] rounded-full blur-[120px] pointer-events-none opacity-15 bg-gradient-to-r from-emerald-600/35 to-teal-500/25" />
      )}

      <header className="relative z-10 flex items-center justify-between px-6 py-5 max-w-6xl mx-auto w-full">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="flex items-center gap-2 px-4 py-2 rounded-xl glass-panel border border-slate-300 dark:border-white/10 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </button>

        <div className="flex items-center gap-3">
          {onToggleTheme && (
            <button
              type="button"
              onClick={onToggleTheme}
              className="p-2.5 rounded-xl glass-panel border border-slate-300 dark:border-white/10 transition-all"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
            </button>
          )}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="font-extrabold text-xl tracking-tight text-heading">
              Hire<span className="text-emerald-500">Me</span>
            </span>
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-8 relative z-10">
        <motion.div
          className="w-full max-w-md space-y-6"
          {...heroMotion}
        >
          <div className="text-center space-y-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-heading">Sign in to HireMe</h1>
            <p className="text-subtext text-sm">
              One platform for students, industry, institutions, and faculty.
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
                      <label htmlFor="sign-in-role" className="block text-xs font-semibold text-subtext uppercase tracking-wider">
                        Sign in as
                      </label>
                      <div className="relative group">
                        <UserCircle2 className={fieldIconClass} />
                        <select
                          id="sign-in-role"
                          value={selectedRole}
                          onChange={(e) => setSelectedRole(e.target.value)}
                          className="select-hireme w-full pl-10 pr-10 py-3"
                        >
                          {SIGN_IN_ROLE_OPTIONS.map((opt) => (
                            <option key={opt.id} value={opt.id}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 dark:text-slate-200 pointer-events-none" />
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
                          className="p-3.5 rounded-xl bg-emerald-500/10 dark:bg-emerald-500/15 border border-emerald-500/25 flex items-start gap-3"
                        >
                          <Info className="w-4 h-4 text-emerald-500 dark:text-emerald-400 flex-shrink-0 mt-0.5" />
                          <div className="flex-1 min-w-0">
                            <p className="text-xs text-emerald-600 dark:text-emerald-300 font-semibold mb-1">
                              Demo — {getSignInRoleLabel(selectedRole)}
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
                            className="flex-shrink-0 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-500 transition-colors"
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
                          className="text-xs text-emerald-500 hover:text-emerald-400 font-semibold transition-colors"
                          onClick={() => alert(`Password reset email would be sent to: ${email || 'your email'}`)}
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
                        className="w-4 h-4 rounded border-slate-400 dark:border-slate-500 accent-emerald-500"
                      />
                      <span className="text-sm text-subtext group-hover:text-heading transition-colors">Remember me</span>
                    </label>
                  </StaggerItem>

                  <StaggerItem>
                    <motion.button
                      type="submit"
                      disabled={isSubmitting}
                      whileHover={reduced ? {} : { scale: 1.01, boxShadow: '0 12px 28px -8px rgba(16, 185, 129, 0.45)' }}
                      whileTap={reduced ? {} : { scale: 0.98 }}
                      transition={{ duration: 0.18, ease: easeSmooth }}
                      className="w-full py-3.5 rounded-xl text-white text-sm font-bold bg-gradient-to-r from-emerald-600 to-teal-500 shadow-lg flex items-center justify-center gap-2 disabled:opacity-70"
                    >
                      {isSubmitting ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          Signing in…
                        </>
                      ) : (
                        <>
                          Sign in
                          <ChevronRight className="w-4 h-4" />
                        </>
                      )}
                    </motion.button>
                  </StaggerItem>

                  {selectedRole !== 'admin' && (
                    <StaggerItem>
                      <p className="text-center text-sm text-subtext pt-1">
                        Don&apos;t have an account?{' '}
                        <Link to={registerPath} className="text-emerald-500 hover:text-emerald-400 font-semibold transition-colors">
                          Create one
                        </Link>
                      </p>
                    </StaggerItem>
                  )}
                </StaggerReveal>
              </motion.form>
            )}
          </AnimatePresence>

          <p className="text-center text-xs text-subtext">
            Protected by HireMe Enterprise Encryption
          </p>
        </motion.div>
      </main>
    </div>
  );
}
