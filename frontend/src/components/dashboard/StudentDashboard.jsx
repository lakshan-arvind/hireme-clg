import React, { useState, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import AnimatedPage from '../ui/AnimatedPage';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, User, FileText, Brain, BarChart3, TrendingDown,
  Target, Briefcase, Layers, Code2, BookOpen, Users, MessageSquare,
  GraduationCap, FolderOpen, ClipboardList, Bell, LogOut, Sun, Moon,
  Sparkles, Menu, X, ChevronDown, Settings, ChevronRight, FileLock,
  Search, Activity, Cpu
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getUnreadCount } from '../../services/activityService';

// ── Pages ────────────────────────────────────────────────────────
import DashboardHome from './student/DashboardHome';
import MyProfile from './student/MyProfile';
import Resume from './student/Resume';
import SkillAssessment from './student/SkillAssessment';
import SkillProfile from './student/SkillProfile';
import SkillGaps from './student/SkillGaps';
import CareerGoals from './student/CareerGoals';
import JobsInternships from './student/JobsInternships';
import MyInternships from './student/MyInternships';
import Apprenticeships from './student/Apprenticeships';
import IndustryProjects from './student/IndustryProjects';
import TrainingWorkshops from './student/TrainingWorkshops';
import Mentorship from './student/Mentorship';
import AIInterview from './student/AIInterview';
import PersonalizedLearning from './student/PersonalizedLearning';
import DigitalPortfolio from './student/DigitalPortfolio';
import DocumentCenter from './student/DocumentCenter';
import Applications from './student/Applications';
import NotificationsPage from './student/Notifications';
import GlobalSearch from './student/GlobalSearch';
import ActivityTimeline from './student/ActivityTimeline';
import CareerEngine from './student/CareerEngine';

// ── Nav Config ────────────────────────────────────────────────────
const NAV_GROUPS = [
  {
    label: 'Overview',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'search', label: 'Global Search', icon: Search, highlight: true },
      { id: 'notifications', label: 'Notifications', icon: Bell, badge: true },
      { id: 'activity', label: 'Activity', icon: Activity },
    ],
  },
  {
    label: 'My Journey',
    items: [
      { id: 'profile', label: 'My Profile', icon: User },
      { id: 'resume', label: 'Resume', icon: FileText },
      { id: 'portfolio', label: 'Digital Portfolio', icon: FolderOpen },
      { id: 'documents', label: 'Document Center', icon: FileLock },
    ],
  },
  {
    label: 'Skills',
    items: [
      { id: 'skill-assessment', label: 'Skill Assessment', icon: Brain },
      { id: 'skill-profile', label: 'Skill Profile', icon: BarChart3 },
      { id: 'skill-gaps', label: 'Skill Gaps', icon: TrendingDown },
    ],
  },
  {
    label: 'Career',
    items: [
      { id: 'career-engine', label: 'AI Career Engine', icon: Cpu, highlight: true },
      { id: 'career-goals', label: 'Career Goals', icon: Target },
      { id: 'learning', label: 'Personalized Learning', icon: GraduationCap },
    ],
  },
  {
    label: 'Opportunities',
    items: [
      { id: 'jobs', label: 'Jobs & Matching', icon: Briefcase, highlight: true },
      { id: 'internships', label: 'My Internships', icon: Layers },
      { id: 'apprenticeships', label: 'Apprenticeships', icon: Layers },
      { id: 'industry-projects', label: 'Industry Projects', icon: Code2 },
    ],
  },
  {
    label: 'Growth',
    items: [
      { id: 'training', label: 'Training & Workshops', icon: BookOpen },
      { id: 'mentorship', label: 'Mentorship', icon: Users },
      { id: 'ai-interview', label: 'AI Interview', icon: MessageSquare },
    ],
  },
  {
    label: 'Track',
    items: [
      { id: 'applications', label: 'Applications', icon: ClipboardList },
    ],
  },
];

const PAGE_TITLES = {
  dashboard: 'Dashboard',
  search: 'Global Search',
  activity: 'Activity Timeline',
  notifications: 'Notifications',
  profile: 'My Profile',
  resume: 'Resume',
  portfolio: 'Digital Portfolio',
  documents: 'Secure Document Center',
  'skill-assessment': 'Skill Assessment',
  'skill-profile': 'Skill Profile',
  'skill-gaps': 'Skill Gaps',
  'career-engine': 'AI Career Engine',
  'career-goals': 'Career Goals',
  learning: 'Personalized Learning',
  jobs: 'Jobs & Matching',
  internships: 'My Internships',
  apprenticeships: 'Apprenticeships',
  'industry-projects': 'Industry Projects',
  training: 'Training & Workshops',
  mentorship: 'Mentorship',
  'ai-interview': 'AI Interview',
  applications: 'Applications',
};

function renderPage(currentPage, handleNav) {
  const props = { setCurrentPage: handleNav };
  switch (currentPage) {
    case 'dashboard':      return <DashboardHome {...props} />;
    case 'search':         return <GlobalSearch {...props} />;
    case 'activity':       return <ActivityTimeline {...props} />;
    case 'notifications':  return <NotificationsPage {...props} />;
    case 'profile':        return <MyProfile {...props} />;
    case 'resume':         return <Resume {...props} />;
    case 'portfolio':      return <DigitalPortfolio {...props} />;
    case 'documents':      return <DocumentCenter {...props} />;
    case 'skill-assessment': return <SkillAssessment {...props} />;
    case 'skill-profile':  return <SkillProfile {...props} />;
    case 'skill-gaps':     return <SkillGaps {...props} />;
    case 'career-engine':  return <CareerEngine {...props} />;
    case 'career-goals':   return <CareerGoals {...props} />;
    case 'learning':       return <PersonalizedLearning {...props} />;
    case 'jobs':           return <JobsInternships {...props} />;
    case 'internships':    return <MyInternships {...props} />;
    case 'apprenticeships':return <Apprenticeships {...props} />;
    case 'industry-projects': return <IndustryProjects {...props} />;
    case 'training':       return <TrainingWorkshops {...props} />;
    case 'mentorship':     return <Mentorship {...props} />;
    case 'ai-interview':   return <AIInterview {...props} />;
    case 'applications':   return <Applications {...props} />;
    default:               return <DashboardHome {...props} />;
  }
}

const PAGE_TO_PATH = {
  dashboard: 'dashboard',
  search: 'search',
  activity: 'activity',
  notifications: 'notifications',
  profile: 'profile',
  resume: 'resume',
  portfolio: 'portfolio',
  documents: 'documents',
  'skill-assessment': 'skill-assessment',
  'skill-profile': 'skill-profile',
  'skill-gaps': 'skill-gaps',
  'career-engine': 'career-engine',
  'career-goals': 'career-goals',
  learning: 'learning',
  jobs: 'jobs',
  internships: 'internships',
  apprenticeships: 'apprenticeships',
  'industry-projects': 'industry-projects',
  training: 'training',
  mentorship: 'mentorship',
  'ai-interview': 'ai-interview',
  applications: 'applications',
};

const PATH_TO_PAGE = Object.fromEntries(
  Object.entries(PAGE_TO_PATH).map(([page, path]) => [path, page])
);

export default function StudentDashboard({ theme, onToggleTheme }) {
  const { user, logout, refreshUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  // Sync tab state with /student/* URL
  useEffect(() => {
    const segment = location.pathname.replace(/^\/student\/?/, '').split('/')[0] || 'dashboard';
    const page = PATH_TO_PAGE[segment] || 'dashboard';
    setCurrentPage(page);
  }, [location.pathname]);

  useEffect(() => {
    refreshUser?.();
  }, [refreshUser]);

  const unreadCount = getUnreadCount('student');
  const initials = user?.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'ST';

  const handleLogout = () => {
    logout();
    navigate('/auth', { replace: true });
  };

  const handleNav = (id) => {
    const path = PAGE_TO_PATH[id] || 'dashboard';
    navigate(`/student/${path}`);
    setSidebarOpen(false);
    setUserMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-section-main flex">

      {/* ── Mobile Overlay ────────────────────────────────────── */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* ── Sidebar ───────────────────────────────────────────── */}
      <aside className={`
        fixed lg:sticky lg:top-0 inset-y-0 left-0 z-50
        w-64 h-screen flex flex-col flex-shrink-0
        bg-white dark:bg-[#0A0E1A] border-r border-slate-200 dark:border-white/8
        transform transition-transform duration-300 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        overflow-y-auto
      `}>
        {/* Logo */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-white/8 flex-shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="font-extrabold text-lg tracking-tight text-heading">
              Hire<span className="text-emerald-500">Me</span>
            </span>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-subtext hover:text-heading p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User Card */}
        <div className="px-4 py-3 border-b border-slate-200 dark:border-white/8 flex-shrink-0">
          <div className="flex items-center gap-3 p-2.5 rounded-xl bg-gradient-to-r from-emerald-500/8 to-teal-500/8 border border-emerald-500/12">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-500 flex items-center justify-center text-white font-bold text-xs flex-shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="font-bold text-heading text-sm truncate">{user?.name}</p>
              <p className="text-[11px] text-subtext truncate">{user?.college}</p>
            </div>
          </div>
        </div>

        {/* Nav Groups */}
        <nav className="flex-1 px-3 py-3 space-y-4">
          {NAV_GROUPS.map((group) => (
            <div key={group.label}>
              <p className="text-[10px] font-bold text-subtext uppercase tracking-widest mb-1.5 px-2">
                {group.label}
              </p>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const ItemIcon = item.icon;
                  const isActive = currentPage === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleNav(item.id)}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold transition-all group
                        ${isActive
                          ? item.highlight
                            ? 'bg-gradient-to-r from-emerald-600 to-teal-500 text-white shadow-lg shadow-emerald-500/20'
                            : 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/18'
                          : item.highlight
                            ? 'text-emerald-500 dark:text-emerald-400 hover:bg-emerald-500/8'
                            : 'text-subtext hover:text-heading hover:bg-slate-100 dark:hover:bg-white/5'
                        }`}
                    >
                      <ItemIcon className="w-4 h-4 flex-shrink-0" />
                      <span className="flex-1 text-left truncate">{item.label}</span>
                      {item.badge && unreadCount > 0 && (
                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${isActive ? 'bg-white/20 text-white' : 'bg-red-500 text-white'}`}>
                          {unreadCount}
                        </span>
                      )}
                      {item.highlight && !isActive && (
                        <ChevronRight className="w-3 h-3 opacity-60" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Logout */}
        <div className="p-3 border-t border-slate-200 dark:border-white/8 flex-shrink-0">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-red-500 hover:bg-red-500/10 transition-all"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* ── Main Content ──────────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0 max-h-screen overflow-hidden">

        {/* Top Header */}
        <header className="flex-shrink-0 flex items-center justify-between px-4 sm:px-6 py-3.5 bg-white/80 dark:bg-[#0B0F19]/80 backdrop-blur-xl border-b border-slate-200 dark:border-white/8 z-30">
          <div className="flex items-center gap-3">
            {/* Hamburger */}
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl text-subtext hover:text-heading hover:bg-slate-100 dark:hover:bg-white/5 transition-all"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Page title */}
            <div>
              <h1 className="text-base font-bold text-heading leading-tight">
                {PAGE_TITLES[currentPage] || 'Dashboard'}
              </h1>
              <div className="hidden sm:flex items-center gap-1.5 text-xs text-subtext">
                <span>HireMe</span>
                <ChevronRight className="w-3 h-3" />
                <span className="text-emerald-500 font-medium">{PAGE_TITLES[currentPage]}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Quick search */}
            <button
              onClick={() => handleNav('search')}
              className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-xl glass-panel border border-slate-200 dark:border-white/10 text-subtext hover:text-heading transition-all text-xs"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Search...</span>
            </button>

            {/* Theme */}
            {onToggleTheme && (
              <button onClick={onToggleTheme} className="p-2 rounded-xl glass-panel border border-slate-200 dark:border-white/10 transition-all">
                {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
              </button>
            )}

            {/* Notifications bell */}
            <button
              onClick={() => handleNav('notifications')}
              className="relative p-2 rounded-xl glass-panel border border-slate-200 dark:border-white/10 text-subtext hover:text-heading transition-all"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 rounded-full text-white text-[9px] font-bold flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* User menu */}
            <div className="relative">
              <button
                onClick={() => setUserMenuOpen(v => !v)}
                className="flex items-center gap-2 px-3 py-2 rounded-xl glass-panel border border-slate-200 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/5 transition-all"
              >
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-emerald-600 to-teal-500 flex items-center justify-center text-white font-bold text-xs">
                  {initials}
                </div>
                <span className="hidden sm:block text-sm font-semibold text-heading truncate max-w-[100px]">
                  {user?.name?.split(' ')[0]}
                </span>
                <ChevronDown className={`w-3.5 h-3.5 text-subtext transition-transform ${userMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 top-full mt-2 w-44 glass-panel border border-slate-200 dark:border-white/10 rounded-xl shadow-xl z-50 overflow-hidden">
                  <button
                    onClick={() => handleNav('profile')}
                    className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-subtext hover:text-heading hover:bg-slate-100 dark:hover:bg-white/5 transition-all"
                  >
                    <User className="w-4 h-4" /> My Profile
                  </button>
                  <button
                    onClick={() => handleNav('dashboard')}
                    className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-subtext hover:text-heading hover:bg-slate-100 dark:hover:bg-white/5 transition-all"
                  >
                    <Settings className="w-4 h-4" /> Settings
                  </button>
                  <div className="border-t border-slate-200 dark:border-white/10" />
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-500 hover:bg-red-500/10 transition-all"
                  >
                    <LogOut className="w-4 h-4" /> Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto bg-slate-50 dark:bg-[#080C16]">
          <div className="p-4 sm:p-6 max-w-[1600px] mx-auto w-full">
            <AnimatePresence mode="wait">
              <AnimatedPage key={currentPage}>
                {renderPage(currentPage, handleNav)}
              </AnimatedPage>
            </AnimatePresence>
          </div>
        </main>
      </div>
    </div>
  );
}
