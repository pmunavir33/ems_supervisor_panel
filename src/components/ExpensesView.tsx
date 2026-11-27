import React, { useState } from 'react';
import {
  ArrowLeft,
  Calculator,
  ChevronRight,
  Edit3,
  RotateCcw,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { StaffExpense, StaffMember } from '../types';
import { AvatarBadge, EventSelector, StatusChip } from './ui';

function computeNetPayable(exp: StaffExpense): number {
  return Math.max(
    0,
    (exp.salary ?? 0) +
      exp.longFare +
      exp.travelExpense +
      exp.otherCharges -
      exp.otherDeduction -
      exp.fine
  );
}

export const ExpensesView: React.FC = () => {
  const {
    events,
    selectedEventId,
    setSelectedEventId,
    staff,
    calculateStaffExpense,
    calculateAllExpenses,
    updateStaffExpense,
    saveEventExpenses,
  } = useApp();

  const [calculating, setCalculating] = useState(false);
  const [editingStaffId, setEditingStaffId] = useState<string | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [draft, setDraft] = useState<StaffExpense | null>(null);

  const currentEvent = events.find((e) => e.id === selectedEventId) || events[0];
  const eventStaff = staff.filter((s) => s.eventId === selectedEventId);
  const activeMember: StaffMember | undefined = eventStaff.find((s) => s.id === editingStaffId);

  const openDetail = (member: StaffMember) => {
    setEditingStaffId(member.id);
    setDraft({ ...member.expense, salary: member.expense.salary ?? 0 });
    setIsEditMode(false);
  };

  const handleCalculateAll = () => {
    setCalculating(true);
    window.setTimeout(() => {
      calculateAllExpenses(selectedEventId);
      setCalculating(false);
    }, 550);
  };

  const handleCalculateSingle = (e: React.MouseEvent, staffId: string) => {
    e.stopPropagation();
    calculateStaffExpense(staffId);
  };

  const handleSaveDetail = () => {
    if (!activeMember || !draft) return;
    updateStaffExpense(activeMember.id, draft);
    setIsEditMode(false);
  };

  const handleRecalculateDraft = () => {
    if (!activeMember || !draft) return;
    setDraft({
      ...draft,
      fine: activeMember.fineAmount,
      calculated: true,
    });
  };

  // Summary Totals (includes Salary)
  const totalSalary = eventStaff.reduce((acc, s) => acc + (s.expense.salary ?? 0), 0);
  const totalLongFare = eventStaff.reduce((acc, s) => acc + s.expense.longFare, 0);
  const totalTE = eventStaff.reduce((acc, s) => acc + s.expense.travelExpense, 0);
  const totalDeductions = eventStaff.reduce((acc, s) => acc + s.expense.otherDeduction, 0);
  const totalFines = eventStaff.reduce((acc, s) => acc + s.expense.fine, 0);
  const totalOtherCharges = eventStaff.reduce((acc, s) => acc + s.expense.otherCharges, 0);
  const totalNetPayable = eventStaff.reduce((acc, s) => acc + computeNetPayable(s.expense), 0);

  if (activeMember && draft) {
    const netDraft = computeNetPayable(draft);
    return (
      <div className="space-y-6 max-w-2xl">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setEditingStaffId(null)}
            className="cv-btn cv-btn--secondary cv-btn--sm"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Expenses</span>
          </button>
          <span className="text-xs font-medium text-[#5E5B4C]">{currentEvent.title}</span>
        </div>

        {/* Staff Header Card */}
        <div className="cv-card p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <AvatarBadge initials={activeMember.initials} name={activeMember.name} />
            <div>
              <h1 className="text-2xl font-semibold text-black leading-snug">
                {activeMember.name}
              </h1>
              <p className="text-xs font-normal text-[#5E5B4C] mt-0.5">
                {activeMember.role} · {currentEvent.title}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsEditMode(!isEditMode)}
            className={`cv-btn cv-btn--sm ${isEditMode ? 'cv-btn--primary' : 'cv-btn--secondary'}`}
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>{isEditMode ? 'Editing' : 'Edit'}</span>
          </button>
        </div>

        {/* Notice Banner */}
        <div className="rounded-[12px] border border-[#2E45FF]/25 bg-[#2E45FF]/10 px-4 py-3 text-xs font-medium text-[#2E45FF]">
          {isEditMode
            ? 'Adjust any field below, then tap Save to reflect changes in the staff summary.'
            : 'Review the breakdown below. Tap Edit to adjust amounts or remarks.'}
        </div>

        {/* Breakdown Form */}
        <div className="cv-card p-5 sm:p-6 space-y-4">
          {(
            [
              { key: 'salary', label: 'Salary', sign: '+' },
              { key: 'longFare', label: 'Long Fare', sign: '+' },
              { key: 'travelExpense', label: 'Travel Expense / TE', sign: '+' },
              { key: 'otherDeduction', label: 'Other Deduction', sign: '−' },
              { key: 'fine', label: 'Fine', sign: '−' },
              { key: 'otherCharges', label: 'Other Charges', sign: '+' },
            ] as const
          ).map((field) => (
            <div key={field.key}>
              <div className="cv-field__label">
                <span>{field.label}</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                    field.sign === '+'
                      ? 'bg-[#2E45FF]/12 text-[#2E45FF]'
                      : 'bg-black/8 text-black'
                  }`}
                >
                  {field.sign}
                </span>
              </div>
              <div className={`cv-input-wrap ${!isEditMode ? 'is-disabled' : ''}`}>
                <input
                  type="number"
                  min={0}
                  disabled={!isEditMode}
                  value={draft[field.key]}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      [field.key]: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                  className="cv-input font-semibold tabular-nums text-black disabled:text-black"
                />
              </div>
            </div>
          ))}

          <div>
            <label className="cv-field__label">Remarks</label>
            <div className={`cv-input-wrap ${!isEditMode ? 'is-disabled' : ''}`}>
              <input
                type="text"
                disabled={!isEditMode}
                value={draft.remarks}
                onChange={(e) => setDraft({ ...draft, remarks: e.target.value })}
                placeholder="No remarks added."
                className="cv-input disabled:text-black"
              />
            </div>
          </div>

          <p className="text-xs font-normal text-[#5E5B4C] pt-1">
            Salary + Long Fare + TE + Other Charges − Deductions − Fines
          </p>

          <div className="cv-earnings-card p-4 sm:p-5 flex items-center justify-between">
            <span className="text-xs font-medium text-[#F3F1DC]/80">Net Payable</span>
            <span className="text-3xl font-semibold text-[#F3F1DC] tabular-nums leading-none">
              {netDraft.toLocaleString()}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              type="button"
              onClick={handleRecalculateDraft}
              className="cv-btn cv-btn--secondary"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Recalculate</span>
            </button>
            <button type="button" onClick={handleSaveDetail} className="cv-btn cv-btn--primary">
              Save
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-black/12">
        <div>
          <h1 className="cv-display text-[34px] sm:text-[40px] text-black leading-[1.02]">
            Expenses
          </h1>
          <p className="text-sm font-normal text-[#5E5B4C] mt-2 leading-relaxed">
            Calculate salary, long fare, travel expenses, deductions, and fines per staff or all at
            once.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCalculateAll}
          disabled={calculating}
          className="cv-btn cv-btn--primary self-start"
        >
          {calculating ? (
            <>
              <span className="cv-spinner cv-spinner--inverse" aria-hidden="true" />
              <span>Calculating...</span>
            </>
          ) : (
            <>
              <Calculator className="w-4 h-4" />
              <span>Calculate All</span>
            </>
          )}
        </button>
      </div>

      <EventSelector
        events={events}
        selectedEventId={selectedEventId}
        onChange={setSelectedEventId}
      />

      {calculating && (
        <div className="cv-card p-5 flex items-center gap-4 border-[#2E45FF]/30">
          <span className="cv-spinner" aria-hidden="true" />
          <div>
            <div className="font-semibold text-base text-black">Calculating expenses...</div>
            <div className="text-xs font-normal text-[#5E5B4C] mt-0.5">
              Checking salary, travel amounts, deductions and fines.
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Staff Expense List */}
        <div className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between text-xs font-medium text-[#5E5B4C]">
            <span>Staff expenses · {eventStaff.length} staff</span>
            <span>Tap a row to review &amp; edit</span>
          </div>

          <div className="space-y-3">
            {eventStaff.map((member) => {
              const payable = computeNetPayable(member.expense);
              return (
                <div
                  key={member.id}
                  onClick={() => openDetail(member)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') openDetail(member);
                  }}
                  className="cv-card cv-card--interactive p-4 sm:p-5 space-y-3"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <AvatarBadge initials={member.initials} name={member.name} size="sm" />
                      <div className="min-w-0">
                        <div className="font-semibold text-sm text-black truncate">
                          {member.name}
                        </div>
                        <div className="text-xs font-normal text-[#5E5B4C] truncate">
                          {member.role}
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#5E5B4C] shrink-0" />
                  </div>

                  <div className="pt-3 border-t border-black/10 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-xs font-medium text-[#5E5B4C] tabular-nums">
                        Payable · Salary {(member.expense.salary ?? 0).toLocaleString()}
                      </div>
                      <div className="text-2xl font-semibold text-black tabular-nums leading-none mt-1">
                        {payable.toLocaleString()}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {member.expense.calculated ? (
                        <StatusChip variant="paid">Calculated</StatusChip>
                      ) : (
                        <StatusChip variant="pending">Pending</StatusChip>
                      )}
                      <button
                        type="button"
                        onClick={(e) => handleCalculateSingle(e, member.id)}
                        className="cv-btn cv-btn--secondary cv-btn--sm"
                      >
                        Calculate
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Expense Summary Sidebar */}
        <aside className="lg:col-span-5 cv-earnings-card p-6 space-y-5 lg:sticky lg:top-24">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.04em] text-[#F3F1DC]/70">
              Event Payout Summary
            </div>
            <h2 className="text-2xl font-semibold text-[#F3F1DC] leading-snug mt-1">
              Expense Summary
            </h2>
          </div>

          <div className="divide-y divide-[#F3F1DC]/15 text-sm">
            <div className="py-2.5 flex items-center justify-between">
              <span className="text-[#F3F1DC]/75">Total Salary</span>
              <span className="font-semibold text-[#F3F1DC] tabular-nums">
                {totalSalary.toLocaleString()}
              </span>
            </div>
            <div className="py-2.5 flex items-center justify-between">
              <span className="text-[#F3F1DC]/75">Total Long Fare</span>
              <span className="font-semibold text-[#F3F1DC] tabular-nums">
                {totalLongFare.toLocaleString()}
              </span>
            </div>
            <div className="py-2.5 flex items-center justify-between">
              <span className="text-[#F3F1DC]/75">Total TE</span>
              <span className="font-semibold text-[#F3F1DC] tabular-nums">
                {totalTE.toLocaleString()}
              </span>
            </div>
            <div className="py-2.5 flex items-center justify-between">
              <span className="text-[#F3F1DC]/75">Total Deductions</span>
              <span className="font-semibold text-[#F3F1DC] tabular-nums">
                − {totalDeductions.toLocaleString()}
              </span>
            </div>
            <div className="py-2.5 flex items-center justify-between">
              <span className="text-[#F3F1DC]/75">Total Fines</span>
              <span className="font-semibold text-[#F3F1DC] tabular-nums">
                − {totalFines.toLocaleString()}
              </span>
            </div>
            <div className="py-2.5 flex items-center justify-between">
              <span className="text-[#F3F1DC]/75">Other Charges (+)</span>
              <span className="font-semibold text-[#F3F1DC] tabular-nums">
                {totalOtherCharges.toLocaleString()}
              </span>
            </div>
          </div>

          <div className="rounded-[12px] p-4 flex items-center justify-between bg-[#2E45FF]">
            <span className="text-xs font-medium text-[#F3F1DC]">Net Payable</span>
            <span className="text-3xl font-semibold text-[#F3F1DC] tabular-nums leading-none">
              {totalNetPayable.toLocaleString()}
            </span>
          </div>

          <button
            type="button"
            onClick={() => saveEventExpenses(selectedEventId)}
            className="cv-btn cv-btn--secondary cv-btn--block"
          >
            Save Expenses
          </button>

          <p className="text-xs font-normal text-[#F3F1DC]/70 text-center">
            Includes calculated and manually adjusted amounts.
          </p>
        </aside>
      </div>
    </div>
  );
};
