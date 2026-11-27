import React, { useState } from 'react';
import { Calendar, ChevronDown, ChevronRight, MapPin, Plus, Search, Users } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { EventLifecycleStatus, InvoiceFoodItem } from '../../types';
import { EmptyState, ModalDialog, StatusChip } from '../ui';

type EventFilter = 'All' | EventLifecycleStatus;

export const AdminEventsView: React.FC = () => {
  const { events, adminEventMeta, otherExpenses, createAdminEvent, navigateAdmin } = useApp();

  const [filter, setFilter] = useState<EventFilter>('All');
  const [query, setQuery] = useState('');
  const [createOpen, setCreateOpen] = useState(false);

  // Create Event Form State
  const [title, setTitle] = useState('');
  const [eventTeamName, setEventTeamName] = useState('');
  const [placeName, setPlaceName] = useState('');
  const [mapsUrl, setMapsUrl] = useState('');
  const [roundTripKm, setRoundTripKm] = useState('30');
  const [isLongDistance, setIsLongDistance] = useState(false);
  const [isoDate, setIsoDate] = useState('2026-12-18');
  const [timeLabel, setTimeLabel] = useState('4:00 PM – 11:00 PM');
  const [callTime, setCallTime] = useState('2:30 PM IST');
  const [guestCount, setGuestCount] = useState('350');
  const [eventModel, setEventModel] = useState('Hindu');
  const [staffRequired, setStaffRequired] = useState('10');
  const [counterCaptainRequired, setCounterCaptainRequired] = useState('2');
  const [supervisorRequired, setSupervisorRequired] = useState('1');
  const [reservedCaptainRequired, setReservedCaptainRequired] = useState('2');
  const [clientName, setClientName] = useState('');
  const [clientState, setClientState] = useState<'Kerala' | 'Outside Kerala'>('Kerala');
  const [hasFoodPackage, setHasFoodPackage] = useState(false);

  const previewTe = Math.max(0, Number(roundTripKm) || 0) * otherExpenses.travelRatePerKm;

  const filteredEvents = events.filter((evt) => {
    const meta = adminEventMeta.find((m) => m.eventId === evt.id);
    const status = meta?.openStatus || 'OPEN';
    if (filter !== 'All' && status !== filter) return false;
    if (query.trim()) {
      const q = query.toLowerCase();
      return (
        evt.title.toLowerCase().includes(q) ||
        (meta?.eventTeamName || '').toLowerCase().includes(q) ||
        (meta?.placeName || evt.venue).toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const defaultFoodItems: InvoiceFoodItem[] = hasFoodPackage
      ? [
          {
            id: `fd-${Date.now()}-1`,
            category: 'Welcome Drink',
            itemName: 'Fresh Lime Mint',
            quantity: Math.max(1, Number(guestCount) || 100),
            rate: 45,
          },
          {
            id: `fd-${Date.now()}-2`,
            category: 'Rice Type',
            itemName: 'Malabar Ghee Rice',
            quantity: Math.max(1, Number(guestCount) || 100),
            rate: 160,
          },
        ]
      : [];

    const created = createAdminEvent({
      title,
      eventTeamName: eventTeamName || 'Crewvo Operations Unit',
      placeName,
      mapsUrl,
      roundTripKm: Number(roundTripKm) || 0,
      isLongDistance,
      isoDate,
      timeLabel,
      callTime,
      guestCount: Number(guestCount) || 100,
      eventModel,
      staffRequired: Number(staffRequired) || 0,
      counterCaptainRequired: Number(counterCaptainRequired) || 0,
      supervisorRequired: Number(supervisorRequired) || 0,
      reservedCaptainRequired: Number(reservedCaptainRequired) || 0,
      clientName: clientName || title,
      clientState,
      hasFoodPackage,
      foodItems: defaultFoodItems,
    });
    setCreateOpen(false);
    setTitle('');
    setEventTeamName('');
    setPlaceName('');
    setMapsUrl('');
    setClientName('');
    navigateAdmin('admin-event-details', created.id);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-black/12">
        <div>
          <h1 className="cv-display text-[34px] sm:text-[40px] text-black leading-[1.02]">
            Events
          </h1>
          <p className="text-sm font-normal text-[#5E5B4C] mt-2 leading-relaxed">
            Create OPEN events, configure seat capacities including reserved Captain seats, and monitor live joins.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="cv-btn cv-btn--primary self-start"
        >
          <Plus className="w-4 h-4" />
          <span>Create Event</span>
        </button>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(['All', 'OPEN', 'CLOSED', 'CANCELLED'] as EventFilter[]).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setFilter(item)}
              className={`cv-chip ${filter === item ? 'is-active' : ''}`}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="cv-input-wrap w-full md:w-72">
          <Search className="w-4 h-4 text-[#5E5B4C] shrink-0" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search event, team, or place..."
            className="cv-input"
          />
        </div>
      </div>

      {filteredEvents.length === 0 ? (
        <EmptyState
          icon={<Calendar className="w-6 h-6" />}
          title="No matching events"
          description="Try another filter or create a new OPEN event."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredEvents.map((evt) => {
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
            const tePerPerson = (meta?.roundTripKm ?? 0) * otherExpenses.travelRatePerKm;

            return (
              <div
                key={evt.id}
                onClick={() => navigateAdmin('admin-event-details', evt.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') navigateAdmin('admin-event-details', evt.id);
                }}
                className="cv-card cv-card--interactive p-5 space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#2E45FF] uppercase tracking-[0.04em]">
                      {meta?.eventModel || evt.category} · {meta?.guestCount ?? 0} Guests
                    </div>
                    <h2 className="text-lg font-semibold text-black truncate mt-0.5">{evt.title}</h2>
                    <div className="text-xs text-[#5E5B4C] mt-0.5 truncate">
                      Team: {meta?.eventTeamName || 'Operations'}
                    </div>
                  </div>
                  <StatusChip
                    variant={
                      meta?.openStatus === 'OPEN'
                        ? 'on-site'
                        : meta?.openStatus === 'CANCELLED'
                        ? 'rejected'
                        : 'confirmed'
                    }
                  >
                    {meta?.openStatus || 'OPEN'}
                  </StatusChip>
                </div>

                <div className="space-y-1.5 text-xs text-[#5E5B4C]">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 shrink-0" />
                    <span className="tabular-nums">
                      {evt.dateLabel} · {evt.timeLabel} (Call: {evt.callTime})
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">
                      {meta?.placeName || evt.venue} · {meta?.roundTripKm ?? 0} km RT (TE ₹{tePerPerson})
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t border-black/10 flex items-center justify-between text-xs tabular-nums">
                  <div className="flex items-center gap-4">
                    <span className="flex items-center gap-1.5 text-black font-semibold">
                      <Users className="w-3.5 h-3.5 text-[#2E45FF]" />
                      {conf} / {req} confirmed
                    </span>
                    <span className="text-[#5E5B4C]">{vac} vacant</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#5E5B4C]" />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Event Modal */}
      <ModalDialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create New Event"
        description="Saved as OPEN so Staff and Captains can join immediately. No Captain assignment here."
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          <div>
            <label className="cv-field__label">Event Name</label>
            <div className="cv-input-wrap">
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Cochin Heritage Wedding"
                className="cv-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="cv-field__label">Event Team Name</label>
              <div className="cv-input-wrap">
                <input
                  type="text"
                  required
                  value={eventTeamName}
                  onChange={(e) => setEventTeamName(e.target.value)}
                  placeholder="e.g. Malabar Catering Crew"
                  className="cv-input"
                />
              </div>
            </div>
            <div>
              <label className="cv-field__label">Event Model</label>
              <div className="cv-input-wrap">
                <select
                  value={eventModel}
                  onChange={(e) => setEventModel(e.target.value)}
                  className="cv-select"
                >
                  {['Islamic', 'Hindu', 'Christian', 'Local', 'Intimate', 'Corporate'].map((m) => (
                    <option key={m} value={m} className="bg-[#F3F1DC] text-black">
                      {m}
                    </option>
                  ))}
                </select>
                <span className="cv-select-wrap__chevron">
                  <ChevronDown className="w-4 h-4" />
                </span>
              </div>
            </div>
          </div>

          {/* Merged Location Field */}
          <div className="rounded-[14px] border border-black/12 p-3.5 space-y-3 bg-black/[0.03]">
            <div className="text-xs font-semibold text-black">
              Location (Place Name + Google Maps URL)
            </div>
            <div className="cv-input-wrap">
              <input
                type="text"
                required
                value={placeName}
                onChange={(e) => setPlaceName(e.target.value)}
                placeholder="Place name (e.g. Bolgatty Palace, Kochi)"
                className="cv-input"
              />
            </div>
            <div className="cv-input-wrap">
              <input
                type="url"
                value={mapsUrl}
                onChange={(e) => setMapsUrl(e.target.value)}
                placeholder="https://maps.google.com/?q=..."
                className="cv-input"
              />
            </div>
            <div className="grid grid-cols-2 gap-3 items-center">
              <div>
                <label className="cv-field__label">Round-trip Distance (km)</label>
                <div className="cv-input-wrap">
                  <input
                    type="number"
                    min={0}
                    required
                    value={roundTripKm}
                    onChange={(e) => setRoundTripKm(e.target.value)}
                    className="cv-input tabular-nums"
                  />
                </div>
              </div>
              <div className="text-xs text-[#5E5B4C] pt-5">
                Auto TE ({otherExpenses.travelRatePerKm} ₹/km):{' '}
                <strong className="text-[#2E45FF] tabular-nums">₹{previewTe}</strong>
              </div>
            </div>
            <label className="cv-choice">
              <input
                type="checkbox"
                checked={isLongDistance}
                onChange={(e) => setIsLongDistance(e.target.checked)}
                className="cv-choice__input"
              />
              <span className="cv-checkbox__box" aria-hidden="true">
                {isLongDistance && '✓'}
              </span>
              <span className="text-xs font-medium text-black">
                Long-distance event (+₹{otherExpenses.longFareAmount} Long Fare)
              </span>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="cv-field__label">Date</label>
              <div className="cv-input-wrap">
                <input
                  type="date"
                  required
                  value={isoDate}
                  onChange={(e) => setIsoDate(e.target.value)}
                  className="cv-input"
                />
              </div>
            </div>
            <div>
              <label className="cv-field__label">Reporting / Call Time</label>
              <div className="cv-input-wrap">
                <input
                  type="text"
                  required
                  value={callTime}
                  onChange={(e) => setCallTime(e.target.value)}
                  className="cv-input"
                />
              </div>
            </div>
            <div>
              <label className="cv-field__label">Guest Count</label>
              <div className="cv-input-wrap">
                <input
                  type="number"
                  min={1}
                  required
                  value={guestCount}
                  onChange={(e) => setGuestCount(e.target.value)}
                  className="cv-input tabular-nums"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="cv-field__label">Shift Window</label>
            <div className="cv-input-wrap">
              <input
                type="text"
                required
                value={timeLabel}
                onChange={(e) => setTimeLabel(e.target.value)}
                className="cv-input"
              />
            </div>
          </div>

          <div className="rounded-[14px] border border-black/12 p-3.5 space-y-3">
            <div className="text-xs font-semibold text-black">
              Required Seats by Position (Captains self-select reserved seats)
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="cv-field__label">Staff</label>
                <div className="cv-input-wrap">
                  <input
                    type="number"
                    min={0}
                    value={staffRequired}
                    onChange={(e) => setStaffRequired(e.target.value)}
                    className="cv-input tabular-nums"
                  />
                </div>
              </div>
              <div>
                <label className="cv-field__label">Counter Captain</label>
                <div className="cv-input-wrap">
                  <input
                    type="number"
                    min={0}
                    value={counterCaptainRequired}
                    onChange={(e) => setCounterCaptainRequired(e.target.value)}
                    className="cv-input tabular-nums"
                  />
                </div>
              </div>
              <div>
                <label className="cv-field__label">Supervisor</label>
                <div className="cv-input-wrap">
                  <input
                    type="number"
                    min={0}
                    value={supervisorRequired}
                    onChange={(e) => setSupervisorRequired(e.target.value)}
                    className="cv-input tabular-nums"
                  />
                </div>
              </div>
              <div>
                <label className="cv-field__label">Reserved Captain Seats</label>
                <div className="cv-input-wrap">
                  <input
                    type="number"
                    min={0}
                    value={reservedCaptainRequired}
                    onChange={(e) => setReservedCaptainRequired(e.target.value)}
                    className="cv-input tabular-nums"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="cv-field__label">Client Name</label>
              <div className="cv-input-wrap">
                <input
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="For billing & invoice"
                  className="cv-input"
                />
              </div>
            </div>
            <div>
              <label className="cv-field__label">Client State (GST)</label>
              <div className="cv-input-wrap">
                <select
                  value={clientState}
                  onChange={(e) => setClientState(e.target.value as 'Kerala' | 'Outside Kerala')}
                  className="cv-select"
                >
                  <option value="Kerala" className="bg-[#F3F1DC] text-black">
                    Inside Kerala (CGST 9% + SGST 9%)
                  </option>
                  <option value="Outside Kerala" className="bg-[#F3F1DC] text-black">
                    Outside Kerala (IGST 18%)
                  </option>
                </select>
                <span className="cv-select-wrap__chevron">
                  <ChevronDown className="w-4 h-4" />
                </span>
              </div>
            </div>
          </div>

          <label className="cv-choice">
            <input
              type="checkbox"
              checked={hasFoodPackage}
              onChange={(e) => setHasFoodPackage(e.target.checked)}
              className="cv-choice__input"
            />
            <span className="cv-checkbox__box" aria-hidden="true">
              {hasFoodPackage && '✓'}
            </span>
            <span className="text-xs font-medium text-black">
              Client bought Food Package (appears on Invoice)
            </span>
          </label>

          <button type="submit" className="cv-btn cv-btn--primary cv-btn--block">
            Save Event as OPEN
          </button>
        </form>
      </ModalDialog>
    </div>
  );
};
