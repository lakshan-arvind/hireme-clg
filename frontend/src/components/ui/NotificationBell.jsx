'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Bell, CheckCheck, Clock, X } from 'lucide-react';
import { getNotifications, markAllNotificationsRead, markNotificationRead } from '../../services/notificationService';

/** Fire this (e.g. from a "View all" link) to open the header notification panel. */
export const OPEN_NOTIFICATIONS_EVENT = 'hireme:open-notifications';
export function openNotificationsPanel() {
  window.dispatchEvent(new Event(OPEN_NOTIFICATIONS_EVENT));
}

const POLL_MS = 30000;

function timeAgo(iso) {
  if (!iso) return '';
  const diff = Math.max(0, Date.now() - new Date(iso).getTime());
  const min = Math.round(diff / 60000);
  if (min < 1) return 'just now';
  if (min < 60) return `${min} min ago`;
  const h = Math.round(min / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.round(h / 24);
  return d < 7 ? `${d} d ago` : new Date(iso).toLocaleDateString();
}

/**
 * Header bell with the unread count. Clicking it opens a panel over the page (like a browser menu):
 * pinned to the top right at about a quarter of the width on desktop and tablet, and dropping down
 * from the top, full width, on phones. Closes on outside click, Escape or the close button.
 */
export default function NotificationBell({ emptyText = "You're all caught up.", testId = 'notifications-bell' }) {
  const reduced = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const panelRef = useRef(null);
  const buttonRef = useRef(null);

  const load = useCallback(async () => {
    try {
      const data = await getNotifications();
      setItems(data.notifications || []);
      setError('');
    } catch (err) {
      setError(err.message || 'Could not load notifications');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const timer = window.setInterval(() => { if (document.visibilityState === 'visible') load(); }, POLL_MS);
    const onFocus = () => load();
    const onOpen = () => { setOpen(true); load(); };
    window.addEventListener('focus', onFocus);
    window.addEventListener(OPEN_NOTIFICATIONS_EVENT, onOpen);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', onFocus);
      window.removeEventListener(OPEN_NOTIFICATIONS_EVENT, onOpen);
    };
  }, [load]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    const onDown = (e) => {
      if (panelRef.current?.contains(e.target) || buttonRef.current?.contains(e.target)) return;
      setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('touchstart', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('touchstart', onDown);
    };
  }, [open]);

  const unread = items.filter((n) => n.unread).length;
  const shown = filter === 'unread' ? items.filter((n) => n.unread) : items;

  const markRead = async (note) => {
    if (!note.unread) return;
    setItems((prev) => prev.map((n) => (n.id === note.id ? { ...n, unread: false } : n)));
    try {
      await markNotificationRead(note.id);
    } catch {
      setItems((prev) => prev.map((n) => (n.id === note.id ? { ...n, unread: true } : n)));
    }
  };

  const markAll = async () => {
    const before = items;
    setItems((prev) => prev.map((n) => ({ ...n, unread: false })));
    try {
      await markAllNotificationsRead();
    } catch (err) {
      setItems(before);
      setError(err.message || 'Could not update notifications');
    }
  };

  const toggle = () => {
    setOpen((v) => !v);
    if (!open) load();
  };

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={toggle}
        aria-label={unread > 0 ? `Notifications (${unread} unread)` : 'Notifications'}
        aria-expanded={open}
        aria-haspopup="dialog"
        title="Notifications"
        data-testid={testId}
        className={`relative p-2 sm:p-2.5 rounded-xl border transition-colors ${open
          ? 'border-blue-500 bg-blue-500/10 text-blue-600'
          : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5'}`}
      >
        <Bell className="w-4 h-4" />
        {unread > 0 && (
          <span data-testid={`${testId}-count`} className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
            {unread > 99 ? '99+' : unread}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-label="Notifications"
            data-testid="notifications-panel"
            initial={{ opacity: 0, y: reduced ? 0 : -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduced ? 0 : -10 }}
            transition={{ duration: 0.18 }}
            className="fixed z-[60] inset-x-2 top-2 sm:inset-x-auto sm:right-4 sm:top-16 sm:w-[max(22rem,25vw)] max-h-[75vh] sm:max-h-[calc(100vh-5rem)] flex flex-col rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden text-slate-900 dark:text-slate-100"
          >
            <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-slate-200 dark:border-slate-800">
              <div className="min-w-0">
                <p className="text-sm font-bold flex items-center gap-2">
                  <Bell className="w-4 h-4 text-blue-500" /> Notifications
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">{unread ? `${unread} unread` : 'No unread notifications'}</p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {unread > 0 && (
                  <button type="button" onClick={markAll} className="px-2 py-1 rounded-lg text-[11px] font-semibold text-blue-600 hover:bg-blue-500/10 flex items-center gap-1">
                    <CheckCheck className="w-3.5 h-3.5" /> Mark all read
                  </button>
                )}
                <button type="button" onClick={() => setOpen(false)} aria-label="Close notifications" className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex gap-1.5 px-4 py-2 border-b border-slate-100 dark:border-slate-800/60">
              {[['all', 'All'], ['unread', 'Unread']].map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setFilter(id)}
                  className={`px-3 py-1 rounded-lg text-[11px] font-semibold ${filter === id
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain">
              {error && <p className="px-4 py-2 text-xs text-rose-600">{error}</p>}
              {loading ? (
                <p className="px-4 py-10 text-center text-xs text-slate-500">Loading…</p>
              ) : shown.length === 0 ? (
                <p className="px-4 py-10 text-center text-xs text-slate-500">{filter === 'unread' ? 'No unread notifications.' : emptyText}</p>
              ) : (
                <ul className="divide-y divide-slate-100 dark:divide-slate-800/70">
                  {shown.map((note) => (
                    <li key={note.id}>
                      <button
                        type="button"
                        onClick={() => markRead(note)}
                        className={`w-full text-left px-4 py-3 flex gap-3 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50 ${note.unread ? 'bg-blue-50/60 dark:bg-blue-950/20' : ''}`}
                      >
                        <span className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${note.unread ? 'bg-blue-500' : 'bg-transparent'}`} />
                        <span className="min-w-0 flex-1">
                          <span className="block text-xs font-bold text-slate-900 dark:text-white">{note.title}</span>
                          <span className="block text-xs text-slate-600 dark:text-slate-400 mt-0.5 break-words">{note.message}</span>
                          {note.metadata?.score ? (
                            <span className="block text-[10px] text-emerald-600 font-bold mt-1">AI Score: {note.metadata.score}%</span>
                          ) : null}
                          <span className="mt-1 text-[10px] text-slate-400 flex items-center gap-1">
                            <Clock className="w-3 h-3" /> {timeAgo(note.created_at)}
                          </span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
