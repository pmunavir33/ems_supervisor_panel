import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BadgeIndianRupee,
  Calendar,
  CheckCircle2,
  FileSpreadsheet,
  FileText,
  Receipt,
  Settings,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusChip } from '../ui';

export const AdminDashboardView: React.FC = () => {
  const {
    adminProfile,
    events,
    adminEventMeta,
    managedUsers,
    reports,
    payrolls,
    invoices,
    auditLogs,
    globalSettings,
    navigateAdmin,
  } = useApp();

  const openEventsCount = adminEventMeta.filter((m) => m.openStatus === 'OPEN').length;
  const totalSeatsRequired = adminEventMeta.reduce(
    (acc, m) =>
      acc +
      m.seats.staff.required +
      m.seats.counterCaptain.required +
      m.seats.supervisor.required +
      m.seats.reservedCaptain.required,
    0
  );
  const totalSeatsConfirmed = adminEventMeta.reduce(
    (acc, m) =>
      acc +
      m.seats.staff.confirmed +
      m.seats.counterCaptain.confirmed +
      m.seats.supervisor.confirmed +
      m.seats.reservedCaptain.confirmed,
    0
  );
  const vacantSeats = Math.max(0, totalSeatsRequired - totalSeatsConfirmed);

  const pendingJoinRequests = managedUsers.filter((u) => u.status === 'Pending').length;
  const pendingShortages = reports.filter((r) => r.type === 'Shortage' && r.status === 'Pending').length;
  const pendingCancellations = reports.filter(
    (r) =>
      r.type === 'Cancellation' &&
      r.status === 'Pending' &&
      (r.requesterRole === 'Supervisor' || r.escalatedToAdmin || !r.requesterRole)
  ).length;
  const totalClientCollected = adminEventMeta.reduce(
    (sum, m) => sum + m.clientPayments.reduce((s, p) => s + p.amount, 0),
    0
  );

  const liveEvents = events.filter((e) => e.status !== 'Past').slice(0, 4);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-black/12">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.04em] text-[#5E5B4C]">
            Global Control · {adminProfile.name}
          </p>
          <h1 className="cv-display text-[34px] sm:text-[40px] text-black mt-1.5 leading-[1.02]">
            Admin Dashboard
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => navigateAdmin('admin-invoice')}
            className="cv-btn cv-btn--secondary"
          >
            <Receipt className="w-4 h-4" />
            <span>Client Invoice</span>
          </button>
          <button
            type="button"
            onClick={() => navigateAdmin('admin-events')}
            className="cv-btn cv-btn--primary"
          >
            <Calendar className="w-4 h-4" />
            <span>Manage &amp; Create Events</span>
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={() => navigateAdmin('admin-events')}
          className="cv-card cv-card--interactive p-4 sm:p-5 text-left"
        >
          <div className="text-xs font-medium text-[#5E5B4C]">Open Events</div>
          <div className="text-3xl font-semibold text-[#2E45FF] tabular-nums mt-2 leading-none">
            {openEventsCount}
          </div>
          <div className="text-xs font-normal text-[#5E5B4C] mt-2 tabular-nums">
            {totalSeatsConfirmed} confirmed · {vacantSeats} vacant
          </div>
        </button>

        <button
          type="button"
          onClick={() => navigateAdmin('admin-users')}
          className="cv-card cv-card--interactive p-4 sm:p-5 text-left"
        >
          <div className="text-xs font-medium text-[#5E5B4C]">Join Requests</div>
          <div className="text-3xl font-semibold text-black tabular-nums mt-2 leading-none">
            {pendingJoinRequests}
          </div>
          <div className="text-xs font-normal text-[#5E5B4C] mt-2">
            {managedUsers.filter((u) => u.status === 'Active').length} active users
          </div>
        </button>

        <button
          type="button"
          onClick={() => navigateAdmin('admin-shortage')}
          className="cv-card cv-card--interactive p-4 sm:p-5 text-left"
        >
          <div className="text-xs font-medium text-[#5E5B4C]">Action Queues</div>
          <div className="text-3xl font-semibold text-black tabular-nums mt-2 leading-none">
            {pendingShortages + pendingCancellations}
          </div>
          <div className="text-xs font-normal text-[#5E5B4C] mt-2 tabular-nums">
            {pendingShortages} shortage · {pendingCancellations} cancel
          </div>
        </button>

        <button
          type="button"
          onClick={() => navigateAdmin('admin-payroll')}
          className="cv-earnings-card p-4 sm:p-5 text-left cursor-pointer hover:shadow-[0_12px_32px_rgba(0,0,0,0.12)] active:translate-y-px transition-all duration-150"
        >
          <div className="text-xs font-medium text-[#F3F1DC]/75">Client Collected</div>
          <div className="text-3xl font-semibold text-[#F3F1DC] tabular-nums mt-2 leading-none">
            ₹{totalClientCollected.toLocaleString()}
          </div>
          <div className="text-xs font-normal text-[#F3F1DC]/70 mt-2">
            {payrolls.length} payroll(s) · {invoices.length} invoice(s)
          </div>
        </button>
      </div>

      {/* Live Seat Fill & Approvals Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Live Event Capacity Tracker */}
        <section className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-black leading-snug">Live Event Seats</h2>
            <button
              type="button"
              onClick={() => navigateAdmin('admin-events')}
              className="text-xs font-semibold text-[#2E45FF] underline cursor-pointer"
            >
              All events ({events.length})
            </button>
          </div>

          <div className="space-y-3">
            {liveEvents.map((evt) => {
              const meta = adminEventMeta.find((m) => m.eventId === evt.id);
              const req = meta
                ? meta.seats.staff.required +
                  meta.seats.counterCaptain.required +
                  meta.seats.supervisor.required +
                  meta.seats.reservedCaptain.required
                : 0;
              const conf = meta
                ? meta.seats.staff.confirmed +
                  meta.seats.counterCaptain.confirmed +
                  meta.seats.supervisor.confirmed +
                  meta.seats.reservedCaptain.confirmed
                : 0;
              const vac = Math.max(0, req - conf);
              return (
                <button
                  key={evt.id}
                  type="button"
                  onClick={() => navigateAdmin('admin-event-details', evt.id)}
                  className="w-full cv-card cv-card--interactive p-4 sm:p-5 text-left space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-[#5E5B4C] tabular-nums">
                        {evt.dateLabel} · {meta?.eventModel || evt.category} · {meta?.guestCount ?? 0} guests
                      </div>
                      <h3 className="font-semibold text-base text-black truncate mt-0.5">
                        {evt.title}
                      </h3>
                      <div className="text-xs text-[#5E5B4C] truncate mt-0.5">
                        {meta?.placeName || evt.venue}
                      </div>
                    </div>
                    <StatusChip variant={meta?.openStatus === 'OPEN' ? 'on-site' : 'no-team'}>
                      {meta?.openStatus || 'OPEN'}
                    </StatusChip>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-black/10 text-xs tabular-nums">
                    <div>
                      <span className="text-[#5E5B4C]">Required:</span>{' '}
                      <strong className="text-black">{req}</strong>
                    </div>
                    <div>
                      <span className="text-[#5E5B4C]">Confirmed:</span>{' '}
                      <strong className="text-[#2E45FF]">{conf}</strong>
                    </div>
                    <div className="text-right">
                      <span className="text-[#5E5B4C]">Vacant:</span>{' '}
                      <strong className="text-black">{vac}</strong>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Quick Control & System Status */}
        <aside className="lg:col-span-5 space-y-4">
          <div className="cv-card p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-black/10">
              <h2 className="text-lg font-semibold text-black">System Controls</h2>
              <button
                type="button"
                onClick={() => navigateAdmin('admin-settings')}
                className="text-xs font-semibold text-[#2E45FF] underline cursor-pointer"
              >
                Edit switches
              </button>
            </div>
            <div className="space-y-2.5 text-sm">
              {[
                { label: 'Supervisor attendance', on: globalSettings.supervisorAttendanceEnabled },
                { label: 'Supervisor fines', on: globalSettings.supervisorFinesEnabled },
                { label: 'Captain performance score (1–5)', on: globalSettings.captainPerformanceEnabled },
              ].map((sw) => (
                <div key={sw.label} className="flex items-center justify-between">
                  <span className="text-black font-medium">{sw.label}</span>
                  <StatusChip variant={sw.on ? 'on-site' : 'rejected'}>
                    {sw.on ? 'ON' : 'OFF'}
                  </StatusChip>
                </div>
              ))}
            </div>
          </div>

          <div className="cv-card p-5 space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-black/10">
              <h2 className="text-lg font-semibold text-black">Quick Jump</h2>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { route: 'admin-users' as const, label: 'Users & Approvals', icon: Users },
                { route: 'admin-cancellations' as const, label: 'Cancellations', icon: ShieldAlert },
                { route: 'admin-shortage' as const, label: 'Shortages', icon: AlertTriangle },
                { route: 'admin-wages' as const, label: 'Wages & TE', icon: BadgeIndianRupee },
                { route: 'admin-payroll' as const, label: 'Payroll', icon: FileSpreadsheet },
                { route: 'admin-audit-log' as const, label: 'Audit Log', icon: FileText },
                { route: 'admin-reports' as const, label: 'Reports', icon: CheckCircle2 },
                { route: 'admin-settings' as const, label: 'Settings', icon: Settings },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.route}
                    type="button"
                    onClick={() => navigateAdmin(item.route)}
                    className="cv-btn cv-btn--secondary cv-btn--sm justify-between px-3"
                  >
                    <span className="flex items-center gap-2 truncate">
                      <Icon className="w-3.5 h-3.5 text-[#2E45FF] shrink-0" />
                      <span className="truncate text-xs">{item.label}</span>
                    </span>
                    <ArrowRight className="w-3 h-3 shrink-0 text-[#5E5B4C]" />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="cv-card p-5 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-black/10">
              <h2 className="text-sm font-semibold text-black">Latest Audit Activity</h2>
              <button
                type="button"
                onClick={() => navigateAdmin('admin-audit-log')}
                className="text-xs font-semibold text-[#2E45FF] underline cursor-pointer"
              >
                View all
              </button>
            </div>
            <div className="space-y-2.5">
              {auditLogs.slice(0, 3).map((log) => (
                <div key={log.id} className="text-xs border-b border-black/8 pb-2 last:border-0 last:pb-0">
                  <div className="font-semibold text-black">{log.action}</div>
                  <div className="text-[#5E5B4C] mt-0.5">
                    {log.target} · {log.timestamp}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
