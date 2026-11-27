import React, { useState } from 'react';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EarningEvent } from '../types';
import { ModalDialog, StatusChip } from './ui';

export const EarningsView: React.FC = () => {
  const { earnings, balanceRequested, requestBalance } = useApp();
  const [selectedEarning, setSelectedEarning] = useState<EarningEvent | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const computeNet = (item: EarningEvent) =>
    item.basePay + item.longFare + item.travelExpense - item.fine - item.otherDeduction;

  const totalEarnings = earnings.reduce((acc, e) => acc + computeNet(e), 0);
  const totalReceived = earnings.reduce((acc, e) => acc + e.paidAmount, 0);
  const balanceAmount = Math.max(0, totalEarnings - totalReceived);

  if (selectedEarning) {
    const net = computeNet(selectedEarning);
    const balance = Math.max(0, net - selectedEarning.paidAmount);

    return (
      <div className="space-y-6 max-w-2xl">
        <button
          type="button"
          onClick={() => setSelectedEarning(null)}
          className="cv-btn cv-btn--secondary cv-btn--sm"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>My Earnings</span>
        </button>

        <div className="cv-card p-5 flex items-start justify-between gap-4">
          <div>
            <h1 className="cv-display text-[28px] sm:text-[32px] text-black leading-[1.08]">
              {selectedEarning.eventTitle}
            </h1>
            <p className="text-xs font-medium text-[#5E5B4C] mt-1.5">{selectedEarning.dateLabel}</p>
          </div>
          <StatusChip variant={selectedEarning.status === 'Paid' ? 'paid' : 'pending'}>
            {selectedEarning.status}
          </StatusChip>
        </div>

        <div className="space-y-3">
          <h2 className="text-[18px] font-semibold text-black leading-snug">Earnings breakdown</h2>

          <div className="cv-card overflow-hidden divide-y divide-black/10">
            <div className="px-5 py-3.5 flex items-center justify-between text-sm">
              <span className="font-normal text-[#5E5B4C]">Base Pay</span>
              <span className="font-semibold text-black tabular-nums">
                {selectedEarning.basePay.toLocaleString()}
              </span>
            </div>
            <div className="px-5 py-3.5 flex items-center justify-between text-sm">
              <span className="font-normal text-[#5E5B4C]">Long Fare</span>
              <span className="font-semibold text-black tabular-nums">
                {selectedEarning.longFare.toLocaleString()}
              </span>
            </div>
            <div className="px-5 py-3.5 flex items-center justify-between text-sm">
              <span className="font-normal text-[#5E5B4C]">Travel Expense (TE)</span>
              <span className="font-semibold text-black tabular-nums">
                {selectedEarning.travelExpense.toLocaleString()}
              </span>
            </div>
            <div className="px-5 py-3.5 flex items-center justify-between text-sm">
              <span className="font-normal text-[#5E5B4C]">Fine (−)</span>
              <span className="font-semibold text-black tabular-nums">
                − {selectedEarning.fine.toLocaleString()}
              </span>
            </div>
            <div className="px-5 py-3.5 flex items-center justify-between text-sm">
              <span className="font-normal text-[#5E5B4C]">Other Deduction (−)</span>
              <span className="font-semibold text-black tabular-nums">
                − {selectedEarning.otherDeduction.toLocaleString()}
              </span>
            </div>
            <div className="px-5 py-3.5 flex items-center justify-between text-sm font-semibold bg-black/[0.04]">
              <span className="text-black">Net Earnings</span>
              <span className="text-black tabular-nums">{net.toLocaleString()}</span>
            </div>
            <div className="px-5 py-3.5 flex items-center justify-between text-sm">
              <span className="font-normal text-[#5E5B4C]">Paid Amount</span>
              <span className="font-semibold text-black tabular-nums">
                {selectedEarning.paidAmount.toLocaleString()}
              </span>
            </div>
            <div className="px-5 py-4 flex items-center justify-between bg-[#2E45FF] text-[#F3F1DC]">
              <span className="text-[11px] font-semibold uppercase tracking-[0.04em]">
                Balance Amount
              </span>
              <span className="text-[26px] font-semibold tabular-nums leading-none">
                {balance.toLocaleString()}
              </span>
            </div>
          </div>

          <p className="text-xs font-normal text-[#5E5B4C]">
            Net earnings − paid amount = balance amount
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="pb-4 border-b border-black/12">
        <h1 className="cv-display text-[34px] sm:text-[40px] text-black leading-[1.02]">
          My Earnings
        </h1>
        <p className="text-sm font-normal text-[#5E5B4C] mt-1.5 leading-relaxed">
          Review your supervisor payouts, allowances, deductions, and pending balance.
        </p>
      </div>

      {/* Crewvo Backstage Black Earnings Summary Card */}
      <div className="cv-earnings-card p-5 sm:p-6 space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.04em] text-[#F3F1DC]/70">
              Balance Amount
            </div>
            <div className="text-[38px] sm:text-[46px] font-semibold tracking-[-0.02em] text-[#F3F1DC] tabular-nums leading-none mt-2">
              {balanceAmount.toLocaleString()}
            </div>
          </div>
          <StatusChip variant={balanceAmount === 0 ? 'paid' : 'pending'}>
            {balanceRequested ? 'Request Sent' : balanceAmount === 0 ? 'Settled' : 'Balance Due'}
          </StatusChip>
        </div>

        <div className="divide-y divide-[#F3F1DC]/15 border-t border-[#F3F1DC]/15 text-sm">
          <div className="py-3 flex items-center justify-between">
            <span className="text-[#F3F1DC]/75 font-normal">Total Earnings</span>
            <span className="font-semibold text-base text-[#F3F1DC] tabular-nums">
              {totalEarnings.toLocaleString()}
            </span>
          </div>
          <div className="py-3 flex items-center justify-between">
            <span className="text-[#F3F1DC]/75 font-normal">Amount Received</span>
            <span className="font-semibold text-base text-[#F3F1DC] tabular-nums">
              {totalReceived.toLocaleString()}
            </span>
          </div>
        </div>

        <button
          type="button"
          disabled={balanceRequested || balanceAmount === 0}
          onClick={() => setConfirmOpen(true)}
          className="cv-btn cv-btn--primary cv-btn--block"
        >
          {balanceRequested ? 'Request sent' : 'Take Balance'}
        </button>
      </div>

      {/* Event-wise earnings */}
      <div className="space-y-3">
        <h2 className="text-[18px] font-semibold text-black leading-snug">Event-wise earnings</h2>

        <div className="space-y-3">
          {earnings.map((item) => {
            const net = computeNet(item);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedEarning(item)}
                className="cv-card cv-card--interactive w-full p-5 text-left space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-semibold text-[15px] text-black">{item.eventTitle}</div>
                    <div className="text-xs font-normal text-[#5E5B4C] mt-0.5">
                      {item.dateLabel}
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#5E5B4C] shrink-0 mt-1" />
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-black/10">
                  <span className="text-[22px] font-semibold text-black tabular-nums leading-none">
                    {net.toLocaleString()}
                  </span>
                  <StatusChip variant={item.status === 'Paid' ? 'paid' : 'pending'}>
                    {item.status}
                  </StatusChip>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <ModalDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Take Balance?"
        description={`Send a request to receive your balance amount of ${balanceAmount.toLocaleString()}?`}
      >
        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => {
              requestBalance();
              setConfirmOpen(false);
            }}
            className="cv-btn cv-btn--primary cv-btn--block"
          >
            Confirm
          </button>
          <button
            type="button"
            onClick={() => setConfirmOpen(false)}
            className="cv-btn cv-btn--secondary cv-btn--block"
          >
            Cancel
          </button>
        </div>
      </ModalDialog>
    </div>
  );
};
