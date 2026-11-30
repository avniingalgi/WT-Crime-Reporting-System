import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck, Clock, ExternalLink } from 'lucide-react';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { EmptyState } from '../../components/common/EmptyState';
import { LoadingSkeleton } from '../../components/common/LoadingSkeleton';

export const CitizenNotificationsPage = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToast } = useToast();

  const loadNotifications = async () => {
    setLoading(true);
    try {
      const data = await api.notifications.getAll();
      setNotifications(data.notifications || []);
    } catch (e) {
      // Fallback
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const handleMarkAllRead = async () => {
    await api.notifications.markRead(null, true);
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: 1 })));
    addToast('All notifications marked as read.', 'success');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Notifications Center
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time status updates and communications regarding your crime filings.
          </p>
        </div>
        {notifications.some((n) => !n.is_read) && (
          <button
            onClick={handleMarkAllRead}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition shrink-0"
          >
            <CheckCheck className="w-4 h-4 text-sky-600" /> Mark All as Read
          </button>
        )}
      </div>

      {loading ? (
        <div className="bg-white p-8 rounded-3xl border border-slate-200">
          <LoadingSkeleton lines={6} />
        </div>
      ) : notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notifications"
          description="You are caught up! When officers update your reports, alerts will appear here."
        />
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm divide-y divide-slate-100 overflow-hidden">
          {notifications.map((notif) => (
            <div
              key={notif.id}
              className={`p-5 flex items-start gap-4 transition hover:bg-slate-50 ${
                !notif.is_read ? 'bg-sky-50/40' : ''
              }`}
            >
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                  notif.type === 'success'
                    ? 'bg-emerald-100 text-emerald-600'
                    : notif.type === 'urgent'
                    ? 'bg-rose-100 text-rose-600'
                    : 'bg-sky-100 text-sky-600'
                }`}
              >
                <Bell className="w-4 h-4" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-bold text-sm text-slate-900">{notif.title}</h4>
                  <span className="text-[11px] font-mono text-slate-400 shrink-0">
                    {notif.created_at}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed">{notif.message}</p>
                {notif.report_reference && (
                  <div className="mt-2.5">
                    <Link
                      to={`/track?ref=${notif.report_reference}`}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-600 hover:underline"
                    >
                      <span>Track {notif.report_reference}</span>
                      <ExternalLink className="w-3 h-3" />
                    </Link>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

