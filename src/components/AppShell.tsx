import React from 'react';
import {
  Activity,
  Bell,
  Calendar,
  FileWarning,
  Home,
  Receipt,
  User,
  UserCheck,
  Users,
  Wallet,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AppRoute } from '../types';
import { CrewvoWordmark, ToastStack } from './ui';

const ROUTE_TITLES: Record<AppRoute, string> = {
  dashboard: 'Dashboard',
  events: 'My Events',
  'event-details': 'Event Details',
  staff: 'Event Staff',
  teams: 'Teams & Allocation',
  monitor: 'Event Monitor',
  expenses: 'Expenses',
  reports: 'Reports & Requests',
  earnings: 'My Earnings',
  notifications: 'Notifications',
  profile: 'My Profile',
};

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { route, navigateTo, notifications, profile, toasts, dismissToast } = useApp();
  const unreadCount = notifications.filter((n) => !n.read).length;

  const initials = profile.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const sidebarItems: {
    id: AppRoute;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'events', label: 'My Events', icon: Calendar },
    { id: 'teams', label: 'Teams', icon: Users },
    { id: 'staff', label: 'Staff', icon: UserCheck },
    { id: 'monitor', label: 'Event Monitor', icon: Activity },
    { id: 'expenses', label: 'Expenses', icon: Receipt },
    { id: 'reports', label: 'Report', icon: FileWarning },
    { id: 'earnings', label: 'My Earnings', icon: Wallet },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: unreadCount },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  // Exact 5 mobile bottom nav tabs from Crewvo UI Kit: Dashboard, My Events, Teams, Staff, Report
  const mobileTabs: {
    id: AppRoute;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'events', label: 'My Events', icon: Calendar },
    { id: 'teams', label: 'Teams', icon: Users },
    { id: 'staff', label: 'Staff', icon: UserCheck },
    { id: 'reports', label: 'Report', icon: FileWarning },
  ];

  const isMobileTabActive = (tabId: AppRoute) => {
    if (tabId === 'events' && (route === 'events' || route === 'event-details')) return true;
    return route === tabId;
  };

  return (
    <div className="min-h-screen bg-[#F3F1DC] text-black flex">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-[#F3F1DC] border-r border-black/12 z-30">
        <div className="h-[68px] px-5 flex items-center justify-between border-b border-black/12">
          <button
            type="button"
            onClick={() => navigateTo('dashboard')}
            className="cursor-pointer bg-transparent border-0 p-0 rounded-[8px]"
            aria-label="Crewvo Dashboard"
          >
            <CrewvoWordmark />
          </button>
          <span className="px-2 py-0.5 rounded-full bg-black/6 text-[11px] font-semibold uppercase tracking-[0.04em] text-[#5E5B4C]">
            Supv
          </span>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Primary navigation">
          {sidebarItems.map((item) => {
            const Icon = item.icon;
            const active =
              route === item.id || (item.id === 'events' && route === 'event-details');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id)}
                className={`w-full min-h-[44px] px-3.5 rounded-[12px] flex items-center justify-between text-sm transition-all duration-150 cursor-pointer whitespace-nowrap border ${
                  active
                    ? 'bg-[#2E45FF] text-[#F3F1DC] border-transparent font-semibold shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                    : 'bg-transparent text-black border-transparent font-medium hover:bg-black/5'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-semibold tabular-nums leading-none ${
                      active
                        ? 'bg-[#F3F1DC] text-[#2E45FF]'
                        : 'bg-[#2E45FF]/12 text-[#2E45FF]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-black/12">
          <button
            type="button"
            onClick={() => navigateTo('profile')}
            className="w-full p-2.5 rounded-[12px] border border-black/12 bg-[#F3F1DC] hover:bg-black/5 shadow-[0_1px_2px_rgba(0,0,0,0.06)] flex items-center gap-3 text-left transition-all duration-150 cursor-pointer"
          >
            <div className="cv-avatar w-10 h-10 text-xs">{initials}</div>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-semibold text-black truncate">{profile.name}</div>
              <div className="text-xs font-normal text-[#5E5B4C] truncate">{profile.role}</div>
            </div>
          </button>
        </div>
      </aside>

      {/* Main Content Column */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen min-w-0">
        {/* Desktop Top Header */}
        <header className="hidden lg:flex sticky top-0 z-20 h-[68px] bg-[#F3F1DC]/95 backdrop-blur-sm border-b border-black/12 px-8 items-center justify-between gap-8">
          <div className="flex items-center gap-2 text-sm">
            <span className="font-medium text-[#5E5B4C]">Supervisor</span>
            <span className="text-black/25">/</span>
            <span className="font-semibold text-black">{ROUTE_TITLES[route]}</span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => navigateTo('earnings')}
              className="cv-btn cv-btn--secondary cv-btn--sm"
            >
              My Earnings
            </button>
            <button
              type="button"
              onClick={() => navigateTo('notifications')}
              aria-label="Notifications"
              className="cv-icon-btn"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && <span className="cv-bell-dot" aria-hidden="true" />}
            </button>
            <button
              type="button"
              onClick={() => navigateTo('profile')}
              aria-label="Profile"
              className="cv-profile-btn"
            >
              {initials}
            </button>
          </div>
        </header>

        {/* Mobile Compact Top Header */}
        <header className="lg:hidden sticky top-0 z-30 h-[60px] bg-[#F3F1DC]/95 backdrop-blur-sm border-b border-black/12 px-4 flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigateTo('dashboard')}
            className="cursor-pointer bg-transparent border-0 p-0 rounded-[8px]"
            aria-label="Crewvo Home"
          >
            <CrewvoWordmark />
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigateTo('notifications')}
              aria-label="Notifications"
              className="cv-icon-btn"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && <span className="cv-bell-dot" aria-hidden="true" />}
            </button>
            <button
              type="button"
              onClick={() => navigateTo('profile')}
              aria-label="Profile"
              className="cv-profile-btn"
            >
              {initials}
            </button>
          </div>
        </header>

        {/* Workspace Content */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-10">
          {children}
        </main>

        {/* Mobile Fixed Bottom Navigation (rounded top corners, soft upward shadow, active pill indicator) */}
        <nav
          aria-label="Mobile bottom navigation"
          className="cv-bottom-nav lg:hidden fixed bottom-0 left-0 right-0 z-40 min-h-[68px] px-2 pt-1.5 pb-2 grid grid-cols-5"
        >
          {mobileTabs.map((tab) => {
            const Icon = tab.icon;
            const active = isMobileTabActive(tab.id);
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => navigateTo(tab.id)}
                className={`cv-bottom-nav__item ${active ? 'is-active' : ''}`}
              >
                <Icon className="w-[18px] h-[18px]" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
};
