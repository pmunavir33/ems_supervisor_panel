import React, { useState } from 'react';
import { Check, Info, ShieldAlert, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { EmptyState, StatusChip } from '../ui';

type CancelFilter = 'Pending Admin' | 'All' | 'Approved' | 'Rejected';

export const AdminCancellationsView: React.FC = () => {
  const { reports, decideCancellationRequest, simulateSupervisorEscalation } = useApp();
  const [filter, setFilter] = useState<CancelFilter>('Pending Admin');

  const cancellations = reports.filter((r) => r.type === 'Cancellation');

  const visible = cancellations.filter((req) => {
    const isAdminActionable =
      req.requesterRole === 'Supervisor' || req.escalatedToAdmin || !req.requesterRole;
    if (filter === 'Pending Admin') return req.status === 'Pending' && isAdminActionable;
    if (filter === 'Approved') return req.status === 'Approved';
    if (filter === 'Rejected') return req.status === 'Rejected';
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="pb-5 border-b border-black/12">
        <h1 className="cv-display text-[34px] sm:text-[40px] text-black leading-[1.02]">
          Staff cancellation
        </h1>
        <p className="text-sm font-normal text-[#5E5B4C] mt-2 leading-relaxed">
          Supervisor cancellations always come to Admin. Staff, Captain &amp; Counter Captain requests route via Supervisor first and escalate if unanswered by work day.
        </p>
      </div>

      <div className="rounded-[12px] border border-[#2E45FF]/25 bg-[#2E45FF]/10 p-4 flex items-start gap-3 text-xs font-medium text-[#2E45FF] leading-relaxed">
        <Info className="w-4 h-4 shrink-0 mt-0.5" />
        <span>
          Rules: Requests must be sent at least 1 day before the event. Temporary staff can never request cancellation. Approving sets assignment to CANCELLED and reopens the seat.
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {(['Pending Admin', 'All', 'Approved', 'Rejected'] as CancelFilter[]).map((item) => (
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

      {visible.length === 0 ? (
        <EmptyState
          icon={<ShieldAlert className="w-6 h-6" />}
          title="No cancellation requests"
          description="No cancellation items match this filter right now."
        />
      ) : (
        <div className="space-y-3">
          {visible.map((req) => {
            const isSupervisorDirect = req.requesterRole === 'Supervisor' || !req.requesterRole;
            const awaitingSupervisor = !isSupervisorDirect && !req.escalatedToAdmin && req.status === 'Pending';

            return (
              <div key={req.id} className="cv-card p-5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-semibold text-[#5E5B4C] tabular-nums">{req.code}</span>
                      <span className="px-2 py-0.5 rounded-full bg-black/8 font-semibold text-black">
                        {req.requesterRole || 'Supervisor'}
                      </span>
                      {req.escalatedToAdmin && (
                        <StatusChip variant="pending">Escalated to Admin</StatusChip>
                      )}
                    </div>
                    <h2 className="text-lg font-semibold text-black mt-1">
                      {req.requesterName || 'Maya Patel'} · {req.eventTitle}
                    </h2>
                    <div className="text-xs text-[#5E5B4C] mt-0.5 tabular-nums">
                      Event: {req.eventDate} · Sent {req.createdAt}
                    </div>
                  </div>

                  <StatusChip
                    variant={
                      req.status === 'Approved'
                        ? 'approved'
                        : req.status === 'Rejected'
                        ? 'rejected'
                        : 'pending'
                    }
                  >
                    {req.status}
                  </StatusChip>
                </div>

                <p className="text-sm text-black/85 bg-black/[0.03] rounded-[10px] p-3 border border-black/8">
                  {req.details || req.summary}
                </p>

                {req.status === 'Pending' && (
                  <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    {awaitingSupervisor ? (
                      <button
                        type="button"
                        onClick={() => simulateSupervisorEscalation(req.id)}
                        className="cv-btn cv-btn--secondary cv-btn--sm"
                      >
                        Escalate Unanswered Request to Admin
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            decideCancellationRequest(req.id, 'Approved', 'Seat reopened by Admin')
                          }
                          className="cv-btn cv-btn--primary cv-btn--sm"
                        >
                          <Check className="w-4 h-4" />
                          <span>Approve (Reopen Seat)</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            decideCancellationRequest(
                              req.id,
                              'Rejected',
                              'Assignment remains CONFIRMED'
                            )
                          }
                          className="cv-btn cv-btn--error cv-btn--sm"
                        >
                          <X className="w-4 h-4" />
                          <span>Reject (Keep Confirmed)</span>
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
