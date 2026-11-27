import React from 'react';
import {
  Activity,
  ArrowLeft,
  Calendar,
  ChevronRight,
  Clock,
  Flag,
  MapPin,
  Receipt,
  UserPlus,
  Users,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EventBannerImage, StatusChip } from './ui';

export const EventDetailsView: React.FC = () => {
  const { selectedEvent, navigateTo, staff, teams } = useApp();

  const eventStaffCount = staff.filter((s) => s.eventId === selectedEvent.id).length;
  const eventTeamsCount = teams.filter((t) => t.eventId === selectedEvent.id).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigateTo('events')}
          className="cv-btn cv-btn--secondary cv-btn--sm"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Events</span>
        </button>
        <span className="text-sm font-medium text-[#5E5B4C] truncate">{selectedEvent.title}</span>
      </div>

      {/* Hero Event Card */}
      <div className="cv-card overflow-hidden">
        <div className="relative h-56 sm:h-64 border-b border-black/10">
          <EventBannerImage
            src={selectedEvent.imageUrl}
            alt={selectedEvent.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-6 text-[#F3F1DC] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.04em] text-[#F3F1DC]/80">
                {selectedEvent.status === 'Today' ? 'Live event' : selectedEvent.status} ·{' '}
                {selectedEvent.city}
              </div>
              <h1 className="cv-display text-[32px] sm:text-[38px] text-[#F3F1DC] leading-[1.02] mt-1">
                {selectedEvent.title}
              </h1>
              <p className="text-sm font-normal text-[#F3F1DC]/85 mt-1">{selectedEvent.subtitle}</p>
            </div>
            <div className="bg-[#F3F1DC] rounded-full self-start sm:self-end">
              <StatusChip variant={selectedEvent.status === 'Past' ? 'no-team' : 'on-site'}>
                {selectedEvent.assignmentStatus}
              </StatusChip>
            </div>
          </div>
        </div>

        {/* Info Grid */}
        <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-[12px] border border-[#2E45FF]/20 bg-[#2E45FF]/10 text-[#2E45FF] flex items-center justify-center shrink-0">
                <Calendar className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-medium text-[#5E5B4C]">Date</div>
                <div className="text-sm font-semibold text-black mt-0.5">
                  {selectedEvent.dateLabel}
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-[12px] border border-[#2E45FF]/20 bg-[#2E45FF]/10 text-[#2E45FF] flex items-center justify-center shrink-0">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-medium text-[#5E5B4C]">Time &amp; Call time</div>
                <div className="text-sm font-semibold text-black tabular-nums mt-0.5">
                  {selectedEvent.timeLabel}
                </div>
                <div className="text-xs font-normal text-[#5E5B4C] mt-0.5">
                  Staff call time: {selectedEvent.callTime}
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-[12px] border border-[#2E45FF]/20 bg-[#2E45FF]/10 text-[#2E45FF] flex items-center justify-center shrink-0">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-medium text-[#5E5B4C]">Location</div>
                <div className="text-sm font-semibold text-black mt-0.5">{selectedEvent.venue}</div>
                <div className="text-xs font-normal text-[#5E5B4C] mt-0.5">
                  {selectedEvent.entrance}
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 lg:border-l lg:border-black/10 lg:pl-6 flex flex-col justify-between">
            <div>
              <h2 className="text-xs font-medium text-[#5E5B4C]">Event briefing</h2>
              <p className="text-sm font-normal text-black leading-relaxed mt-2">
                {selectedEvent.info}
              </p>
            </div>
            <div className="mt-5 pt-4 border-t border-black/10 flex flex-wrap gap-6 text-xs font-medium text-[#5E5B4C]">
              <div>
                Assigned staff:{' '}
                <strong className="font-semibold text-black tabular-nums">{eventStaffCount}</strong>
              </div>
              <div>
                Active teams:{' '}
                <strong className="font-semibold text-black tabular-nums">{eventTeamsCount}</strong>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Shortcuts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 space-y-3">
          <h2 className="text-xl font-semibold text-black leading-snug">Manage event</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => navigateTo('staff', selectedEvent.id)}
              className="p-4 sm:p-5 rounded-[16px] bg-[#2E45FF] hover:bg-[#2338E6] active:translate-y-px text-[#F3F1DC] shadow-[0_4px_12px_rgba(0,0,0,0.08)] text-left flex items-center justify-between transition-all duration-150 cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <Users className="w-5 h-5 shrink-0" />
                <div>
                  <div className="font-semibold text-sm">Event Staff</div>
                  <div className="text-xs text-[#F3F1DC]/80 mt-0.5">
                    Confirmed &amp; on-site status
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => navigateTo('teams', selectedEvent.id)}
              className="cv-card cv-card--interactive p-4 sm:p-5 text-left flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <Users className="w-5 h-5 text-[#2E45FF] shrink-0" />
                <div>
                  <div className="font-semibold text-sm text-black">Team Management</div>
                  <div className="text-xs font-normal text-[#5E5B4C] mt-0.5">
                    Captains &amp; Allocation Tracker
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#5E5B4C] shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => navigateTo('monitor', selectedEvent.id)}
              className="cv-card cv-card--interactive p-4 sm:p-5 text-left flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <Activity className="w-5 h-5 text-[#2E45FF] shrink-0" />
                <div>
                  <div className="font-semibold text-sm text-black">Event Monitor</div>
                  <div className="text-xs font-normal text-[#5E5B4C] mt-0.5">
                    Attendance, ratings &amp; fines
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#5E5B4C] shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => navigateTo('expenses', selectedEvent.id)}
              className="cv-card cv-card--interactive p-4 sm:p-5 text-left flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <Receipt className="w-5 h-5 text-[#2E45FF] shrink-0" />
                <div>
                  <div className="font-semibold text-sm text-black">Expenses</div>
                  <div className="text-xs font-normal text-[#5E5B4C] mt-0.5">
                    Salary, long fare, TE &amp; deductions
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#5E5B4C] shrink-0" />
            </button>
          </div>
        </section>

        <section className="lg:col-span-5 space-y-3">
          <h2 className="text-xl font-semibold text-black leading-snug">Support &amp; requests</h2>
          <div className="cv-card overflow-hidden divide-y divide-black/10">
            <button
              type="button"
              onClick={() => navigateTo('reports', selectedEvent.id)}
              className="w-full p-4 flex items-center justify-between hover:bg-black/4 transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-3 text-sm font-semibold text-black">
                <UserPlus className="w-4 h-4 text-[#2E45FF]" />
                Report Shortage
              </span>
              <ChevronRight className="w-4 h-4 text-[#5E5B4C]" />
            </button>

            <button
              type="button"
              onClick={() => navigateTo('reports', selectedEvent.id)}
              className="w-full p-4 flex items-center justify-between hover:bg-black/4 transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-3 text-sm font-semibold text-black">
                <Flag className="w-4 h-4 text-[#2E45FF]" />
                Escalate an Issue
              </span>
              <ChevronRight className="w-4 h-4 text-[#5E5B4C]" />
            </button>

            <button
              type="button"
              onClick={() => navigateTo('reports', selectedEvent.id)}
              className="w-full p-4 flex items-center justify-between text-[#9B2C2C] hover:bg-[#C53030]/8 transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-3 text-sm font-semibold">
                <XCircle className="w-4 h-4" />
                Request Cancellation
              </span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
