import React from 'react';
import { Check, ChevronDown, X } from 'lucide-react';
import { EventItem, ToastMessage } from '../types';

export type CrewvoStatusVariant =
  | 'confirmed'
  | 'temp'
  | 'on-site'
  | 'no-team'
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'paid';

export const CrewvoWordmark: React.FC<{
  reversed?: boolean;
  className?: string;
}> = ({ reversed = false, className = '' }) => (
  <span className={`cv-wordmark ${reversed ? 'cv-wordmark--reversed' : ''} ${className}`}>
    <span className="cv-wordmark__text">CREWVO</span>
  </span>
);

export const CrewvoStackedLogo: React.FC<{
  reversed?: boolean;
  className?: string;
}> = ({ reversed = false, className = '' }) => (
  <span className={`cv-stacked-logo ${reversed ? 'cv-stacked-logo--reversed' : ''} ${className}`}>
    <span className="cv-wordmark__text">CR</span>
    <span className="cv-wordmark__text">EW</span>
    <span className="cv-wordmark__text">VO</span>
  </span>
);

export const StatusChip: React.FC<{
  variant: CrewvoStatusVariant;
  children: React.ReactNode;
}> = ({ variant, children }) => (
  <span className={`cv-status cv-status--${variant}`}>
    <span className="cv-status__dot" aria-hidden="true" />
    <span>{children}</span>
  </span>
);

export const StatusLabel: React.FC<{
  tone?: 'success' | 'warning' | 'danger' | 'neutral' | 'accent';
  variant?: CrewvoStatusVariant;
  children: React.ReactNode;
}> = ({ tone = 'neutral', variant, children }) => {
  const mappedVariant: CrewvoStatusVariant =
    variant ||
    (tone === 'success'
      ? 'on-site'
      : tone === 'warning'
      ? 'pending'
      : tone === 'danger'
      ? 'rejected'
      : tone === 'accent'
      ? 'confirmed'
      : 'no-team');

  return <StatusChip variant={mappedVariant}>{children}</StatusChip>;
};

export const AvatarBadge: React.FC<{
  initials: string;
  src?: string;
  name: string;
  size?: 'sm' | 'md' | 'lg';
}> = ({ initials, src, name, size = 'md' }) => {
  const [imgError, setImgError] = React.useState(false);
  const dims =
    size === 'lg'
      ? 'w-16 h-16 text-lg'
      : size === 'sm'
      ? 'w-10 h-10 text-xs'
      : 'w-11 h-11 text-sm';

  if (src && !imgError) {
    return (
      <img
        src={src}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`${dims} rounded-[12px] object-cover border border-black/12 shrink-0 bg-black`}
      />
    );
  }

  return (
    <div className={`cv-avatar ${dims}`} aria-label={name}>
      {initials}
    </div>
  );
};

export const EventBannerImage: React.FC<{
  src: string;
  alt: string;
  className?: string;
}> = ({ src, alt, className = 'w-full h-full object-cover' }) => {
  const [failed, setFailed] = React.useState(false);

  if (failed || !src) {
    return (
      <div
        className={`${className} bg-black flex items-center justify-center p-6 text-[#F3F1DC] border-b border-black/12`}
      >
        <span className="font-semibold text-lg tracking-tight">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};

export const EventSelector: React.FC<{
  events: EventItem[];
  selectedEventId: string;
  onChange: (eventId: string) => void;
  label?: string;
}> = ({ events, selectedEventId, onChange, label = 'Active Event' }) => {
  const current = events.find((e) => e.id === selectedEventId) || events[0];
  return (
    <div className="cv-card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="min-w-0">
        <div className="text-[11px] font-semibold uppercase tracking-[0.04em] text-[#5E5B4C]">
          {label}
        </div>
        <div className="font-semibold text-black text-base truncate mt-0.5">{current?.title}</div>
        <div className="text-xs font-normal text-[#5E5B4C] mt-0.5 truncate tabular-nums">
          {current?.dateLabel} · {current?.timeLabel} · {current?.venue}
        </div>
      </div>
      <div className="cv-input-wrap shrink-0 sm:w-72">
        <select
          aria-label="Select event"
          value={selectedEventId}
          onChange={(e) => onChange(e.target.value)}
          className="cv-select"
        >
          {events.map((evt) => (
            <option key={evt.id} value={evt.id} className="bg-[#F3F1DC] text-black">
              {evt.title} ({evt.status})
            </option>
          ))}
        </select>
        <span className="cv-select-wrap__chevron">
          <ChevronDown className="w-4 h-4" />
        </span>
      </div>
    </div>
  );
};

export const ModalDialog: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
}> = ({ open, onClose, title, description, children }) => {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div className="bg-[#F3F1DC] text-black w-full sm:max-w-md border border-black/12 border-b-0 sm:border-b rounded-t-[24px] sm:rounded-[24px] shadow-[0_12px_32px_rgba(0,0,0,0.12)] p-5 sm:p-6 max-h-[90vh] overflow-y-auto">
        <div className="sm:hidden w-10 h-1 rounded-full bg-black/20 mx-auto mb-4" aria-hidden="true" />
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 id="modal-title" className="text-xl font-semibold text-black leading-snug">
              {title}
            </h3>
            {description && (
              <p className="text-sm font-normal text-[#5E5B4C] mt-1.5 leading-relaxed">{description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="cv-icon-btn"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="mt-5">{children}</div>
      </div>
    </div>
  );
};

export const EmptyState: React.FC<{
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ icon, title, description, action }) => (
  <div className="cv-empty-state">
    <div className="cv-empty-state__icon">{icon}</div>
    <h3 className="text-xl font-semibold text-black leading-snug">{title}</h3>
    <p className="text-sm font-normal text-[#5E5B4C] max-w-xs leading-relaxed">{description}</p>
    {action && <div className="pt-1">{action}</div>}
  </div>
);

export const ToastStack: React.FC<{
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;
  return (
    <div className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-50 flex flex-col gap-3 max-w-sm w-[calc(100%-2rem)] pointer-events-none">
      {toasts.map((toast) => {
        const variantClass =
          toast.tone === 'error'
            ? 'cv-toast--error'
            : toast.tone === 'success'
            ? 'cv-toast--accent'
            : '';
        return (
          <div key={toast.id} className={`pointer-events-auto cv-toast ${variantClass}`}>
            <div className="flex items-start gap-2.5 min-w-0 flex-1">
              <span className="mt-0.5 shrink-0">
                {toast.tone === 'error' ? (
                  <X className="w-4 h-4" />
                ) : (
                  <Check className="w-4 h-4" />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-semibold leading-snug">{toast.title}</div>
                {toast.subtitle && (
                  <div
                    className={`text-xs mt-0.5 leading-snug ${
                      toast.tone === 'error' ? 'text-[#9B2C2C]' : 'text-[#F3F1DC]/80'
                    }`}
                  >
                    {toast.subtitle}
                  </div>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="text-xs font-semibold underline cursor-pointer shrink-0 ml-2 px-1 py-1 rounded-[8px]"
            >
              Close
            </button>
          </div>
        );
      })}
    </div>
  );
};
