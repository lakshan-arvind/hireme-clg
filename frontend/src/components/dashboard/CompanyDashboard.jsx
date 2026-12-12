import React, { useCallback, useEffect, useState } from 'react';
import AnimatedTabPanel from '../ui/AnimatedTabPanel';
import BrandLogo from '../ui/BrandLogo';
import ThemeToggle from '../ui/ThemeToggle';
import SidebarNavItem from '../ui/SidebarNavItem';
import { useRouter } from 'next/navigation';
import {
  LayoutDashboard, Building2, Briefcase, Users, Sparkles, UserCheck,
  Calendar, Award, TrendingUp, Bell, LogOut, Menu, X,
  ChevronDown, FileText
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import useCompanyHiring from '../../hooks/useCompanyHiring';
import { getNotifications } from '../../services/notificationService';

// ── Pages ────────────────────────────────────────────────────────
import CompanyHome from './company/CompanyHome';
import OrganizationProfile from './company/OrganizationProfile';
import OpportunityManagement from './company/OpportunityManagement';
import PostedJobsDashboard from './company/PostedJobsDashboard';
import CandidateSearch from './company/CandidateSearch';
import AiCandidateRecommendation from './company/AiCandidateRecommendation';
import RecruitmentPipelineKanban from './company/RecruitmentPipelineKanban';
import InterviewManagement from './company/InterviewManagement';
import PlacementTracker from './company/PlacementTracker';
import IndustryAnalytics from './company/IndustryAnalytics';
import CompanyNotifications from './company/CompanyNotifications';
import CandidateDetailModal from './company/CandidateDetailModal';
import { PORTAL_SWITCH_OPTIONS } from '../../utils/portalSwitchRoles';
import { SOFT_UI } from '../../styles/designMode';

const GROUP_ACCENTS = ['blue', 'red', 'green', 'amber'];

const NAV_GROUPS = [
  {
    label: 'Overview',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'jobs-posted', label: 'Jobs Posted', icon: FileText, highlight: true },
      { id: 'notifications', label: 'Notifications', icon: Bell, badge: true },
    ],
  },
  {
    label: 'Organization',
    items: [
      { id: 'profile', label: 'Company Profile', icon: Building2 },
      { id: 'opportunities', label: 'Opportunity Management', icon: Briefcase, highlight: true },
    ],
  },
  {
    label: 'Candidate Sourcing',
    items: [
      { id: 'candidates', label: 'Candidate Search', icon: Users },
      { id: 'ai-recommendations', label: 'AI Match Engine', icon: Sparkles },
    ],
  },
  {
    label: 'Hiring Operations',
    items: [
      { id: 'pipeline', label: 'Recruitment Pipeline', icon: UserCheck },
      { id: 'interviews', label: 'Interviews & Scheduling', icon: Calendar },
      { id: 'placements', label: 'Placements & Offers', icon: Award },
      { id: 'analytics', label: 'Hiring Analytics', icon: TrendingUp },
    ],
  },
];

const PAGE_TITLES = {
  dashboard: 'Dashboard',
  'jobs-posted': 'Jobs Posted',
  notifications: 'Notifications',
  profile: 'Company Profile',
  opportunities: 'Opportunity Management',
  candidates: 'Candidate Search',
  'ai-recommendations': 'AI Match Engine',
  pipeline: 'Recruitment Pipeline',
  interviews: 'Interviews',
  placements: 'Placements & Offers',
  analytics: 'Hiring Analytics',
};

export default function CompanyDashboard({ theme, onToggleTheme }) {
  const { user, logout, prepareRoleSwitch } = useAuth();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [selectedCandidateModal, setSelectedCandidateModal] = useState(null);

  const hiring = useCompanyHiring();
  const [unreadCount, setUnreadCount] = useState(0);
  const companyName = user?.organization || user?.name || '';
  const companyInitials = companyName.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?';

  // Unread badge from the notifications API, refreshed every minute.
  useEffect(() => {
    const load = () => getNotifications()
      .then((data) => setUnreadCount((data.notifications || []).filter((n) => n.unread).length))
      .catch(() => {});
    load();
    const timer = window.setInterval(load, 60000);
    return () => window.clearInterval(timer);
  }, []);
  const onUnreadChange = useCallback((n) => setUnreadCount(n), []);

  const handleRoleSwitch = (newRole) => {
    prepareRoleSwitch();
    setRoleMenuOpen(false);
    router.push(`/auth/login/${newRole}`);
  };

  const handleLogout = () => {
    logout();
    router.push('/auth');
  };

  return (
    <div className={`${SOFT_UI} min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex transition-colors duration-300`}>
      {/* ── Sidebar Desktop ────────────────────────────────────────── */}
      <aside className="hidden lg:flex flex-col w-64 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0 sticky top-0 h-screen z-30">
        {/* Brand Header */}
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <BrandLogo subtitle="Company portal" />
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6 custom-scrollbar">
          {NAV_GROUPS.map((group, idx) => (
            <div key={idx} className="space-y-1">
              <p className="px-3 text-[10px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                {group.label}
              </p>
              {group.items.map((item) => (
                <SidebarNavItem
                  key={item.id}
                  icon={item.icon}
                  label={item.label}
                  active={activeTab === item.id}
                  onClick={() => setActiveTab(item.id)}
                  badge={item.badge && unreadCount > 0 ? unreadCount : null}
                  highlight={item.highlight}
                  accent={item.accent || GROUP_ACCENTS[idx % GROUP_ACCENTS.length]}
                  layoutId="portal-nav-active"
                />
              ))}
            </div>
          ))}
        </div>

        {/* User Card & Logout */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center gap-3 p-2 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
            <div className="w-9 h-9 rounded-xl bg-gradient-brand flex items-center justify-center text-white font-bold text-xs shadow-md">
              {companyInitials}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{companyName}</p>
              {user?.industry && <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">{user.industry}</p>}
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </aside>

      {/* ── Main Content Area ────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0 overflow-x-hidden">
        {/* Top Navbar */}
        <header className="sticky top-0 z-20 h-16 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-3 sm:px-4 lg:px-8 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 sm:gap-4 min-w-0">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <h1 className="text-base lg:text-lg font-bold text-slate-900 dark:text-white truncate">
              {PAGE_TITLES[activeTab] || 'Company Portal'}
            </h1>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Theme Toggle */}
            <ThemeToggle theme={theme} onToggle={onToggleTheme} />

            {/* Notification Shortcut */}
            <button
              onClick={() => setActiveTab('notifications')}
              className="relative p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-sky-500 animate-pulse" />
              )}
            </button>

            {/* Role Switcher Menu */}
            <div className="relative">
              <button
                onClick={() => setRoleMenuOpen(!roleMenuOpen)}
                aria-label="Switch workspace role"
                className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded-xl bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800/60 text-xs font-bold text-sky-600 dark:text-sky-400 hover:bg-sky-100 dark:hover:bg-sky-900/60 transition-all"
              >
                <Building2 className="w-3.5 h-3.5 sm:hidden" />
                <span className="hidden sm:inline">Company / Industry</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>

              {roleMenuOpen && (
                <div className="absolute right-0 mt-2 w-48 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl p-2 z-50 animate-fadeIn">
                  <p className="px-3 py-1 text-[10px] font-extrabold uppercase text-slate-400">Switch Workspace Role</p>
                  {PORTAL_SWITCH_OPTIONS.map((r) => (
                    <button
                      key={r.id}
                      onClick={() => handleRoleSwitch(r.id)}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                        r.id === 'company'
                          ? 'bg-sky-600 text-white font-bold'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Mobile Menu Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-4 animate-fadeIn">
            {NAV_GROUPS.map((group, idx) => (
              <div key={idx} className="space-y-1">
                <p className="px-3 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                  {group.label}
                </p>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveTab(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold ${
                        activeTab === item.id ? 'keep-dark bg-slate-900 text-white dark:bg-white dark:text-slate-900' : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <Icon className="w-4 h-4" />
                        <span>{item.label}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        )}

        {/* Page Switcher */}
        <main className="flex-1 p-4 lg:p-8">
          <AnimatedTabPanel activeKey={activeTab}>
            {activeTab === 'dashboard' && (
              <CompanyHome
                hiring={hiring}
                setActiveTab={setActiveTab}
                setSelectedCandidate={setSelectedCandidateModal}
              />
            )}
            {activeTab === 'jobs-posted' && (
              <PostedJobsDashboard
                setActiveTab={setActiveTab}
                setSelectedCandidate={setSelectedCandidateModal}
              />
            )}
            {activeTab === 'profile' && <OrganizationProfile />}
            {activeTab === 'opportunities' && <OpportunityManagement />}
            {activeTab === 'candidates' && (
              <CandidateSearch hiring={hiring} setSelectedCandidate={setSelectedCandidateModal} setActiveTab={setActiveTab} />
            )}
            {activeTab === 'ai-recommendations' && (
              <AiCandidateRecommendation
                hiring={hiring}
                setSelectedCandidate={setSelectedCandidateModal}
                setActiveTab={setActiveTab}
              />
            )}
            {activeTab === 'pipeline' && (
              <RecruitmentPipelineKanban hiring={hiring} setSelectedCandidate={setSelectedCandidateModal} setActiveTab={setActiveTab} />
            )}
            {activeTab === 'interviews' && (
              <InterviewManagement hiring={hiring} setSelectedCandidate={setSelectedCandidateModal} setActiveTab={setActiveTab} />
            )}
            {activeTab === 'placements' && (
              <PlacementTracker hiring={hiring} setSelectedCandidate={setSelectedCandidateModal} setActiveTab={setActiveTab} />
            )}
            {activeTab === 'analytics' && <IndustryAnalytics hiring={hiring} setActiveTab={setActiveTab} />}
            {activeTab === 'notifications' && <CompanyNotifications onUnreadChange={onUnreadChange} />}
          </AnimatedTabPanel>
        </main>

        {/* Global Candidate Detail Modal overlay */}
        {selectedCandidateModal && (
          <CandidateDetailModal
            candidate={selectedCandidateModal}
            onClose={() => setSelectedCandidateModal(null)}
            onUpdateStage={async (id, newStage) => {
              try {
                await hiring.moveStage(id, newStage);
              } catch {
                return;
              }
              setSelectedCandidateModal((prev) => (prev ? { ...prev, stage: newStage } : null));
            }}
          />
        )}
      </div>
    </div>
  );
}
