import React from 'react';
import { AlertTriangle, BarChart3, CheckCheck, ShieldAlert, UserPlus } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AdminNotificationItem } from '../../types';

export const AdminNotificationsView: React.FC = () => {
  const {
    adminNotifications,
    markAdminNotificationRead,
    markAllAdminNotificationsRead,
    navigateAdmin,
  } = useApp();

  const unreadCount = adminNotifications.filter((n) => !n.read).length;

  const categories: AdminNotificationItem['category'][] = [
    'New Staff Join Requests',
    'Supervisor Cancellation Requests',
    'Shortage Requests',
    'Month-End Report',
  ];

  const getIcon = (cat: AdminNotificationItem['category']) => {
    if (cat === 'New Staff Join Requests') return UserPlus;
    if (cat === 'Supervisor Cancellation Requests') return ShieldAlert;
    if (cat === 'Shortage Requests') return AlertTriangle;
    return BarChart3;
  };

  const handleOpen = (item: AdminNotificationItem) => {
    markAdminNotificationRead(item.id);
    navigateAdmin(item.targetRoute, item.eventId);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-black/12">
        <div>
          <h1 className="cv-display text-[34px] sm:text-[40px] text-black leading-[1.02]">
            Admin Notifications
          </h1>
          <p className="text-sm font-normal text-[#5E5B4C] mt-1.5 tabular-nums">
            {unreadCount} unread updates
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={markAllAdminNotificationsRead}
            className="cv-btn cv-btn--secondary cv-btn--sm self-start"
          >
            <CheckCheck className="w-4 h-4" />
            <span>Mark all as read</span>
          </button>
        )}
      </div>

      <div className="space-y-6">
        {categories.map((cat) => {
          const items = adminNotifications.filter((n) => n.category === cat);
          if (items.length === 0) return null;
          const Icon = getIcon(cat);

          return (
            <section key={cat} className="space-y-2.5">
              <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.04em] text-[#5E5B4C]">
                <Icon className="w-4 h-4 text-[#2E45FF]" />
                <span>{cat}</span>
              </div>

              <div className="cv-card overflow-hidden divide-y divide-black/10">
                {items.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleOpen(item)}
                    className={`w-full px-5 py-4 text-left transition-colors cursor-pointer ${
                      item.read
                        ? 'bg-[#F3F1DC] hover:bg-black/4'
                        : 'bg-[#2E45FF]/[0.08] hover:bg-[#2E45FF]/[0.14]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-semibold text-sm text-black flex items-center gap-2">
                        {!item.read && (
                          <span className="w-2 h-2 rounded-full bg-[#2E45FF] shrink-0" />
                        )}
                        {item.title}
                      </span>
                      <span className="text-xs font-medium text-[#5E5B4C] tabular-nums shrink-0">
                        {item.timeAgo}
                      </span>
                    </div>
                    <p className="text-xs font-normal text-[#5E5B4C] mt-1 leading-relaxed">
                      {item.message}
                    </p>
                  </button>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
