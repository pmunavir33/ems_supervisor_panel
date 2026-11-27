import React, { useState } from 'react';
import { Check, ChevronDown, Clock, History, Plus, Search, UserCheck, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ManagedUser, StaffPosition, UserAccountStatus } from '../../types';
import { AvatarBadge, EmptyState, ModalDialog, StatusChip } from '../ui';

type UserFilter = 'All' | 'Pending' | 'Active' | 'Inactive' | 'Terminated';

export const AdminUsersView: React.FC = () => {
  const {
    managedUsers,
    approveJoinRequest,
    rejectJoinRequest,
    addManagedUser,
    setManagedUserStatus,
    runInactivitySweep,
  } = useApp();

  const [filter, setFilter] = useState<UserFilter>('All');
  const [query, setQuery] = useState('');
  const [addOpen, setAddOpen] = useState(false);
  const [historyUser, setHistoryUser] = useState<ManagedUser | null>(null);

  // Add User Form
  const [name, setName] = useState('');
  const [role, setRole] = useState<StaffPosition>('Staff');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');

  const pendingCount = managedUsers.filter((u) => u.status === 'Pending').length;

  const filtered = managedUsers.filter((u) => {
    if (filter !== 'All' && u.status !== filter) return false;
    if (query.trim()) {
      const q = query.toLowerCase();
      return (
        u.name.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q) ||
        u.code.toLowerCase().includes(q) ||
        u.phone.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    addManagedUser({ name, role, phone, email, address });
    setName('');
    setPhone('');
    setEmail('');
    setAddress('');
    setAddOpen(false);
  };

  const getInitials = (fullName: string) =>
    fullName
      .split(' ')
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-black/12">
        <div>
          <h1 className="cv-display text-[34px] sm:text-[40px] text-black leading-[1.02]">
            Users
          </h1>
          <p className="text-sm font-normal text-[#5E5B4C] mt-2 leading-relaxed">
            Approve new staff join requests, add users directly, manage Active / Inactive / Terminated status, and inspect preserved history.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start">
          <button
            type="button"
            onClick={runInactivitySweep}
            className="cv-btn cv-btn--secondary cv-btn--sm"
          >
            <Clock className="w-4 h-4" />
            <span>Check 1-Month Inactive</span>
          </button>
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="cv-btn cv-btn--primary"
          >
            <Plus className="w-4 h-4" />
            <span>Add User</span>
          </button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(['All', 'Pending', 'Active', 'Inactive', 'Terminated'] as UserFilter[]).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setFilter(item)}
              className={`cv-chip ${filter === item ? 'is-active' : ''}`}
            >
              {item}
              {item === 'Pending' && pendingCount > 0 ? ` (${pendingCount})` : ''}
            </button>
          ))}
        </div>

        <div className="cv-input-wrap w-full md:w-72">
          <Search className="w-4 h-4 text-[#5E5B4C] shrink-0" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, ID, role, phone..."
            className="cv-input"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<UserCheck className="w-6 h-6" />}
          title="No matching users"
          description="Try another filter or add a user directly."
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((user) => (
            <div key={user.id} className="cv-card p-5 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3.5 min-w-0">
                  <AvatarBadge
                    initials={getInitials(user.name)}
                    src={user.photoUrl}
                    name={user.name}
                    size="md"
                  />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-base text-black truncate">{user.name}</span>
                      <span className="text-xs font-semibold text-[#2E45FF]">{user.role}</span>
                      <span className="text-xs text-[#5E5B4C] tabular-nums">{user.code}</span>
                    </div>
                    <div className="text-xs text-[#5E5B4C] mt-0.5 truncate">
                      {user.phone} · {user.email} · {user.address}
                    </div>
                    <div className="text-xs text-[#5E5B4C] mt-0.5 tabular-nums">
                      ID Proof: <strong className="text-black">{user.idProofName}</strong> · Last worked:{' '}
                      {user.lastWorkedDate}
                      {user.inactiveDays >= 30 && user.status === 'Active' && (
                        <span className="ml-2 text-[#9B2C2C] font-semibold">
                          ({user.inactiveDays}d without work)
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <StatusChip
                    variant={
                      user.status === 'Active'
                        ? 'on-site'
                        : user.status === 'Pending'
                        ? 'pending'
                        : user.status === 'Terminated'
                        ? 'rejected'
                        : 'no-team'
                    }
                  >
                    {user.status}
                  </StatusChip>
                  <button
                    type="button"
                    onClick={() => setHistoryUser(user)}
                    className="cv-btn cv-btn--secondary cv-btn--sm"
                  >
                    <History className="w-3.5 h-3.5" />
                    <span>History ({user.history.length})</span>
                  </button>
                </div>
              </div>

              {user.status === 'Pending' ? (
                <div className="pt-3 border-t border-black/10 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs font-medium text-[#2E45FF]">
                    Rules agreed &amp; verification documents submitted — awaiting Admin approval.
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => approveJoinRequest(user.id)}
                      className="cv-btn cv-btn--primary cv-btn--sm"
                    >
                      <Check className="w-4 h-4" />
                      <span>Approve &amp; Activate</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => rejectJoinRequest(user.id)}
                      className="cv-btn cv-btn--error cv-btn--sm"
                    >
                      <X className="w-4 h-4" />
                      <span>Reject</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="pt-3 border-t border-black/10 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs text-[#5E5B4C]">
                    Account status (history always kept):
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(['Active', 'Inactive', 'Terminated'] as UserAccountStatus[]).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setManagedUserStatus(user.id, st)}
                        className={`cv-chip ${user.status === st ? 'is-active' : ''}`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* + Add User Directly Modal */}
      <ModalDialog
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add User Directly"
        description="Create an Active account and assign a role immediately."
      >
        <form onSubmit={handleAddUser} className="space-y-4">
          <div>
            <label className="cv-field__label">Full Name</label>
            <div className="cv-input-wrap">
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter full name"
                className="cv-input"
              />
            </div>
          </div>

          <div>
            <label className="cv-field__label">Assign Role</label>
            <div className="cv-input-wrap">
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as StaffPosition)}
                className="cv-select"
              >
                {(['Staff', 'Counter Captain', 'Captain', 'Supervisor'] as StaffPosition[]).map((r) => (
                  <option key={r} value={r} className="bg-[#F3F1DC] text-black">
                    {r}
                  </option>
                ))}
              </select>
              <span className="cv-select-wrap__chevron">
                <ChevronDown className="w-4 h-4" />
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="cv-field__label">Phone</label>
              <div className="cv-input-wrap">
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98470 00000"
                  className="cv-input"
                />
              </div>
            </div>
            <div>
              <label className="cv-field__label">Email</label>
              <div className="cv-input-wrap">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@crewvo.co"
                  className="cv-input"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="cv-field__label">Address</label>
            <div className="cv-input-wrap">
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="City / District"
                className="cv-input"
              />
            </div>
          </div>

          <button type="submit" className="cv-btn cv-btn--primary cv-btn--block">
            Add &amp; Activate User
          </button>
        </form>
      </ModalDialog>

      {/* Preserved User History Modal */}
      <ModalDialog
        open={Boolean(historyUser)}
        onClose={() => setHistoryUser(null)}
        title={historyUser ? `${historyUser.name} · History` : 'User History'}
        description="History is always kept regardless of Active, Inactive, or Terminated status."
      >
        {historyUser && (
          <div className="space-y-3">
            {historyUser.history.length === 0 ? (
              <p className="text-sm text-[#5E5B4C]">No event shifts recorded yet.</p>
            ) : (
              <div className="divide-y divide-black/10">
                {historyUser.history.map((h) => (
                  <div key={h.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                    <div>
                      <div className="font-semibold text-black">{h.eventTitle}</div>
                      <div className="text-[#5E5B4C] mt-0.5 tabular-nums">
                        {h.dateLabel} · {h.role} · {h.attendance}
                        {h.rating !== null ? ` · ${h.rating}/5` : ''}
                      </div>
                    </div>
                    <span className="font-semibold text-[#2E45FF] tabular-nums">₹{h.pay}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </ModalDialog>
    </div>
  );
};
