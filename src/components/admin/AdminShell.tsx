import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowLeftRight,
  BadgeIndianRupee,
  Bell,
  Calendar,
  CheckSquare,
  FileSpreadsheet,
  FileText,
  Home,
  Menu,
  Receipt,
  Settings,
  ShieldAlert,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AdminRoute } from '../../types';
import { CrewvoWordmark, ToastStack } from '../ui';

const ADMIN_ROUTE_TITLES: Record<AdminRoute, string> = {
  'admin-dashboard': 'Dashboard',
  'admin-events': 'Events',
  'admin-event-details': 'Event Detail',
  'admin-cancellations': 'Staff cancellation',
  'admin-shortage': 'Shortage',
  'admin-users': 'Users',
  'admin-wages': 'Wages & Other Expense',
  'admin-fine-chart': 'Fine chart',
  'admin-corrections': 'Corrections',
  'admin-payroll': 'Payroll',
  'admin-reports': 'Reports',
  'admin-audit-log': 'Audit log',
  'admin-settings': 'Settings',
  'admin-invoice': 'Invoice',
  'admin-notifications': 'Notifications',
  'admin-profile': 'Admin Profile',
};

export const AdminShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    adminRoute,
    navigateAdmin,
    adminProfile,
    adminNotifications,
    managedUsers,
    reports,
    toasts,
    dismissToast,
    switchPortal,
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const unreadCount = adminNotifications.filter((n) => !n.read).length;
  const pendingJoinCount = managedUsers.filter((u) => u.status === 'Pending').length;
  const pendingShortageCount = reports.filter(
    (r) => r.type === 'Shortage' && r.status === 'Pending'
  ).length;
  const pendingCancelCount = reports.filter(
    (r) =>
      r.type === 'Cancellation' &&
      r.status === 'Pending' &&
      (r.requesterRole === 'Supervisor' || r.escalatedToAdmin || !r.requesterRole)
  ).length;

  const initials = adminProfile.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  // Exact 12 sidebar items from EMS Admin PDF (Hierarchy removed)
  const sidebarItems: {
    id: AdminRoute;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }[] = [
    { id: 'admin-dashboard', label: 'Dashboard', icon: Home },
    { id: 'admin-events', label: 'Events', icon: Calendar },
    { id: 'admin-cancellations', label: 'Staff cancellation', icon: ShieldAlert, badge: pendingCancelCount },
    { id: 'admin-shortage', label: 'Shortage', icon: AlertTriangle, badge: pendingShortageCount },
    { id: 'admin-users', label: 'Users', icon: Users, badge: pendingJoinCount },
    { id: 'admin-wages', label: 'Wages', icon: BadgeIndianRupee },
    { id: 'admin-fine-chart', label: 'Fine chart', icon: Receipt },
    { id: 'admin-corrections', label: 'Corrections', icon: CheckSquare },
    { id: 'admin-payroll', label: 'Payroll', icon: FileSpreadsheet },
    { id: 'admin-reports', label: 'Reports', icon: Activity },
    { id: 'admin-audit-log', label: 'Audit log', icon: FileText },
    { id: 'admin-settings', label: 'Settings', icon: Settings },
  ];

  const isNavActive = (itemId: AdminRoute) => {
    if (itemId === 'admin-events' && (adminRoute === 'admin-events' || adminRoute === 'admin-event-details')) {
      return true;
    }
    return adminRoute === itemId;
  };

  const handleNavClick = (id: AdminRoute) => {
    navigateAdmin(id);
    setMobileMenuOpen(false);
  };

  const NavContent = () => (
    <>
      <div className="h-[68px] px-5 flex items-center justify-between border-b border-black/12 shrink-0">
        <button
          type="button"
          onClick={() => handleNavClick('admin-dashboard')}
          className="cursor-pointer bg-transparent border-0 p-0 rounded-[8px]"
          aria-label="Crewvo Admin Dashboard"
        >
          <CrewvoWordmark />
        </button>
        <span className="px-2.5 py-0.5 rounded-full bg-black text-[#F3F1DC] text-[11px] font-semibold uppercase tracking-[0.04em]">
          Admin
        </span>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1" aria-label="Admin sidebar navigation">
        {sidebarItems.map((item) => {
          const Icon = item.icon;
          const active = isNavActive(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className={`w-full min-h-[42px] px-3.5 rounded-[12px] flex items-center justify-between text-sm transition-all duration-150 cursor-pointer whitespace-nowrap border ${
                active
                  ? 'bg-[#2E45FF] text-[#F3F1DC] border-transparent font-semibold shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                  : 'bg-transparent text-black border-transparent font-medium hover:bg-black/5'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              {typeof item.badge === 'number' && item.badge > 0 && (
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-semibold tabular-nums leading-none shrink-0 ${
                    active ? 'bg-[#F3F1DC] text-[#2E45FF]' : 'bg-[#2E45FF]/14 text-[#2E45FF]'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-3 border-t border-black/12 shrink-0">
        <button
          type="button"
          onClick={() => handleNavClick('admin-profile')}
          className="w-full p-2.5 rounded-[12px] border border-black/12 bg-[#F3F1DC] hover:bg-black/5 shadow-[0_1px_2px_rgba(0,0,0,0.06)] flex items-center gap-3 text-left transition-all duration-150 cursor-pointer"
        >
          <div className="cv-avatar w-10 h-10 text-xs">{initials}</div>
          <div className="min-w-0 flex-1">
            <div className="text-sm font-semibold text-black truncate">{adminProfile.name}</div>
            <div className="text-xs font-normal text-[#5E5B4C] truncate">{adminProfile.role}</div>
          </div>
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-[#F3F1DC] text-black flex">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-[#F3F1DC] border-r border-black/12 z-30">
        <NavContent />
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[85vw] bg-[#F3F1DC] border-r border-black/12 flex flex-col h-full z-10">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close menu"
              className="cv-icon-btn absolute top-3 right-3"
            >
              <X className="w-4 h-4" />
            </button>
            <NavContent />
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen min-w-0">
        {/* Desktop Top Header */}
        <header className="hidden lg:flex sticky top-0 z-20 h-[68px] bg-[#F3F1DC]/95 backdrop-blur-sm border-b border-black/12 px-8 items-center justify-between gap-6">
          <div className="flex items-center gap-2 text-sm">
            <span className="font-medium text-[#5E5B4C]">EMS Admin</span>
            <span className="text-black/25">/</span>
            <span className="font-semibold text-black">{ADMIN_ROUTE_TITLES[adminRoute]}</span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => navigateAdmin('admin-invoice')}
              className={`cv-btn cv-btn--sm ${
                adminRoute === 'admin-invoice' ? 'cv-btn--primary' : 'cv-btn--secondary'
              }`}
            >
              <Receipt className="w-4 h-4" />
              <span>Invoice</span>
            </button>

            <button
              type="button"
              onClick={() => switchPortal('supervisor')}
              className="cv-btn cv-btn--secondary cv-btn--sm"
              title="Preview Supervisor Portal"
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
              <span>Supervisor View</span>
            </button>

            <button
              type="button"
              onClick={() => navigateAdmin('admin-notifications')}
              aria-label="Admin Notifications"
              className="cv-icon-btn"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && <span className="cv-bell-dot" aria-hidden="true" />}
            </button>

            <button
              type="button"
              onClick={() => navigateAdmin('admin-profile')}
              aria-label="Admin Profile"
              className="cv-profile-btn"
            >
              {initials}
            </button>
          </div>
        </header>

        {/* Mobile Top Header */}
        <header className="lg:hidden sticky top-0 z-30 h-[60px] bg-[#F3F1DC]/95 backdrop-blur-sm border-b border-black/12 px-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open Admin menu"
              className="cv-icon-btn"
            >
              <Menu className="w-4 h-4" />
            </button>
            <CrewvoWordmark />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigateAdmin('admin-invoice')}
              className="cv-btn cv-btn--secondary cv-btn--sm"
            >
              Invoice
            </button>
            <button
              type="button"
              onClick={() => navigateAdmin('admin-notifications')}
              aria-label="Notifications"
              className="cv-icon-btn"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && <span className="cv-bell-dot" aria-hidden="true" />}
            </button>
          </div>
        </header>

        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-12">
          {children}
        </main>
      </div>

      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
};
