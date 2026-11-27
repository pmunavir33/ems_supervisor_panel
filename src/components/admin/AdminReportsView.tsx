import React, { useState } from 'react';
import { Bell, Download } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusChip } from '../ui';

type ReportTab =
  | 'Staffing'
  | 'Attendance'
  | 'Performance'
  | 'Fines'
  | 'Payroll'
  | 'Teams'
  | 'Monthly';

export const AdminReportsView: React.FC = () => {
  const {
    events,
    adminEventMeta,
    staff,
    teams,
    payrolls,
    invoices,
    positionRates,
    globalSettings,
    triggerMonthEndReportNotification,
    showToast,
  } = useApp();

  const [tab, setTab] = useState<ReportTab>('Staffing');
  const [fromDate, setFromDate] = useState('2026-10-01');
  const [toDate, setToDate] = useState('2026-12-31');

  const inRangeEventIds = new Set(
    adminEventMeta
      .filter((m) => m.isoDate >= fromDate && m.isoDate <= toDate)
      .map((m) => m.eventId)
  );

  const filteredEvents = events.filter((e) => inRangeEventIds.has(e.id));
  const filteredMeta = adminEventMeta.filter((m) => inRangeEventIds.has(m.eventId));
  const filteredStaff = staff.filter((s) => inRangeEventIds.has(s.eventId));
  const filteredTeams = teams.filter((t) => inRangeEventIds.has(t.eventId));
  const filteredPayrolls = payrolls.filter((p) => inRangeEventIds.has(p.eventId));
  const filteredInvoices = invoices.filter((i) => inRangeEventIds.has(i.eventId));

  const billingFor = (pos: 'Staff' | 'Counter Captain' | 'Captain' | 'Supervisor') =>
    positionRates.find((r) => r.position === pos)?.billingRate ?? 500;

  const computeInvoiceTotals = (inv: (typeof invoices)[number]) => {
    const meta = adminEventMeta.find((m) => m.eventId === inv.eventId);
    const manpower = meta
      ? meta.seats.staff.confirmed * billingFor('Staff') +
        meta.seats.counterCaptain.confirmed * billingFor('Counter Captain') +
        meta.seats.reservedCaptain.confirmed * billingFor('Captain') +
        meta.seats.supervisor.confirmed * billingFor('Supervisor')
      : 0;
    const food = inv.includeFood
      ? inv.foodItems.reduce((s, f) => s + f.quantity * f.rate, 0)
      : 0;
    const custom = inv.customItems.reduce((s, c) => s + c.quantity * c.rate, 0);
    const taxable = manpower + food + custom;
    const gst = Math.round(taxable * 0.18);
    return { taxable, gst, total: taxable + gst };
  };

  const monthEndPayments = filteredMeta.reduce(
    (s, m) => s + m.clientPayments.reduce((ps, p) => ps + p.amount, 0),
    0
  );
  const monthEndInvoiceStats = filteredInvoices.reduce(
    (acc, inv) => {
      const t = computeInvoiceTotals(inv);
      return {
        taxable: acc.taxable + t.taxable,
        gst: acc.gst + t.gst,
        total: acc.total + t.total,
      };
    },
    { taxable: 0, gst: 0, total: 0 }
  );

  const handleExportCurrentReport = () => {
    let rows: string[][] = [];
    if (tab === 'Staffing') {
      rows = [
        ['Event', 'Date', 'Status', 'Required', 'Confirmed', 'Vacant'],
        ...filteredEvents.map((e) => {
          const m = adminEventMeta.find((x) => x.eventId === e.id);
          const req = m
            ? m.seats.staff.required +
              m.seats.counterCaptain.required +
              m.seats.supervisor.required +
              m.seats.reservedCaptain.required
            : 0;
          const conf = m
            ? m.seats.staff.confirmed +
              m.seats.counterCaptain.confirmed +
              m.seats.supervisor.confirmed +
              m.seats.reservedCaptain.confirmed
            : 0;
          return [e.title, e.dateLabel, m?.openStatus || 'OPEN', String(req), String(conf), String(Math.max(0, req - conf))];
        }),
      ];
    } else if (tab === 'Attendance' || tab === 'Performance' || tab === 'Fines') {
      rows = [
        ['Staff', 'Role', 'Event', 'Attendance', 'Rating', 'Fine'],
        ...filteredStaff.map((s) => [
          s.name,
          s.role,
          events.find((e) => e.id === s.eventId)?.title || s.eventId,
          s.attendance,
          s.rating !== null ? String(s.rating) : '—',
          String(s.fineAmount),
        ]),
      ];
    } else if (tab === 'Teams') {
      rows = [
        ['Team', 'Event', 'Location', 'Members'],
        ...filteredTeams.map((t) => [
          t.name,
          events.find((e) => e.id === t.eventId)?.title || t.eventId,
          t.locationLabel,
          String(t.memberIds.length),
        ]),
      ];
    } else {
      rows = [
        ['Events', 'Client Payments', 'Invoice Taxable', 'GST Total', 'Invoice Total'],
        [
          String(filteredEvents.length),
          String(monthEndPayments),
          String(monthEndInvoiceStats.taxable),
          String(monthEndInvoiceStats.gst),
          String(monthEndInvoiceStats.total),
        ],
      ];
    }
    const csv = rows.map((r) => r.map((v) => `"${v.replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Crewvo_${tab}_Report_${fromDate}_to_${toDate}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`${tab} report exported`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-black/12">
        <div>
          <h1 className="cv-display text-[34px] sm:text-[40px] text-black leading-[1.02]">
            Reports
          </h1>
          <p className="text-sm font-normal text-[#5E5B4C] mt-2 leading-relaxed">
            Staffing, attendance, performance, fines, payroll, teams, and monthly reports with custom date ranges and Month-End totals.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start">
          <button
            type="button"
            onClick={triggerMonthEndReportNotification}
            className="cv-btn cv-btn--secondary cv-btn--sm"
          >
            <Bell className="w-4 h-4" />
            <span>Send Month-End Bell</span>
          </button>
          <button
            type="button"
            onClick={handleExportCurrentReport}
            className="cv-btn cv-btn--primary cv-btn--sm"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Date Range Filter */}
      <div className="cv-card p-4 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="grid grid-cols-2 gap-3 sm:w-96">
          <div>
            <label className="cv-field__label">From Date</label>
            <div className="cv-input-wrap">
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="cv-input tabular-nums text-xs"
              />
            </div>
          </div>
          <div>
            <label className="cv-field__label">To Date</label>
            <div className="cv-input-wrap">
              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="cv-input tabular-nums text-xs"
              />
            </div>
          </div>
        </div>
        <div className="text-xs font-medium text-[#5E5B4C] tabular-nums">
          {filteredEvents.length} event(s) · {filteredStaff.length} staff record(s) in range
        </div>
      </div>

      {/* 7 Report Tabs */}
      <div className="cv-tabs w-full sm:w-fit" role="tablist">
        {(
          ['Staffing', 'Attendance', 'Performance', 'Fines', 'Payroll', 'Teams', 'Monthly'] as ReportTab[]
        ).map((item) => (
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

      {/* Tab Content */}
      {tab === 'Staffing' && (
        <div className="cv-card overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-black/5 border-b border-black/10 text-[#5E5B4C]">
              <tr>
                <th className="px-4 py-3 font-semibold">Event</th>
                <th className="px-4 py-3 font-semibold">Date</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold text-right">Required</th>
                <th className="px-4 py-3 font-semibold text-right">Confirmed</th>
                <th className="px-4 py-3 font-semibold text-right">Vacant</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/10 tabular-nums">
              {filteredEvents.map((e) => {
                const m = adminEventMeta.find((x) => x.eventId === e.id);
                const req = m
                  ? m.seats.staff.required +
                    m.seats.counterCaptain.required +
                    m.seats.supervisor.required +
                    m.seats.reservedCaptain.required
                  : 0;
                const conf = m
                  ? m.seats.staff.confirmed +
                    m.seats.counterCaptain.confirmed +
                    m.seats.supervisor.confirmed +
                    m.seats.reservedCaptain.confirmed
                  : 0;
                return (
                  <tr key={e.id}>
                    <td className="px-4 py-3 font-semibold text-black">{e.title}</td>
                    <td className="px-4 py-3 text-[#5E5B4C]">{e.dateLabel}</td>
                    <td className="px-4 py-3">
                      <StatusChip variant={m?.openStatus === 'OPEN' ? 'on-site' : 'confirmed'}>
                        {m?.openStatus || 'OPEN'}
                      </StatusChip>
                    </td>
                    <td className="px-4 py-3 text-right">{req}</td>
                    <td className="px-4 py-3 text-right text-[#2E45FF] font-semibold">{conf}</td>
                    <td className="px-4 py-3 text-right">{Math.max(0, req - conf)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'Attendance' && (
        <div className="cv-card overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-black/5 border-b border-black/10 text-[#5E5B4C]">
              <tr>
                <th className="px-4 py-3 font-semibold">Staff</th>
                <th className="px-4 py-3 font-semibold">Event</th>
                <th className="px-4 py-3 font-semibold">Badge</th>
                <th className="px-4 py-3 font-semibold text-right">Attendance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/10">
              {filteredStaff.map((s) => (
                <tr key={s.id}>
                  <td className="px-4 py-3 font-semibold text-black">{s.name}</td>
                  <td className="px-4 py-3 text-[#5E5B4C]">
                    {events.find((e) => e.id === s.eventId)?.title}
                  </td>
                  <td className="px-4 py-3">{s.badgeType}</td>
                  <td className="px-4 py-3 text-right">
                    <StatusChip
                      variant={
                        s.attendance === 'Present'
                          ? 'on-site'
                          : s.attendance === 'Absent'
                          ? 'rejected'
                          : 'pending'
                      }
                    >
                      {s.attendance}
                    </StatusChip>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'Performance' && (
        <div className="space-y-3">
          {!globalSettings.captainPerformanceEnabled && (
            <div className="cv-error-msg text-xs">
              Captain performance scoring (1–5) is currently OFF in Settings. Historical ratings shown below.
            </div>
          )}
          <div className="cv-card overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-black/5 border-b border-black/10 text-[#5E5B4C]">
                <tr>
                  <th className="px-4 py-3 font-semibold">Staff</th>
                  <th className="px-4 py-3 font-semibold">Role</th>
                  <th className="px-4 py-3 font-semibold">Event</th>
                  <th className="px-4 py-3 font-semibold text-right">Captain Score (1–5)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/10 tabular-nums">
                {filteredStaff.map((s) => (
                  <tr key={s.id}>
                    <td className="px-4 py-3 font-semibold text-black">{s.name}</td>
                    <td className="px-4 py-3 text-[#5E5B4C]">{s.role}</td>
                    <td className="px-4 py-3 text-[#5E5B4C]">
                      {events.find((e) => e.id === s.eventId)?.title}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-[#2E45FF]">
                      {s.rating !== null ? `${s.rating.toFixed(1)} / 5` : 'Not rated'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'Fines' && (
        <div className="cv-card overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-black/5 border-b border-black/10 text-[#5E5B4C]">
              <tr>
                <th className="px-4 py-3 font-semibold">Staff</th>
                <th className="px-4 py-3 font-semibold">Event</th>
                <th className="px-4 py-3 font-semibold">Reason</th>
                <th className="px-4 py-3 font-semibold text-right">Fine Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/10 tabular-nums">
              {filteredStaff
                .filter((s) => s.fineAmount > 0)
                .map((s) => (
                  <tr key={s.id}>
                    <td className="px-4 py-3 font-semibold text-black">{s.name}</td>
                    <td className="px-4 py-3 text-[#5E5B4C]">
                      {events.find((e) => e.id === s.eventId)?.title}
                    </td>
                    <td className="px-4 py-3 text-[#5E5B4C]">{s.fineReason || 'Supervisor fine'}</td>
                    <td className="px-4 py-3 text-right font-semibold text-[#9B2C2C]">
                      ₹{s.fineAmount}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'Payroll' && (
        <div className="cv-card overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-black/5 border-b border-black/10 text-[#5E5B4C]">
              <tr>
                <th className="px-4 py-3 font-semibold">Event</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold text-right">Staff Count</th>
                <th className="px-4 py-3 font-semibold text-right">Total Payout</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/10 tabular-nums">
              {filteredPayrolls.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3 font-semibold text-black">{p.eventTitle}</td>
                  <td className="px-4 py-3">
                    <StatusChip variant={p.status === 'PAID' ? 'paid' : 'pending'}>
                      {p.status}
                    </StatusChip>
                  </td>
                  <td className="px-4 py-3 text-right">{p.lines.length}</td>
                  <td className="px-4 py-3 text-right font-semibold text-[#2E45FF]">
                    ₹{p.lines.reduce((s, l) => s + l.finalPay, 0).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'Teams' && (
        <div className="cv-card overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-black/5 border-b border-black/10 text-[#5E5B4C]">
              <tr>
                <th className="px-4 py-3 font-semibold">Team Name</th>
                <th className="px-4 py-3 font-semibold">Event</th>
                <th className="px-4 py-3 font-semibold">Location</th>
                <th className="px-4 py-3 font-semibold text-right">Members</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/10 tabular-nums">
              {filteredTeams.map((t) => (
                <tr key={t.id}>
                  <td className="px-4 py-3 font-semibold text-black">{t.name}</td>
                  <td className="px-4 py-3 text-[#5E5B4C]">
                    {events.find((e) => e.id === t.eventId)?.title}
                  </td>
                  <td className="px-4 py-3 text-[#5E5B4C]">{t.locationLabel}</td>
                  <td className="px-4 py-3 text-right font-semibold">{t.memberIds.length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'Monthly' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="cv-card p-5">
              <div className="text-xs text-[#5E5B4C]">Events in Range</div>
              <div className="text-3xl font-semibold text-black tabular-nums mt-2">
                {filteredEvents.length}
              </div>
            </div>
            <div className="cv-card p-5">
              <div className="text-xs text-[#5E5B4C]">Client Payments</div>
              <div className="text-3xl font-semibold text-[#2E45FF] tabular-nums mt-2">
                ₹{monthEndPayments.toLocaleString()}
              </div>
            </div>
            <div className="cv-card p-5">
              <div className="text-xs text-[#5E5B4C]">Invoices Total</div>
              <div className="text-3xl font-semibold text-black tabular-nums mt-2">
                ₹{monthEndInvoiceStats.total.toLocaleString()}
              </div>
            </div>
            <div className="cv-earnings-card p-5">
              <div className="text-xs text-[#F3F1DC]/75">GST Totals</div>
              <div className="text-3xl font-semibold text-[#F3F1DC] tabular-nums mt-2">
                ₹{monthEndInvoiceStats.gst.toLocaleString()}
              </div>
            </div>
          </div>

          <div className="cv-card p-5 text-xs text-[#5E5B4C]">
            Month-end report combines events, client payments, invoices, and GST totals for the selected date range. Click <strong>Send Month-End Bell</strong> above to publish a notification to the Admin bell.
          </div>
        </div>
      )}
    </div>
  );
};
