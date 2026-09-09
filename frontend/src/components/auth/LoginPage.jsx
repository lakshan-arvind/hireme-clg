import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
  Sparkles, ArrowLeft, Mail, Lock, Eye, EyeOff, Sun, Moon,
  GraduationCap, Building2, BookOpen, Landmark, UserCheck,
  AlertCircle, CheckCircle2, ChevronRight, Info
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ROLES, getDemoCredentials, getDashboardPath, getRoleMeta, isLoginAllowedRole, INSTITUTION_FACULTY_PORTAL } from '../../services/mockAuth';
import { validateEmail, validatePassword } from '../../utils/validation';

const ROLE_ICONS = {
  student: GraduationCap,
  company: Building2,
  academician: BookOpen,
  institution: Landmark,
  mentor: UserCheck,
};

export default function LoginPage({ theme, onToggleTheme }) {
  const { role } = useParams();
  const navigate = useNavigate();
  const { login, isAuthenticated, user } = useAuth();

  const isInstitutionFacultyPortal = role === 'institution-faculty';
  const [facultyPortalRole, setFacultyPortalRole] = useState(null);
  const authRole = isInstitutionFacultyPortal ? facultyPortalRole : role;
  const portalMeta = getRoleMeta(role);
  const roleData = authRole ? ROLES.find((r) => r.id === authRole) : portalMeta;
  const Icon = ROLE_ICONS[authRole || role] || Landmark;
  const demoCreds = authRole ? getDemoCredentials(authRole) : null;

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated && user) {
      navigate(getDashboardPath(user.role), { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  // Form state
  const [email, setEmail] = useState(() => localStorage.getItem(`hireme_remember_${authRole || role}`) || '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(!!localStorage.getItem(`hireme_remember_${authRole || role}`));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // Validation errors
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');

  useEffect(() => {
    if (!isLoginAllowedRole(role)) {
      navigate('/auth', { replace: true });
    }
  }, [role, navigate]);

  useEffect(() => {
    if (isInstitutionFacultyPortal && facultyPortalRole) {
      setEmail(localStorage.getItem(`hireme_remember_${facultyPortalRole}`) || '');
      setPassword('');
      setRememberMe(!!localStorage.getItem(`hireme_remember_${facultyPortalRole}`));
      setError('');
      setEmailError('');
      setPasswordError('');
    }
  }, [facultyPortalRole, isInstitutionFacultyPortal]);

  if (!isLoginAllowedRole(role) || !portalMeta) return null;

  if (isInstitutionFacultyPortal && !facultyPortalRole) {
    return (
      <div className="min-h-screen bg-section-main flex flex-col relative overflow-hidden">
        <div className={`absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] rounded-full blur-[120px] pointer-events-none opacity-20 bg-gradient-to-r ${INSTITUTION_FACULTY_PORTAL.gradient}`} />

        <header className="relative z-10 flex items-center justify-between px-6 py-5 max-w-7xl mx-auto w-full">
          <button
            onClick={() => navigate('/auth')}
            className="flex items-center gap-2 px-4 py-2 rounded-xl glass-panel border border-slate-300 dark:border-white/10 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            Change Role
          </button>
          <div className="flex items-center gap-3">
            {onToggleTheme && (
              <button onClick={onToggleTheme} className="p-2.5 rounded-xl glass-panel border border-slate-300 dark:border-white/10 transition-all" aria-label="Toggle theme">
                {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-600" />}
              </button>
            )}
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center px-4 py-10 relative z-10">
          <div className="w-full max-w-lg glass-panel rounded-3xl p-8 border border-slate-200 dark:border-white/10 shadow-2xl">
            <div className="text-center mb-8">
              <span className={`px-3 py-1 rounded-full ${INSTITUTION_FACULTY_PORTAL.bg} border ${INSTITUTION_FACULTY_PORTAL.border} ${INSTITUTION_FACULTY_PORTAL.text} text-xs font-bold uppercase tracking-widest mb-3 inline-block`}>
                Institution / Faculty Portal
              </span>
              <h1 className="text-2xl font-extrabold text-heading">How are you signing in?</h1>
              <p className="text-subtext text-sm mt-2">Choose your account type to continue.</p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setFacultyPortalRole('institution')}
                className="text-left p-5 rounded-2xl border border-cyan-500/40 bg-cyan-500/10 hover:bg-cyan-500/15 transition-all"
              >
                <Landmark className="w-6 h-6 text-cyan-400 mb-3" />
                <h2 className="font-bold text-heading">Institution Admin</h2>
                <p className="text-subtext text-sm mt-1">Placement analytics, departments, and compliance.</p>
              </button>
              <button
                type="button"
                onClick={() => setFacultyPortalRole('academician')}
                className="text-left p-5 rounded-2xl border border-purple-500/40 bg-purple-500/10 hover:bg-purple-500/15 transition-all"
              >
                <BookOpen className="w-6 h-6 text-purple-400 mb-3" />
                <h2 className="font-bold text-heading">Faculty Member</h2>
                <p className="text-subtext text-sm mt-1">Student progress, curriculum gaps, and industry links.</p>
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (!roleData) return null;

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

    // Remember me
    if (rememberMe) {
      localStorage.setItem(`hireme_remember_${authRole}`, email);
    } else {
      localStorage.removeItem(`hireme_remember_${authRole}`);
    }

    const result = await login(authRole, email, password, rememberMe);
    setIsSubmitting(false);

    if (result.success) {
      setSuccess(true);
      setTimeout(() => {
        navigate(getDashboardPath(authRole), { replace: true });
      }, 1000);
    } else {
      setError(result.error || 'Authentication failed. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-section-main flex flex-col relative overflow-hidden">
      {/* Background glow */}
      <div className={`absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] rounded-full blur-[120px] pointer-events-none opacity-20 bg-gradient-to-r ${roleData.gradient}`} />

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between px-6 py-5 max-w-7xl mx-auto w-full">
        <button
          onClick={() => (isInstitutionFacultyPortal ? setFacultyPortalRole(null) : navigate('/auth'))}
          className="flex items-center gap-2 px-4 py-2 rounded-xl glass-panel border border-slate-300 dark:border-white/10 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          {isInstitutionFacultyPortal ? 'Back' : 'Change Role'}
        </button>

        <div className="flex items-center gap-3">
          {onToggleTheme && (
            <button onClick={onToggleTheme} className="p-2.5 rounded-xl glass-panel border border-slate-300 dark:border-white/10 transition-all" aria-label="Toggle theme">
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-600" />}
            </button>
          )}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 to-cyan-400 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="font-extrabold text-xl tracking-tight text-heading">
              Hire<span className="text-blue-500">Me</span>
            </span>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 flex items-center justify-center px-4 py-10 relative z-10">
        <div className="w-full max-w-md">

          {/* Card */}
          <div className="glass-panel rounded-3xl p-8 border border-slate-200 dark:border-white/10 shadow-2xl">

            {/* Role Header */}
            <div className="flex flex-col items-center text-center mb-8">
              {/* Top gradient bar */}
              <div className={`w-full h-1 bg-gradient-to-r ${roleData.gradient} rounded-full mb-6`} />

              <div className={`w-16 h-16 rounded-2xl ${roleData.bg} border ${roleData.border} flex items-center justify-center mb-4`}>
                <Icon className={`w-8 h-8 ${roleData.text}`} />
              </div>

              <span className={`px-3 py-1 rounded-full ${roleData.bg} border ${roleData.border} ${roleData.text} text-xs font-bold uppercase tracking-widest mb-3`}>
                Step 2 of 2 — {roleData.label}
              </span>

              <h1 className="text-2xl font-extrabold text-heading">Welcome back!</h1>
              <p className="text-subtext text-sm mt-1">Sign in to your {roleData.label} account</p>
            </div>

            {/* Demo Credentials Hint */}
            {demoCreds && (
              <div className="mb-6 p-3.5 rounded-xl bg-blue-500/8 border border-blue-500/20 flex items-start gap-3">
                <Info className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-blue-600 dark:text-blue-300 font-semibold mb-1">Demo Credentials</p>
                  <p className="text-xs text-subtext font-mono truncate">{demoCreds.email} / {demoCreds.password}</p>
                </div>
                <button
                  type="button"
                  onClick={handleAutoFill}
                  className={`flex-shrink-0 px-3 py-1.5 rounded-lg bg-gradient-to-r ${roleData.gradient} text-white text-xs font-bold transition-opacity hover:opacity-90`}
                >
                  Auto-fill
                </button>
              </div>
            )}

            {/* Success State */}
            {success ? (
              <div className="flex flex-col items-center gap-3 py-8 animate-pulse">
                <CheckCircle2 className="w-16 h-16 text-emerald-500" />
                <p className="text-lg font-bold text-heading">Authenticated!</p>
                <p className="text-subtext text-sm">Redirecting to your dashboard…</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">

                {/* Global Error */}
                {error && (
                  <div className="flex items-start gap-3 p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 animate-shake">
                    <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                    <p className="text-red-500 dark:text-red-400 text-sm">{error}</p>
                  </div>
                )}

                {/* Email */}
                <div className="space-y-1.5">
                  <label htmlFor="email" className="block text-xs font-semibold text-subtext uppercase tracking-wider">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                    <input
                      id="email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => { setEmail(e.target.value); setEmailError(''); setError(''); }}
                      placeholder="you@example.com"
                      className={`w-full pl-10 pr-4 py-3 rounded-xl text-sm bg-slate-100 dark:bg-white/5 border transition-colors outline-none text-heading placeholder:text-slate-400
                        ${emailError ? 'border-red-500 focus:border-red-500' : 'border-slate-300 dark:border-white/10 focus:border-blue-500'}`}
                    />
                  </div>
                  {emailError && <p className="text-red-500 text-xs">{emailError}</p>}
                </div>

                {/* Password */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label htmlFor="password" className="block text-xs font-semibold text-subtext uppercase tracking-wider">
                      Password
                    </label>
                    <button
                      type="button"
                      className="text-xs text-blue-500 hover:text-blue-400 font-semibold transition-colors"
                      onClick={() => alert('Password reset email would be sent to: ' + (email || 'your email'))}
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                    <input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => { setPassword(e.target.value); setPasswordError(''); setError(''); }}
                      placeholder="••••••••"
                      className={`w-full pl-10 pr-11 py-3 rounded-xl text-sm bg-slate-100 dark:bg-white/5 border transition-colors outline-none text-heading placeholder:text-slate-400
                        ${passwordError ? 'border-red-500 focus:border-red-500' : 'border-slate-300 dark:border-white/10 focus:border-blue-500'}`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {passwordError && <p className="text-red-500 text-xs">{passwordError}</p>}
                </div>

                {/* Remember Me */}
                <label className="flex items-center gap-2.5 cursor-pointer group">
                  <div className="relative">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="sr-only"
                    />
                    <div className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-colors ${rememberMe ? `bg-blue-600 border-blue-600` : 'border-slate-400 dark:border-white/20 bg-transparent'}`}>
                      {rememberMe && <CheckCircle2 className="w-3 h-3 text-white" />}
                    </div>
                  </div>
                  <span className="text-sm text-subtext group-hover:text-heading transition-colors">Remember me</span>
                </label>

                {/* Submit */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`w-full py-3.5 rounded-xl text-white text-sm font-bold bg-gradient-to-r ${roleData.gradient} shadow-lg transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed hover:opacity-90 hover:shadow-xl`}
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Authenticating…
                    </>
                  ) : (
                    <>
                      Sign In as {roleData.label}
                      <ChevronRight className="w-4 h-4" />
                    </>
                  )}
                </button>

                <p className="text-center text-sm text-subtext pt-2">
                  Don&apos;t have an account?{' '}
                  <Link to={`/auth/register/${authRole}`} className="text-blue-500 hover:text-blue-400 font-semibold">
                    Create one
                  </Link>
                </p>
              </form>
            )}
          </div>

          {/* Footer note */}
          <p className="text-center text-xs text-subtext mt-6">
            Protected by HireMe Enterprise Encryption
          </p>
        </div>
      </main>
    </div>
  );
}
