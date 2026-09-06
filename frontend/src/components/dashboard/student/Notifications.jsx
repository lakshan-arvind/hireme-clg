import React, { useState, useMemo } from 'react';
import {
  Bell, CheckCheck, Briefcase, MessageSquare, Award, BookOpen,
  Users, Clock, Trash2, Filter, X, GraduationCap, Shield
} from 'lucide-react';
import {
  getNotifications, markNotificationRead, markAllNotificationsRead,
  deleteNotification, NOTIFICATION_CATEGORIES
} from '../../../services/activityService';

const CATEGORY_ICONS = {
  Applications: Briefcase, Interviews: MessageSquare, Jobs: Briefcase,
  Internships: GraduationCap, Projects: Award, Learning: BookOpen,
  Training: BookOpen, Mentorship: Users, Recruitment: Briefcase,
  Verification: Shield, System: Bell,
};

const CATEGORY_COLORS = {
  Applications: 'text-blue-500 bg-blue-500/10',
  Interviews: 'text-purple-500 bg-purple-500/10',
  Jobs: 'text-cyan-500 bg-cyan-500/10',
  Internships: 'text-teal-500 bg-teal-500/10',
  Projects: 'text-violet-500 bg-violet-500/10',
  Learning: 'text-emerald-500 bg-emerald-500/10',
  Training: 'text-amber-500 bg-amber-500/10',
  Mentorship: 'text-pink-500 bg-pink-500/10',
  Recruitment: 'text-indigo-500 bg-indigo-500/10',
  Verification: 'text-green-500 bg-green-500/10',
  System: 'text-slate-500 bg-slate-500/10',
};

export default function NotificationsPage() {
  const [notes, setNotes] = useState(() => getNotifications('student'));
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [showUnreadOnly, setShowUnreadOnly] = useState(false);

  const filtered = useMemo(() => {
    let list = notes;
    if (categoryFilter !== 'All') list = list.filter((n) => n.category === categoryFilter);
    if (showUnreadOnly) list = list.filter((n) => !n.read);
    return list;
  }, [notes, categoryFilter, showUnreadOnly]);

  const unread = notes.filter((n) => !n.read);

  const handleMarkRead = (id) => {
    setNotes(markNotificationRead(id, 'student'));
  };

  const handleMarkAllRead = () => {
    setNotes(markAllNotificationsRead('student'));
  };

  const handleDelete = (id, e) => {
    e.stopPropagation();
    setNotes(deleteNotification(id, 'student'));
  };

  const today = filtered.slice(0, 4);
  const earlier = filtered.slice(4);

  const Group = ({ title, items }) => items.length === 0 ? null : (
    <div>
      <p className="text-xs font-bold text-subtext uppercase tracking-wider mb-3">{title}</p>
      <div className="space-y-2">
        {items.map((n) => {
          const Icon = CATEGORY_ICONS[n.category] || Bell;
          const colorClass = CATEGORY_COLORS[n.category] || 'text-slate-500 bg-slate-500/10';
          return (
            <div
              key={n.id}
              onClick={() => !n.read && handleMarkRead(n.id)}
              className={`flex items-start gap-4 p-4 rounded-2xl border cursor-pointer transition-all group ${
                !n.read
                  ? 'border-blue-500/20 bg-blue-500/5 hover:bg-blue-500/8'
                  : 'border-slate-200 dark:border-white/8 glass-panel hover:bg-slate-50 dark:hover:bg-white/5'
              }`}
            >
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${colorClass}`}>
                <Icon className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className={`text-sm font-bold ${!n.read ? 'text-heading' : 'text-subtext'}`}>{n.title}</p>
                    <span className="text-[10px] font-bold text-blue-500/70">{n.category}</span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {!n.read && <div className="w-2 h-2 rounded-full bg-blue-500" />}
                    <button
                      onClick={(e) => handleDelete(n.id, e)}
                      className="p-1 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-red-500/10 text-subtext hover:text-red-500 transition-all"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <p className="text-xs text-subtext mt-0.5 leading-relaxed">{n.message}</p>
                <div className="flex items-center gap-1 mt-2">
                  <Clock className="w-3 h-3 text-subtext" />
                  <span className="text-[10px] text-subtext">{n.timestamp}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-heading">Notification Center</h2>
          <p className="text-subtext text-sm">{unread.length} unread of {notes.length} total</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowUnreadOnly(!showUnreadOnly)}
            className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold border transition-all ${showUnreadOnly ? 'bg-blue-600 text-white border-blue-600' : 'glass-panel border-slate-200 dark:border-white/10 text-subtext'}`}
          >
            <Filter className="w-3.5 h-3.5" /> Unread
          </button>
          {unread.length > 0 && (
            <button onClick={handleMarkAllRead} className="flex items-center gap-2 px-3 py-2 rounded-xl glass-panel border border-slate-200 dark:border-white/10 text-xs font-bold text-subtext hover:text-heading transition-all">
              <CheckCheck className="w-3.5 h-3.5" /> Mark all read
            </button>
          )}
        </div>
      </div>

      {/* Category filters */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 custom-scrollbar">
        <button
          onClick={() => setCategoryFilter('All')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${categoryFilter === 'All' ? 'bg-blue-600 text-white' : 'glass-panel border border-slate-200 dark:border-white/10 text-subtext'}`}
        >
          All
        </button>
        {NOTIFICATION_CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategoryFilter(cat)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${categoryFilter === cat ? 'bg-blue-600 text-white' : 'glass-panel border border-slate-200 dark:border-white/10 text-subtext'}`}
          >
            {cat}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16 text-subtext">
          <Bell className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p className="text-sm font-semibold">No notifications</p>
          {categoryFilter !== 'All' && (
            <button onClick={() => setCategoryFilter('All')} className="text-xs text-blue-500 mt-2 hover:underline flex items-center gap-1 mx-auto">
              <X className="w-3 h-3" /> Clear filter
            </button>
          )}
        </div>
      ) : (
        <>
          <Group title="Recent" items={today} />
          {earlier.length > 0 && <Group title="Earlier" items={earlier} />}
        </>
      )}
    </div>
  );
}
