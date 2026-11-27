import React, { useState } from 'react';
import { CheckCheck, ChevronDown, Edit3, Lock, Plus } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AttendanceStatus, StaffMember } from '../types';
import { AvatarBadge, EventSelector, ModalDialog, StatusChip } from './ui';

type MonitorTab = 'Attendance' | 'Performance' | 'Fines';

export const MonitorView: React.FC = () => {
  const {
    events,
    selectedEventId,
    setSelectedEventId,
    staff,
    setStaffAttendance,
    markAllPresent,
    saveAttendance,
    updateStaffFine,
    globalSettings,
    fineChart,
  } = useApp();

  const activeFineEntries = fineChart.filter((f) => f.active);

  const [tab, setTab] = useState<MonitorTab>('Attendance');

  // Fine add/edit modal state
  const [fineModalOpen, setFineModalOpen] = useState(false);
  const [fineMode, setFineMode] = useState<'add' | 'edit'>('add');
  const [fineStaffId, setFineStaffId] = useState<string>('');
  const [fineAmountInput, setFineAmountInput] = useState<string>('0');
  const [fineReasonInput, setFineReasonInput] = useState<string>('');

  const eventStaff = staff.filter((s) => s.eventId === selectedEventId);
  const presentCount = eventStaff.filter((s) => s.attendance === 'Present').length;
  const absentCount = eventStaff.filter((s) => s.attendance === 'Absent').length;
  const lateCount = eventStaff.filter((s) => s.attendance === 'Late').length;

  const totalFines = eventStaff.reduce((acc, s) => acc + s.fineAmount, 0);
  const staffWithFinesCount = eventStaff.filter((s) => s.fineAmount > 0).length;

  const openAddFineModal = () => {
    const defaultStaff = eventStaff.find((s) => s.fineAmount === 0) || eventStaff[0];
    setFineMode('add');
    setFineStaffId(defaultStaff?.id || '');
    setFineAmountInput('');
    setFineReasonInput('');
    setFineModalOpen(true);
  };

  const openEditFineModal = (member: StaffMember) => {
    setFineMode(member.fineAmount > 0 ? 'edit' : 'add');
    setFineStaffId(member.id);
    setFineAmountInput(member.fineAmount > 0 ? String(member.fineAmount) : '');
    setFineReasonInput(member.fineReason || '');
    setFineModalOpen(true);
  };

  const handleSaveFine = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fineStaffId) return;
    const parsedAmount = Math.max(0, Number(fineAmountInput) || 0);
    updateStaffFine(fineStaffId, parsedAmount, fineReasonInput);
    setFineModalOpen(false);
  };

  const handleClearFine = () => {
    if (!fineStaffId) return;
    updateStaffFine(fineStaffId, 0, '');
    setFineModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-black/12">
        <div>
          <h1 className="cv-display text-[34px] sm:text-[40px] text-black leading-[1.02]">
            Event Monitor
          </h1>
          <p className="text-sm font-normal text-[#5E5B4C] mt-2 leading-relaxed">
            Mark floor attendance, review performance ratings, and add or edit staff fines.
          </p>
        </div>

        {tab === 'Performance' && <StatusChip variant="confirmed">View only</StatusChip>}
        {tab === 'Fines' && (
          <button
            type="button"
            onClick={openAddFineModal}
            disabled={eventStaff.length === 0 || !globalSettings.supervisorFinesEnabled}
            className="cv-btn cv-btn--primary self-start"
          >
            <Plus className="w-4 h-4" />
            <span>Add Fine</span>
          </button>
        )}
      </div>

      <EventSelector
        events={events}
        selectedEventId={selectedEventId}
        onChange={setSelectedEventId}
      />

      {/* Crewvo Pill Tabs */}
      <div className="cv-tabs w-fit" role="tablist">
        {(['Attendance', 'Performance', 'Fines'] as MonitorTab[]).map((item) => (
          <button
            key={item}
            type="button"
            role="tab"
            aria-selected={tab === item}
            onClick={() => setTab(item)}
            className={`cv-tab ${tab === item ? 'is-active' : ''}`}
          >
            {item}
          </button>
        ))}
      </div>

      {/* Attendance Tab */}
      {tab === 'Attendance' && (
        <div className="space-y-5">
          {!globalSettings.supervisorAttendanceEnabled && (
            <div className="cv-error-msg">
              <div className="flex items-center gap-2.5">
                <Lock className="w-4 h-4 shrink-0" />
                <span className="font-medium">
                  Supervisor attendance is currently turned OFF in Admin Settings. View only.
                </span>
              </div>
            </div>
          )}
          <div className="cv-card grid grid-cols-3 divide-x divide-black/10 text-center overflow-hidden">
            <div className="p-4 sm:p-5">
              <div className="text-3xl font-semibold text-[#2E45FF] tabular-nums leading-none">
                {presentCount}
              </div>
              <div className="text-xs font-medium text-[#5E5B4C] mt-2">Present</div>
            </div>
            <div className="p-4 sm:p-5">
              <div className="text-3xl font-semibold text-black tabular-nums leading-none">
                {absentCount}
              </div>
              <div className="text-xs font-medium text-[#5E5B4C] mt-2">Absent</div>
            </div>
            <div className="p-4 sm:p-5">
              <div className="text-3xl font-semibold text-[#5E5B4C] tabular-nums leading-none">
                {lateCount}
              </div>
              <div className="text-xs font-medium text-[#5E5B4C] mt-2">Late</div>
            </div>
          </div>

          <div className="cv-card overflow-hidden divide-y divide-black/10">
            {eventStaff.map((member) => (
              <div
                key={member.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <AvatarBadge initials={member.initials} name={member.name} size="sm" />
                  <div className="min-w-0">
                    <div className="font-semibold text-sm text-black truncate">{member.name}</div>
                    <div className="text-xs font-normal text-[#5E5B4C] truncate">{member.role}</div>
                  </div>
                </div>

                {/* Crewvo Rounded Segmented Control (Present / Absent / Late) */}
                <div className="cv-segmented cv-segmented--compact w-full sm:w-68 shrink-0">
                  {(['Present', 'Absent', 'Late'] as AttendanceStatus[]).map((statusOption) => {
                    const active = member.attendance === statusOption;
                    return (
                      <button
                        key={statusOption}
                        type="button"
                        disabled={!globalSettings.supervisorAttendanceEnabled}
                        data-segment={statusOption.toLowerCase()}
                        onClick={() => setStaffAttendance(member.id, statusOption)}
                        className={`cv-segmented__item ${active ? 'is-active' : ''}`}
                      >
                        {statusOption}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <button
              type="button"
              disabled={!globalSettings.supervisorAttendanceEnabled}
              onClick={() => markAllPresent(selectedEventId)}
              className="cv-btn cv-btn--secondary"
            >
              <CheckCheck className="w-4 h-4" />
              <span>Mark All Present</span>
            </button>
            <button
              type="button"
              disabled={!globalSettings.supervisorAttendanceEnabled}
              onClick={() => saveAttendance(selectedEventId)}
              className="cv-btn cv-btn--primary"
            >
              Save Attendance
            </button>
          </div>
        </div>
      )}

      {/* Performance Tab (View-only) */}
      {tab === 'Performance' && (
        <div className="space-y-4">
          {!globalSettings.captainPerformanceEnabled && (
            <div className="cv-error-msg">
              <div className="flex items-center gap-2.5">
                <Lock className="w-4 h-4 shrink-0" />
                <span className="font-medium">
                  Captain performance score (1–5) is currently disabled in Admin Settings.
                </span>
              </div>
            </div>
          )}
          <div className="flex items-center justify-between text-xs font-medium text-[#5E5B4C]">
            <span>Rating scale: 1 = lowest, 5 = highest</span>
            <span className="tabular-nums">{eventStaff.length} staff</span>
          </div>

          <div className="cv-card overflow-hidden">
            <div className="grid grid-cols-12 px-5 py-3 bg-black/5 border-b border-black/10 text-xs font-semibold text-[#5E5B4C]">
              <div className="col-span-8">Staff name</div>
              <div className="col-span-4 text-right">Rating / 5</div>
            </div>
            <div className="divide-y divide-black/10">
              {eventStaff.map((member) => (
                <div key={member.id} className="grid grid-cols-12 items-center px-5 py-3.5">
                  <div className="col-span-8 flex items-center gap-3 min-w-0">
                    <AvatarBadge initials={member.initials} name={member.name} size="sm" />
                    <span className="font-semibold text-sm text-black truncate">{member.name}</span>
                  </div>
                  <div className="col-span-4 text-right text-sm tabular-nums">
                    {member.rating !== null ? (
                      <span className="font-semibold text-black">
                        {member.rating.toFixed(1)}{' '}
                        <span className="text-[#5E5B4C] font-normal">/ 5</span>
                      </span>
                    ) : (
                      <span className="text-[#5E5B4C] text-xs font-normal">Not rated</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-medium text-[#5E5B4C]">
            <Lock className="w-3.5 h-3.5 shrink-0" />
            <span>Read-only access. Records are managed by your event administrator.</span>
          </div>
        </div>
      )}

      {/* Fines Tab (Editable by Supervisor when enabled in Admin Settings) */}
      {tab === 'Fines' && (
        <div className="space-y-4">
          {!globalSettings.supervisorFinesEnabled && (
            <div className="cv-error-msg">
              <div className="flex items-center gap-2.5">
                <Lock className="w-4 h-4 shrink-0" />
                <span className="font-medium">
                  Supervisor fines are currently disabled in Admin Settings.
                </span>
              </div>
            </div>
          )}
          <div className="flex items-center justify-between text-xs font-medium text-[#5E5B4C]">
            <span className="tabular-nums">
              Total: {totalFines.toFixed(2)} · {staffWithFinesCount} staff with fines
            </span>
            <span className="tabular-nums">{eventStaff.length} staff</span>
          </div>

          <div className="cv-card overflow-hidden">
            <div className="grid grid-cols-12 px-5 py-3 bg-black/5 border-b border-black/10 text-xs font-semibold text-[#5E5B4C]">
              <div className="col-span-6 sm:col-span-7">Staff name</div>
              <div className="col-span-3 text-right">Amount</div>
              <div className="col-span-3 sm:col-span-2 text-right">Action</div>
            </div>
            <div className="divide-y divide-black/10">
              {eventStaff.map((member) => (
                <div
                  key={member.id}
                  className="grid grid-cols-12 items-center px-5 py-3.5 gap-2"
                >
                  <div className="col-span-6 sm:col-span-7 flex items-center gap-3 min-w-0">
                    <AvatarBadge initials={member.initials} name={member.name} size="sm" />
                    <div className="min-w-0">
                      <div className="font-semibold text-sm text-black truncate">{member.name}</div>
                      <div className="text-xs font-normal text-[#5E5B4C] truncate">
                        {member.fineAmount > 0 && member.fineReason
                          ? member.fineReason
                          : member.role}
                      </div>
                    </div>
                  </div>
                  <div
                    className={`col-span-3 text-right text-sm tabular-nums ${
                      member.fineAmount > 0
                        ? 'font-semibold text-[#2E45FF]'
                        : 'font-normal text-[#5E5B4C]'
                    }`}
                  >
                    {member.fineAmount.toFixed(2)}
                  </div>
                  <div className="col-span-3 sm:col-span-2 flex justify-end">
                    <button
                      type="button"
                      disabled={!globalSettings.supervisorFinesEnabled}
                      onClick={() => openEditFineModal(member)}
                      className={`cv-btn cv-btn--sm ${
                        member.fineAmount > 0 ? 'cv-btn--primary' : 'cv-btn--secondary'
                      }`}
                    >
                      {member.fineAmount > 0 ? (
                        <>
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <p className="text-xs font-normal text-[#5E5B4C]">
            Fine updates are automatically reflected in the Expenses calculation for this event.
          </p>
        </div>
      )}

      {/* Add / Edit Fine Modal */}
      <ModalDialog
        open={fineModalOpen}
        onClose={() => setFineModalOpen(false)}
        title={fineMode === 'edit' ? 'Edit Fine Entry' : 'Add Fine Entry'}
        description="Assign or update a fine amount and reason for a staff member."
      >
        <form onSubmit={handleSaveFine} className="space-y-4">
          <div>
            <label className="cv-field__label">Staff member</label>
            <div className="cv-input-wrap">
              <select
                value={fineStaffId}
                onChange={(e) => {
                  const nextId = e.target.value;
                  setFineStaffId(nextId);
                  const selected = eventStaff.find((s) => s.id === nextId);
                  if (selected) {
                    setFineAmountInput(selected.fineAmount > 0 ? String(selected.fineAmount) : '');
                    setFineReasonInput(selected.fineReason || '');
                    setFineMode(selected.fineAmount > 0 ? 'edit' : 'add');
                  }
                }}
                className="cv-select"
              >
                {eventStaff.map((member) => (
                  <option key={member.id} value={member.id} className="bg-[#F3F1DC] text-black">
                    {member.name} · {member.role}
                  </option>
                ))}
              </select>
              <span className="cv-select-wrap__chevron">
                <ChevronDown className="w-4 h-4" />
              </span>
            </div>
          </div>

          {activeFineEntries.length > 0 && (
            <div>
              <label className="cv-field__label">Active Fine Chart Presets</label>
              <div className="flex flex-wrap gap-2">
                {activeFineEntries.map((entry) => (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => {
                      setFineAmountInput(String(entry.amount));
                      setFineReasonInput(entry.title);
                    }}
                    className={`cv-chip ${
                      fineReasonInput === entry.title && Number(fineAmountInput) === entry.amount
                        ? 'is-active'
                        : ''
                    }`}
                  >
                    {entry.title} · ₹{entry.amount}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <label className="cv-field__label">Fine amount</label>
            <div className="cv-input-wrap">
              <input
                type="number"
                min={0}
                step="0.01"
                required
                value={fineAmountInput}
                onChange={(e) => setFineAmountInput(e.target.value)}
                placeholder="e.g. 25"
                className="cv-input font-semibold tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="cv-field__label">Reason / Note</label>
            <div className="cv-input-wrap">
              <input
                type="text"
                value={fineReasonInput}
                onChange={(e) => setFineReasonInput(e.target.value)}
                placeholder="e.g. Late arrival, missing badge, uniform kit"
                className="cv-input"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2.5 pt-1">
            <button type="submit" className="cv-btn cv-btn--primary cv-btn--block">
              Save Fine
            </button>
            {fineMode === 'edit' && (
              <button
                type="button"
                onClick={handleClearFine}
                className="cv-btn cv-btn--error cv-btn--block"
              >
                Remove Fine (Set to 0)
              </button>
            )}
            <button
              type="button"
              onClick={() => setFineModalOpen(false)}
              className="cv-btn cv-btn--secondary cv-btn--block"
            >
              Cancel
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
};
