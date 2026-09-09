import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Building2, Briefcase, Users, Sparkles, UserCheck,
  Calendar, Award, TrendingUp, Bell, LogOut, Sun, Moon, Menu, X,
  ChevronDown, FileText
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { COMPANY_PROFILE, COMPANY_NOTIFICATIONS } from '../../data/companyMockData';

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
import { updateApplicationStage } from '../../services/applicationService';
import { isMockMode } from '../../services/apiClient';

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
      { id: 'analytics', label: 'Industry Analytics', icon: TrendingUp },
    ],
  },
];

const PAGE_TITLES = {
  dashboard: 'Industry Dashboard',
  'jobs-posted': 'Jobs Posted & Applicant Tracking',
  notifications: 'Company Notifications',
  profile: 'Organization Profile Manager',
  opportunities: 'Opportunity Management & Posting',
  candidates: 'Talent Discovery & Candidate Search',
  'ai-recommendations': 'AI Recommended Candidate Rankings',
  pipeline: 'Kanban Recruitment Pipeline',
  interviews: 'Interview Management & Evaluation',
  placements: 'Placement & Offer Management',
  analytics: 'Industry Recruitment Analytics',
};

export default function CompanyDashboard({ theme, onToggleTheme }) {
  const { user, logout, prepareRoleSwitch } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [selectedCandidateModal, setSelectedCandidateModal] = useState(null);

  const unreadCount = COMPANY_NOTIFICATIONS.filter((n) => n.unread).length;

  const handleRoleSwitch = (newRole) => {
    prepareRoleSwitch();
    setRoleMenuOpen(false);
    navigate(`/auth/login/${newRole}`);
  };

  const handleLogout = () => {
    logout();
    navigate('/auth');
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex transition-colors duration-300">
      {/* ── Sidebar Desktop ────────────────────────────────────────── */}
      <aside className="hidden lg:flex flex-col w-64 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0 sticky top-0 h-screen z-30">
        {/* Brand Header */}
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/25">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <span className="text-lg font-black tracking-tight text-slate-900 dark:text-white block leading-none">
                HireMe
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mt-1 block">
                Company Portal
              </span>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6 custom-scrollbar">
          {NAV_GROUPS.map((group, idx) => (
            <div key={idx} className="space-y-1">
              <p className="px-3 text-[10px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                {group.label}
              </p>
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                      isActive
                        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </div>
                    {item.badge && unreadCount > 0 && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500 text-white">
                        {unreadCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        {/* User Card & Logout */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center gap-3 p-2 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-xs shadow-md">
              {COMPANY_PROFILE.logo}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{COMPANY_PROFILE.name}</p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">{COMPANY_PROFILE.industry}</p>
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
        <header className="sticky top-0 z-20 h-16 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 lg:px-8 flex items-center justify-between">
          <div className="flex items-center gap-4">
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
          <div className="flex items-center gap-3">
            {/* Theme Toggle */}
            <button
              onClick={onToggleTheme}
              className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title="Toggle Theme"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-600" />}
            </button>

            {/* Notification Shortcut */}
            <button
              onClick={() => setActiveTab('notifications')}
              className="relative p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
              )}
            </button>

            {/* Role Switcher Menu */}
            <div className="relative">
              <button
                onClick={() => setRoleMenuOpen(!roleMenuOpen)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800/60 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 transition-all"
              >
                <span>Company / Industry</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>

              {roleMenuOpen && (
                <div className="absolute right-0 mt-2 w-48 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl p-2 z-50 animate-fadeIn">
                  <p className="px-3 py-1 text-[10px] font-extrabold uppercase text-slate-400">Switch Workspace Role</p>
                  {[
                    { id: 'student', label: 'Student Portal' },
                    { id: 'academician', label: 'Academician Portal' },
                    { id: 'company', label: 'Company Portal' },
                    { id: 'institution', label: 'Institution Portal' },
                    { id: 'mentor', label: 'Mentor Portal' },
                  ].map((r) => (
                    <button
                      key={r.id}
                      onClick={() => handleRoleSwitch(r.id)}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                        r.id === 'company'
                          ? 'bg-indigo-600 text-white font-bold'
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
                        activeTab === item.id ? 'bg-indigo-600 text-white' : 'text-slate-600 dark:text-slate-400'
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
          {activeTab === 'dashboard' && (
            <CompanyHome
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
            <CandidateSearch setSelectedCandidate={setSelectedCandidateModal} />
          )}
          {activeTab === 'ai-recommendations' && (
            <AiCandidateRecommendation
              setSelectedCandidate={setSelectedCandidateModal}
              setActiveTab={setActiveTab}
            />
          )}
          {activeTab === 'pipeline' && (
            <RecruitmentPipelineKanban setSelectedCandidate={setSelectedCandidateModal} />
          )}
          {activeTab === 'interviews' && (
            <InterviewManagement setSelectedCandidate={setSelectedCandidateModal} />
          )}
          {activeTab === 'placements' && (
            <PlacementTracker setSelectedCandidate={setSelectedCandidateModal} />
          )}
          {activeTab === 'analytics' && <IndustryAnalytics />}
          {activeTab === 'notifications' && <CompanyNotifications />}
        </main>

        {/* Global Candidate Detail Modal overlay */}
        {selectedCandidateModal && (
          <CandidateDetailModal
            candidate={selectedCandidateModal}
            onClose={() => setSelectedCandidateModal(null)}
            onUpdateStage={async (id, newStage) => {
              if (!isMockMode()) {
                try {
                  await updateApplicationStage(id, newStage);
                } catch {
                  return;
                }
              }
              setSelectedCandidateModal((prev) => (prev ? { ...prev, stage: newStage } : null));
            }}
          />
        )}
      </div>
    </div>
  );
}
