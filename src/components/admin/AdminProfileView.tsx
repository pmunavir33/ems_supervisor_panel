import React, { useState } from 'react';
import { ArrowLeft, ArrowLeftRight, Check, ChevronRight, Eye, EyeOff, Lock, LogOut, ShieldCheck, User } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AvatarBadge, ModalDialog } from '../ui';

type AdminProfileSub = 'menu' | 'edit' | 'password';

export const AdminProfileView: React.FC = () => {
  const {
    adminProfile,
    updateAdminProfile,
    changeAdminPassword,
    switchPortal,
    logout,
    resetDemoData,
  } = useApp();

  const [subView, setSubView] = useState<AdminProfileSub>('menu');
  const [logoutOpen, setLogoutOpen] = useState(false);

  // Edit form
  const [name, setName] = useState(adminProfile.name);
  const [username, setUsername] = useState(adminProfile.username);
  const [email, setEmail] = useState(adminProfile.email);
  const [phone, setPhone] = useState(adminProfile.phone);

  // Password form
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [pwError, setPwError] = useState<string | null>(null);

  const initials = adminProfile.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateAdminProfile({
      name: name.trim() || adminProfile.name,
      username: username.trim() || adminProfile.username,
      email: email.trim() || adminProfile.email,
      phone: phone.trim() || adminProfile.phone,
    });
    setSubView('menu');
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setPwError('New passwords do not match.');
      return;
    }
    const res = changeAdminPassword(currentPassword, newPassword);
    if (!res.ok) {
      setPwError(res.error || 'Could not update password.');
      return;
    }
    setPwError(null);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setSubView('menu');
  };

  if (subView === 'edit') {
    return (
      <div className="space-y-6 max-w-2xl">
        <button
          type="button"
          onClick={() => setSubView('menu')}
          className="cv-btn cv-btn--secondary cv-btn--sm"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Admin Profile</span>
        </button>

        <form onSubmit={handleSaveProfile} className="cv-card p-6 space-y-4">
          <h1 className="cv-display text-[28px] text-black">Edit Admin Profile</h1>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="cv-field__label">Full Name</label>
              <div className="cv-input-wrap">
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="cv-input"
                />
              </div>
            </div>
            <div>
              <label className="cv-field__label">Username</label>
              <div className="cv-input-wrap">
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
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
                  className="cv-input"
                />
              </div>
            </div>
            <div>
              <label className="cv-field__label">Phone Number</label>
              <div className="cv-input-wrap">
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="cv-input"
                />
              </div>
            </div>
          </div>
          <button type="submit" className="cv-btn cv-btn--primary cv-btn--block">
            Save Admin Profile
          </button>
        </form>
      </div>
    );
  }

  if (subView === 'password') {
    const hasMinLen = newPassword.length >= 8;
    const hasUpperAndNum = /[A-Z]/.test(newPassword) && /[0-9]/.test(newPassword);

    return (
      <div className="space-y-6 max-w-lg">
        <button
          type="button"
          onClick={() => setSubView('menu')}
          className="cv-btn cv-btn--secondary cv-btn--sm"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Admin Profile</span>
        </button>

        <form onSubmit={handlePasswordSubmit} className="cv-card p-6 space-y-4">
          <h1 className="cv-display text-[28px] text-black">Change Admin Password</h1>
          <div className="rounded-[12px] border border-[#2E45FF]/25 bg-[#2E45FF]/10 p-3.5 flex items-center gap-2.5 text-xs font-medium text-[#2E45FF]">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>Changing the password automatically ends all other active Admin sessions.</span>
          </div>

          <div>
            <label className="cv-field__label">Current Password</label>
            <div className="cv-input-wrap">
              <input
                type={showCurrent ? 'text' : 'password'}
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="cv-input"
              />
              <button
                type="button"
                onClick={() => setShowCurrent(!showCurrent)}
                className="cv-input__action"
              >
                {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="cv-field__label">New Password</label>
            <div className="cv-input-wrap">
              <input
                type={showNew ? 'text' : 'password'}
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="cv-input"
              />
              <button
                type="button"
                onClick={() => setShowNew(!showNew)}
                className="cv-input__action"
              >
                {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <div className="mt-2 space-y-1 text-xs font-medium">
              <div className={`flex items-center gap-1.5 ${hasMinLen ? 'text-[#2E45FF]' : 'text-[#5E5B4C]'}`}>
                <Check className="w-3.5 h-3.5" />
                <span>At least 8 characters</span>
              </div>
              <div className={`flex items-center gap-1.5 ${hasUpperAndNum ? 'text-[#2E45FF]' : 'text-[#5E5B4C]'}`}>
                <Check className="w-3.5 h-3.5" />
                <span>An uppercase letter and a number</span>
              </div>
            </div>
          </div>

          <div>
            <label className="cv-field__label">Confirm New Password</label>
            <div className="cv-input-wrap">
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="cv-input"
              />
            </div>
          </div>

          {pwError && (
            <div className="cv-error-msg">
              <span className="font-medium">{pwError}</span>
            </div>
          )}

          <button type="submit" className="cv-btn cv-btn--primary cv-btn--block">
            Update Password &amp; End Other Sessions
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="pb-4 border-b border-black/12">
        <h1 className="cv-display text-[34px] sm:text-[40px] text-black leading-[1.02]">
          Admin Profile
        </h1>
        <p className="text-sm font-normal text-[#5E5B4C] mt-1.5 leading-relaxed">
          Manage your global Operations Admin account and security.
        </p>
      </div>

      <div className="cv-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <AvatarBadge initials={initials} src={adminProfile.avatarUrl} name={adminProfile.name} size="lg" />
          <div>
            <h2 className="text-[20px] font-semibold text-black leading-snug">{adminProfile.name}</h2>
            <p className="text-sm font-semibold text-[#2E45FF] mt-0.5">
              {adminProfile.role} · @{adminProfile.username}
            </p>
            <p className="text-xs font-normal text-[#5E5B4C] mt-1 tabular-nums">
              {adminProfile.email} · {adminProfile.phone} · {adminProfile.adminCode}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setSubView('edit')}
          className="cv-btn cv-btn--secondary cv-btn--sm self-start sm:self-auto"
        >
          Edit Details
        </button>
      </div>

      <div className="cv-card overflow-hidden divide-y divide-black/10">
        <button
          type="button"
          onClick={() => setSubView('edit')}
          className="w-full px-5 py-4 flex items-center justify-between gap-3 hover:bg-black/4 transition-colors cursor-pointer text-left"
        >
          <span className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-[12px] bg-[#2E45FF] text-[#F3F1DC] flex items-center justify-center shrink-0">
              <User className="w-4 h-4" />
            </span>
            <span>
              <span className="block font-semibold text-sm text-black">Edit Admin Profile</span>
              <span className="block text-xs text-[#5E5B4C]">Email, username, and phone</span>
            </span>
          </span>
          <ChevronRight className="w-4 h-4 text-[#5E5B4C]" />
        </button>

        <button
          type="button"
          onClick={() => setSubView('password')}
          className="w-full px-5 py-4 flex items-center justify-between gap-3 hover:bg-black/4 transition-colors cursor-pointer text-left"
        >
          <span className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-[12px] border border-black/12 bg-black/[0.04] text-black flex items-center justify-center shrink-0">
              <Lock className="w-4 h-4" />
            </span>
            <span>
              <span className="block font-semibold text-sm text-black">Change Password</span>
              <span className="block text-xs text-[#5E5B4C]">Ends all other active sessions</span>
            </span>
          </span>
          <ChevronRight className="w-4 h-4 text-[#5E5B4C]" />
        </button>

        <button
          type="button"
          onClick={() => switchPortal('supervisor')}
          className="w-full px-5 py-4 flex items-center justify-between gap-3 hover:bg-black/4 transition-colors cursor-pointer text-left"
        >
          <span className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-[12px] border border-black/12 bg-black/[0.04] text-black flex items-center justify-center shrink-0">
              <ArrowLeftRight className="w-4 h-4" />
            </span>
            <span>
              <span className="block font-semibold text-sm text-black">Switch to Supervisor Portal</span>
              <span className="block text-xs text-[#5E5B4C]">Inspect live Supervisor UI &amp; rules</span>
            </span>
          </span>
          <ChevronRight className="w-4 h-4 text-[#5E5B4C]" />
        </button>

        <button
          type="button"
          onClick={() => setLogoutOpen(true)}
          className="w-full px-5 py-4 flex items-center justify-between gap-3 hover:bg-black hover:text-[#F3F1DC] transition-colors cursor-pointer group text-left"
        >
          <span className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-[12px] bg-black text-[#F3F1DC] group-hover:bg-[#2E45FF] flex items-center justify-center shrink-0">
              <LogOut className="w-4 h-4" />
            </span>
            <span>
              <span className="block font-semibold text-sm">Log Out</span>
              <span className="block text-xs text-[#5E5B4C] group-hover:text-[#F3F1DC]/75">
                Sign out of Admin session
              </span>
            </span>
          </span>
          <ChevronRight className="w-4 h-4 text-[#5E5B4C] group-hover:text-[#F3F1DC]" />
        </button>
      </div>

      <div className="text-right">
        <button
          type="button"
          onClick={resetDemoData}
          className="text-xs font-medium text-[#5E5B4C] hover:text-black underline cursor-pointer"
        >
          Reset demo data
        </button>
      </div>

      <ModalDialog
        open={logoutOpen}
        onClose={() => setLogoutOpen(false)}
        title="Log out of Admin Panel?"
      >
        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => {
              setLogoutOpen(false);
              logout();
            }}
            className="cv-btn cv-btn--inverse cv-btn--block"
          >
            Log Out
          </button>
          <button
            type="button"
            onClick={() => setLogoutOpen(false)}
            className="cv-btn cv-btn--secondary cv-btn--block"
          >
            Stay logged in
          </button>
        </div>
      </ModalDialog>
    </div>
  );
};
