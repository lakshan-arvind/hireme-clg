import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
  Sparkles, ArrowLeft, Mail, Lock, Eye, EyeOff, Sun, Moon,
  GraduationCap, Building2, BookOpen, Landmark, UserCheck,
  AlertCircle, CheckCircle2, ChevronRight, User
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ROLES, getDashboardPath, isLoginPortalRole } from '../../services/mockAuth';
import { validateEmail, validatePassword, validateRequired } from '../../utils/validation';
import { listRegisteredInstitutions } from '../../services/institutionService';

const ROLE_ICONS = {
  student: GraduationCap,
  company: Building2,
  academician: BookOpen,
  institution: Landmark,
  mentor: UserCheck,
};

const ROLE_FIELDS = {
  student: [],
  company: [{ key: 'organization', label: 'Company / Organization', placeholder: 'e.g. TechCorp AI Labs' }],
  institution: [{ key: 'institution', label: 'Institution Name', placeholder: 'e.g. National Institute of Technology' }],
  academician: [
    { key: 'institution', label: 'Institution', placeholder: 'e.g. IIT Bombay' },
    { key: 'department', label: 'Department', placeholder: 'e.g. Computer Science' },
    { key: 'designation', label: 'Designation', placeholder: 'e.g. Associate Professor' },
  ],
  mentor: [{ key: 'expertise', label: 'Area of Expertise', placeholder: 'e.g. Full Stack & Cloud' }],
};

export default function RegisterPage({ theme, onToggleTheme }) {
  const { role } = useParams();
  const navigate = useNavigate();
  const { register, isAuthenticated, user } = useAuth();

  const roleData = ROLES.find((r) => r.id === role);
  const Icon = ROLE_ICONS[role] || GraduationCap;
  const extraFields = ROLE_FIELDS[role] || [];

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [extras, setExtras] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [institutions, setInstitutions] = useState([]);
  const [institutionsLoading, setInstitutionsLoading] = useState(role === 'student');
  const [selectedInstitutionId, setSelectedInstitutionId] = useState('');
  const [institutionsError, setInstitutionsError] = useState('');

  const loadInstitutions = React.useCallback(() => {
    setInstitutionsLoading(true);
    setInstitutionsError('');
    return listRegisteredInstitutions()
      .then((data) => {
        setInstitutions(data.institutions || []);
      })
      .catch((err) => {
        setInstitutions([]);
        setInstitutionsError(err.message || 'Could not load institutions. Please try again.');
      })
      .finally(() => {
        setInstitutionsLoading(false);
      });
  }, []);

  useEffect(() => {
    if (role !== 'student') return;
    loadInstitutions();
  }, [role, loadInstitutions]);

  useEffect(() => {
    if (isAuthenticated && user) {
      navigate(getDashboardPath(user.role), { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  useEffect(() => {
    if (!roleData || !isLoginPortalRole(role)) {
      navigate('/auth', { replace: true });
    }
  }, [roleData, role, navigate]);

  if (!roleData || !isLoginPortalRole(role)) return null;

  const setExtra = (key, value) => {
    setExtras((prev) => ({ ...prev, [key]: value }));
    setFieldErrors((prev) => ({ ...prev, [key]: '' }));
  };

  const validate = () => {
    const errors = {};
    const nameErr = validateRequired(name, 'Full name');
    if (nameErr) errors.name = nameErr;
    const emailErr = validateEmail(email);
    if (emailErr) errors.email = emailErr;
    const passwordErr = validatePassword(password);
    if (passwordErr) errors.password = passwordErr;
    if (password !== confirmPassword) errors.confirmPassword = 'Passwords do not match';

    extraFields.forEach((field) => {
      if (field.key === 'designation' || field.key === 'department') return;
      const err = validateRequired(extras[field.key], field.label);
      if (err) errors[field.key] = err;
    });

    if (role === 'student') {
      if (!selectedInstitutionId) {
        errors.institution_id = 'Please select your institution';
      }
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!validate()) return;

    setIsSubmitting(true);
    const selectedInstitution = institutions.find((i) => i.id === selectedInstitutionId);
    const payload = {
      name: name.trim(),
      email: email.trim(),
      password,
      role,
      ...extras,
      ...(role === 'student' && selectedInstitution && {
        institution_id: selectedInstitution.id,
        institution_name: selectedInstitution.name,
        college: selectedInstitution.name,
      }),
    };

    const result = await register(payload, rememberMe);
    setIsSubmitting(false);

    if (result.success) {
      setSuccess(true);
      setTimeout(() => {
        navigate(getDashboardPath(role), { replace: true });
      }, 1000);
    } else {
      setError(result.error || 'Registration failed. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-section-main flex flex-col relative overflow-hidden">
      <div className={`absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] rounded-full blur-[120px] pointer-events-none opacity-20 bg-gradient-to-r ${roleData.gradient}`} />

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

      <main className="flex-1 flex items-center justify-center px-4 py-10 relative z-10">
        <div className="w-full max-w-md">
          <div className="glass-panel rounded-3xl p-8 border border-slate-200 dark:border-white/10 shadow-2xl">
            <div className="flex flex-col items-center text-center mb-8">
              <div className={`w-full h-1 bg-gradient-to-r ${roleData.gradient} rounded-full mb-6`} />
              <div className={`w-16 h-16 rounded-2xl ${roleData.bg} border ${roleData.border} flex items-center justify-center mb-4`}>
                <Icon className={`w-8 h-8 ${roleData.text}`} />
              </div>
              <span className={`px-3 py-1 rounded-full ${roleData.bg} border ${roleData.border} ${roleData.text} text-xs font-bold uppercase tracking-widest mb-3`}>
                Create Account — {roleData.label}
              </span>
              <h1 className="text-2xl font-extrabold text-heading">Join HireMe</h1>
              <p className="text-subtext text-sm mt-1">Register with your email to access your dashboard</p>
            </div>

            {success ? (
              <div className="flex flex-col items-center gap-3 py-8">
                <CheckCircle2 className="w-16 h-16 text-emerald-500" />
                <p className="text-lg font-bold text-heading">Account Created!</p>
                <p className="text-subtext text-sm">Redirecting to your dashboard…</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                {error && (
                  <div className="flex items-start gap-3 p-3.5 rounded-xl bg-red-500/10 border border-red-500/30">
                    <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                    <p className="text-red-500 dark:text-red-400 text-sm">{error}</p>
                  </div>
                )}

                <Field label="Full Name" icon={User} error={fieldErrors.name}>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => { setName(e.target.value); setFieldErrors((p) => ({ ...p, name: '' })); }}
                    placeholder="Your full name"
                    className={inputClass(fieldErrors.name)}
                  />
                </Field>

                <Field label="Email Address" icon={Mail} error={fieldErrors.email}>
                  <input
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => { setEmail(e.target.value); setFieldErrors((p) => ({ ...p, email: '' })); }}
                    placeholder="you@example.com"
                    className={inputClass(fieldErrors.email)}
                  />
                </Field>

                {role === 'student' && (
                  <Field label="Institution" icon={Landmark} error={fieldErrors.institution_id}>
                    <select
                      value={selectedInstitutionId}
                      onChange={(e) => {
                        setSelectedInstitutionId(e.target.value);
                        setFieldErrors((p) => ({ ...p, institution_id: '' }));
                      }}
                      disabled={institutionsLoading}
                      className={`${selectClass(fieldErrors.institution_id)} ${institutionsLoading ? 'opacity-60' : ''}`}
                    >
                      <option value="">
                        {institutionsLoading ? 'Loading institutions…' : 'Select your institution'}
                      </option>
                      {institutions.map((inst) => (
                        <option key={inst.id} value={inst.id}>
                          {inst.name}{inst.location ? ` — ${inst.location}` : ''}
                        </option>
                      ))}
                    </select>
                    {institutionsError && (
                      <p className="text-red-500 text-xs mt-1">
                        {institutionsError}{' '}
                        <button type="button" onClick={loadInstitutions} className="underline font-semibold">
                          Retry
                        </button>
                      </p>
                    )}
                    {!institutionsLoading && !institutionsError && institutions.length === 0 && (
                      <p className="text-amber-600 dark:text-amber-400 text-xs mt-1">
                        No institutions registered yet. Ask your college to create an institution account first.
                      </p>
                    )}
                  </Field>
                )}

                {extraFields.map((field) => (
                  <Field key={field.key} label={field.label} error={fieldErrors[field.key]}>
                    <input
                      type="text"
                      value={extras[field.key] || ''}
                      onChange={(e) => setExtra(field.key, e.target.value)}
                      placeholder={field.placeholder}
                      className={inputClass(fieldErrors[field.key])}
                    />
                  </Field>
                ))}

                <Field label="Password" icon={Lock} error={fieldErrors.password}>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => { setPassword(e.target.value); setFieldErrors((p) => ({ ...p, password: '' })); }}
                      placeholder="At least 6 characters"
                      className={`${inputClass(fieldErrors.password)} pr-11`}
                    />
                    <PasswordToggle show={showPassword} onToggle={() => setShowPassword((v) => !v)} />
                  </div>
                </Field>

                <Field label="Confirm Password" icon={Lock} error={fieldErrors.confirmPassword}>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => { setConfirmPassword(e.target.value); setFieldErrors((p) => ({ ...p, confirmPassword: '' })); }}
                    placeholder="Re-enter password"
                    className={inputClass(fieldErrors.confirmPassword)}
                  />
                </Field>

                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-400"
                  />
                  <span className="text-sm text-subtext">Keep me signed in</span>
                </label>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`w-full py-3.5 rounded-xl text-white text-sm font-bold bg-gradient-to-r ${roleData.gradient} shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-70`}
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Creating account…
                    </>
                  ) : (
                    <>
                      Create {roleData.label} Account
                      <ChevronRight className="w-4 h-4" />
                    </>
                  )}
                </button>

                <p className="text-center text-sm text-subtext pt-2">
                  Already have an account?{' '}
                  <Link to={`/auth/login/${role}`} className="text-blue-500 hover:text-blue-400 font-semibold">
                    Sign in
                  </Link>
                </p>
              </form>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

function Field({ label, icon: Icon, error, children }) {
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-semibold text-subtext uppercase tracking-wider">{label}</label>
      <div className="relative">
        {Icon && <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none z-10" />}
        {children}
      </div>
      {error && <p className="text-red-500 text-xs">{error}</p>}
    </div>
  );
}

function inputClass(hasError) {
  return `w-full ${hasError ? '' : ''} pl-10 pr-4 py-3 rounded-xl text-sm bg-slate-100 dark:bg-white/5 border transition-colors outline-none text-heading placeholder:text-slate-400 ${
    hasError ? 'border-red-500' : 'border-slate-300 dark:border-white/10 focus:border-blue-500'
  }`;
}

function selectClass(hasError) {
  return `w-full pl-10 pr-4 py-3 rounded-xl text-sm bg-slate-100 dark:bg-white/5 border transition-colors outline-none text-heading appearance-none ${
    hasError ? 'border-red-500' : 'border-slate-300 dark:border-white/10 focus:border-blue-500'
  }`;
}

function PasswordToggle({ show, onToggle }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
      aria-label={show ? 'Hide password' : 'Show password'}
    >
      {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
    </button>
  );
}
