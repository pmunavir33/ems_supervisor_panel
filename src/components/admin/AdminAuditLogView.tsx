import React, { useState } from 'react';
import { FileText, Lock, Search } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AuditCategory } from '../../types';
import { EmptyState, StatusChip } from '../ui';

const CATEGORIES: ('All' | AuditCategory)[] = [
  'All',
  'Attendance',
  'Fines',
  'Cancellations',
  'Rates',
  'Payroll',
  'Settings',
  'Users',
  'Events',
  'Shortage',
  'Security',
];

export const AdminAuditLogView: React.FC = () => {
  const { auditLogs } = useApp();
  const [category, setCategory] = useState<'All' | AuditCategory>('All');
  const [query, setQuery] = useState('');

  const filtered = auditLogs.filter((log) => {
    if (category !== 'All' && log.category !== category) return false;
    if (query.trim()) {
      const q = query.toLowerCase();
      return (
        log.action.toLowerCase().includes(q) ||
        log.target.toLowerCase().includes(q) ||
        log.actor.toLowerCase().includes(q) ||
        (log.reason || '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-black/12">
        <div>
          <h1 className="cv-display text-[34px] sm:text-[40px] text-black leading-[1.02]">
            Audit log
          </h1>
          <p className="text-sm font-normal text-[#5E5B4C] mt-2 leading-relaxed">
            Read-only chronological record of who changed what and when, with before and after values across attendance, fines, cancellations, rates, payroll, and settings.
          </p>
        </div>
        <StatusChip variant="confirmed">
          <Lock className="w-3 h-3 inline mr-1" />
          Read-only
        </StatusChip>
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`cv-chip ${category === cat ? 'is-active' : ''}`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="cv-input-wrap w-full md:w-80">
          <Search className="w-4 h-4 text-[#5E5B4C] shrink-0" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search actor, target, action..."
            className="cv-input"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<FileText className="w-6 h-6" />}
          title="No audit entries"
          description="No audit entries match the selected filter."
        />
      ) : (
        <div className="cv-card overflow-hidden divide-y divide-black/10">
          {filtered.map((log) => (
            <div key={log.id} className="p-5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#2E45FF]/12 text-[#2E45FF] text-[11px] font-semibold">
                    {log.category}
                  </span>
                  <span className="font-semibold text-sm text-black">{log.action}</span>
                </div>
                <span className="text-xs text-[#5E5B4C] tabular-nums">{log.timestamp}</span>
              </div>

              <div className="text-xs text-[#5E5B4C]">
                Target: <strong className="text-black">{log.target}</strong> · By:{' '}
                <strong className="text-black">{log.actor}</strong>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <div className="rounded-[10px] bg-black/[0.04] px-3 py-2">
                  <span className="text-[#5E5B4C]">Before: </span>
                  <span className="font-medium text-black">{log.beforeValue}</span>
                </div>
                <div className="rounded-[10px] bg-[#2E45FF]/10 px-3 py-2">
                  <span className="text-[#2E45FF]">After: </span>
                  <span className="font-semibold text-black">{log.afterValue}</span>
                </div>
              </div>

              {log.reason && (
                <div className="text-xs text-[#5E5B4C]">Reason: {log.reason}</div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
