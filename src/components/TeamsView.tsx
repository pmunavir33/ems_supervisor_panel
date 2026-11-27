import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRightLeft,
  Check,
  ChevronDown,
  ChevronRight,
  Info,
  Plus,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { StaffMember, Team } from '../types';
import { AvatarBadge, EmptyState, EventSelector, ModalDialog, StatusChip } from './ui';

type TeamsSubView = 'hub' | 'captains' | 'create-team' | 'team-detail' | 'allocation';

export const TeamsView: React.FC = () => {
  const {
    events,
    selectedEventId,
    setSelectedEventId,
    staff,
    teams,
    createTeam,
    moveStaff,
    assignStaffToTeam,
  } = useApp();

  const [subView, setSubView] = useState<TeamsSubView>('hub');
  const [activeTeamId, setActiveTeamId] = useState<string | null>(null);

  // Create team form state
  const [teamName, setTeamName] = useState('');
  const [chosenCaptainId, setChosenCaptainId] = useState('');
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>([]);
  const [confirmCreateOpen, setConfirmCreateOpen] = useState(false);

  // Move staff modal state
  const [movingMember, setMovingMember] = useState<StaffMember | null>(null);
  const [moveTargetTeamId, setMoveTargetTeamId] = useState('');

  // Add staff modal state
  const [addStaffModalOpen, setAddStaffModalOpen] = useState(false);

  // Assign from Allocation Tracker modal state
  const [assigningMember, setAssigningMember] = useState<StaffMember | null>(null);
  const [assignTargetTeamId, setAssignTargetTeamId] = useState('');

  const currentEvent = events.find((e) => e.id === selectedEventId) || events[0];
  const eventStaff = staff.filter((s) => s.eventId === selectedEventId);
  const eventTeams = teams.filter((t) => t.eventId === selectedEventId);

  const unassignedOnSiteStaff = eventStaff.filter((s) => s.onSite && !s.teamId);
  const allUnassignedStaff = eventStaff.filter((s) => !s.teamId);
  const availableCaptains = eventStaff.filter((s) => s.onSite && s.isCaptainEligible);

  const activeTeam: Team | undefined =
    eventTeams.find((t) => t.id === activeTeamId) || eventTeams[0];

  const getStaffById = (id: string) => eventStaff.find((s) => s.id === id);

  const openCreateTeamFlow = (preselectedCaptainId?: string) => {
    const fallbackCap =
      preselectedCaptainId ||
      availableCaptains.find((c) => !c.teamId)?.id ||
      availableCaptains[0]?.id ||
      '';
    setTeamName('');
    setChosenCaptainId(fallbackCap);
    setSelectedMemberIds([]);
    setSubView('create-team');
  };

  const toggleMemberSelection = (id: string) => {
    setSelectedMemberIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleConfirmCreateTeam = () => {
    if (!teamName.trim() || !chosenCaptainId) return;
    const created = createTeam(selectedEventId, teamName, chosenCaptainId, selectedMemberIds);
    setConfirmCreateOpen(false);
    setActiveTeamId(created.id);
    setSubView('team-detail');
  };

  const openMoveModal = (member: StaffMember) => {
    const otherTeams = eventTeams.filter((t) => t.id !== member.teamId);
    setMovingMember(member);
    setMoveTargetTeamId(otherTeams[0]?.id || '');
  };

  const handleConfirmMove = () => {
    if (!movingMember || !moveTargetTeamId) return;
    moveStaff(movingMember.id, moveTargetTeamId);
    setMovingMember(null);
  };

  const openAssignModal = (member: StaffMember) => {
    setAssigningMember(member);
    setAssignTargetTeamId(eventTeams[0]?.id || '');
  };

  const handleConfirmAssign = () => {
    if (!assigningMember || !assignTargetTeamId) return;
    assignStaffToTeam(assigningMember.id, assignTargetTeamId);
    setAssigningMember(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-black/12">
        <div className="flex items-start gap-3">
          {subView !== 'hub' && (
            <button
              type="button"
              onClick={() => setSubView('hub')}
              className="cv-btn cv-btn--secondary cv-btn--sm mt-1"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Teams</span>
            </button>
          )}
          <div>
            <h1 className="cv-display text-[34px] sm:text-[40px] text-black leading-[1.02]">
              {subView === 'hub' && 'Teams'}
              {subView === 'captains' && 'Captain Section'}
              {subView === 'create-team' && 'Create Team'}
              {subView === 'team-detail' && (activeTeam?.name || 'Team Detail')}
              {subView === 'allocation' && 'Allocation Tracker'}
            </h1>
            <p className="text-sm font-normal text-[#5E5B4C] mt-2 leading-relaxed">
              {subView === 'hub' && 'Counter teams, captains, and live floor allocation.'}
              {subView === 'captains' && 'Choose an on-site counter captain to start a new team.'}
              {subView === 'create-team' && 'Name the counter team and assign available staff.'}
              {subView === 'team-detail' &&
                `${currentEvent.title} · ${activeTeam?.memberIds.length || 0} members`}
              {subView === 'allocation' &&
                'On-site staff currently waiting for a team assignment.'}
            </p>
          </div>
        </div>

        {/* Sub-view quick switcher */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setSubView('allocation')}
            className={`cv-btn ${
              subView === 'allocation' ? 'cv-btn--inverse' : 'cv-btn--secondary'
            }`}
          >
            Allocation Tracker ({allUnassignedStaff.length})
          </button>
          <button
            type="button"
            onClick={() => setSubView('captains')}
            className="cv-btn cv-btn--primary"
          >
            <Plus className="w-4 h-4" />
            <span>Create Team</span>
          </button>
        </div>
      </div>

      {subView === 'hub' && (
        <>
          <EventSelector
            events={events}
            selectedEventId={selectedEventId}
            onChange={(id) => {
              setSelectedEventId(id);
              setActiveTeamId(null);
            }}
          />

          <div className="flex items-center justify-between text-xs font-medium text-[#5E5B4C]">
            <span>Event teams</span>
            <span className="tabular-nums">
              {eventTeams.length} teams ·{' '}
              {eventTeams.reduce((acc, t) => acc + t.memberIds.length, 0)} assigned staff
            </span>
          </div>

          {eventTeams.length === 0 ? (
            <EmptyState
              icon={<Users className="w-6 h-6" />}
              title="No teams yet"
              description="Choose an available counter captain and assign on-site staff to organize this event floor."
              action={
                <button
                  type="button"
                  onClick={() => setSubView('captains')}
                  className="cv-btn cv-btn--primary"
                >
                  Choose Counter Captain
                </button>
              }
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {eventTeams.map((team) => {
                const captain = getStaffById(team.captainId);
                const onSiteInTeam = team.memberIds.filter((id) => getStaffById(id)?.onSite).length;
                return (
                  <button
                    key={team.id}
                    type="button"
                    onClick={() => {
                      setActiveTeamId(team.id);
                      setSubView('team-detail');
                    }}
                    className="cv-card cv-card--interactive p-5 text-left flex flex-col justify-between gap-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-semibold text-lg text-black leading-snug">{team.name}</h3>
                        <p className="text-xs font-normal text-[#5E5B4C] mt-0.5">
                          {team.locationLabel}
                        </p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#5E5B4C] shrink-0 mt-1" />
                    </div>

                    <div className="grid grid-cols-2 gap-3 py-3 border-y border-black/10">
                      <div>
                        <div className="text-xs font-medium text-[#5E5B4C]">Roster</div>
                        <div className="font-semibold text-sm text-black tabular-nums mt-0.5">
                          {team.memberIds.length} staff
                        </div>
                      </div>
                      <div>
                        <div className="text-xs font-medium text-[#5E5B4C]">On-site</div>
                        <div className="font-semibold text-sm text-[#2E45FF] tabular-nums mt-0.5">
                          {onSiteInTeam} checked in
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <AvatarBadge
                          initials={captain?.initials || 'CP'}
                          name={captain?.name || 'Captain'}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-black truncate">
                            {captain?.name || 'Unassigned'}
                          </div>
                          <div className="text-[11px] font-normal text-[#5E5B4C]">
                            Counter captain
                          </div>
                        </div>
                      </div>
                      <StatusChip variant="confirmed">Active</StatusChip>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Captain Section */}
      {subView === 'captains' && (
        <div className="space-y-5">
          <div className="rounded-[12px] border border-[#2E45FF]/25 bg-[#2E45FF]/10 p-4 flex items-center gap-3 text-sm font-medium text-[#2E45FF]">
            <ShieldCheck className="w-5 h-5 shrink-0" />
            <div>
              Counter operations: {availableCaptains.length} captains on-site and available for{' '}
              {currentEvent.title}.
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {availableCaptains.map((cap) => {
              const assignedTeam = eventTeams.find((t) => t.id === cap.teamId);
              return (
                <button
                  key={cap.id}
                  type="button"
                  onClick={() => openCreateTeamFlow(cap.id)}
                  className="cv-card cv-card--interactive p-4 text-left flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <AvatarBadge initials={cap.initials} name={cap.name} />
                    <div className="min-w-0">
                      <div className="font-semibold text-sm text-black truncate">{cap.name}</div>
                      <div className="text-xs font-normal text-[#5E5B4C] truncate">
                        {cap.specialty || cap.role}
                      </div>
                      <div className="text-xs font-normal text-[#5E5B4C] mt-1">
                        Current:{' '}
                        <strong className="font-semibold text-black">
                          {assignedTeam ? assignedTeam.name : 'Unassigned'}
                        </strong>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <StatusChip variant="on-site">On-site</StatusChip>
                    <ChevronRight className="w-4 h-4 text-[#5E5B4C]" />
                  </div>
                </button>
              );
            })}
          </div>

          <div className="rounded-[12px] border border-black/10 bg-black/4 p-4 flex items-center gap-3 text-xs font-medium text-[#5E5B4C]">
            <Info className="w-4 h-4 text-black shrink-0" />
            <span>Team assignments are applied after you review and confirm the new team.</span>
          </div>
        </div>
      )}

      {/* Create Team */}
      {subView === 'create-team' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 cv-card p-5 sm:p-6 space-y-5">
            <div className="pb-4 border-b border-black/10">
              <div className="text-xs font-medium text-[#5E5B4C]">Event</div>
              <div className="font-semibold text-base text-black mt-0.5">{currentEvent.title}</div>
              <div className="text-xs font-normal text-[#5E5B4C] mt-0.5">
                {currentEvent.dateLabel} · {currentEvent.venue}
              </div>
            </div>

            <div>
              <label className="cv-field__label">Team Name</label>
              <div className="cv-input-wrap">
                <input
                  type="text"
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  placeholder="e.g. Food Court Catering"
                  className="cv-input"
                />
              </div>
            </div>

            <div>
              <label className="cv-field__label">Choose Captain</label>
              <div className="cv-input-wrap">
                <select
                  value={chosenCaptainId}
                  onChange={(e) => setChosenCaptainId(e.target.value)}
                  className="cv-select"
                >
                  {availableCaptains.map((cap) => (
                    <option key={cap.id} value={cap.id} className="bg-[#F3F1DC] text-black">
                      {cap.name} · {cap.specialty || cap.role}
                    </option>
                  ))}
                </select>
                <span className="cv-select-wrap__chevron">
                  <ChevronDown className="w-4 h-4" />
                </span>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="button"
                disabled={!teamName.trim() || !chosenCaptainId}
                onClick={() => setConfirmCreateOpen(true)}
                className="cv-btn cv-btn--primary cv-btn--block"
              >
                Create Team &amp; Assign Staff
              </button>
              <p className="text-xs font-normal text-[#5E5B4C] mt-2 text-center">
                {teamName.trim()
                  ? `Ready to review ${selectedMemberIds.length} counter staff`
                  : 'Enter a team name and select counter staff'}
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 cv-card p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-black/10">
              <div>
                <h2 className="font-semibold text-base text-black">Select Counter Staff</h2>
                <p className="text-xs font-normal text-[#5E5B4C] mt-0.5">
                  Captain is automatically included. Recommended: 2–8 counter staff.
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#2E45FF]/12 text-[#2E45FF] text-xs font-semibold tabular-nums">
                Selected: {selectedMemberIds.length}
              </span>
            </div>

            <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1">
              {eventStaff
                .filter((s) => s.id !== chosenCaptainId)
                .map((member) => {
                  const checked = selectedMemberIds.includes(member.id);
                  return (
                    <label
                      key={member.id}
                      className={`cv-choice w-full justify-between p-3.5 rounded-[12px] border transition-colors ${
                        checked
                          ? 'border-[#2E45FF] bg-[#2E45FF]/10'
                          : 'border-black/12 bg-[#F3F1DC] hover:bg-black/4'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleMemberSelection(member.id)}
                          className="cv-choice__input"
                        />
                        <span className="cv-checkbox__box" aria-hidden="true">
                          {checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                        </span>
                        <AvatarBadge initials={member.initials} name={member.name} size="sm" />
                        <div className="min-w-0">
                          <div className="font-semibold text-sm text-black truncate">
                            {member.name}
                          </div>
                          <div className="text-xs font-normal text-[#5E5B4C] truncate">
                            {member.role} · {member.onSite ? 'On-site' : 'Not on-site'} ·{' '}
                            {member.teamId ? 'Currently assigned' : 'Unassigned'}
                          </div>
                        </div>
                      </div>
                    </label>
                  );
                })}
            </div>
          </div>
        </div>
      )}

      {/* Team Detail */}
      {subView === 'team-detail' && activeTeam && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 cv-card p-5 space-y-4">
            <div className="text-xs font-medium text-[#5E5B4C]">Team Captain</div>
            {(() => {
              const captain = getStaffById(activeTeam.captainId);
              return (
                <div className="flex items-center gap-3">
                  <AvatarBadge
                    initials={captain?.initials || 'CP'}
                    name={captain?.name || 'Captain'}
                  />
                  <div>
                    <div className="font-semibold text-base text-black">
                      {captain?.name || 'Captain'}
                    </div>
                    <div className="text-xs font-normal text-[#5E5B4C]">{captain?.role}</div>
                  </div>
                </div>
              );
            })()}
            <div className="pt-4 border-t border-black/10 text-xs font-normal text-[#5E5B4C] space-y-1.5">
              <div>
                Zone: <strong className="font-semibold text-black">{activeTeam.locationLabel}</strong>
              </div>
              <div>
                Total roster:{' '}
                <strong className="font-semibold text-black tabular-nums">
                  {activeTeam.memberIds.length} staff
                </strong>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setAddStaffModalOpen(true)}
              className="cv-btn cv-btn--primary cv-btn--block"
            >
              <Plus className="w-4 h-4" />
              <span>Add Staff</span>
            </button>
          </div>

          <div className="lg:col-span-8 cv-card p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-black/10">
              <h2 className="font-semibold text-base text-black">
                Team roster ({activeTeam.memberIds.length})
              </h2>
              <button
                type="button"
                onClick={() => setSubView('allocation')}
                className="text-xs font-semibold text-[#2E45FF] underline cursor-pointer"
              >
                Open Allocation Tracker
              </button>
            </div>

            <div className="divide-y divide-black/10">
              {activeTeam.memberIds.map((id) => {
                const member = getStaffById(id);
                if (!member) return null;
                const isCaptain = id === activeTeam.captainId;
                return (
                  <div key={id} className="py-3.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <AvatarBadge initials={member.initials} name={member.name} size="sm" />
                      <div className="min-w-0">
                        <div className="font-semibold text-sm text-black flex items-center gap-2 truncate">
                          <span>{member.name}</span>
                          {isCaptain && <StatusChip variant="confirmed">Captain</StatusChip>}
                        </div>
                        <div className="text-xs font-normal text-[#5E5B4C] truncate">
                          {member.role}
                        </div>
                      </div>
                    </div>

                    {eventTeams.length > 1 && !isCaptain && (
                      <button
                        type="button"
                        onClick={() => openMoveModal(member)}
                        className="cv-btn cv-btn--secondary cv-btn--sm shrink-0"
                      >
                        <ArrowRightLeft className="w-3.5 h-3.5" />
                        <span>Move</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Allocation Tracker */}
      {subView === 'allocation' && (
        <div className="space-y-5">
          <div className="cv-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-xs font-medium text-[#5E5B4C]">
                Staff on site without a team ({currentEvent.title})
              </div>
              <div className="text-4xl font-semibold text-[#2E45FF] tabular-nums leading-none mt-2">
                {unassignedOnSiteStaff.length}
              </div>
              <div className="text-xs font-normal text-[#5E5B4C] mt-2">
                {allUnassignedStaff.length} total unassigned across on-site &amp; en-route staff
              </div>
            </div>
            <button
              type="button"
              onClick={() => openCreateTeamFlow()}
              className="cv-btn cv-btn--primary self-start"
            >
              <Plus className="w-4 h-4" />
              <span>Create New Team</span>
            </button>
          </div>

          {allUnassignedStaff.length === 0 ? (
            <EmptyState
              icon={<Check className="w-6 h-6" />}
              title="All staff allocated"
              description={`Every staff member for ${currentEvent.title} is assigned to a counter team.`}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {allUnassignedStaff.map((member) => (
                <div
                  key={member.id}
                  className="cv-card p-4 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <AvatarBadge initials={member.initials} name={member.name} />
                    <div className="min-w-0">
                      <div className="font-semibold text-sm text-black truncate">{member.name}</div>
                      <div className="text-xs font-normal text-[#5E5B4C] truncate">
                        {member.role} · {member.onSite ? 'On-site' : 'Not on-site'}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={eventTeams.length === 0}
                    onClick={() => openAssignModal(member)}
                    className="cv-btn cv-btn--primary cv-btn--sm shrink-0"
                  >
                    Assign
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Confirmation Modal: Create Team */}
      <ModalDialog
        open={confirmCreateOpen}
        onClose={() => setConfirmCreateOpen(false)}
        title="Create this team?"
        description="Confirming will assign the captain and selected staff to this counter team."
      >
        <div className="space-y-4">
          <div className="rounded-[12px] border border-black/12 divide-y divide-black/10 text-sm">
            <div className="p-3.5">
              <div className="text-xs font-medium text-[#5E5B4C]">Event</div>
              <div className="font-semibold text-black mt-0.5">{currentEvent.title}</div>
            </div>
            <div className="p-3.5">
              <div className="text-xs font-medium text-[#5E5B4C]">Team Name</div>
              <div className="font-semibold text-black mt-0.5">{teamName}</div>
            </div>
            <div className="p-3.5">
              <div className="text-xs font-medium text-[#5E5B4C]">Chosen Captain</div>
              <div className="font-semibold text-black mt-0.5">
                {getStaffById(chosenCaptainId)?.name}
              </div>
            </div>
            <div className="p-3.5">
              <div className="text-xs font-medium text-[#5E5B4C]">Counter Staff</div>
              <div className="font-semibold text-black tabular-nums mt-0.5">
                {selectedMemberIds.length} selected
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={handleConfirmCreateTeam}
              className="cv-btn cv-btn--primary cv-btn--block"
            >
              Confirm &amp; Create Team
            </button>
            <button
              type="button"
              onClick={() => setConfirmCreateOpen(false)}
              className="cv-btn cv-btn--secondary cv-btn--block"
            >
              Cancel
            </button>
          </div>
        </div>
      </ModalDialog>

      {/* Modal: Move Staff */}
      <ModalDialog
        open={!!movingMember}
        onClose={() => setMovingMember(null)}
        title="Move Staff"
        description="Assign this staff member to a different team."
      >
        {movingMember && (
          <div className="space-y-4">
            <div className="rounded-[12px] border border-black/10 p-3.5 flex items-center gap-3 bg-black/4">
              <AvatarBadge initials={movingMember.initials} name={movingMember.name} size="sm" />
              <div>
                <div className="font-semibold text-sm text-black">{movingMember.name}</div>
                <div className="text-xs font-normal text-[#5E5B4C]">
                  Current team: {activeTeam?.name || 'Unassigned'}
                </div>
              </div>
            </div>

            <div>
              <label className="cv-field__label">Move to</label>
              <div className="cv-input-wrap">
                <select
                  value={moveTargetTeamId}
                  onChange={(e) => setMoveTargetTeamId(e.target.value)}
                  className="cv-select"
                >
                  {eventTeams
                    .filter((t) => t.id !== movingMember.teamId)
                    .map((t) => (
                      <option key={t.id} value={t.id} className="bg-[#F3F1DC] text-black">
                        {t.name} ({t.memberIds.length} members)
                      </option>
                    ))}
                </select>
                <span className="cv-select-wrap__chevron">
                  <ChevronDown className="w-4 h-4" />
                </span>
              </div>
            </div>

            <p className="text-xs font-normal text-[#5E5B4C] leading-relaxed">
              {movingMember.name} will be removed from {activeTeam?.name} and added to{' '}
              {eventTeams.find((t) => t.id === moveTargetTeamId)?.name}.
            </p>

            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={handleConfirmMove}
                className="cv-btn cv-btn--primary cv-btn--block"
              >
                Confirm Move
              </button>
              <button
                type="button"
                onClick={() => setMovingMember(null)}
                className="cv-btn cv-btn--secondary cv-btn--block"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </ModalDialog>

      {/* Modal: Assign Unassigned Staff to Team */}
      <ModalDialog
        open={!!assigningMember}
        onClose={() => setAssigningMember(null)}
        title="Assign to Team"
        description="Choose a team for this staff member."
      >
        {assigningMember && (
          <div className="space-y-4">
            <div className="rounded-[12px] border border-black/10 p-3.5 flex items-center gap-3 bg-black/4">
              <AvatarBadge
                initials={assigningMember.initials}
                name={assigningMember.name}
                size="sm"
              />
              <div>
                <div className="font-semibold text-sm text-black">{assigningMember.name}</div>
                <div className="text-xs font-normal text-[#5E5B4C]">Current team: No Team</div>
              </div>
            </div>

            <div>
              <label className="cv-field__label">Assign to</label>
              <div className="cv-input-wrap">
                <select
                  value={assignTargetTeamId}
                  onChange={(e) => setAssignTargetTeamId(e.target.value)}
                  className="cv-select"
                >
                  {eventTeams.map((t) => (
                    <option key={t.id} value={t.id} className="bg-[#F3F1DC] text-black">
                      {t.name} · Captain: {getStaffById(t.captainId)?.name || 'Assigned'}
                    </option>
                  ))}
                </select>
                <span className="cv-select-wrap__chevron">
                  <ChevronDown className="w-4 h-4" />
                </span>
              </div>
            </div>

            <p className="text-xs font-normal text-[#5E5B4C] leading-relaxed">
              {assigningMember.name} will be added to{' '}
              {eventTeams.find((t) => t.id === assignTargetTeamId)?.name}. Unassigned staff count
              will decrease from {allUnassignedStaff.length} to{' '}
              {Math.max(0, allUnassignedStaff.length - 1)}.
            </p>

            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={handleConfirmAssign}
                className="cv-btn cv-btn--primary cv-btn--block"
              >
                Confirm Assignment
              </button>
              <button
                type="button"
                onClick={() => setAssigningMember(null)}
                className="cv-btn cv-btn--secondary cv-btn--block"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </ModalDialog>

      {/* Modal: Add Staff directly to Active Team */}
      <ModalDialog
        open={addStaffModalOpen}
        onClose={() => setAddStaffModalOpen(false)}
        title={`Add to ${activeTeam?.name || 'Team'}`}
        description="Select unassigned staff members to add immediately."
      >
        {allUnassignedStaff.length === 0 ? (
          <p className="text-sm font-normal text-[#5E5B4C] py-4 leading-relaxed">
            No unassigned staff remaining for this event. Use &ldquo;Move&rdquo; on another team to
            transfer staff.
          </p>
        ) : (
          <div className="space-y-2.5">
            {allUnassignedStaff.map((member) => (
              <div
                key={member.id}
                className="flex items-center justify-between gap-3 p-3.5 rounded-[12px] border border-black/12 bg-[#F3F1DC]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <AvatarBadge initials={member.initials} name={member.name} size="sm" />
                  <div className="min-w-0">
                    <div className="font-semibold text-sm text-black truncate">{member.name}</div>
                    <div className="text-xs font-normal text-[#5E5B4C] truncate">{member.role}</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (activeTeam) {
                      assignStaffToTeam(member.id, activeTeam.id);
                    }
                  }}
                  className="cv-btn cv-btn--primary cv-btn--sm shrink-0"
                >
                  Add
                </button>
              </div>
            ))}
          </div>
        )}
      </ModalDialog>
    </div>
  );
};
