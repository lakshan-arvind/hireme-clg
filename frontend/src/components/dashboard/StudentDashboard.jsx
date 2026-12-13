import React, { useState, useEffect, useCallback } from 'react';
import AnimatedTabPanel from '../ui/AnimatedTabPanel';
import BrandLogo from '../ui/BrandLogo';
import ThemeToggle from '../ui/ThemeToggle';
import SidebarNavItem from '../ui/SidebarNavItem';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard, User, FileText, Brain, BarChart3, Briefcase, ClipboardList,
  LogOut, Menu, X, ChevronDown, ChevronRight, Bell,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getNotifications } from '../../services/notificationService';
import CompanyNotifications from './company/CompanyNotifications';

// ── Pages ────────────────────────────────────────────────────────
import DashboardHome from './student/DashboardHome';
import MyProfile from './student/MyProfile';
import Resume from './student/Resume';
import SkillAssessment from './student/SkillAssessment';
import SkillProfile from './student/SkillProfile';
import JobsInternships from './student/JobsInternships';
import TrackApplications from './student/TrackApplications';
import { SOFT_UI } from '../../styles/designMode';

// ── Nav Config ────────────────────────────────────────────────────
const NAV_GROUPS = [
  {
    label: 'Overview',
    accent: 'blue',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'profile', label: 'My Profile', icon: User },
      { id: 'resume', label: 'Resume', icon: FileText },
    ],
  },
  {
    label: 'Skills',
    accent: 'green',
    items: [
      { id: 'skill-assessment', label: 'Skill Analyser', icon: Brain },
      { id: 'skill-profile', label: 'Skill Profile', icon: BarChart3 },
    ],
  },
  {
    label: 'Opportunities',
    accent: 'amber',
    items: [
      { id: 'jobs', label: 'Jobs & Internships', icon: Briefcase },
      { id: 'applications', label: 'Track Applications', icon: ClipboardList },
    ],
  },
];

const PAGE_TITLES = {
  dashboard: 'Dashboard',
  profile: 'My Profile',
  resume: 'Resume',
  'skill-assessment': 'Skill Analyser',
  'skill-profile': 'Skill Profile',
  jobs: 'Jobs & Internships',
  applications: 'Track Applications',
  notifications: 'Notifications',
};

function renderPage(currentPage, handleNav, onUnreadChange) {
  const props = { setCurrentPage: handleNav };
  switch (currentPage) {
    case 'notifications':
      return (
        <CompanyNotifications
          onUnreadChange={onUnreadChange}
          subtitle="Application updates, assessment results and changes to postings you applied to"
          emptyText="No notifications yet. You'll hear here when a company updates your application."
        />
      );
    case 'profile':          return <MyProfile {...props} />;
    case 'resume':           return <Resume {...props} />;
    case 'skill-assessment': return <SkillAssessment {...props} />;
    case 'skill-profile':    return <SkillProfile {...props} />;
    case 'jobs':             return <JobsInternships {...props} />;
    case 'applications':     return <TrackApplications {...props} />;
    default:                 return <DashboardHome {...props} />;
  }
}

// Page id === URL segment (/student/<id>); anything else falls back to the dashboard.
const PAGE_TO_PATH = Object.fromEntries(Object.keys(PAGE_TITLES).map((id) => [id, id]));

const PATH_TO_PAGE = Object.fromEntries(
  Object.entries(PAGE_TO_PATH).map(([page, path]) => [path, page])
);

export default function StudentDashboard({ theme, onToggleTheme }) {
  const { user, logout, refreshUser } = useAuth();
  const router = useRouter();
  const pathname = usePathname() || '/student/dashboard';
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  // Unread count for the header bell, refreshed every 30s and when the window regains focus.
  useEffect(() => {
    const load = () => getNotifications()
      .then((data) => setUnreadCount((data.notifications || []).filter((n) => n.unread).length))
      .catch(() => {});
    load();
    const timer = window.setInterval(() => { if (document.visibilityState === 'visible') load(); }, 30000);
    window.addEventListener('focus', load);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', load);
    };
  }, []);
  const onUnreadChange = useCallback((n) => setUnreadCount(n), []);

  // Sync tab state with /student/* URL (links, reloads, and Back / Forward between in-place switches).
  useEffect(() => {
    const pageFromPath = (path) => PATH_TO_PAGE[path.replace(/^\/student\/?/, '').split('/')[0] || 'dashboard'] || 'dashboard';
    setCurrentPage(pageFromPath(pathname));
    const onPop = () => setCurrentPage(pageFromPath(window.location.pathname));
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [pathname]);

  useEffect(() => {
    refreshUser?.();
  }, [refreshUser]);

  const initials = user?.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || '?';

  const handleLogout = () => {
    logout();
    router.replace('/auth');
  };

  // Switch pages in place (as the employer portal does) so the shell stays mounted and the page
  // cross-fades; the URL still changes and Back/Forward work (Next.js syncs usePathname with pushState).
  const handleNav = (id) => {
    const path = PAGE_TO_PATH[id] || 'dashboard';
    setCurrentPage(PATH_TO_PAGE[path] || 'dashboard');
    if (window.location.pathname !== `/student/${path}`) window.history.pushState(null, '', `/student/${path}`);
    setSidebarOpen(false);
    setUserMenuOpen(false);
    document.querySelector('[data-student-main]')?.scrollTo({ top: 0 });
  };

  return (
    <div className={`${SOFT_UI} min-h-screen bg-section-main flex`}>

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
          <BrandLogo size="sm" subtitle="Student portal" />
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-subtext hover:text-heading p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User Card */}
        <div className="px-4 py-3 border-b border-slate-200 dark:border-white/8 flex-shrink-0">
          <div className="flex items-center gap-3 p-2.5 rounded-xl bg-gradient-brand-soft border border-slate-200 dark:border-white/10">
            <div className="w-9 h-9 rounded-xl bg-gradient-brand flex items-center justify-center text-white font-bold text-xs flex-shrink-0 shadow">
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
                {group.items.map((item) => (
                  <SidebarNavItem
                    key={item.id}
                    icon={item.icon}
                    label={item.label}
                    active={currentPage === item.id}
                    onClick={() => handleNav(item.id)}
                    accent={item.accent || group.accent}
                    layoutId="student-nav-active"
                  />
                ))}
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
                <span className="text-accent-blue font-medium">{PAGE_TITLES[currentPage]}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Notifications */}
            <button
              type="button"
              onClick={() => handleNav('notifications')}
              aria-label={unreadCount > 0 ? `Notifications (${unreadCount} unread)` : 'Notifications'}
              title="Notifications"
              data-testid="student-notifications-bell"
              className={`relative p-2 rounded-xl border transition-all ${currentPage === 'notifications'
                ? 'border-blue-500 bg-blue-500/10 text-blue-600'
                : 'border-slate-200 dark:border-white/10 text-subtext hover:text-heading hover:bg-slate-100 dark:hover:bg-white/5'}`}
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </button>

            {/* Theme */}
            {onToggleTheme && (
              <ThemeToggle theme={theme} onToggle={onToggleTheme} className="!p-2" />
            )}

            {/* User menu */}
            <div className="relative">
              <button
                onClick={() => setUserMenuOpen(v => !v)}
                className="flex items-center gap-2 px-3 py-2 rounded-xl glass-panel border border-slate-200 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/5 transition-all"
              >
                <div className="w-7 h-7 rounded-lg bg-gradient-brand flex items-center justify-center text-white font-bold text-xs">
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
        <main data-student-main className="flex-1 overflow-y-auto bg-slate-50 dark:bg-[#080C16]">
          <div className="p-4 sm:p-6 lg:p-8 max-w-[1600px] mx-auto w-full">
            <AnimatedTabPanel activeKey={currentPage}>
              {renderPage(currentPage, handleNav, onUnreadChange)}
            </AnimatedTabPanel>
          </div>
        </main>
      </div>
    </div>
  );
}
