import React, { useState } from 'react';
import { CheckSquare, ChevronDown } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AttendanceStatus } from '../../types';
import { StatusChip } from '../ui';

export const AdminCorrectionsView: React.FC = () => {
  const { events, staff, corrections, applyAttendanceCorrection } = useApp();

  const [eventId, setEventId] = useState(events[0]?.id || '');
  const eventStaff = staff.filter((s) => s.eventId === eventId);
  const [staffId, setStaffId] = useState(eventStaff[0]?.id || '');
  const [newStatus, setNewStatus] = useState<AttendanceStatus>('Present');
  const [reason, setReason] = useState('');

  const handleEventChange = (nextEventId: string) => {
    setEventId(nextEventId);
    const first = staff.find((s) => s.eventId === nextEventId);
    setStaffId(first?.id || '');
  };

  const selectedMember = eventStaff.find((s) => s.id === staffId) || eventStaff[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMember || !reason.trim()) return;
    applyAttendanceCorrection({
      eventId,
      staffId: selectedMember.id,
      newStatus,
      reason,
    });
    setReason('');
  };

  return (
    <div className="space-y-6">
      <div className="pb-5 border-b border-black/12">
        <h1 className="cv-display text-[34px] sm:text-[40px] text-black leading-[1.02]">
          Corrections
        </h1>
        <p className="text-sm font-normal text-[#5E5B4C] mt-2 leading-relaxed">
          Fix an attendance record after event day. A reason is required, and every change is saved with who, when, and why in both Corrections and the Audit Log.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form onSubmit={handleSubmit} className="lg:col-span-5 cv-card p-5 space-y-4">
          <div className="flex items-center gap-2 text-lg font-semibold text-black">
            <CheckSquare className="w-5 h-5 text-[#2E45FF]" />
            <span>Correct Attendance Record</span>
          </div>

          <div>
            <label className="cv-field__label">Event</label>
            <div className="cv-input-wrap">
              <select
                value={eventId}
                onChange={(e) => handleEventChange(e.target.value)}
                className="cv-select"
              >
                {events.map((evt) => (
                  <option key={evt.id} value={evt.id} className="bg-[#F3F1DC] text-black">
                    {evt.title} ({evt.dateLabel})
                  </option>
                ))}
              </select>
              <span className="cv-select-wrap__chevron">
                <ChevronDown className="w-4 h-4" />
              </span>
            </div>
          </div>

          <div>
            <label className="cv-field__label">Staff Member</label>
            <div className="cv-input-wrap">
              <select
                value={selectedMember?.id || ''}
                onChange={(e) => setStaffId(e.target.value)}
                className="cv-select"
              >
                {eventStaff.length === 0 ? (
                  <option value="">No staff in event</option>
                ) : (
                  eventStaff.map((m) => (
                    <option key={m.id} value={m.id} className="bg-[#F3F1DC] text-black">
                      {m.name} · Current: {m.attendance}
                    </option>
                  ))
                )}
              </select>
              <span className="cv-select-wrap__chevron">
                <ChevronDown className="w-4 h-4" />
              </span>
            </div>
          </div>

          {selectedMember && (
            <div className="rounded-[12px] bg-black/[0.04] px-3.5 py-2.5 text-xs flex items-center justify-between">
              <span className="text-[#5E5B4C]">Current Attendance</span>
              <StatusChip variant="confirmed">{selectedMember.attendance}</StatusChip>
            </div>
          )}

          <div>
            <label className="cv-field__label">New Attendance Status</label>
            <div className="cv-segmented cv-segmented--compact">
              {(['Present', 'Absent', 'Late'] as AttendanceStatus[]).map((st) => (
                <button
                  key={st}
                  type="button"
                  data-segment={st.toLowerCase()}
                  onClick={() => setNewStatus(st)}
                  className={`cv-segmented__item ${newStatus === st ? 'is-active' : ''}`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="cv-field__label">Reason (Required)</label>
            <textarea
              rows={3}
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Explain why this attendance record is being corrected..."
              className="cv-textarea"
            />
          </div>

          <button
            type="submit"
            disabled={!selectedMember || !reason.trim()}
            className="cv-btn cv-btn--primary cv-btn--block"
          >
            Save Attendance Correction
          </button>
        </form>

        <section className="lg:col-span-7 cv-card overflow-hidden">
          <div className="px-5 py-4 border-b border-black/10 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-black">Correction History</h2>
            <span className="text-xs font-medium text-[#5E5B4C] tabular-nums">
              {corrections.length} record(s)
            </span>
          </div>

          <div className="divide-y divide-black/10">
            {corrections.map((c) => (
              <div key={c.id} className="p-5 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-semibold text-sm text-black">
                      {c.staffName} · {c.eventTitle}
                    </div>
                    <div className="text-xs text-[#5E5B4C] tabular-nums mt-0.5">
                      {c.correctedBy} · {c.correctedAt}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <StatusChip variant="no-team">{c.previousStatus}</StatusChip>
                    <span>→</span>
                    <StatusChip variant="on-site">{c.newStatus}</StatusChip>
                  </div>
                </div>
                <p className="text-xs text-black/85 bg-black/[0.03] p-2.5 rounded-[10px] border border-black/8">
                  Reason: {c.reason}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
