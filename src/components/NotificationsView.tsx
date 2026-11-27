import React from 'react';
import { Calendar, CheckCheck, FileWarning, UserPlus } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { NotificationItem } from '../types';

export const NotificationsView: React.FC = () => {
  const { notifications, markNotificationRead, markAllNotificationsRead, navigateTo } = useApp();
  const unreadCount = notifications.filter((n) => !n.read).length;

  const categories: NotificationItem['category'][] = [
    'Shortage Approvals',
    'Cancellation Decisions',
    'Event Changes',
  ];

  const getCategoryIcon = (category: NotificationItem['category']) => {
    if (category === 'Shortage Approvals') return UserPlus;
    if (category === 'Cancellation Decisions') return FileWarning;
    return Calendar;
  };

  const handleOpen = (item: NotificationItem) => {
    markNotificationRead(item.id);
    if (item.targetRoute) {
      navigateTo(item.targetRoute, item.eventId);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-black/12">
        <div>
          <h1 className="cv-display text-[34px] sm:text-[40px] text-black leading-[1.02]">
            Notifications
          </h1>
          <p className="text-sm font-normal text-[#5E5B4C] mt-1.5 tabular-nums">
            {unreadCount} unread updates
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={markAllNotificationsRead}
            className="cv-btn cv-btn--secondary cv-btn--sm self-start"
          >
            <CheckCheck className="w-4 h-4" />
            <span>Mark all as read</span>
          </button>
        )}
      </div>

      <div className="space-y-6">
        {categories.map((category) => {
          const items = notifications.filter((n) => n.category === category);
          if (items.length === 0) return null;
          const Icon = getCategoryIcon(category);

          return (
            <section key={category} className="space-y-2.5">
              <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.04em] text-[#5E5B4C]">
                <Icon className="w-4 h-4 text-[#2E45FF]" />
                <span>{category}</span>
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
                          <span
                            className="w-2 h-2 rounded-full bg-[#2E45FF] shrink-0"
                            aria-hidden="true"
                          />
                        )}
                        {item.title}
                      </span>
                      <span className="text-xs font-medium text-[#5E5B4C] tabular-nums shrink-0">
                        {item.timeAgo}
                        {!item.read && ' · Unread'}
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

      <p className="text-xs font-medium text-[#5E5B4C] text-center pt-2">
        You&apos;re up to date with your crew.
      </p>
    </div>
  );
};
