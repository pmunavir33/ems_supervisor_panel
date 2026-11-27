import React, { useState } from 'react';
import { ChevronRight, Clock, MapPin } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EventBannerImage, StatusChip } from './ui';

export const EventsView: React.FC = () => {
  const { events, navigateTo } = useApp();
  const [tab, setTab] = useState<'Upcoming' | 'Past'>('Upcoming');

  const filtered = events.filter((e) =>
    tab === 'Upcoming' ? e.status === 'Today' || e.status === 'Upcoming' : e.status === 'Past'
  );

  return (
    <div className="space-y-6">
      <div className="pb-5 border-b border-black/12">
        <h1 className="cv-display text-[34px] sm:text-[40px] text-black leading-[1.02]">
          My Events
        </h1>
        <p className="text-sm font-normal text-[#5E5B4C] mt-2 leading-relaxed">
          Your assigned schedule across upcoming and completed shifts.
        </p>
      </div>

      {/* Crewvo Pill Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="cv-tabs w-fit" role="tablist">
          {(['Upcoming', 'Past'] as const).map((option) => (
            <button
              key={option}
              type="button"
              role="tab"
              aria-selected={tab === option}
              onClick={() => setTab(option)}
              className={`cv-tab ${tab === option ? 'is-active' : ''}`}
            >
              {option}
            </button>
          ))}
        </div>

        <div className="text-xs font-medium text-[#5E5B4C] tabular-nums">
          {tab === 'Upcoming' ? 'Assigned to you' : 'Previously assigned'} · {filtered.length} events
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((evt) => (
          <button
            key={evt.id}
            type="button"
            onClick={() => navigateTo('event-details', evt.id)}
            className="cv-card cv-card--interactive overflow-hidden text-left flex flex-col group"
          >
            <div className="relative h-40 w-full border-b border-black/10 overflow-hidden">
              <EventBannerImage
                src={evt.imageUrl}
                alt={evt.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
              <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2">
                <span className="px-2.5 py-1 rounded-full bg-black/80 text-[#F3F1DC] text-xs font-medium backdrop-blur-xs">
                  {evt.dateLabel}
                </span>
                <div className="bg-[#F3F1DC] rounded-full">
                  <StatusChip
                    variant={
                      evt.status === 'Today'
                        ? 'on-site'
                        : evt.status === 'Past'
                        ? 'no-team'
                        : 'confirmed'
                    }
                  >
                    {evt.status === 'Today' ? 'Today · Live' : evt.assignmentStatus}
                  </StatusChip>
                </div>
              </div>
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h2 className="font-semibold text-lg text-black leading-snug">{evt.title}</h2>
                  <ChevronRight className="w-4 h-4 text-[#5E5B4C] shrink-0 mt-1" />
                </div>
                <p className="text-sm font-normal text-[#5E5B4C] mt-1">{evt.subtitle}</p>
              </div>

              <div className="pt-3 border-t border-black/10 space-y-1.5 text-xs font-normal text-black">
                <div className="flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-[#2E45FF] shrink-0" />
                  <span className="tabular-nums font-medium">{evt.timeLabel}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-[#2E45FF] shrink-0" />
                  <span className="truncate text-[#5E5B4C]">{evt.venue}</span>
                </div>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
