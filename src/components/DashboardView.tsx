import React from 'react';
import {
  Activity,
  ArrowRight,
  Calendar,
  ChevronRight,
  Clock,
  MapPin,
  Receipt,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EventBannerImage, StatusChip } from './ui';

export const DashboardView: React.FC = () => {
  const { profile, events, staff, reports, earnings, navigateTo } = useApp();

  const todayEvent = events.find((e) => e.status === 'Today') || events[0];
  const upcomingEvents = events.filter((e) => e.status === 'Upcoming');
  const pastEventsCount = events.filter((e) => e.status === 'Past').length;

  const todayStaff = staff.filter((s) => s.eventId === todayEvent?.id);
  const todayOnSiteCount = todayStaff.filter((s) => s.onSite).length;
  const unassignedTodayCount = todayStaff.filter((s) => s.onSite && !s.teamId).length;
  const pendingReportsCount = reports.filter(
    (r) => r.status === 'Pending' || r.status === 'In Review'
  ).length;

  const totalBalance = earnings.reduce((acc, item) => {
    const net = item.basePay + item.longFare + item.travelExpense - item.fine - item.otherDeduction;
    return acc + Math.max(0, net - item.paidAmount);
  }, 0);

  const firstName = profile.name.split(' ')[0];

  return (
    <div className="space-y-8">
      {/* Greeting Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-black/12">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.04em] text-[#5E5B4C]">
            Good evening, {firstName}
          </p>
          <h1 className="cv-display text-[34px] sm:text-[40px] text-black mt-1.5 leading-[1.02]">
            Supervisor Dashboard
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => navigateTo('events')}
            className="cv-btn cv-btn--secondary"
          >
            Past Events ({pastEventsCount})
          </button>
          <button
            type="button"
            onClick={() => navigateTo('event-details', todayEvent.id)}
            className="cv-btn cv-btn--primary"
          >
            Open Today&apos;s Event
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={() => navigateTo('staff', todayEvent.id)}
          className="cv-card cv-card--interactive p-4 sm:p-5 text-left"
        >
          <div className="text-xs font-medium text-[#5E5B4C]">On-site today</div>
          <div className="text-3xl font-semibold text-black tabular-nums mt-2 leading-none">
            {todayOnSiteCount} / {todayStaff.length}
          </div>
          <div className="text-xs font-normal text-[#5E5B4C] mt-2">Confirmed floor roster</div>
        </button>

        <button
          type="button"
          onClick={() => navigateTo('teams', todayEvent.id)}
          className="cv-card cv-card--interactive p-4 sm:p-5 text-left"
        >
          <div className="text-xs font-medium text-[#5E5B4C]">Without team</div>
          <div className="text-3xl font-semibold text-[#2E45FF] tabular-nums mt-2 leading-none">
            {unassignedTodayCount}
          </div>
          <div className="text-xs font-normal text-[#5E5B4C] mt-2">Ready in Allocation Tracker</div>
        </button>

        <button
          type="button"
          onClick={() => navigateTo('reports')}
          className="cv-card cv-card--interactive p-4 sm:p-5 text-left"
        >
          <div className="text-xs font-medium text-[#5E5B4C]">Active requests</div>
          <div className="text-3xl font-semibold text-black tabular-nums mt-2 leading-none">
            {pendingReportsCount}
          </div>
          <div className="text-xs font-normal text-[#5E5B4C] mt-2">Shortages &amp; cancellations</div>
        </button>

        <button
          type="button"
          onClick={() => navigateTo('earnings')}
          className="cv-earnings-card p-4 sm:p-5 text-left cursor-pointer hover:shadow-[0_12px_32px_rgba(0,0,0,0.12)] active:translate-y-px transition-all duration-150"
        >
          <div className="text-xs font-medium text-[#F3F1DC]/75">Balance earnings</div>
          <div className="text-3xl font-semibold text-[#F3F1DC] tabular-nums mt-2 leading-none">
            {totalBalance.toLocaleString()}
          </div>
          <div className="text-xs font-normal text-[#F3F1DC]/70 mt-2">Available to request</div>
        </button>
      </div>

      {/* Main Split: Today's Event (Wristband Blue Live Card) + Upcoming Events */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Today's Event Showcase */}
        <section className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-black leading-snug">Today&apos;s Event</h2>
            <StatusChip variant="on-site">Live now</StatusChip>
          </div>

          <div className="cv-card--live overflow-hidden">
            <div className="relative h-52 sm:h-60 overflow-hidden">
              <EventBannerImage
                src={todayEvent.imageUrl}
                alt={todayEvent.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
              <div className="absolute top-4 left-4">
                <span className="inline-block px-3 py-1 rounded-full bg-black/80 text-[#F3F1DC] text-xs font-medium backdrop-blur-xs">
                  {todayEvent.dateLabel}
                </span>
              </div>
              <div className="absolute bottom-0 left-0 right-0 p-5 text-[#F3F1DC]">
                <div className="text-[11px] font-semibold uppercase tracking-[0.04em] text-[#F3F1DC]/80">
                  {todayEvent.category} · {todayEvent.assignmentStatus}
                </div>
                <h3 className="text-2xl sm:text-[26px] font-semibold text-[#F3F1DC] leading-tight mt-1">
                  {todayEvent.title}
                </h3>
                <p className="text-sm font-normal text-[#F3F1DC]/85 mt-1">{todayEvent.subtitle}</p>
              </div>
            </div>

            <div className="p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-[#F3F1DC]">
                <div className="flex items-center gap-2.5">
                  <Clock className="w-4 h-4 shrink-0" />
                  <span className="font-medium tabular-nums">{todayEvent.timeLabel}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <MapPin className="w-4 h-4 shrink-0" />
                  <span className="font-medium truncate">{todayEvent.venue}</span>
                </div>
              </div>

              <div className="pt-4 border-t border-[#F3F1DC]/25 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => navigateTo('event-details', todayEvent.id)}
                  className="cv-btn cv-btn--inverse flex-1 sm:flex-none"
                >
                  <span>View Details</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('teams', todayEvent.id)}
                  className="cv-btn cv-btn--secondary"
                >
                  <Users className="w-4 h-4" />
                  <span>Teams</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('monitor', todayEvent.id)}
                  className="cv-btn cv-btn--secondary"
                >
                  <Activity className="w-4 h-4" />
                  <span>Monitor</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('expenses', todayEvent.id)}
                  className="cv-btn cv-btn--secondary"
                >
                  <Receipt className="w-4 h-4" />
                  <span>Expenses</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Upcoming Assigned Events */}
        <section className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-black leading-snug">Upcoming Events</h2>
            <button
              type="button"
              onClick={() => navigateTo('events')}
              className="text-xs font-semibold text-[#2E45FF] underline cursor-pointer"
            >
              See all
            </button>
          </div>

          <div className="cv-card overflow-hidden divide-y divide-black/10">
            {upcomingEvents.map((evt) => (
              <button
                key={evt.id}
                type="button"
                onClick={() => navigateTo('event-details', evt.id)}
                className="w-full p-4 flex items-center gap-3.5 text-left hover:bg-black/4 transition-colors cursor-pointer"
              >
                <div className="w-12 h-14 rounded-[12px] bg-black text-[#F3F1DC] flex flex-col items-center justify-center shrink-0">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.04em] text-[#F3F1DC]/75">
                    {evt.monthShort}
                  </span>
                  <span className="text-lg font-semibold leading-none mt-0.5 tabular-nums">
                    {evt.dayNum}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-sm text-black truncate">{evt.title}</div>
                  <div className="text-xs font-normal text-[#5E5B4C] mt-0.5 tabular-nums truncate">
                    {evt.timeLabel}
                  </div>
                  <div className="text-xs font-normal text-[#5E5B4C] mt-0.5 truncate">
                    {evt.venue}
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#5E5B4C] shrink-0" />
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => navigateTo('events')}
            className="cv-btn cv-btn--secondary cv-btn--block justify-between"
          >
            <span className="flex items-center gap-2.5">
              <Calendar className="w-4 h-4" />
              <span>View past &amp; completed events</span>
            </span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </section>
      </div>
    </div>
  );
};
