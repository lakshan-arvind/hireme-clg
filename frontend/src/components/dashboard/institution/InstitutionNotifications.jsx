import React, { useState, useEffect } from 'react';
import { Bell, CheckCircle2, Trash2 } from 'lucide-react';
import { INSTITUTION_NOTIFICATIONS as INITIAL_NOTIFS } from '../../../data/institutionMockData';
import { getNotifications, markAllNotificationsRead, markNotificationRead } from '../../../services/notificationService';
import { isMockMode } from '../../../services/apiClient';
import { PageHeader, LoadingState, useSimulatedLoad } from './InstitutionUI';

export default function InstitutionNotifications() {
  const { loading: simLoading } = useSimulatedLoad();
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
          type: n.category,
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

  const deleteNotif = (id) => setNotifications((prev) => prev.filter((n) => n.id !== id));

  const handleRead = async (id) => {
    if (!isMockMode()) await markNotificationRead(id);
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, unread: false } : n)));
  };

  const filtered = notifications.filter((n) => {
    if (filter === 'All') return true;
    if (filter === 'Unread') return n.unread;
    return n.type === filter;
  });

  if (simLoading || loading) return <LoadingState message="Loading notifications…" />;

  return (
    <div className="space-y-6 animate-fadeIn max-w-4xl mx-auto">
      <PageHeader
        title="Institution Notifications"
        subtitle="Student application updates, eligible candidates, and recruitment alerts"
        icon={Bell}
        actions={
          <button onClick={markAllRead} className="px-4 py-2 rounded-xl bg-cyan-50 dark:bg-cyan-950/60 text-cyan-600 text-xs font-bold hover:bg-cyan-100 transition-colors flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" /> Mark All Read
          </button>
        }
      />

      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-2 pb-2">
        {['All', 'Unread', 'Recruitment'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3.5 py-1.5 rounded-xl font-semibold text-xs transition-all ${
              filter === f ? 'bg-cyan-600 text-white shadow-md' : 'bg-slate-100 dark:bg-slate-800 text-slate-600'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <p className="text-center text-sm text-slate-500 py-10">No notifications yet.</p>
        ) : filtered.map((note) => (
          <div
            key={note.id}
            onClick={() => handleRead(note.id)}
            className={`p-5 rounded-2xl border transition-all cursor-pointer flex items-start justify-between gap-4 ${
              note.unread
                ? 'bg-cyan-50/50 dark:bg-cyan-950/20 border-cyan-200 dark:border-cyan-800/60'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
            }`}
          >
            <div className="flex items-start gap-3">
              <span className={`p-2.5 rounded-xl text-white ${note.unread ? 'bg-cyan-600' : 'bg-slate-400'}`}>
                <Bell className="w-4 h-4" />
              </span>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">{note.title}</h3>
                <p className="text-xs text-slate-500 mt-1">{note.message}</p>
                <p className="text-[10px] text-slate-400 mt-2">{note.time}</p>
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
