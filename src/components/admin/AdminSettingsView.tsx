import React from 'react';
import { Monitor, ShieldCheck, Settings as SettingsIcon } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { GlobalSettings } from '../../types';
import { StatusChip } from '../ui';

export const AdminSettingsView: React.FC = () => {
  const {
    globalSettings,
    updateGlobalSetting,
    adminSessions,
    endOtherAdminSessions,
  } = useApp();

  const switches: {
    key: keyof GlobalSettings;
    title: string;
    description: string;
  }[] = [
    {
      key: 'supervisorAttendanceEnabled',
      title: 'Supervisor attendance',
      description:
        'When ON, Supervisors can mark Present / Absent / Late in Event Monitor. Turning OFF locks Supervisor attendance editing across the system.',
    },
    {
      key: 'supervisorFinesEnabled',
      title: 'Supervisor fines',
      description:
        'When ON, Supervisors can apply active Fine Chart entries on event day. Turning OFF disables fine creation and edits for Supervisors.',
    },
    {
      key: 'captainPerformanceEnabled',
      title: 'Captain performance score (1–5)',
      description:
        'Controls 1–5 performance scoring by Captains on event day and visibility across Event Detail and Reports.',
    },
  ];

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="pb-5 border-b border-black/12">
        <h1 className="cv-display text-[34px] sm:text-[40px] text-black leading-[1.02]">
          Settings
        </h1>
        <p className="text-sm font-normal text-[#5E5B4C] mt-2 leading-relaxed">
          Three global on/off switches covering the entire EMS system, plus active Admin sessions.
        </p>
      </div>

      <section className="cv-card overflow-hidden divide-y divide-black/10">
        <div className="px-5 py-4 bg-black/[0.03] flex items-center gap-2 text-sm font-semibold text-black">
          <SettingsIcon className="w-4 h-4 text-[#2E45FF]" />
          <span>Global System Switches</span>
        </div>

        {switches.map((sw) => {
          const enabled = globalSettings[sw.key];
          return (
            <div
              key={sw.key}
              className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="max-w-lg">
                <div className="flex items-center gap-2.5">
                  <span className="font-semibold text-base text-black">{sw.title}</span>
                  <StatusChip variant={enabled ? 'on-site' : 'rejected'}>
                    {enabled ? 'ON' : 'OFF'}
                  </StatusChip>
                </div>
                <p className="text-xs text-[#5E5B4C] mt-1 leading-relaxed">{sw.description}</p>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={enabled}
                onClick={() => updateGlobalSetting(sw.key, !enabled)}
                className={`cv-btn cv-btn--sm shrink-0 ${
                  enabled ? 'cv-btn--primary' : 'cv-btn--secondary'
                }`}
              >
                {enabled ? 'Turn OFF' : 'Turn ON'}
              </button>
            </div>
          );
        })}
      </section>

      <section className="cv-card overflow-hidden">
        <div className="px-5 py-4 border-b border-black/10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#2E45FF]" />
            <h2 className="text-base font-semibold text-black">Active Admin Sessions</h2>
          </div>
          {adminSessions.length > 1 && (
            <button
              type="button"
              onClick={endOtherAdminSessions}
              className="cv-btn cv-btn--error cv-btn--sm"
            >
              End Other Sessions
            </button>
          )}
        </div>
        <div className="divide-y divide-black/10">
          {adminSessions.map((s) => (
            <div key={s.id} className="px-5 py-3.5 flex items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-3">
                <Monitor className="w-4 h-4 text-[#5E5B4C]" />
                <div>
                  <div className="font-semibold text-black">{s.device}</div>
                  <div className="text-[#5E5B4C]">
                    {s.location} · {s.startedAt}
                  </div>
                </div>
              </div>
              <StatusChip variant={s.isCurrent ? 'on-site' : 'confirmed'}>
                {s.isCurrent ? 'Current' : 'Other'}
              </StatusChip>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
