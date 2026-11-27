import React, { useState } from 'react';
import { CheckCircle2, Clock, MapPin, Phone, Search, Shield, Users } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { StaffMember } from '../types';
import { AvatarBadge, EmptyState, EventSelector, ModalDialog, StatusChip } from './ui';

type StaffFilter = 'All' | 'Confirmed' | 'Temp Badge' | 'On-site' | 'Without Team';

export const StaffView: React.FC = () => {
  const {
    events,
    selectedEventId,
    setSelectedEventId,
    staff,
    teams,
    toggleStaffOnSite,
    navigateTo,
  } = useApp();

  const [filter, setFilter] = useState<StaffFilter>('All');
  const [query, setQuery] = useState('');
  const [inspectingStaff, setInspectingStaff] = useState<StaffMember | null>(null);

  const eventStaff = staff.filter((s) => s.eventId === selectedEventId);
  const eventTeams = teams.filter((t) => t.eventId === selectedEventId);

  const confirmedCount = eventStaff.filter((s) => s.badgeType === 'Confirmed').length;
  const tempBadgeCount = eventStaff.filter((s) => s.badgeType === 'Temp badge').length;
  const onSiteCount = eventStaff.filter((s) => s.onSite).length;
  const noTeamCount = eventStaff.filter((s) => !s.teamId).length;

  const filteredStaff = eventStaff.filter((member) => {
    if (filter === 'Confirmed' && member.badgeType !== 'Confirmed') return false;
    if (filter === 'Temp Badge' && member.badgeType !== 'Temp badge') return false;
    if (filter === 'On-site' && !member.onSite) return false;
    if (filter === 'Without Team' && member.teamId !== null) return false;
    if (query.trim()) {
      const q = query.toLowerCase();
      return (
        member.name.toLowerCase().includes(q) ||
        member.role.toLowerCase().includes(q) ||
        (member.counterZone || '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  const getTeamName = (teamId: string | null) => {
    if (!teamId) return 'No Team';
    return eventTeams.find((t) => t.id === teamId)?.name || 'Assigned';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-black/12">
        <div>
          <h1 className="cv-display text-[34px] sm:text-[40px] text-black leading-[1.02]">
            Event Staff
          </h1>
          <p className="text-sm font-normal text-[#5E5B4C] mt-2 leading-relaxed">
            Track confirmed attendance, temporary badges, and on-site check-ins.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigateTo('teams', selectedEventId)}
          className="cv-btn cv-btn--primary self-start"
        >
          <Shield className="w-4 h-4" />
          <span>Captains &amp; Teams</span>
        </button>
      </div>

      <EventSelector
        events={events}
        selectedEventId={selectedEventId}
        onChange={setSelectedEventId}
      />

      {/* 4-column Stats Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="cv-card p-4 sm:p-5">
          <div className="text-3xl font-semibold text-black tabular-nums leading-none">
            {confirmedCount}
          </div>
          <div className="text-xs font-medium text-[#5E5B4C] mt-2">Confirmed</div>
        </div>
        <div className="cv-card p-4 sm:p-5 border-dashed border-black/20">
          <div className="text-3xl font-semibold text-black tabular-nums leading-none">
            {tempBadgeCount}
          </div>
          <div className="text-xs font-medium text-[#5E5B4C] mt-2">Temp Badges</div>
        </div>
        <div className="cv-card p-4 sm:p-5">
          <div className="text-3xl font-semibold text-[#2E45FF] tabular-nums leading-none">
            {onSiteCount}
          </div>
          <div className="text-xs font-medium text-[#5E5B4C] mt-2">On-site</div>
        </div>
        <div className="cv-card p-4 sm:p-5">
          <div className="text-3xl font-semibold text-black tabular-nums leading-none">
            {noTeamCount}
          </div>
          <div className="text-xs font-medium text-[#5E5B4C] mt-2">No Team</div>
        </div>
      </div>

      {/* Filters (Pill Chips) & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(['All', 'Confirmed', 'Temp Badge', 'On-site', 'Without Team'] as StaffFilter[]).map(
            (item) => (
              <button
                key={item}
                type="button"
                onClick={() => setFilter(item)}
                className={`cv-chip ${filter === item ? 'is-active' : ''}`}
              >
                {item}
              </button>
            )
          )}
        </div>

        <div className="cv-input-wrap w-full md:w-64">
          <Search className="w-4 h-4 text-[#5E5B4C] shrink-0" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search staff or zone..."
            className="cv-input"
          />
        </div>
      </div>

      {/* Staff List */}
      <div className="text-xs font-medium text-[#5E5B4C] tabular-nums">
        Showing {filteredStaff.length} of {eventStaff.length} staff
      </div>

      {filteredStaff.length === 0 ? (
        <EmptyState
          icon={<Users className="w-6 h-6" />}
          title="No matching staff"
          description="Try clearing your search or selecting another filter chip."
          action={
            <button
              type="button"
              onClick={() => {
                setFilter('All');
                setQuery('');
              }}
              className="cv-btn cv-btn--secondary cv-btn--sm"
            >
              Reset Filters
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filteredStaff.map((member) => (
            <div
              key={member.id}
              className="cv-card p-4 flex items-center justify-between gap-3"
            >
              <button
                type="button"
                onClick={() => setInspectingStaff(member)}
                className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer"
              >
                <AvatarBadge initials={member.initials} name={member.name} />
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-sm text-black truncate">{member.name}</div>
                  <div className="text-xs font-normal text-[#5E5B4C] truncate mt-0.5">
                    {member.role}
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <StatusChip
                      variant={member.badgeType === 'Confirmed' ? 'confirmed' : 'temp'}
                    >
                      {member.badgeType === 'Confirmed' ? 'Confirmed' : 'Temp'}
                    </StatusChip>
                    <StatusChip variant={member.onSite ? 'on-site' : 'no-team'}>
                      {member.onSite ? 'On-site' : 'Not on-site'}
                    </StatusChip>
                    {!member.teamId ? (
                      <StatusChip variant="no-team">No Team</StatusChip>
                    ) : (
                      <span className="text-xs font-medium text-[#5E5B4C] truncate">
                        · {getTeamName(member.teamId)}
                      </span>
                    )}
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => toggleStaffOnSite(member.id)}
                title={member.onSite ? 'Mark Not on-site' : 'Check in On-site'}
                className={`cv-btn cv-btn--sm shrink-0 ${
                  member.onSite ? 'cv-btn--primary' : 'cv-btn--secondary'
                }`}
              >
                {member.onSite ? 'Checked in' : 'Check in'}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Staff Info Modal */}
      <ModalDialog
        open={!!inspectingStaff}
        onClose={() => setInspectingStaff(null)}
        title="Staff Info"
      >
        {inspectingStaff && (
          <div className="space-y-5">
            <div className="flex items-center gap-4">
              <AvatarBadge
                initials={inspectingStaff.initials}
                name={inspectingStaff.name}
                size="lg"
              />
              <div>
                <h4 className="font-semibold text-lg text-black">{inspectingStaff.name}</h4>
                <p className="text-sm font-normal text-[#5E5B4C]">{inspectingStaff.role}</p>
              </div>
            </div>

            <div className="rounded-[12px] border border-black/12 bg-[#F3F1DC] divide-y divide-black/10 text-sm">
              <div className="p-3.5 flex items-center gap-3 text-black">
                <MapPin className="w-4 h-4 text-[#2E45FF] shrink-0" />
                <span>
                  Team: <strong className="font-semibold">{getTeamName(inspectingStaff.teamId)}</strong>
                </span>
              </div>
              <div className="p-3.5 flex items-center gap-3 text-black">
                <Phone className="w-4 h-4 text-[#2E45FF] shrink-0" />
                <span className="tabular-nums font-medium">{inspectingStaff.phone}</span>
              </div>
              <div className="p-3.5 flex items-center gap-3 text-black">
                <Clock className="w-4 h-4 text-[#2E45FF] shrink-0" />
                <span className="tabular-nums font-medium">Shift: {inspectingStaff.shiftHours}</span>
              </div>
              <div className="p-3.5 flex items-center gap-3 text-black">
                <CheckCircle2 className="w-4 h-4 text-[#2E45FF] shrink-0" />
                <span className="font-medium">
                  Status: {inspectingStaff.badgeType} ·{' '}
                  {inspectingStaff.onSite ? 'On-site' : 'Not on-site'}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  toggleStaffOnSite(inspectingStaff.id);
                  setInspectingStaff((prev) =>
                    prev ? { ...prev, onSite: !prev.onSite } : null
                  );
                }}
                className="cv-btn cv-btn--secondary"
              >
                {inspectingStaff.onSite ? 'Mark Off-site' : 'Mark On-site'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setInspectingStaff(null);
                  navigateTo('teams', selectedEventId);
                }}
                className="cv-btn cv-btn--primary"
              >
                Manage Team
              </button>
            </div>
          </div>
        )}
      </ModalDialog>
    </div>
  );
};
