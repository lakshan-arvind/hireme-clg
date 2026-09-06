import React, { useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { getAdminNotifications, markAdminNotificationRead, markAllAdminNotificationsRead } from '../../../services/adminService';
import { PageHeader, StatusBadge } from './AdminUI';

const CATEGORY_COLORS = {
  Verification: 'text-amber-600 bg-amber-500/10',
  Moderation: 'text-blue-600 bg-blue-500/10',
  System: 'text-slate-600 bg-slate-500/10',
};

export default function AdminNotifications() {
  const [notifications, setNotifications] = useState(getAdminNotifications);
  const unread = notifications.filter((n) => !n.read);

  const handleMarkRead = (id) => setNotifications(markAdminNotificationRead(id));
  const handleMarkAll = () => setNotifications(markAllAdminNotificationsRead());

  return (
    <div className="space-y-6 max-w-2xl">
      <PageHeader title="Admin Notifications" subtitle={`${unread.length} unread`} icon={Bell} actions={
        unread.length > 0 && <button onClick={handleMarkAll} className="flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 hover:text-slate-900"><CheckCheck className="w-3.5 h-3.5" /> Mark all read</button>
      } />

      <div className="space-y-2">
        {notifications.map((n) => (
          <div
            key={n.id}
            onClick={() => !n.read && handleMarkRead(n.id)}
            className={`flex items-start gap-4 p-4 rounded-2xl border cursor-pointer transition-all ${!n.read ? 'border-rose-500/20 bg-rose-500/5' : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'}`}
          >
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${CATEGORY_COLORS[n.category] || CATEGORY_COLORS.System}`}>
              <Bell className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <p className={`text-sm font-bold ${!n.read ? 'text-slate-900 dark:text-white' : 'text-slate-500'}`}>{n.title}</p>
                {!n.read && <div className="w-2 h-2 rounded-full bg-rose-500 shrink-0 mt-1.5" />}
              </div>
              <p className="text-xs text-slate-500 mt-0.5">{n.message}</p>
              <div className="flex items-center gap-2 mt-2">
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${CATEGORY_COLORS[n.category]}`}>{n.category}</span>
                <span className="text-[10px] text-slate-400">{n.timestamp}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
