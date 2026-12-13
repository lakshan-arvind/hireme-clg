import React, { useState } from 'react';
import AnimatedTabPanel from '../ui/AnimatedTabPanel';
import BrandLogo from '../ui/BrandLogo';
import ThemeToggle from '../ui/ThemeToggle';
import SidebarNavItem from '../ui/SidebarNavItem';
import { useRouter } from 'next/navigation';
import {
  LayoutDashboard, Building2, Briefcase, Users, Sparkles, UserCheck,
  TrendingUp, LogOut, Menu, X, FileText,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import useCompanyHiring from '../../hooks/useCompanyHiring';
import NotificationBell from '../ui/NotificationBell';

// ── Pages ────────────────────────────────────────────────────────
import CompanyHome from './company/CompanyHome';
import OrganizationProfile from './company/OrganizationProfile';
import OpportunityManagement from './company/OpportunityManagement';
import PostedJobsDashboard from './company/PostedJobsDashboard';
import CandidateSearch from './company/CandidateSearch';
import AiCandidateRecommendation from './company/AiCandidateRecommendation';
import RecruitmentPipelineKanban from './company/RecruitmentPipelineKanban';
import IndustryAnalytics from './company/IndustryAnalytics';
import CandidateDetailModal from './company/CandidateDetailModal';
import { SOFT_UI } from '../../styles/designMode';

const GROUP_ACCENTS = ['blue', 'red', 'green', 'amber'];

const NAV_GROUPS = [
  {
    label: 'Overview',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'jobs-posted', label: 'Jobs Posted', icon: FileText, highlight: true },
    ],
  },
  {
    label: 'Organization',
    items: [
      { id: 'profile', label: 'Company Profile', icon: Building2 },
      { id: 'opportunities', label: 'Opportunity Management', icon: Briefcase },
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
      { id: 'analytics', label: 'Hiring Analytics', icon: TrendingUp },
    ],
  },
];

const PAGE_TITLES = {
  dashboard: 'Dashboard',
  'jobs-posted': 'Jobs Posted',
  profile: 'Company Profile',
  opportunities: 'Opportunity Management',
  candidates: 'Candidate Search',
  'ai-recommendations': 'AI Match Engine',
  pipeline: 'Recruitment Pipeline',
  analytics: 'Hiring Analytics',
};

export default function CompanyDashboard({ theme, onToggleTheme }) {
  const { user, logout } = useAuth();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedCandidateModal, setSelectedCandidateModal] = useState(null);

  const hiring = useCompanyHiring();
  const companyName = user?.organization || user?.name || '';
  const companyInitials = companyName.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?';

  const openTab = (id) => {
    setActiveTab(id);
    setMobileMenuOpen(false);
  };

  const handleLogout = () => {
    logout();
    router.push('/auth');
  };

  return (
    <div className={`${SOFT_UI} min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex transition-colors duration-300`}>
      {/* ── Mobile overlay ─────────────────────────────────────────── */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 bg-black/60 z-40 lg:hidden" onClick={() => setMobileMenuOpen(false)} />
      )}

      {/* ── Sidebar: fixed on desktop, slide-in drawer on phones and tablets ── */}
      <aside
        data-testid="employer-sidebar"
        className={`fixed lg:sticky inset-y-0 left-0 lg:top-0 z-50 lg:z-30 flex flex-col w-64 h-screen border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0 transform transition-transform duration-300 ease-in-out ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Brand Header */}
        <div className="p-5 lg:p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <BrandLogo subtitle="Employer portal" />
          <button onClick={() => setMobileMenuOpen(false)} aria-label="Close menu" className="lg:hidden p-1 text-slate-500 hover:text-slate-900 dark:hover:text-white">
            <X className="w-5 h-5" />
          </button>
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
                  onClick={() => openTab(item.id)}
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
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-base lg:text-lg font-bold text-slate-900 dark:text-white truncate">
              {PAGE_TITLES[activeTab] || 'Employer Portal'}
            </h1>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Theme Toggle */}
            <ThemeToggle theme={theme} onToggle={onToggleTheme} />

            {/* Notifications: opens a panel at the top right */}
            <NotificationBell testId="employer-notifications-bell" emptyText="No notifications yet. You'll be notified when candidates apply." />
          </div>
        </header>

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
            {activeTab === 'analytics' && <IndustryAnalytics hiring={hiring} setActiveTab={setActiveTab} />}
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
