import React, { useState } from 'react';
import { Bell, CheckCircle2, Trash2 } from 'lucide-react';
import { INSTITUTION_NOTIFICATIONS as INITIAL_NOTIFS } from '../../../data/institutionMockData';
import { PageHeader, LoadingState, useSimulatedLoad } from './InstitutionUI';

export default function InstitutionNotifications() {
  const { loading } = useSimulatedLoad();
  const [notifications, setNotifications] = useState(INITIAL_NOTIFS);
  const [filter, setFilter] = useState('All');

  const markAllRead = () => setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  const deleteNotif = (id) => setNotifications((prev) => prev.filter((n) => n.id !== id));

  const filtered = notifications.filter((n) => {
    if (filter === 'All') return true;
    if (filter === 'Unread') return n.unread;
    return n.type === filter;
  });

  if (loading) return <LoadingState message="Loading notifications…" />;

  return (
    <div className="space-y-6 animate-fadeIn max-w-4xl mx-auto">
      <PageHeader
        title="Institution Notifications"
        subtitle="Recruitment, placement, internship, training, and collaboration updates"
        icon={Bell}
        actions={
          <button onClick={markAllRead} className="px-4 py-2 rounded-xl bg-cyan-50 dark:bg-cyan-950/60 text-cyan-600 text-xs font-bold hover:bg-cyan-100 transition-colors flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" /> Mark All Read
          </button>
        }
      />

      <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
        {['All', 'Unread', 'recruitment', 'placed', 'internship', 'training', 'collaboration'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold capitalize transition-all ${
              filter === f ? 'bg-cyan-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <p className="text-center text-sm text-slate-500 py-8">No notifications match this filter.</p>
        ) : (
          filtered.map((note) => (
            <div
              key={note.id}
              className={`p-5 rounded-2xl border transition-all flex items-start justify-between gap-4 ${
                note.unread
                  ? 'bg-cyan-50/50 dark:bg-cyan-950/20 border-cyan-200 dark:border-cyan-800/60'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
              }`}
            >
              <div className="flex items-start gap-3">
                <span className={`p-2.5 rounded-xl text-white shrink-0 ${note.unread ? 'bg-cyan-600' : 'bg-slate-400 dark:bg-slate-700'}`}>
                  <Bell className="w-4 h-4" />
                </span>
                <div>
                  <p className="font-bold text-sm text-slate-900 dark:text-white">{note.title}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{note.message}</p>
                  <p className="text-[10px] text-slate-400 mt-1">{note.time}</p>
                </div>
              </div>
              <button onClick={() => deleteNotif(note.id)} className="p-2 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/30 text-slate-400 hover:text-rose-500 shrink-0">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
