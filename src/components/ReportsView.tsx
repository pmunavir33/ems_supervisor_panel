import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Flag,
  Info,
  Minus,
  Plus,
  UserPlus,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ReportRequest } from '../types';
import { CrewvoStatusVariant, ModalDialog, StatusChip } from './ui';

type ReportSubView = 'hub' | 'shortage' | 'shortage-sent' | 'escalate' | 'cancel' | 'cancel-sent';

export const ReportsView: React.FC = () => {
  const {
    events,
    selectedEventId,
    reports,
    tempCredentials,
    submitShortage,
    submitEscalation,
    submitCancellation,
    navigateTo,
  } = useApp();

  const [subView, setSubView] = useState<ReportSubView>('hub');
  const [formEventId, setFormEventId] = useState(selectedEventId);

  // Shortage form state
  const [staffCountNeeded, setStaffCountNeeded] = useState(3);
  const [roleType, setRoleType] = useState('Catering');
  const [shortageNotes, setShortageNotes] = useState('');
  const [lastShortage, setLastShortage] = useState<ReportRequest | null>(null);

  // Escalate form state
  const [issueCategory, setIssueCategory] = useState('Team Allocation');
  const [sendTo, setSendTo] = useState<'Captain' | 'Admin'>('Captain');
  const [escalateDesc, setEscalateDesc] = useState('');

  // Cancellation form state
  const [cancelReason, setCancelReason] = useState('');
  const [confirmCancelModal, setConfirmCancelModal] = useState(false);
  const [lastCancellation, setLastCancellation] = useState<ReportRequest | null>(null);

  const handleSubmitShortage = (e: React.FormEvent) => {
    e.preventDefault();
    const created = submitShortage({
      eventId: formEventId,
      countNeeded: staffCountNeeded,
      roleType,
      notes: shortageNotes,
    });
    setLastShortage(created);
    setShortageNotes('');
    setSubView('shortage-sent');
  };

  const handleSubmitEscalation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!escalateDesc.trim()) return;
    submitEscalation({
      eventId: formEventId,
      issueCategory,
      sendTo,
      description: escalateDesc.trim(),
    });
    setEscalateDesc('');
    setSubView('hub');
  };

  const handleConfirmCancellation = () => {
    const created = submitCancellation({
      eventId: formEventId,
      reason: cancelReason.trim(),
    });
    setConfirmCancelModal(false);
    setCancelReason('');
    setLastCancellation(created);
    setSubView('cancel-sent');
  };

  const getStatusVariant = (status: ReportRequest['status']): CrewvoStatusVariant => {
    if (status === 'Approved') return 'approved';
    if (status === 'Rejected') return 'rejected';
    return 'pending';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-3 pb-4 border-b border-black/12">
        {subView !== 'hub' && (
          <button
            type="button"
            onClick={() => setSubView('hub')}
            className="cv-btn cv-btn--secondary cv-btn--sm mt-1"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Report Hub</span>
          </button>
        )}
        <div>
          <h1 className="cv-display text-[34px] sm:text-[40px] text-black leading-[1.02]">
            {subView === 'hub' && 'Reports & Requests'}
            {(subView === 'shortage' || subView === 'shortage-sent') && 'Report Shortage'}
            {subView === 'escalate' && 'Escalate an Issue'}
            {(subView === 'cancel' || subView === 'cancel-sent') && 'Request Cancellation'}
          </h1>
          <p className="text-sm font-normal text-[#5E5B4C] mt-1.5 leading-relaxed">
            Keep operations informed and track Admin decisions on every submission.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Interactive Flow Area */}
        <div className="lg:col-span-7">
          {subView === 'hub' && (
            <div className="space-y-4">
              <div className="cv-card overflow-hidden divide-y divide-black/10">
                <button
                  type="button"
                  onClick={() => {
                    setFormEventId(selectedEventId);
                    setSubView('shortage');
                  }}
                  className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left hover:bg-black/4 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-[12px] bg-[#2E45FF] text-[#F3F1DC] flex items-center justify-center shrink-0">
                      <UserPlus className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-semibold text-[15px] text-black">Report Shortage</div>
                      <div className="text-xs font-normal text-[#5E5B4C] mt-0.5 leading-relaxed">
                        Flag a staffing gap so Operations Admin can dispatch extra hands.
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-[#5E5B4C] shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setFormEventId(selectedEventId);
                    setSubView('escalate');
                  }}
                  className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left hover:bg-black/4 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-[12px] bg-[#2E45FF]/12 text-[#2E45FF] flex items-center justify-center shrink-0">
                      <Flag className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-semibold text-[15px] text-black">Escalate an Issue</div>
                      <div className="text-xs font-normal text-[#5E5B4C] mt-0.5 leading-relaxed">
                        Raise an operational concern with your Captain or Operations Admin.
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-[#5E5B4C] shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setFormEventId(selectedEventId);
                    setSubView('cancel');
                  }}
                  className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left hover:bg-black/4 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-[12px] bg-black text-[#F3F1DC] flex items-center justify-center shrink-0">
                      <XCircle className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-semibold text-[15px] text-black">
                        Request Cancellation
                      </div>
                      <div className="text-xs font-normal text-[#5E5B4C] mt-0.5 leading-relaxed">
                        Request to cancel your supervisor assignment for an upcoming event.
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-[#5E5B4C] shrink-0" />
                </button>
              </div>

              <div className="rounded-[12px] border border-[#2E45FF]/25 bg-[#2E45FF]/10 p-4 flex items-center gap-3 text-xs font-medium text-[#2E45FF] leading-relaxed">
                <Info className="w-4 h-4 shrink-0" />
                <span>
                  For urgent on-site emergencies, contact your venue captain or duty desk directly.
                </span>
              </div>
            </div>
          )}

          {subView === 'shortage' && (
            <form onSubmit={handleSubmitShortage} className="cv-card p-5 space-y-5">
              <div>
                <h2 className="text-[20px] font-semibold text-black leading-snug">
                  Need more hands?
                </h2>
                <p className="text-sm font-normal text-[#5E5B4C] mt-1 leading-relaxed">
                  Let Admin know where extra support is needed for your event.
                </p>
              </div>

              <div>
                <label className="cv-field__label">Event</label>
                <div className="cv-input-wrap">
                  <select
                    value={formEventId}
                    onChange={(e) => setFormEventId(e.target.value)}
                    className="cv-select"
                  >
                    {events
                      .filter((e) => e.status !== 'Past')
                      .map((evt) => (
                        <option key={evt.id} value={evt.id} className="bg-[#F3F1DC] text-black">
                          {evt.title} · {evt.dateLabel}
                        </option>
                      ))}
                  </select>
                  <span className="cv-select-wrap__chevron">
                    <ChevronDown className="w-4 h-4" />
                  </span>
                </div>
              </div>

              <div>
                <label className="cv-field__label">Number of staff needed</label>
                <div className="cv-stepper">
                  <button
                    type="button"
                    onClick={() => setStaffCountNeeded((c) => Math.max(1, c - 1))}
                    aria-label="Decrease count"
                    className="cv-stepper__btn"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="cv-stepper__value">{staffCountNeeded}</span>
                  <button
                    type="button"
                    onClick={() => setStaffCountNeeded((c) => c + 1)}
                    aria-label="Increase count"
                    className="cv-stepper__btn"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div>
                <label className="cv-field__label">Role / Type</label>
                <div className="cv-input-wrap">
                  <select
                    value={roleType}
                    onChange={(e) => setRoleType(e.target.value)}
                    className="cv-select"
                  >
                    {['Catering', 'Floor Associate', 'Guest Services', 'Gate Steward', 'Logistics'].map(
                      (role) => (
                        <option key={role} value={role} className="bg-[#F3F1DC] text-black">
                          {role}
                        </option>
                      )
                    )}
                  </select>
                  <span className="cv-select-wrap__chevron">
                    <ChevronDown className="w-4 h-4" />
                  </span>
                </div>
              </div>

              <div>
                <label className="cv-field__label">Notes</label>
                <textarea
                  rows={3}
                  value={shortageNotes}
                  onChange={(e) => setShortageNotes(e.target.value)}
                  placeholder="Describe shift window or counter location..."
                  className="cv-textarea"
                />
              </div>

              <button type="submit" className="cv-btn cv-btn--primary cv-btn--block">
                Submit Shortage Report
              </button>
            </form>
          )}

          {subView === 'shortage-sent' && lastShortage && (
            <div className="cv-card p-6 text-center space-y-5">
              <div className="w-14 h-14 rounded-[16px] bg-[#2E45FF] text-[#F3F1DC] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <div>
                <h2 className="text-[22px] font-semibold text-black leading-snug">Sent to Admin</h2>
                <p className="text-sm font-normal text-[#5E5B4C] mt-1.5 leading-relaxed">
                  Your shortage report is on its way. Operations Admin will review the staffing
                  request.
                </p>
              </div>

              <div className="rounded-[12px] border border-black/12 bg-black/[0.03] p-4 text-left space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#5E5B4C]">{lastShortage.code}</span>
                  <StatusChip variant="pending">{lastShortage.status}</StatusChip>
                </div>
                <div className="font-semibold text-[15px] text-black">{lastShortage.eventTitle}</div>
                <div className="text-xs font-normal text-[#5E5B4C] leading-relaxed">
                  {lastShortage.summary}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => navigateTo('notifications')}
                  className="cv-btn cv-btn--secondary"
                >
                  Track in Notifications
                </button>
                <button
                  type="button"
                  onClick={() => setSubView('hub')}
                  className="cv-btn cv-btn--primary"
                >
                  Return to Report Hub
                </button>
              </div>
            </div>
          )}

          {subView === 'escalate' && (
            <form onSubmit={handleSubmitEscalation} className="cv-card p-5 space-y-5">
              <div>
                <h2 className="text-[20px] font-semibold text-black leading-snug">Raise an issue</h2>
                <p className="text-sm font-normal text-[#5E5B4C] mt-1 leading-relaxed">
                  Share an event issue with your Captain or Admin so they can help resolve it.
                </p>
              </div>

              <div>
                <label className="cv-field__label">Event</label>
                <div className="cv-input-wrap">
                  <select
                    value={formEventId}
                    onChange={(e) => setFormEventId(e.target.value)}
                    className="cv-select"
                  >
                    {events
                      .filter((e) => e.status !== 'Past')
                      .map((evt) => (
                        <option key={evt.id} value={evt.id} className="bg-[#F3F1DC] text-black">
                          {evt.title} · {evt.dateLabel}
                        </option>
                      ))}
                  </select>
                  <span className="cv-select-wrap__chevron">
                    <ChevronDown className="w-4 h-4" />
                  </span>
                </div>
              </div>

              <div>
                <label className="cv-field__label">Issue category</label>
                <div className="space-y-2">
                  {['Staffing', 'Team Allocation', 'Venue', 'Other Problem'].map((cat) => {
                    const selected = issueCategory === cat;
                    return (
                      <label
                        key={cat}
                        className={`cv-choice w-full px-3.5 py-3 rounded-[12px] border transition-colors ${
                          selected
                            ? 'border-[#2E45FF] bg-[#2E45FF]/10 font-semibold text-black'
                            : 'border-black/12 bg-[#F3F1DC] text-black hover:bg-black/4'
                        }`}
                      >
                        <input
                          type="radio"
                          name="issueCat"
                          checked={selected}
                          onChange={() => setIssueCategory(cat)}
                          className="cv-choice__input"
                        />
                        <span className="cv-radio__circle" aria-hidden="true">
                          <span className="cv-radio__dot" />
                        </span>
                        <span className="text-sm">{cat}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="cv-field__label">Send to</label>
                <div className="grid grid-cols-2 gap-3">
                  {(['Captain', 'Admin'] as const).map((target) => (
                    <button
                      key={target}
                      type="button"
                      onClick={() => setSendTo(target)}
                      className={`cv-btn ${
                        sendTo === target ? 'cv-btn--primary' : 'cv-btn--secondary'
                      }`}
                    >
                      {target}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="cv-field__label">Description</label>
                <textarea
                  rows={3}
                  required
                  value={escalateDesc}
                  onChange={(e) => setEscalateDesc(e.target.value)}
                  placeholder="Describe what happened and what support is needed..."
                  className="cv-textarea"
                />
              </div>

              <button type="submit" className="cv-btn cv-btn--primary cv-btn--block">
                Submit Escalation
              </button>
            </form>
          )}

          {subView === 'cancel' && (
            <div className="cv-card p-5 space-y-5">
              <div>
                <h2 className="text-[20px] font-semibold text-black leading-snug">
                  Request a cancellation
                </h2>
                <p className="text-sm font-normal text-[#5E5B4C] mt-1 leading-relaxed">
                  Can&apos;t make your assigned shift? Send a request to Admin for review.
                </p>
              </div>

              <div>
                <label className="cv-field__label">Event</label>
                <div className="cv-input-wrap">
                  <select
                    value={formEventId}
                    onChange={(e) => setFormEventId(e.target.value)}
                    className="cv-select"
                  >
                    {events
                      .filter((e) => e.status !== 'Past')
                      .map((evt) => (
                        <option key={evt.id} value={evt.id} className="bg-[#F3F1DC] text-black">
                          {evt.title} · {evt.dateLabel}
                        </option>
                      ))}
                  </select>
                  <span className="cv-select-wrap__chevron">
                    <ChevronDown className="w-4 h-4" />
                  </span>
                </div>
              </div>

              <div>
                <label className="cv-field__label">Reason</label>
                <textarea
                  rows={3}
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  placeholder="Explain why you need to be released from this shift..."
                  className="cv-textarea"
                />
              </div>

              <div className="rounded-[12px] border border-black/12 bg-black/[0.04] p-3.5 text-xs font-medium text-black flex items-center gap-2.5 leading-relaxed">
                <Info className="w-4 h-4 shrink-0 text-[#5E5B4C]" />
                <span>Your shift stays assigned until Admin approves your request.</span>
              </div>

              <button
                type="button"
                disabled={!cancelReason.trim()}
                onClick={() => setConfirmCancelModal(true)}
                className="cv-btn cv-btn--primary cv-btn--block"
              >
                Submit Cancellation Request
              </button>
            </div>
          )}

          {subView === 'cancel-sent' && lastCancellation && (
            <div className="cv-card p-6 text-center space-y-5">
              <div className="w-14 h-14 rounded-[16px] bg-black text-[#F3F1DC] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <div>
                <h2 className="text-[22px] font-semibold text-black leading-snug">
                  Cancellation request sent
                </h2>
                <p className="text-sm font-normal text-[#5E5B4C] mt-1.5 leading-relaxed">
                  Awaiting Admin&apos;s decision. Your shift stays assigned until approval.
                </p>
              </div>

              <div className="rounded-[12px] border border-black/12 bg-black/[0.03] p-4 text-left space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#5E5B4C]">{lastCancellation.code}</span>
                  <StatusChip variant="pending">{lastCancellation.status}</StatusChip>
                </div>
                <div className="font-semibold text-[15px] text-black">
                  {lastCancellation.eventTitle}
                </div>
                <div className="text-xs font-normal text-[#5E5B4C] leading-relaxed">
                  {lastCancellation.summary}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSubView('hub')}
                className="cv-btn cv-btn--primary cv-btn--block"
              >
                Return to Report Hub
              </button>
            </div>
          )}
        </div>

        {/* Right Request Status Tracker */}
        <aside className="lg:col-span-5 cv-card p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-black/10">
            <h2 className="text-[18px] font-semibold text-black leading-snug">Request status</h2>
            <span className="text-xs font-medium text-[#5E5B4C] tabular-nums">
              {reports.length} requests
            </span>
          </div>

          <div className="divide-y divide-black/10">
            {reports.map((req) => {
              const reqCreds =
                req.type === 'Shortage' && req.status === 'Approved'
                  ? tempCredentials.filter((c) => c.shortageRequestId === req.id)
                  : [];
              return (
                <div key={req.id} className="py-3.5 first:pt-0 last:pb-0 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-sm text-black truncate">{req.eventTitle}</span>
                    <StatusChip variant={getStatusVariant(req.status)}>{req.status}</StatusChip>
                  </div>
                  <div className="text-xs font-medium text-[#5E5B4C] tabular-nums">
                    {req.type} · {req.code} · {req.createdAt}
                  </div>
                  <p className="text-xs font-normal text-black/85 leading-relaxed">{req.summary}</p>
                  {reqCreds.length > 0 && (
                    <div className="mt-2 rounded-[10px] border border-[#2E45FF]/25 bg-[#2E45FF]/8 p-2.5 space-y-1.5">
                      <div className="text-[11px] font-semibold uppercase tracking-[0.04em] text-[#2E45FF]">
                        Approved Temporary IDs ({reqCreds.length})
                      </div>
                      <div className="space-y-1">
                        {reqCreds.map((cred) => (
                          <div
                            key={cred.id}
                            className="flex items-center justify-between gap-2 text-xs bg-[#F3F1DC] px-2.5 py-1.5 rounded-[8px] border border-black/10"
                          >
                            <span className="font-semibold text-black tabular-nums">
                              {cred.tempId}
                            </span>
                            <span className="text-[#5E5B4C] tabular-nums">
                              Pass: <strong className="text-black">{cred.tempPassword}</strong>
                              {cred.assignedPersonName ? ` · ${cred.assignedPersonName}` : ''}
                              {cred.closed ? ' · Closed' : ''}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </aside>
      </div>

      {/* Confirmation Modal: Cancellation Request */}
      <ModalDialog
        open={confirmCancelModal}
        onClose={() => setConfirmCancelModal(false)}
        title="Submit cancellation?"
        description="Admin will review your request. Your shift stays assigned until your request is approved."
      >
        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={handleConfirmCancellation}
            className="cv-btn cv-btn--primary cv-btn--block"
          >
            Confirm request
          </button>
          <button
            type="button"
            onClick={() => setConfirmCancelModal(false)}
            className="cv-btn cv-btn--secondary cv-btn--block"
          >
            Cancel
          </button>
        </div>
      </ModalDialog>
    </div>
  );
};
