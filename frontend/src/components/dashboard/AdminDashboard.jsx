import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import AnimatedRouteOutlet from '../ui/AnimatedRouteOutlet';
import {
  LayoutDashboard, Users, Shield, Landmark, Building2, Brain, GitBranch,
  ClipboardCheck, HelpCircle, Briefcase, FileText, BadgeCheck, ScrollText,
  BarChart3, Bell, LogOut, Sun, Moon, Sparkles, Menu, X, ChevronDown, TrendingUp
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getAdminUnreadCount } from '../../services/adminService';

const NAV_GROUPS = [
  {
    label: 'Overview',
    items: [
      { path: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { path: '/admin/notifications', label: 'Notifications', icon: Bell, badge: true },
    ],
  },
  {
    label: 'Users & Access',
    items: [
      { path: '/admin/users', label: 'User Management', icon: Users },
      { path: '/admin/roles', label: 'Roles & Permissions', icon: Shield },
    ],
  },
  {
    label: 'Organizations',
    items: [
      { path: '/admin/institutions', label: 'Institutions', icon: Landmark },
      { path: '/admin/industries', label: 'Industries', icon: Building2 },
    ],
  },
  {
    label: 'Skills & Assessments',
    items: [
      { path: '/admin/skills', label: 'Skill Management', icon: Brain },
      { path: '/admin/skill-taxonomy', label: 'Skill Taxonomy', icon: GitBranch },
      { path: '/admin/assessments', label: 'Assessments', icon: ClipboardCheck },
      { path: '/admin/questions', label: 'Questions', icon: HelpCircle },
    ],
  },
  {
    label: 'Content & Moderation',
    items: [
      { path: '/admin/opportunities', label: 'Opportunities', icon: Briefcase },
      { path: '/admin/content', label: 'Content', icon: FileText },
      { path: '/admin/verifications', label: 'Verifications', icon: BadgeCheck },
    ],
  },
  {
    label: 'System',
    items: [
      { path: '/admin/audit', label: 'Audit Log', icon: ScrollText },
      { path: '/admin/reports', label: 'Reports', icon: BarChart3 },
      { path: '/admin/ecosystem-analytics', label: 'Ecosystem Analytics', icon: TrendingUp },
    ],
  },
];

const PAGE_TITLES = {
  '/admin/dashboard': 'Admin Dashboard',
  '/admin/users': 'User Management',
  '/admin/roles': 'Roles & Permissions',
  '/admin/institutions': 'Institution Management',
  '/admin/industries': 'Industry Management',
  '/admin/skills': 'Skill Management',
  '/admin/skill-taxonomy': 'Skill Taxonomy',
  '/admin/assessments': 'Assessment Management',
  '/admin/questions': 'Question Management',
  '/admin/opportunities': 'Opportunity Moderation',
  '/admin/content': 'Content Management',
  '/admin/verifications': 'Verification Management',
  '/admin/audit': 'Audit Log',
  '/admin/reports': 'Platform Reports',
  '/admin/ecosystem-analytics': 'Ecosystem Analytics',
  '/admin/notifications': 'Admin Notifications',
};

export default function AdminDashboard({ theme, onToggleTheme }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [userMenuOpen, setUserMenuOpen] = React.useState(false);

  const unreadCount = getAdminUnreadCount();
  const pageTitle = PAGE_TITLES[location.pathname] || 'Admin Portal';
  const initials = user?.name?.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase() || 'AD';

  const isActive = (path) => location.pathname === path;

  const handleLogout = () => {
    logout();
    navigate('/auth');
  };

  const SidebarContent = () => (
    <>
      <div className="p-5 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-rose-500 to-orange-600 flex items-center justify-center text-white shadow-lg shadow-rose-500/25">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <span className="text-lg font-black tracking-tight text-slate-900 dark:text-white block leading-none">HireMe</span>
            <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400 mt-1 block">Platform Admin</span>
          </div>
        </div>
      </div>

      <div className="p-3 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3 p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/15">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-rose-500 to-orange-600 flex items-center justify-center text-white font-bold text-xs">{initials}</div>
          <div className="min-w-0">
            <p className="font-bold text-slate-900 dark:text-white text-sm truncate">{user?.name}</p>
            <p className="text-[10px] text-slate-500 truncate">Platform Administrator</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-4 custom-scrollbar">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 px-2">{group.label}</p>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.path);
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                      active
                        ? 'bg-rose-600 text-white shadow-md shadow-rose-600/20'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="flex-1">{item.label}</span>
                    {item.badge && unreadCount > 0 && (
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${active ? 'bg-white/20 text-white' : 'bg-rose-500 text-white'}`}>{unreadCount}</span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-3 border-t border-slate-200 dark:border-slate-800">
        <button onClick={handleLogout} className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-500 hover:bg-rose-500/10 transition-all">
          <LogOut className="w-4 h-4" /> Sign Out
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex">
      {mobileMenuOpen && <div className="fixed inset-0 bg-black/60 z-40 lg:hidden" onClick={() => setMobileMenuOpen(false)} />}

      <aside className={`fixed lg:sticky lg:top-0 inset-y-0 left-0 z-50 w-64 h-screen flex flex-col bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 transform transition-transform duration-300 ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <SidebarContent />
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between px-4 sm:px-6 py-3.5 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <button onClick={() => setMobileMenuOpen(true)} className="lg:hidden p-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-base font-bold text-slate-900 dark:text-white">{pageTitle}</h1>
              <p className="hidden sm:block text-xs text-slate-500">HireMe Platform Administration</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {onToggleTheme && (
              <button onClick={onToggleTheme} className="p-2 rounded-xl border border-slate-200 dark:border-slate-700">
                {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-600" />}
              </button>
            )}
            <Link to="/admin/notifications" className="relative p-2 rounded-xl border border-slate-200 dark:border-slate-700">
              <Bell className="w-4 h-4 text-slate-500" />
              {unreadCount > 0 && <span className="absolute top-1 right-1 w-4 h-4 bg-rose-500 rounded-full text-white text-[9px] font-bold flex items-center justify-center">{unreadCount}</span>}
            </Link>
            <div className="relative">
              <button onClick={() => setUserMenuOpen(!userMenuOpen)} className="flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-rose-500 to-orange-600 flex items-center justify-center text-white font-bold text-xs">{initials}</div>
                <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${userMenuOpen ? 'rotate-180' : ''}`} />
              </button>
              {userMenuOpen && (
                <div className="absolute right-0 top-full mt-2 w-44 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl z-50 overflow-hidden">
                  <button onClick={handleLogout} className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-rose-500 hover:bg-rose-500/10">
                    <LogOut className="w-4 h-4" /> Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <AnimatedRouteOutlet />
        </main>
      </div>
    </div>
  );
}
