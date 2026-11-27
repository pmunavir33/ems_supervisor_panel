import React, { useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Edit3,
  ExternalLink,
  Lock,
  MapPin,
  Plus,
  Receipt,
  UserPlus,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AvatarBadge, ModalDialog, StatusChip } from '../ui';

export const AdminEventDetailView: React.FC = () => {
  const {
    selectedEvent,
    adminEventMeta,
    staff,
    tempCredentials,
    positionRates,
    otherExpenses,
    globalSettings,
    navigateAdmin,
    simulateSeatJoin,
    updateAdminEvent,
    closeAdminEvent,
    cancelAdminEvent,
    recordClientPayment,
    showToast,
  } = useApp();

  const meta = adminEventMeta.find((m) => m.eventId === selectedEvent.id);
  const eventStaff = staff.filter((s) => s.eventId === selectedEvent.id);
  const eventTempIds = tempCredentials.filter((c) => c.eventId === selectedEvent.id);

  const [editOpen, setEditOpen] = useState(false);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [cancelConfirmOpen, setCancelConfirmOpen] = useState(false);

  // Edit form
  const [editTitle, setEditTitle] = useState(selectedEvent.title);
  const [editPlace, setEditPlace] = useState(meta?.placeName || selectedEvent.venue);
  const [editKm, setEditKm] = useState(String(meta?.roundTripKm ?? 24));
  const [editStaffReq, setEditStaffReq] = useState(String(meta?.seats.staff.required ?? 10));
  const [editCcReq, setEditCcReq] = useState(String(meta?.seats.counterCaptain.required ?? 2));
  const [editSupReq, setEditSupReq] = useState(String(meta?.seats.supervisor.required ?? 1));
  const [editCapReq, setEditCapReq] = useState(String(meta?.seats.reservedCaptain.required ?? 2));

  // Client Payment form
  const [payAmount, setPayAmount] = useState('');
  const [payMode, setPayMode] = useState<'Bank Transfer' | 'UPI' | 'Cheque' | 'Cash'>('UPI');
  const [payRef, setPayRef] = useState('');

  if (!meta) {
    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => navigateAdmin('admin-events')}
          className="cv-btn cv-btn--secondary cv-btn--sm"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Events</span>
        </button>
        <div className="cv-card p-6">Event metadata unavailable.</div>
      </div>
    );
  }

  const rateFor = (pos: 'Staff' | 'Counter Captain' | 'Captain' | 'Supervisor') =>
    positionRates.find((r) => r.position === pos) || positionRates[0];

  const tePerPerson = meta.roundTripKm * otherExpenses.travelRatePerKm;
  const longFarePerPerson = meta.isLongDistance ? otherExpenses.longFareAmount : 0;

  const positionRows = [
    {
      key: 'staff' as const,
      label: 'Staff',
      slot: meta.seats.staff,
      rate: rateFor('Staff'),
    },
    {
      key: 'counterCaptain' as const,
      label: 'Counter Captain',
      slot: meta.seats.counterCaptain,
      rate: rateFor('Counter Captain'),
    },
    {
      key: 'reservedCaptain' as const,
      label: 'Captain (Reserved)',
      slot: meta.seats.reservedCaptain,
      rate: rateFor('Captain'),
    },
    {
      key: 'supervisor' as const,
      label: 'Supervisor',
      slot: meta.seats.supervisor,
      rate: rateFor('Supervisor'),
    },
  ];

  const totalRequired = positionRows.reduce((s, r) => s + r.slot.required, 0);
  const totalConfirmed = positionRows.reduce((s, r) => s + r.slot.confirmed, 0);
  const totalVacant = Math.max(0, totalRequired - totalConfirmed);

  const totalWageCost = positionRows.reduce(
    (s, r) => s + r.slot.confirmed * (r.rate.wageRate + tePerPerson + longFarePerPerson),
    0
  );
  const totalClientManpowerBilling = positionRows.reduce(
    (s, r) => s + r.slot.confirmed * r.rate.billingRate,
    0
  );
  const totalClientPaid = meta.clientPayments.reduce((s, p) => s + p.amount, 0);

  const handleJoinSimulate = (pos: 'staff' | 'counterCaptain' | 'supervisor' | 'reservedCaptain') => {
    const res = simulateSeatJoin(selectedEvent.id, pos);
    if (!res.ok && res.error) {
      showToast('Join rejected', res.error, 'error');
    }
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    updateAdminEvent(selectedEvent.id, {
      title: editTitle,
      placeName: editPlace,
      roundTripKm: Number(editKm) || 0,
      staffRequired: Number(editStaffReq) || 0,
      counterCaptainRequired: Number(editCcReq) || 0,
      supervisorRequired: Number(editSupReq) || 0,
      reservedCaptainRequired: Number(editCapReq) || 0,
    });
    setEditOpen(false);
  };

  const handleRecordPayment = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Math.max(1, Number(payAmount) || 0);
    recordClientPayment(selectedEvent.id, {
      date: new Date().toISOString().slice(0, 10),
      amount: amt,
      mode: payMode,
      reference: payRef.trim() || `TXN-${Math.floor(10000 + Math.random() * 89999)}`,
    });
    setPayAmount('');
    setPayRef('');
    setPaymentOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigateAdmin('admin-events')}
          className="cv-btn cv-btn--secondary cv-btn--sm"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>All Events</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => navigateAdmin('admin-invoice', selectedEvent.id)}
            className="cv-btn cv-btn--secondary cv-btn--sm"
          >
            <Receipt className="w-4 h-4" />
            <span>Invoice</span>
          </button>
          <button
            type="button"
            onClick={() => setEditOpen(true)}
            disabled={meta.openStatus === 'CANCELLED'}
            className="cv-btn cv-btn--secondary cv-btn--sm"
          >
            <Edit3 className="w-4 h-4" />
            <span>Edit</span>
          </button>
          {meta.openStatus === 'OPEN' && (
            <button
              type="button"
              onClick={() => closeAdminEvent(selectedEvent.id)}
              className="cv-btn cv-btn--secondary cv-btn--sm"
            >
              <Lock className="w-4 h-4" />
              <span>Close Joins</span>
            </button>
          )}
          {meta.openStatus !== 'CANCELLED' && (
            <button
              type="button"
              onClick={() => setCancelConfirmOpen(true)}
              className="cv-btn cv-btn--error cv-btn--sm"
            >
              <XCircle className="w-4 h-4" />
              <span>Cancel Event</span>
            </button>
          )}
        </div>
      </div>

      {/* Header Summary Card */}
      <div className="cv-card p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#2E45FF] uppercase tracking-[0.04em]">
              <span>{meta.eventModel}</span>
              <span>·</span>
              <span>{meta.eventTeamName}</span>
              <span>·</span>
              <span>{meta.guestCount} Guests</span>
            </div>
            <h1 className="cv-display text-[32px] sm:text-[38px] text-black leading-[1.02] mt-1">
              {selectedEvent.title}
            </h1>
            <div className="flex flex-wrap items-center gap-4 text-xs text-[#5E5B4C] mt-2">
              <span className="flex items-center gap-1.5 tabular-nums">
                <Calendar className="w-3.5 h-3.5" />
                {selectedEvent.dateLabel} · {selectedEvent.timeLabel} (Call {selectedEvent.callTime})
              </span>
              <span className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" />
                {meta.placeName} ({meta.roundTripKm} km RT · TE ₹{tePerPerson})
                {meta.mapsUrl && (
                  <a
                    href={meta.mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[#2E45FF] underline ml-1"
                  >
                    Map <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </span>
            </div>
          </div>

          <StatusChip
            variant={
              meta.openStatus === 'OPEN'
                ? 'on-site'
                : meta.openStatus === 'CANCELLED'
                ? 'rejected'
                : 'confirmed'
            }
          >
            {meta.openStatus}
          </StatusChip>
        </div>

        {/* Required / Confirmed / Vacant Summary */}
        <div className="grid grid-cols-3 gap-3 pt-4 border-t border-black/10 text-center">
          <div className="rounded-[12px] bg-black/[0.04] p-3">
            <div className="text-2xl font-semibold text-black tabular-nums">{totalRequired}</div>
            <div className="text-xs text-[#5E5B4C] mt-0.5">Required Seats</div>
          </div>
          <div className="rounded-[12px] bg-[#2E45FF]/10 p-3">
            <div className="text-2xl font-semibold text-[#2E45FF] tabular-nums">{totalConfirmed}</div>
            <div className="text-xs text-[#2E45FF] mt-0.5">Confirmed</div>
          </div>
          <div className="rounded-[12px] bg-black/[0.04] p-3">
            <div className="text-2xl font-semibold text-black tabular-nums">{totalVacant}</div>
            <div className="text-xs text-[#5E5B4C] mt-0.5">Vacant</div>
          </div>
        </div>
      </div>

      {/* Seat Breakdown & Live Join Test + Payment Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-6">
          {/* Position Seats */}
          <div className="cv-card overflow-hidden">
            <div className="px-5 py-4 border-b border-black/10 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-black">Seats &amp; Live Joins</h2>
                <p className="text-xs text-[#5E5B4C] mt-0.5">
                  Staff and Captains self-select OPEN seats. Full or CLOSED events reject new joins.
                </p>
              </div>
            </div>
            <div className="divide-y divide-black/10">
              {positionRows.map((row) => {
                const vacant = Math.max(0, row.slot.required - row.slot.confirmed);
                return (
                  <div
                    key={row.key}
                    className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="font-semibold text-sm text-black">{row.label}</div>
                      <div className="text-xs text-[#5E5B4C] tabular-nums mt-0.5">
                        Required {row.slot.required} · Confirmed {row.slot.confirmed} · Vacant{' '}
                        <strong className="text-black">{vacant}</strong>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleJoinSimulate(row.key)}
                      className="cv-btn cv-btn--secondary cv-btn--sm self-start sm:self-auto"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>Test Join Seat</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Live Roster (Attendance, 1-5 Score, Fines) */}
          <div className="cv-card overflow-hidden">
            <div className="px-5 py-4 border-b border-black/10 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-black">Live Roster &amp; Event-Day Monitor</h2>
                <p className="text-xs text-[#5E5B4C] mt-0.5">
                  Admin monitors attendance, Captain 1–5 ratings, and Supervisor fines live.
                </p>
              </div>
              <span className="text-xs font-semibold text-[#5E5B4C] tabular-nums">
                {eventStaff.length} staff
              </span>
            </div>

            {eventStaff.length === 0 ? (
              <div className="p-6 text-sm text-[#5E5B4C] text-center">
                No roster entries yet for this event.
              </div>
            ) : (
              <div className="divide-y divide-black/10">
                {eventStaff.map((member) => (
                  <div key={member.id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <AvatarBadge initials={member.initials} name={member.name} size="sm" />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-sm text-black truncate">
                            {member.name}
                          </span>
                          {member.badgeType === 'Temp badge' && (
                            <StatusChip variant="temp">Temp</StatusChip>
                          )}
                        </div>
                        <div className="text-xs text-[#5E5B4C] truncate">{member.role}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0 text-xs tabular-nums">
                      <StatusChip
                        variant={
                          member.attendance === 'Present'
                            ? 'on-site'
                            : member.attendance === 'Absent'
                            ? 'rejected'
                            : member.attendance === 'Late'
                            ? 'pending'
                            : 'no-team'
                        }
                      >
                        {member.attendance}
                      </StatusChip>
                      {globalSettings.captainPerformanceEnabled && (
                        <span className="font-semibold text-black">
                          {member.rating !== null ? `${member.rating.toFixed(1)}/5` : '—'}
                        </span>
                      )}
                      {member.fineAmount > 0 && (
                        <span className="font-semibold text-[#9B2C2C]">-₹{member.fineAmount}</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Event Temporary IDs */}
          <div className="cv-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-black">Temporary IDs (Event-Only)</h2>
              <button
                type="button"
                onClick={() => navigateAdmin('admin-shortage')}
                className="text-xs font-semibold text-[#2E45FF] underline cursor-pointer"
              >
                Manage in Shortage
              </button>
            </div>
            {eventTempIds.length === 0 ? (
              <p className="text-xs text-[#5E5B4C]">No temporary IDs issued for this event.</p>
            ) : (
              <div className="space-y-2">
                {eventTempIds.map((cred) => (
                  <div
                    key={cred.id}
                    className="rounded-[12px] border border-black/10 p-3 flex items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <span className="font-semibold text-black tabular-nums">{cred.tempId}</span>
                      <span className="text-[#5E5B4C] ml-2">
                        Pass: <strong className="text-black">{cred.tempPassword}</strong>
                      </span>
                      {cred.assignedPersonName && (
                        <div className="text-[#5E5B4C] mt-0.5">
                          Assigned: {cred.assignedPersonName} ({cred.assignedPersonPhone})
                        </div>
                      )}
                    </div>
                    <StatusChip variant={cred.closed ? 'no-team' : 'on-site'}>
                      {cred.closed ? 'Closed' : 'Active'}
                    </StatusChip>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Payment Section */}
        <aside className="lg:col-span-5 space-y-4">
          <div className="cv-earnings-card p-6 space-y-4">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.04em] text-[#F3F1DC]/70">
                Event Payment &amp; Cost Section
              </div>
              <h2 className="text-2xl font-semibold text-[#F3F1DC] mt-1">Work Cost &amp; Client Pay</h2>
            </div>

            <div className="divide-y divide-[#F3F1DC]/15 text-xs">
              {positionRows.map((row) => {
                const perPerson = row.rate.wageRate + tePerPerson + longFarePerPerson;
                return (
                  <div key={row.key} className="py-2.5 flex items-center justify-between gap-2">
                    <span className="text-[#F3F1DC]/80">
                      {row.label} ({row.slot.confirmed}× ₹{perPerson})
                    </span>
                    <span className="font-semibold text-[#F3F1DC] tabular-nums">
                      ₹{(row.slot.confirmed * perPerson).toLocaleString()}
                    </span>
                  </div>
                );
              })}
              <div className="py-2.5 flex items-center justify-between">
                <span className="text-[#F3F1DC]/80">Client Manpower Billing</span>
                <span className="font-semibold text-[#F3F1DC] tabular-nums">
                  ₹{totalClientManpowerBilling.toLocaleString()}
                </span>
              </div>
            </div>

            <div className="rounded-[12px] p-4 bg-[#2E45FF] flex items-center justify-between">
              <span className="text-xs font-medium text-[#F3F1DC]">Total Work Cost (Est.)</span>
              <span className="text-2xl font-semibold text-[#F3F1DC] tabular-nums">
                ₹{totalWageCost.toLocaleString()}
              </span>
            </div>
          </div>

          <div className="cv-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-black">Client Payment History</h3>
                <p className="text-xs text-[#5E5B4C] mt-0.5">
                  Client: {meta.clientName} · Collected ₹{totalClientPaid.toLocaleString()}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPaymentOpen(true)}
                className="cv-btn cv-btn--primary cv-btn--sm"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </div>

            {meta.clientPayments.length === 0 ? (
              <p className="text-xs text-[#5E5B4C]">No client payments recorded yet.</p>
            ) : (
              <div className="divide-y divide-black/10">
                {meta.clientPayments.map((p) => (
                  <div key={p.id} className="py-2.5 flex items-center justify-between text-xs">
                    <div>
                      <div className="font-semibold text-black">{p.mode}</div>
                      <div className="text-[#5E5B4C] tabular-nums">
                        {p.date} · {p.reference}
                      </div>
                    </div>
                    <span className="font-semibold text-[#2E45FF] tabular-nums">
                      ₹{p.amount.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* Edit Capacity / Event Modal */}
      <ModalDialog
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit Event Details & Capacity"
      >
        <form onSubmit={handleSaveEdit} className="space-y-4">
          <div>
            <label className="cv-field__label">Event Title</label>
            <div className="cv-input-wrap">
              <input
                type="text"
                required
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="cv-input"
              />
            </div>
          </div>
          <div>
            <label className="cv-field__label">Place Name</label>
            <div className="cv-input-wrap">
              <input
                type="text"
                required
                value={editPlace}
                onChange={(e) => setEditPlace(e.target.value)}
                className="cv-input"
              />
            </div>
          </div>
          <div>
            <label className="cv-field__label">Round-trip Distance (km)</label>
            <div className="cv-input-wrap">
              <input
                type="number"
                min={0}
                value={editKm}
                onChange={(e) => setEditKm(e.target.value)}
                className="cv-input tabular-nums"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="cv-field__label">Staff Seats</label>
              <div className="cv-input-wrap">
                <input
                  type="number"
                  min={0}
                  value={editStaffReq}
                  onChange={(e) => setEditStaffReq(e.target.value)}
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
                  value={editCcReq}
                  onChange={(e) => setEditCcReq(e.target.value)}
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
                  value={editSupReq}
                  onChange={(e) => setEditSupReq(e.target.value)}
                  className="cv-input tabular-nums"
                />
              </div>
            </div>
            <div>
              <label className="cv-field__label">Reserved Captain</label>
              <div className="cv-input-wrap">
                <input
                  type="number"
                  min={0}
                  value={editCapReq}
                  onChange={(e) => setEditCapReq(e.target.value)}
                  className="cv-input tabular-nums"
                />
              </div>
            </div>
          </div>
          <button type="submit" className="cv-btn cv-btn--primary cv-btn--block">
            Save Changes
          </button>
        </form>
      </ModalDialog>

      {/* Record Client Payment Modal */}
      <ModalDialog
        open={paymentOpen}
        onClose={() => setPaymentOpen(false)}
        title="Record Client Payment"
      >
        <form onSubmit={handleRecordPayment} className="space-y-4">
          <div>
            <label className="cv-field__label">Amount (₹)</label>
            <div className="cv-input-wrap">
              <input
                type="number"
                min={1}
                required
                value={payAmount}
                onChange={(e) => setPayAmount(e.target.value)}
                placeholder="e.g. 50000"
                className="cv-input tabular-nums"
              />
            </div>
          </div>
          <div>
            <label className="cv-field__label">Payment Mode</label>
            <div className="cv-input-wrap">
              <select
                value={payMode}
                onChange={(e) =>
                  setPayMode(e.target.value as 'Bank Transfer' | 'UPI' | 'Cheque' | 'Cash')
                }
                className="cv-select"
              >
                {['UPI', 'Bank Transfer', 'Cheque', 'Cash'].map((m) => (
                  <option key={m} value={m} className="bg-[#F3F1DC] text-black">
                    {m}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="cv-field__label">Reference ID</label>
            <div className="cv-input-wrap">
              <input
                type="text"
                value={payRef}
                onChange={(e) => setPayRef(e.target.value)}
                placeholder="UTR / Cheque / Receipt ref"
                className="cv-input"
              />
            </div>
          </div>
          <button type="submit" className="cv-btn cv-btn--primary cv-btn--block">
            Record Payment
          </button>
        </form>
      </ModalDialog>

      {/* Cancel Event Confirmation */}
      <ModalDialog
        open={cancelConfirmOpen}
        onClose={() => setCancelConfirmOpen(false)}
        title="Cancel this event?"
        description="Cancelling removes all seat assignments and notifies everyone assigned."
      >
        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => {
              cancelAdminEvent(selectedEvent.id);
              setCancelConfirmOpen(false);
            }}
            className="cv-btn cv-btn--error cv-btn--block"
          >
            Yes, Cancel Event &amp; Notify All
          </button>
          <button
            type="button"
            onClick={() => setCancelConfirmOpen(false)}
            className="cv-btn cv-btn--secondary cv-btn--block"
          >
            Keep Event Active
          </button>
        </div>
      </ModalDialog>
    </div>
  );
};
