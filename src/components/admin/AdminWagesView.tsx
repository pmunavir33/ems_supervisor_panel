import React, { useState } from 'react';
import { BadgeIndianRupee, Car, Info, Save } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StaffPosition } from '../../types';

export const AdminWagesView: React.FC = () => {
  const { positionRates, otherExpenses, updatePositionRate, updateOtherExpenses } = useApp();

  const [draftBilling, setDraftBilling] = useState<Record<string, string>>(() =>
    Object.fromEntries(positionRates.map((r) => [r.position, String(r.billingRate)]))
  );
  const [draftDates, setDraftDates] = useState<Record<string, string>>(() =>
    Object.fromEntries(positionRates.map((r) => [r.position, r.effectiveDate]))
  );

  const [travelRate, setTravelRate] = useState(String(otherExpenses.travelRatePerKm));
  const [longFare, setLongFare] = useState(String(otherExpenses.longFareAmount));

  const handleSavePosition = (pos: StaffPosition) => {
    const billing = Math.max(50, Number(draftBilling[pos]) || 50);
    const eff = draftDates[pos] || new Date().toISOString().slice(0, 10);
    updatePositionRate(pos, billing, eff);
  };

  const handleSaveOtherExpenses = (e: React.FormEvent) => {
    e.preventDefault();
    updateOtherExpenses({
      travelRatePerKm: Math.max(0, Number(travelRate) || 0),
      longFareAmount: Math.max(0, Number(longFare) || 0),
    });
  };

  return (
    <div className="space-y-6">
      <div className="pb-5 border-b border-black/12">
        <h1 className="cv-display text-[34px] sm:text-[40px] text-black leading-[1.02]">
          Wages
        </h1>
        <p className="text-sm font-normal text-[#5E5B4C] mt-2 leading-relaxed">
          Renamed from Rates. Configure client billing &amp; staff wage rates (Wage = Billing − ₹50) and the Other Expense panel.
        </p>
      </div>

      <div className="rounded-[12px] border border-[#2E45FF]/25 bg-[#2E45FF]/10 p-4 flex items-start gap-3 text-xs font-medium text-[#2E45FF] leading-relaxed">
        <Info className="w-4 h-4 shrink-0 mt-0.5" />
        <span>
          Wage is always client billing minus ₹50 for every position (for example, billing ₹500 gives staff wage ₹450). New rates apply from the effective date; finalized payroll keeps its own rate snapshot.
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Position Rates */}
        <section className="lg:col-span-7 cv-card overflow-hidden">
          <div className="px-5 py-4 border-b border-black/10 flex items-center gap-2.5">
            <BadgeIndianRupee className="w-5 h-5 text-[#2E45FF]" />
            <div>
              <h2 className="text-lg font-semibold text-black">Position Billing &amp; Wage Rates</h2>
              <p className="text-xs text-[#5E5B4C]">Staff wage auto-calculates as Billing − ₹50</p>
            </div>
          </div>

          <div className="divide-y divide-black/10">
            {positionRates.map((rate) => {
              const billingNum = Math.max(50, Number(draftBilling[rate.position]) || 0);
              const computedWage = Math.max(0, billingNum - 50);
              return (
                <div key={rate.id} className="p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-base text-black">{rate.position}</span>
                    <span className="text-xs font-semibold text-[#2E45FF] tabular-nums">
                      Active: Billing ₹{rate.billingRate} → Wage ₹{rate.wageRate}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                    <div>
                      <label className="cv-field__label">Client Billing (₹)</label>
                      <div className="cv-input-wrap">
                        <input
                          type="number"
                          min={50}
                          value={draftBilling[rate.position] ?? ''}
                          onChange={(e) =>
                            setDraftBilling({ ...draftBilling, [rate.position]: e.target.value })
                          }
                          className="cv-input font-semibold tabular-nums"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="cv-field__label">Staff Wage (Billing − ₹50)</label>
                      <div className="cv-input-wrap is-disabled">
                        <input
                          type="number"
                          disabled
                          value={computedWage}
                          className="cv-input font-semibold tabular-nums text-black"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="cv-field__label">Effective Date</label>
                      <div className="cv-input-wrap">
                        <input
                          type="date"
                          value={draftDates[rate.position] ?? rate.effectiveDate}
                          onChange={(e) =>
                            setDraftDates({ ...draftDates, [rate.position]: e.target.value })
                          }
                          className="cv-input tabular-nums"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => handleSavePosition(rate.position)}
                      className="cv-btn cv-btn--primary cv-btn--sm"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Save {rate.position} Rate</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Other Expense Panel */}
        <aside className="lg:col-span-5 cv-card p-5 space-y-5">
          <div className="flex items-center gap-2.5 pb-3 border-b border-black/10">
            <Car className="w-5 h-5 text-[#2E45FF]" />
            <div>
              <h2 className="text-lg font-semibold text-black">Other Expense Panel</h2>
              <p className="text-xs text-[#5E5B4C]">
                Travel expense (₹5/km × round-trip) &amp; fixed long fare
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveOtherExpenses} className="space-y-4">
            <div>
              <label className="cv-field__label">Travel Expense Rate (₹ / km)</label>
              <div className="cv-input-wrap">
                <input
                  type="number"
                  min={0}
                  step="0.5"
                  required
                  value={travelRate}
                  onChange={(e) => setTravelRate(e.target.value)}
                  className="cv-input font-semibold tabular-nums"
                />
              </div>
              <p className="text-xs text-[#5E5B4C] mt-1">
                Multiplied by event round-trip distance and paid to everyone Present.
              </p>
            </div>

            <div>
              <label className="cv-field__label">Fixed Long Fare (₹)</label>
              <div className="cv-input-wrap">
                <input
                  type="number"
                  min={0}
                  required
                  value={longFare}
                  onChange={(e) => setLongFare(e.target.value)}
                  className="cv-input font-semibold tabular-nums"
                />
              </div>
              <p className="text-xs text-[#5E5B4C] mt-1">
                One fixed amount paid to present staff for every long-distance event.
              </p>
            </div>

            <div className="cv-earnings-card p-4 text-xs space-y-1.5">
              <div className="text-[#F3F1DC]/75">Example: 40 km round-trip long-distance event</div>
              <div className="text-lg font-semibold text-[#F3F1DC] tabular-nums">
                TE ₹{(40 * (Number(travelRate) || 0)).toLocaleString()} + Long Fare ₹
                {(Number(longFare) || 0).toLocaleString()} = ₹
                {(40 * (Number(travelRate) || 0) + (Number(longFare) || 0)).toLocaleString()}
              </div>
            </div>

            <button type="submit" className="cv-btn cv-btn--primary cv-btn--block">
              Save Other Expense Rules
            </button>
          </form>
        </aside>
      </div>
    </div>
  );
};
