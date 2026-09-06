import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, GraduationCap, Briefcase, BookOpen, Handshake,
  Users, Mic, Calendar, Bell, LogOut, Sun, Moon, Sparkles, Menu, X,
  ChevronDown, Settings, ChevronRight, UserCheck
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { FACULTY, FACULTY_NOTIFICATIONS } from '../../data/academicianMockData';

// ── Pages ────────────────────────────────────────────────────────
import AcademicianHome from './academician/AcademicianHome';
import FacultyProfileManager from './academician/FacultyProfileManager';
import FacultyOpportunities from './academician/FacultyOpportunities';
import ResearchConsultancy from './academician/ResearchConsultancy';
import IndustryCollaboration from './academician/IndustryCollaboration';
import FacultyMentorship from './academician/FacultyMentorship';
import GuestLectures from './academician/GuestLectures';
import TrainingFDP from './academician/TrainingFDP';
import FacultyNotifications from './academician/FacultyNotifications';

// ── Sidebar Groups ───────────────────────────────────────────────
const NAV_GROUPS = [
  {
    label: 'Overview',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'notifications', label: 'Notifications', icon: Bell, badge: true },
    ],
  },
  {
    label: 'Academic Identity',
    items: [
      { id: 'profile', label: 'Faculty Profile', icon: GraduationCap },
    ],
  },
  {
    label: 'Opportunities & Research',
    items: [
      { id: 'opportunities', label: 'Faculty Opportunities', icon: Briefcase, highlight: true },
      { id: 'research', label: 'Research & Consultancy', icon: BookOpen },
      { id: 'collaboration', label: 'Industry Collaboration', icon: Handshake },
    ],
  },
  {
    label: 'Academic Engagement',
    items: [
      { id: 'mentorship', label: 'Faculty Mentorship', icon: Users },
      { id: 'guest-lectures', label: 'Guest Lectures', icon: Mic },
      { id: 'training', label: 'Training & FDP', icon: Calendar },
    ],
  },
];

const PAGE_TITLES = {
  dashboard: 'Academician Dashboard',
  notifications: 'Faculty Notifications',
  profile: 'Faculty Profile Manager',
  opportunities: 'Faculty Opportunities & FDP Catalog',
  research: 'Research & Consultancy Hub',
  collaboration: 'Academia-Industry Collaboration',
  mentorship: 'Faculty Mentorship Hub',
  'guest-lectures': 'Guest Lectures & Keynotes',
  training: 'Training & FDP Programs',
};

export default function AcademicianDashboard({ theme, onToggleTheme }) {
  const { user, logout, prepareRoleSwitch } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);

  const unreadCount = FACULTY_NOTIFICATIONS.filter((n) => n.unread).length;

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
                Faculty Portal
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
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center text-white font-bold text-xs shadow-md">
              {FACULTY.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{FACULTY.name}</p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">{FACULTY.institution}</p>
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
              {PAGE_TITLES[activeTab] || 'Academician Portal'}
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

            {/* Notification Bell Shortcut */}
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
                <span>Academician</span>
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
                        r.id === 'academician'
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

        {/* View Switcher Container */}
        <main className="flex-1 p-4 lg:p-8">
          {activeTab === 'dashboard' && <AcademicianHome setActiveTab={setActiveTab} />}
          {activeTab === 'profile' && <FacultyProfileManager />}
          {activeTab === 'opportunities' && <FacultyOpportunities />}
          {activeTab === 'research' && <ResearchConsultancy />}
          {activeTab === 'collaboration' && <IndustryCollaboration />}
          {activeTab === 'mentorship' && <FacultyMentorship />}
          {activeTab === 'guest-lectures' && <GuestLectures />}
          {activeTab === 'training' && <TrainingFDP />}
          {activeTab === 'notifications' && <FacultyNotifications />}
        </main>
      </div>
    </div>
  );
}
