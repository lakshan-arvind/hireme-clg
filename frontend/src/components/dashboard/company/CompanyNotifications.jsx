import React, { useState, useEffect } from 'react';
import {
  Bell, Sparkles, CheckCircle2, Clock, Trash2, Filter
} from 'lucide-react';
import { COMPANY_NOTIFICATIONS as INITIAL_NOTIFS } from '../../../data/companyMockData';
import { getNotifications, markNotificationRead, markAllNotificationsRead } from '../../../services/notificationService';
import { isMockMode } from '../../../services/apiClient';

export default function CompanyNotifications() {
  const [notifications, setNotifications] = useState(isMockMode() ? INITIAL_NOTIFS : []);
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(!isMockMode());

  useEffect(() => {
    if (isMockMode()) return;
    (async () => {
      try {
        const data = await getNotifications();
        setNotifications((data.notifications || []).map((n) => ({
          id: n.id,
          title: n.title,
          message: n.message,
          time: n.created_at ? new Date(n.created_at).toLocaleString() : 'Just now',
          unread: n.unread,
          category: n.category,
          metadata: n.metadata,
        })));
      } catch {
        setNotifications([]);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const markAllRead = async () => {
    if (!isMockMode()) await markAllNotificationsRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  const deleteNotif = (id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const handleRead = async (id) => {
    if (!isMockMode()) await markNotificationRead(id);
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, unread: false } : n)));
  };

  const filtered = notifications.filter((n) => {
    if (filter === 'All') return true;
    if (filter === 'Unread') return n.unread;
    return true;
  });

  if (loading) {
    return <div className="p-20 text-center text-sm text-slate-500">Loading notifications...</div>;
  }

  return (
    <div className="space-y-8 animate-fadeIn max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Bell className="w-7 h-7 text-indigo-500" /> Company Recruitment Notifications
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Eligible candidates, AI assessment reports, and application updates
          </p>
        </div>

        <button
          onClick={markAllRead}
          className="px-4 py-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 text-xs font-bold hover:bg-indigo-100 transition-colors flex items-center gap-1.5 self-start sm:self-auto"
        >
          <CheckCircle2 className="w-4 h-4" /> Mark All as Read
        </button>
      </div>

      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-2 pb-2">
        {['All', 'Unread'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3.5 py-1.5 rounded-xl font-semibold text-xs transition-all ${
              filter === f
                ? 'bg-indigo-600 text-white shadow-md'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <p className="text-center text-sm text-slate-500 py-10">No notifications yet. You'll be notified when eligible candidates apply.</p>
        ) : filtered.map((note) => (
          <div
            key={note.id}
            onClick={() => handleRead(note.id)}
            className={`p-5 rounded-2xl border transition-all flex items-start justify-between gap-4 cursor-pointer ${
              note.unread
                ? 'bg-indigo-50/50 dark:bg-indigo-950/20 border-indigo-200 dark:border-indigo-800/60'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
            }`}
          >
            <div className="flex items-start gap-3.5">
              <span className={`p-2.5 rounded-xl text-white shadow-sm shrink-0 ${
                note.unread ? 'bg-indigo-600' : 'bg-slate-400 dark:bg-slate-700'
              }`}>
                <Bell className="w-4 h-4" />
              </span>

              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">{note.title}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{note.message}</p>
                {note.metadata?.score && (
                  <p className="text-[10px] text-emerald-600 font-bold mt-1">AI Score: {note.metadata.score}%</p>
                )}
                <p className="text-[10px] text-slate-400 mt-2 flex items-center gap-1">
                  <Clock className="w-3 h-3" /> {note.time}
                </p>
              </div>
            </div>

            <button onClick={(e) => { e.stopPropagation(); deleteNotif(note.id); }} className="text-slate-400 hover:text-rose-500">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
