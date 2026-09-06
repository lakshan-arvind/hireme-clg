import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles, LogOut, Home, Sun, Moon,
  Building2, BookOpen, Landmark, UserCheck,
  Rocket, Clock, CheckCircle, ChevronRight
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ROLES } from '../../services/mockAuth';

const ROLE_ICONS = {
  company: Building2,
  academician: BookOpen,
  institution: Landmark,
  mentor: UserCheck,
};

const ROLE_UPCOMING = {
  company: [
    'AI Candidate Discovery & Ranking Engine',
    'Job Post Management & Analytics',
    'Campus Placement Drive Scheduler',
    'Direct Student Messaging & Interview Coordination',
    'Recruitment Pipeline Dashboard',
  ],
  academician: [
    'Student Progress Monitoring Dashboard',
    'Curriculum-to-Industry Gap Analysis',
    'Research Collaboration Portal',
    'Assignment & Assessment Creator',
    'Faculty-Industry Partnership Hub',
  ],
  institution: [
    'Placement & Employability Analytics',
    'Multi-Department Management Console',
    'NAAC / NIRF Compliance Report Generator',
    'Alumni Network & Mentorship Coordinator',
    'Industry MoU & Partnership Tracker',
  ],
  mentor: [
    'Student Mentorship Session Scheduler',
    'Career Guidance & Roadmap Creator',
    'Industry Insights Content Publisher',
    'Mentee Progress Tracker',
    'Impact & Engagement Analytics',
  ],
};

export default function PlaceholderDashboard({ theme, onToggleTheme }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const role = user?.role || 'company';
  const roleData = ROLES.find((r) => r.id === role) || ROLES[1];
  const Icon = ROLE_ICONS[role] || Building2;
  const upcomingFeatures = ROLE_UPCOMING[role] || [];

  const handleLogout = () => {
    logout();
    navigate('/auth', { replace: true });
  };

  return (
    <div className="min-h-screen bg-section-main flex flex-col relative overflow-hidden">

      {/* Background glow */}
      <div className={`absolute top-0 right-0 w-[500px] h-[500px] rounded-full blur-[150px] pointer-events-none opacity-10 bg-gradient-to-br ${roleData.gradient}`} />

      {/* Header */}
      <header className="relative z-10 sticky top-0 flex items-center justify-between px-4 sm:px-6 py-4 bg-white/80 dark:bg-[#0B0F19]/80 backdrop-blur-md border-b border-slate-200 dark:border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 to-cyan-400 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <span className="font-extrabold text-lg tracking-tight text-heading">
            Hire<span className="text-blue-500">Me</span>
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {onToggleTheme && (
            <button onClick={onToggleTheme} className="p-2.5 rounded-xl glass-panel border border-slate-200 dark:border-white/10 transition-all">
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-600" />}
            </button>
          )}
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 px-3 py-2 rounded-xl glass-panel border border-slate-200 dark:border-white/10 text-xs font-semibold text-subtext hover:text-heading transition-all"
          >
            <Home className="w-3.5 h-3.5" /> Home
          </button>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-3 py-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-xs font-semibold hover:bg-red-500/20 transition-all"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-16 relative z-10 text-center max-w-3xl mx-auto w-full">

        {/* Role Icon */}
        <div className={`w-24 h-24 rounded-3xl ${roleData.bg} border-2 ${roleData.border} flex items-center justify-center mb-6 mx-auto`}>
          <Icon className={`w-12 h-12 ${roleData.text}`} />
        </div>

        {/* Phase Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/25 text-amber-500 text-xs font-bold uppercase tracking-widest mb-5">
          <Clock className="w-3.5 h-3.5" />
          Coming in Phase 3
        </div>

        <h1 className="text-3xl sm:text-4xl font-extrabold text-heading mb-3">
          {roleData.label} Portal
        </h1>
        <p className="text-subtext text-base sm:text-lg leading-relaxed mb-4">
          Welcome, <strong className="text-heading">{user?.name}</strong>! Your dedicated {roleData.label} dashboard is currently under active development and will be available in <strong className="text-heading">Phase 3</strong>.
        </p>

        {/* Authenticated confirmation */}
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-sm font-semibold mb-10">
          <CheckCircle className="w-4 h-4" />
          Successfully authenticated as {roleData.label}
        </div>

        {/* Upcoming Features */}
        <div className="w-full glass-panel rounded-2xl p-6 border border-slate-200 dark:border-white/10 text-left mb-8">
          <div className="flex items-center gap-3 mb-5">
            <Rocket className={`w-5 h-5 ${roleData.text}`} />
            <h2 className="font-bold text-heading text-base">What's planned for {roleData.label} Portal</h2>
          </div>
          <ul className="space-y-3">
            {upcomingFeatures.map((feature, i) => (
              <li key={i} className="flex items-start gap-3">
                <div className={`w-6 h-6 rounded-lg ${roleData.bg} border ${roleData.border} flex items-center justify-center flex-shrink-0 mt-0.5`}>
                  <span className={`text-[10px] font-bold ${roleData.text}`}>{i + 1}</span>
                </div>
                <span className="text-sm text-subtext leading-relaxed">{feature}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* CTA */}
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={() => navigate('/')}
            className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl glass-panel border border-slate-200 dark:border-white/10 text-sm font-bold text-heading hover:bg-slate-100 dark:hover:bg-white/5 transition-all"
          >
            <Home className="w-4 h-4" /> Back to Home
          </button>
          <button
            onClick={() => navigate('/auth')}
            className={`flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r ${roleData.gradient} text-white text-sm font-bold hover:opacity-90 transition-all shadow-lg`}
          >
            Switch Role <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </main>

      <footer className="relative z-10 text-center text-xs text-subtext py-4 border-t border-slate-200 dark:border-white/5">
        © 2026 HireMe Platform • Phase 3 coming soon
      </footer>
    </div>
  );
}
