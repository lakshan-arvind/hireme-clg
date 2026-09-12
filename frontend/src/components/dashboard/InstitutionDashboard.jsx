import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import AnimatedRouteOutlet from '../ui/AnimatedRouteOutlet';
import {
  LayoutDashboard, Users, BarChart3, TrendingDown, GraduationCap, Briefcase,
  Layers, FolderGit2, Target, UserCheck, TrendingUp, Handshake, FileText,
  Bell, LogOut, Sun, Moon, Sparkles, Menu, X, ChevronDown, Search, Landmark
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { INSTITUTION_NOTIFICATIONS } from '../../data/institutionMockData';
import { getInstitutionProfile } from '../../utils/institutionProfile';
import { PORTAL_SWITCH_OPTIONS } from '../../utils/portalSwitchRoles';

const NAV_ITEMS = [
  { path: '/institution/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/institution/students', label: 'Students', icon: Users },
  { path: '/institution/skills', label: 'Skill Analytics', icon: BarChart3 },
  { path: '/institution/skill-gaps', label: 'Skill Gaps', icon: TrendingDown },
  { path: '/institution/training', label: 'Training & Development', icon: GraduationCap },
  { path: '/institution/internships', label: 'Internships', icon: Briefcase },
  { path: '/institution/apprenticeships', label: 'Apprenticeships', icon: Layers },
  { path: '/institution/projects', label: 'Industry Projects', icon: FolderGit2 },
  { path: '/institution/placement-readiness', label: 'Placement Readiness', icon: Target },
  { path: '/institution/recruitment', label: 'Recruitment', icon: UserCheck },
  { path: '/institution/placements', label: 'Placements', icon: Target, highlight: true },
  { path: '/institution/industry-demand', label: 'Industry Skill Demand', icon: TrendingUp },
  { path: '/institution/collaborations', label: 'Collaborations', icon: Handshake },
  { path: '/institution/reports', label: 'Reports', icon: FileText },
  { path: '/institution/notifications', label: 'Notifications', icon: Bell },
];

const PAGE_TITLES = {
  '/institution/dashboard': 'Institution Dashboard',
  '/institution/students': 'Student Directory',
  '/institution/skills': 'Skill Analytics',
  '/institution/skill-gaps': 'Skill Gap Management',
  '/institution/training': 'Training & Development',
  '/institution/internships': 'Internship Monitoring',
  '/institution/apprenticeships': 'Apprenticeship Monitoring',
  '/institution/projects': 'Industry Project Monitoring',
  '/institution/placement-readiness': 'Placement Readiness',
  '/institution/recruitment': 'Recruitment Analytics',
  '/institution/placements': 'Student Placement Tracking',
  '/institution/industry-demand': 'Industry Skill Demand',
  '/institution/collaborations': 'Industry Collaborations',
  '/institution/reports': 'Institutional Reports',
  '/institution/notifications': 'Institution Notifications',
};

export default function InstitutionDashboard({ theme, onToggleTheme }) {
  const { user, logout, refreshUser, prepareRoleSwitch } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [roleMenuOpen, setRoleMenuOpen] = React.useState(false);

  React.useEffect(() => {
    refreshUser();
  }, [refreshUser]);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [showNotifications, setShowNotifications] = React.useState(false);

  const institutionProfile = React.useMemo(() => getInstitutionProfile(user), [user]);
  const unreadCount = INSTITUTION_NOTIFICATIONS.filter((n) => n.unread).length;

  const pageTitle = location.pathname.startsWith('/institution/students/')
    ? 'Student Profile'
    : PAGE_TITLES[location.pathname] || 'Institution Portal';

  const isActive = (path) => {
    if (path === '/institution/students') {
      return location.pathname.startsWith('/institution/students');
    }
    return location.pathname === path;
  };

  const handleLogout = () => {
    logout();
    navigate('/auth');
  };

  const handleRoleSwitch = (roleId) => {
    setRoleMenuOpen(false);
    prepareRoleSwitch();
    navigate(`/auth/login/${roleId}`);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/institution/students?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex transition-colors duration-300">
      {/* Sidebar Desktop */}
      <aside className="hidden lg:flex flex-col w-64 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0 sticky top-0 h-screen z-30">
        <div className="p-6 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-cyan-500 to-teal-600 flex items-center justify-center text-white shadow-lg shadow-cyan-500/25">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <span className="text-lg font-black tracking-tight text-slate-900 dark:text-white block leading-none">HireMe</span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400 mt-1 block">Institution Portal</span>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-1 custom-scrollbar">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  active
                    ? 'bg-cyan-600 text-white shadow-md shadow-cyan-600/20'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>

        <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center gap-3 p-2 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-500 to-teal-600 flex items-center justify-center text-white text-lg shadow-md">
              {institutionProfile.logo}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{institutionProfile.shortName}</p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">{user?.name}</p>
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

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-x-hidden">
        <header className="sticky top-0 z-20 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
          <div className="h-16 px-4 lg:px-8 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-2 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
              <div className="min-w-0">
                <h1 className="text-sm lg:text-lg font-bold text-slate-900 dark:text-white truncate">{pageTitle}</h1>
                <p className="text-[10px] text-cyan-600 dark:text-cyan-400 font-semibold hidden sm:block truncate">
                  <Landmark className="w-3 h-3 inline mr-1" />{institutionProfile.name}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 lg:gap-3 shrink-0">
              <form onSubmit={handleSearch} className="hidden md:block relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search students…"
                  className="w-40 lg:w-52 pl-9 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
                />
              </form>

              <button
                onClick={onToggleTheme}
                className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-600" />}
              </button>

              <div className="relative">
                <button
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="relative p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-cyan-500 animate-pulse" />
                  )}
                </button>
                {showNotifications && (
                  <div className="absolute right-0 mt-2 w-80 max-h-96 overflow-y-auto rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl p-3 z-50">
                    <div className="flex items-center justify-between mb-2 px-1">
                      <p className="text-xs font-bold text-slate-900 dark:text-white">Notifications</p>
                      <Link to="/institution/notifications" onClick={() => setShowNotifications(false)} className="text-[10px] text-cyan-600 font-semibold hover:underline">View all</Link>
                    </div>
                    {INSTITUTION_NOTIFICATIONS.slice(0, 5).map((n) => (
                      <div key={n.id} className={`p-3 rounded-xl mb-1 text-xs ${n.unread ? 'bg-cyan-50 dark:bg-cyan-950/30' : 'bg-slate-50 dark:bg-slate-800/50'}`}>
                        <p className="font-bold text-slate-900 dark:text-white">{n.title}</p>
                        <p className="text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">{n.message}</p>
                        <p className="text-[10px] text-slate-400 mt-1">{n.time}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="relative hidden sm:block">
                <button
                  onClick={() => setRoleMenuOpen(!roleMenuOpen)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-cyan-50 dark:bg-cyan-950/60 border border-cyan-200 dark:border-cyan-800/60 text-xs font-bold text-cyan-600 dark:text-cyan-400 hover:bg-cyan-100 dark:hover:bg-cyan-900/60 transition-all"
                >
                  <span className="hidden lg:inline">{user?.name?.split(' ')[0]}</span>
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>
                {roleMenuOpen && (
                  <div className="absolute right-0 mt-2 w-48 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl p-2 z-50">
                    <p className="px-3 py-1 text-[10px] font-extrabold uppercase text-slate-400">Switch Portal</p>
                    {PORTAL_SWITCH_OPTIONS.map((r) => (
                      <button
                        key={r.id}
                        onClick={() => handleRoleSwitch(r.id)}
                        className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                          r.id === 'institution' ? 'bg-cyan-600 text-white' : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        {r.label}
                      </button>
                    ))}
                    <button onClick={handleLogout} className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 mt-1">
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {mobileMenuOpen && (
            <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 p-4 space-y-1 max-h-96 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold ${
                      isActive(item.path) ? 'bg-cyan-600 text-white' : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <Icon className="w-4 h-4" /> {item.label}
                  </Link>
                );
              })}
            </div>
          )}
        </header>

        <main className="flex-1 p-4 lg:p-8">
          <AnimatedRouteOutlet />
        </main>
      </div>
    </div>
  );
}
