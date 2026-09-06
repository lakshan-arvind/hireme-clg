import React, { useState } from 'react';
import {
  Bell, Sparkles, CheckCircle2, Clock, Trash2, Filter
} from 'lucide-react';
import { COMPANY_NOTIFICATIONS as INITIAL_NOTIFS } from '../../../data/companyMockData';

export default function CompanyNotifications() {
  const [notifications, setNotifications] = useState(INITIAL_NOTIFS);
  const [filter, setFilter] = useState('All');

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, unread: false })));
  };

  const deleteNotif = (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const filtered = notifications.filter(n => {
    if (filter === 'All') return true;
    if (filter === 'Unread') return n.unread;
    return true;
  });

  return (
    <div className="space-y-8 animate-fadeIn max-w-4xl mx-auto">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Bell className="w-7 h-7 text-indigo-500" /> Company Recruitment Notifications
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            New candidate applications, AI shortlist batches, interview reminders & offer updates
          </p>
        </div>

        <button
          onClick={markAllRead}
          className="px-4 py-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 text-xs font-bold hover:bg-indigo-100 transition-colors flex items-center gap-1.5 self-start sm:self-auto"
        >
          <CheckCircle2 className="w-4 h-4" /> Mark All as Read
        </button>
      </div>

      {/* Filter Chips */}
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

      {/* Notifications List */}
      <div className="space-y-3">
        {filtered.map((note) => (
          <div
            key={note.id}
            className={`p-5 rounded-2xl border transition-all flex items-start justify-between gap-4 ${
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

              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">{note.title}</h3>
                  {note.unread && (
                    <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
                  )}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{note.message}</p>
                <span className="text-[10px] text-slate-400 block pt-1">{note.time}</span>
              </div>
            </div>

            <button
              onClick={() => deleteNotif(note.id)}
              className="text-slate-400 hover:text-red-500 transition-colors p-1"
              title="Dismiss notification"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
