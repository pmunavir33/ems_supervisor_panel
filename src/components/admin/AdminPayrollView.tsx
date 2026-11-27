import React, { useState } from 'react';
import { CheckCircle2, Download, FileSpreadsheet, Lock, Plus, RefreshCw } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { EventSelector, ModalDialog, StatusChip } from '../ui';

export const AdminPayrollView: React.FC = () => {
  const {
    events,
    selectedEventId,
    setSelectedEventId,
    payrolls,
    generatePayrollDraft,
    finalizePayroll,
    addPayrollAdjustment,
    markPayrollPaid,
    showToast,
  } = useApp();

  const currentEvent = events.find((e) => e.id === selectedEventId) || events[0];
  const payroll = payrolls.find((p) => p.eventId === selectedEventId);

  const [adjOpen, setAdjOpen] = useState(false);
  const [adjStaffName, setAdjStaffName] = useState('');
  const [adjAmount, setAdjAmount] = useState('');
  const [adjReason, setAdjReason] = useState('');

  const lineTotal = payroll ? payroll.lines.reduce((s, l) => s + l.finalPay, 0) : 0;
  const adjustmentTotal = payroll ? payroll.adjustments.reduce((s, a) => s + a.amount, 0) : 0;
  const grandTotal = Math.max(0, lineTotal + adjustmentTotal);

  const handleExportCsv = () => {
    if (!payroll) return;
    const headers = [
      'Staff Name',
      'Role',
      'Badge Type',
      'Attendance',
      'Wage Snapshot',
      'Travel Expense',
      'Long Fare',
      'Other Charges',
      'Fines',
      'Final Pay',
    ];
    const rows = payroll.lines.map((l) => [
      l.staffName,
      l.role,
      l.badgeType,
      l.attendance,
      l.wageSnapshot,
      l.travelExpense,
      l.longFare,
      l.otherCharges,
      l.fineAmount,
      l.finalPay,
    ]);
    const csv = [headers, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Crewvo_Payroll_${payroll.eventTitle.replace(/\s+/g, '_')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Payroll exported', 'Downloaded CSV with rate snapshots.');
  };

  const handleAddAdjustment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payroll || !adjReason.trim()) return;
    addPayrollAdjustment(payroll.id, {
      staffName: adjStaffName.trim() || payroll.lines[0]?.staffName || 'Staff',
      amount: Number(adjAmount) || 0,
      reason: adjReason,
    });
    setAdjOpen(false);
    setAdjStaffName('');
    setAdjAmount('');
    setAdjReason('');
  };

  const stepIndex = !payroll
    ? 0
    : payroll.status === 'DRAFT'
    ? 2
    : payroll.status === 'FINALIZED'
    ? 3
    : 5;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-black/12">
        <div>
          <h1 className="cv-display text-[34px] sm:text-[40px] text-black leading-[1.02]">
            Payroll
          </h1>
          <p className="text-sm font-normal text-[#5E5B4C] mt-2 leading-relaxed">
            1. Generate Draft → 2. Review → 3. Finalize (locks snapshots) → 4. Export → 5. Mark payment completed (closes Temp IDs).
          </p>
        </div>

        <button
          type="button"
          onClick={() => generatePayrollDraft(selectedEventId)}
          disabled={payroll?.status === 'FINALIZED' || payroll?.status === 'PAID'}
          className="cv-btn cv-btn--primary self-start"
        >
          <RefreshCw className="w-4 h-4" />
          <span>{payroll ? 'Regenerate Draft' : 'Generate Draft'}</span>
        </button>
      </div>

      <EventSelector
        events={events}
        selectedEventId={selectedEventId}
        onChange={setSelectedEventId}
      />

      {/* 5-step indicator */}
      <div className="cv-card p-4 grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
        {[
          { step: 1, label: '1. Generate Draft' },
          { step: 2, label: '2. Review Lines' },
          { step: 3, label: '3. Finalize' },
          { step: 4, label: '4. Export' },
          { step: 5, label: '5. Mark Paid' },
        ].map((s) => (
          <div
            key={s.step}
            className={`rounded-[10px] px-3 py-2 font-semibold text-center ${
              stepIndex >= s.step
                ? 'bg-[#2E45FF] text-[#F3F1DC]'
                : 'bg-black/[0.04] text-[#5E5B4C]'
            }`}
          >
            {s.label}
          </div>
        ))}
      </div>

      {!payroll ? (
        <div className="cv-card p-8 text-center space-y-4">
          <FileSpreadsheet className="w-10 h-10 text-[#2E45FF] mx-auto" />
          <div>
            <h2 className="text-xl font-semibold text-black">
              No payroll generated yet for {currentEvent.title}
            </h2>
            <p className="text-sm text-[#5E5B4C] mt-1">
              Click Generate Draft to build lines from attendance, rate snapshots, fines, travel expense, long fare, and Temporary staff.
            </p>
          </div>
          <button
            type="button"
            onClick={() => generatePayrollDraft(selectedEventId)}
            className="cv-btn cv-btn--primary"
          >
            Generate Payroll Draft
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Summary Banner */}
          <div className="cv-earnings-card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5">
                <StatusChip variant={payroll.status === 'PAID' ? 'paid' : 'pending'}>
                  {payroll.status}
                </StatusChip>
                <span className="text-xs text-[#F3F1DC]/75 tabular-nums">
                  {payroll.lines.length} staff (incl. Temp) · TE Snapshot ₹{payroll.travelRatePerKmSnapshot}/km
                </span>
              </div>
              <div className="text-3xl font-semibold text-[#F3F1DC] tabular-nums mt-2">
                ₹{grandTotal.toLocaleString()}
              </div>
              <div className="text-xs text-[#F3F1DC]/75 mt-1">
                Rule: Present earns wage + TE + long fare + site charges − fines · Absent earns ₹0
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {payroll.status === 'DRAFT' && (
                <button
                  type="button"
                  onClick={() => finalizePayroll(payroll.id)}
                  className="cv-btn cv-btn--primary cv-btn--sm"
                >
                  <Lock className="w-4 h-4" />
                  <span>Finalize &amp; Lock</span>
                </button>
              )}
              {(payroll.status === 'FINALIZED' || payroll.status === 'PAID') && (
                <>
                  <button
                    type="button"
                    onClick={handleExportCsv}
                    className="cv-btn cv-btn--secondary cv-btn--sm"
                  >
                    <Download className="w-4 h-4" />
                    <span>Export CSV</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAdjStaffName(payroll.lines[0]?.staffName || '');
                      setAdjOpen(true);
                    }}
                    className="cv-btn cv-btn--secondary cv-btn--sm"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Adjustment Entry</span>
                  </button>
                </>
              )}
              {payroll.status === 'FINALIZED' && (
                <button
                  type="button"
                  onClick={() => markPayrollPaid(payroll.id)}
                  className="cv-btn cv-btn--primary cv-btn--sm"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Mark Payment Completed</span>
                </button>
              )}
            </div>
          </div>

          {/* Lines Table */}
          <div className="cv-card overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-black/5 border-b border-black/10 text-[#5E5B4C]">
                <tr>
                  <th className="px-4 py-3 font-semibold">Staff</th>
                  <th className="px-4 py-3 font-semibold">Attendance</th>
                  <th className="px-4 py-3 font-semibold text-right">Wage</th>
                  <th className="px-4 py-3 font-semibold text-right">TE</th>
                  <th className="px-4 py-3 font-semibold text-right">Long Fare</th>
                  <th className="px-4 py-3 font-semibold text-right">Other (+)</th>
                  <th className="px-4 py-3 font-semibold text-right">Fines (−)</th>
                  <th className="px-4 py-3 font-semibold text-right">Final Pay</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/10 tabular-nums">
                {payroll.lines.map((line) => {
                  const isAbsent = line.attendance === 'Absent';
                  return (
                    <tr key={line.staffId}>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-black">{line.staffName}</div>
                        <div className="text-[#5E5B4C]">
                          {line.role} {line.badgeType === 'Temp badge' ? '· Temp Staff' : ''}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <StatusChip
                          variant={
                            isAbsent
                              ? 'rejected'
                              : line.attendance === 'Present'
                              ? 'on-site'
                              : 'pending'
                          }
                        >
                          {line.attendance}
                        </StatusChip>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {isAbsent ? '₹0' : `₹${line.wageSnapshot}`}
                      </td>
                      <td className="px-4 py-3 text-right">₹{line.travelExpense}</td>
                      <td className="px-4 py-3 text-right">₹{line.longFare}</td>
                      <td className="px-4 py-3 text-right">₹{line.otherCharges}</td>
                      <td className="px-4 py-3 text-right text-[#9B2C2C]">
                        {line.fineAmount > 0 ? `-₹${line.fineAmount}` : '₹0'}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-[#2E45FF]">
                        ₹{line.finalPay.toLocaleString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Adjustment Entries */}
          {payroll.adjustments.length > 0 && (
            <div className="cv-card p-5 space-y-3">
              <h3 className="text-base font-semibold text-black">Post-Finalization Adjustment Entries</h3>
              <div className="divide-y divide-black/10 text-xs">
                {payroll.adjustments.map((a) => (
                  <div key={a.id} className="py-2.5 flex items-center justify-between gap-3">
                    <div>
                      <span className="font-semibold text-black">{a.staffName}</span>
                      <span className="text-[#5E5B4C] ml-2">· {a.reason}</span>
                      <div className="text-[#5E5B4C] mt-0.5">
                        {a.createdBy} · {a.createdAt}
                      </div>
                    </div>
                    <span className="font-semibold tabular-nums text-[#2E45FF]">
                      {a.amount >= 0 ? `+₹${a.amount}` : `-₹${Math.abs(a.amount)}`}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <ModalDialog
        open={adjOpen}
        onClose={() => setAdjOpen(false)}
        title="Add Payroll Adjustment Entry"
        description="Finalized payrolls are locked. Adjustments are logged separately in the Audit Log."
      >
        <form onSubmit={handleAddAdjustment} className="space-y-4">
          <div>
            <label className="cv-field__label">Staff Name</label>
            <div className="cv-input-wrap">
              <input
                type="text"
                required
                value={adjStaffName}
                onChange={(e) => setAdjStaffName(e.target.value)}
                className="cv-input"
              />
            </div>
          </div>
          <div>
            <label className="cv-field__label">Adjustment Amount (₹, + or −)</label>
            <div className="cv-input-wrap">
              <input
                type="number"
                required
                value={adjAmount}
                onChange={(e) => setAdjAmount(e.target.value)}
                placeholder="e.g. 150 or -50"
                className="cv-input tabular-nums"
              />
            </div>
          </div>
          <div>
            <label className="cv-field__label">Reason</label>
            <textarea
              rows={2}
              required
              value={adjReason}
              onChange={(e) => setAdjReason(e.target.value)}
              className="cv-textarea"
            />
          </div>
          <button type="submit" className="cv-btn cv-btn--primary cv-btn--block">
            Save Adjustment Entry
          </button>
        </form>
      </ModalDialog>
    </div>
  );
};
