import React, { useState } from 'react';
import {
  ArrowLeft,
  Camera,
  Check,
  ChevronDown,
  ChevronRight,
  Eye,
  EyeOff,
  Info,
  Lock,
  LogOut,
  ShieldCheck,
  User,
  Wallet,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AvatarBadge, CrewvoStackedLogo, ModalDialog } from './ui';

type ProfileSubView = 'menu' | 'edit' | 'password' | 'about';

export const ProfileView: React.FC = () => {
  const { profile, updateProfile, changePassword, logout, navigateTo, switchPortal, resetDemoData } =
    useApp();

  const [subView, setSubView] = useState<ProfileSubView>('menu');
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);

  // Edit profile form
  const [name, setName] = useState(profile.name);
  const [phone, setPhone] = useState(profile.phone);
  const [address, setAddress] = useState(profile.address);
  const [bloodGroup, setBloodGroup] = useState(profile.bloodGroup);
  const [dob, setDob] = useState(profile.dob);
  const [emergencyContactName, setEmergencyContactName] = useState(profile.emergencyContactName);
  const [emergencyContactPhone, setEmergencyContactPhone] = useState(profile.emergencyContactPhone);
  const [qualification, setQualification] = useState(profile.qualification);
  const [experience, setExperience] = useState(profile.experience);
  const [avatarPreview, setAvatarPreview] = useState(profile.avatarUrl);

  // Change password form
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [pwError, setPwError] = useState<string | null>(null);

  const hasMinLen = newPassword.length >= 8;
  const hasUpperAndNum = /[A-Z]/.test(newPassword) && /[0-9]/.test(newPassword);

  const initials = profile.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name: name.trim() || profile.name,
      phone: phone.trim() || profile.phone,
      address: address.trim() || profile.address,
      bloodGroup,
      dob,
      emergencyContactName: emergencyContactName.trim(),
      emergencyContactPhone: emergencyContactPhone.trim(),
      qualification: qualification.trim(),
      experience: experience.trim(),
      avatarUrl: avatarPreview,
    });
    setSubView('menu');
  };

  const handleUpdatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setPwError('New passwords do not match.');
      return;
    }
    const res = changePassword(currentPassword, newPassword);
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
          <span>My Profile</span>
        </button>

        <div className="pb-4 border-b border-black/12">
          <h1 className="cv-display text-[30px] sm:text-[34px] text-black leading-[1.05]">
            Edit Profile
          </h1>
          <p className="text-sm font-normal text-[#5E5B4C] mt-1.5 leading-relaxed">
            Update your contact, emergency, and professional details.
          </p>
        </div>

        <form onSubmit={handleSaveProfile} className="cv-card p-5 space-y-5">
          <div className="flex items-center gap-4">
            <AvatarBadge initials={initials} src={avatarPreview} name={profile.name} size="lg" />
            <label className="cursor-pointer">
              <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#2E45FF] underline">
                <Camera className="w-4 h-4" />
                Change photo
              </span>
              <div className="text-xs font-normal text-[#5E5B4C] mt-0.5">
                JPG or PNG · Up to 5 MB
              </div>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) setAvatarPreview(URL.createObjectURL(file));
                }}
              />
            </label>
          </div>

          <div className="pt-4 border-t border-black/10 space-y-4">
            <div className="text-[11px] font-semibold uppercase tracking-[0.04em] text-[#5E5B4C]">
              Personal information
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="cv-field__label">Full name</label>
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
                <label className="cv-field__label">Phone number</label>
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

            <div>
              <label className="cv-field__label">Address</label>
              <div className="cv-input-wrap">
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="cv-input"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="cv-field__label">Blood group</label>
                <div className="cv-input-wrap">
                  <select
                    value={bloodGroup}
                    onChange={(e) => setBloodGroup(e.target.value)}
                    className="cv-select"
                  >
                    {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((bg) => (
                      <option key={bg} value={bg} className="bg-[#F3F1DC] text-black">
                        {bg}
                      </option>
                    ))}
                  </select>
                  <span className="cv-select-wrap__chevron">
                    <ChevronDown className="w-4 h-4" />
                  </span>
                </div>
              </div>
              <div>
                <label className="cv-field__label">Date of birth</label>
                <div className="cv-input-wrap">
                  <input
                    type="date"
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    className="cv-input"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-black/10 space-y-4">
            <div className="text-[11px] font-semibold uppercase tracking-[0.04em] text-[#5E5B4C]">
              Emergency contact
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="cv-field__label">Contact name &amp; relationship</label>
                <div className="cv-input-wrap">
                  <input
                    type="text"
                    value={emergencyContactName}
                    onChange={(e) => setEmergencyContactName(e.target.value)}
                    className="cv-input"
                  />
                </div>
              </div>
              <div>
                <label className="cv-field__label">Contact phone number</label>
                <div className="cv-input-wrap">
                  <input
                    type="tel"
                    value={emergencyContactPhone}
                    onChange={(e) => setEmergencyContactPhone(e.target.value)}
                    className="cv-input"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-black/10 space-y-4">
            <div className="text-[11px] font-semibold uppercase tracking-[0.04em] text-[#5E5B4C]">
              Professional details
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="cv-field__label">Qualification</label>
                <div className="cv-input-wrap">
                  <input
                    type="text"
                    value={qualification}
                    onChange={(e) => setQualification(e.target.value)}
                    className="cv-input"
                  />
                </div>
              </div>
              <div>
                <label className="cv-field__label">Experience</label>
                <div className="cv-input-wrap">
                  <input
                    type="text"
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                    className="cv-input"
                  />
                </div>
              </div>
            </div>
          </div>

          <button type="submit" className="cv-btn cv-btn--primary cv-btn--block">
            Save Changes
          </button>
          <p className="text-xs font-normal text-[#5E5B4C] text-center">
            Your details are only shared with authorised operations staff.
          </p>
        </form>
      </div>
    );
  }

  if (subView === 'password') {
    return (
      <div className="space-y-6 max-w-lg">
        <button
          type="button"
          onClick={() => setSubView('menu')}
          className="cv-btn cv-btn--secondary cv-btn--sm"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>My Profile</span>
        </button>

        <div className="pb-4 border-b border-black/12">
          <h1 className="cv-display text-[30px] sm:text-[34px] text-black leading-[1.05]">
            Change Password
          </h1>
          <p className="text-sm font-normal text-[#5E5B4C] mt-1.5 leading-relaxed">
            Keep your supervisor account secure.
          </p>
        </div>

        <form onSubmit={handleUpdatePassword} className="cv-card p-5 space-y-4">
          <div className="rounded-[12px] border border-[#2E45FF]/25 bg-[#2E45FF]/10 p-3.5 flex items-center gap-2.5 text-xs font-medium text-[#2E45FF] leading-relaxed">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>A strong password helps keep your staff account and personal details safe.</span>
          </div>

          <div>
            <label className="cv-field__label">Current password</label>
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
                aria-label={showCurrent ? 'Hide current password' : 'Show current password'}
                className="cv-input__action"
              >
                {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="cv-field__label">New password</label>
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
                aria-label={showNew ? 'Hide new password' : 'Show new password'}
                className="cv-input__action"
              >
                {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <div className="mt-2 space-y-1 text-xs font-medium">
              <div
                className={`flex items-center gap-1.5 ${
                  hasMinLen ? 'text-[#2E45FF]' : 'text-[#5E5B4C]'
                }`}
              >
                <Check className="w-3.5 h-3.5" />
                <span>At least 8 characters</span>
              </div>
              <div
                className={`flex items-center gap-1.5 ${
                  hasUpperAndNum ? 'text-[#2E45FF]' : 'text-[#5E5B4C]'
                }`}
              >
                <Check className="w-3.5 h-3.5" />
                <span>An uppercase letter and a number</span>
              </div>
            </div>
          </div>

          <div>
            <label className="cv-field__label">Confirm new password</label>
            <div className="cv-input-wrap">
              <input
                type={showConfirm ? 'text' : 'password'}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={`cv-input ${pwError ? 'is-error' : ''}`}
              />
              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                aria-label={showConfirm ? 'Hide confirmation password' : 'Show confirmation password'}
                className="cv-input__action"
              >
                {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {pwError && (
            <div className="cv-error-msg">
              <span className="font-medium">{pwError}</span>
            </div>
          )}

          <button type="submit" className="cv-btn cv-btn--primary cv-btn--block">
            Update Password
          </button>
        </form>
      </div>
    );
  }

  if (subView === 'about') {
    return (
      <div className="space-y-6 max-w-lg">
        <button
          type="button"
          onClick={() => setSubView('menu')}
          className="cv-btn cv-btn--secondary cv-btn--sm"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>My Profile</span>
        </button>

        <div className="cv-card p-7 text-center space-y-5">
          <div className="flex justify-center">
            <CrewvoStackedLogo />
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.04em] text-[#2E45FF]">
              Crewvo Supervisor · Edition 1.0.0
            </p>
          </div>
          <h2 className="text-[22px] font-semibold text-black leading-snug">
            Great events start with connected teams.
          </h2>
          <p className="text-sm font-normal text-[#5E5B4C] leading-relaxed">
            Your everyday workspace for staff schedules, team allocation, attendance monitoring,
            expenses, and event requests.
          </p>
          <div className="rounded-[12px] border border-black/12 bg-black/[0.04] p-4 text-left">
            <div className="font-semibold text-sm text-black">Built around your crew</div>
            <div className="text-xs font-normal text-[#5E5B4C] mt-0.5 leading-relaxed">
              Less coordination friction. More confidence on the floor.
            </div>
          </div>
          <p className="text-xs font-medium text-[#5E5B4C] pt-1">
            © 2026 Crewvo. Made for the people behind every event.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="pb-4 border-b border-black/12">
        <h1 className="cv-display text-[34px] sm:text-[40px] text-black leading-[1.02]">
          My Profile
        </h1>
        <p className="text-sm font-normal text-[#5E5B4C] mt-1.5 leading-relaxed">
          Manage your supervisor account, security, earnings, and preferences.
        </p>
      </div>

      {/* Profile Summary Card */}
      <div className="cv-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <AvatarBadge initials={initials} src={profile.avatarUrl} name={profile.name} size="lg" />
          <div>
            <h2 className="text-[20px] font-semibold text-black leading-snug">{profile.name}</h2>
            <p className="text-sm font-semibold text-[#2E45FF] mt-0.5">{profile.role}</p>
            <p className="text-xs font-normal text-[#5E5B4C] mt-1 tabular-nums">
              {profile.phone} · Staff ID {profile.staffCode}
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

      {/* Account Menu */}
      <div className="space-y-2.5">
        <div className="text-[11px] font-semibold uppercase tracking-[0.04em] text-[#5E5B4C]">
          Your account
        </div>
        <div className="cv-card overflow-hidden divide-y divide-black/10">
          <button
            type="button"
            onClick={() => setSubView('edit')}
            className="w-full px-5 py-4 flex items-center justify-between gap-3 hover:bg-black/4 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-3 text-left">
              <span className="w-10 h-10 rounded-[12px] bg-[#2E45FF] text-[#F3F1DC] flex items-center justify-center shrink-0">
                <User className="w-4 h-4" />
              </span>
              <span>
                <span className="block font-semibold text-sm text-black">Edit Profile</span>
                <span className="block text-xs font-normal text-[#5E5B4C]">
                  Your personal &amp; contact details
                </span>
              </span>
            </span>
            <ChevronRight className="w-4 h-4 text-[#5E5B4C] shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => setSubView('password')}
            className="w-full px-5 py-4 flex items-center justify-between gap-3 hover:bg-black/4 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-3 text-left">
              <span className="w-10 h-10 rounded-[12px] border border-black/12 bg-black/[0.04] text-black flex items-center justify-center shrink-0">
                <Lock className="w-4 h-4" />
              </span>
              <span>
                <span className="block font-semibold text-sm text-black">Change Password</span>
                <span className="block text-xs font-normal text-[#5E5B4C]">
                  Keep your account secure
                </span>
              </span>
            </span>
            <ChevronRight className="w-4 h-4 text-[#5E5B4C] shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => navigateTo('earnings')}
            className="w-full px-5 py-4 flex items-center justify-between gap-3 hover:bg-black/4 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-3 text-left">
              <span className="w-10 h-10 rounded-[12px] border border-black/12 bg-black/[0.04] text-black flex items-center justify-center shrink-0">
                <Wallet className="w-4 h-4" />
              </span>
              <span>
                <span className="block font-semibold text-sm text-black">My Earnings</span>
                <span className="block text-xs font-normal text-[#5E5B4C]">
                  Payouts, expenses &amp; balance
                </span>
              </span>
            </span>
            <ChevronRight className="w-4 h-4 text-[#5E5B4C] shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => setSubView('about')}
            className="w-full px-5 py-4 flex items-center justify-between gap-3 hover:bg-black/4 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-3 text-left">
              <span className="w-10 h-10 rounded-[12px] border border-black/12 bg-black/[0.04] text-black flex items-center justify-center shrink-0">
                <Info className="w-4 h-4" />
              </span>
              <span>
                <span className="block font-semibold text-sm text-black">About App</span>
                <span className="block text-xs font-normal text-[#5E5B4C]">
                  Crewvo Supervisor v1.0.0
                </span>
              </span>
            </span>
            <ChevronRight className="w-4 h-4 text-[#5E5B4C] shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => setLogoutModalOpen(true)}
            className="w-full px-5 py-4 flex items-center justify-between gap-3 hover:bg-black hover:text-[#F3F1DC] transition-colors cursor-pointer group"
          >
            <span className="flex items-center gap-3 text-left">
              <span className="w-10 h-10 rounded-[12px] bg-black text-[#F3F1DC] group-hover:bg-[#2E45FF] flex items-center justify-center shrink-0 transition-colors">
                <LogOut className="w-4 h-4" />
              </span>
              <span>
                <span className="block font-semibold text-sm">Log Out</span>
                <span className="block text-xs font-normal text-[#5E5B4C] group-hover:text-[#F3F1DC]/75">
                  Sign out of this session
                </span>
              </span>
            </span>
            <ChevronRight className="w-4 h-4 text-[#5E5B4C] group-hover:text-[#F3F1DC] shrink-0" />
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => switchPortal('admin')}
          className="text-xs font-semibold text-[#2E45FF] hover:text-black underline cursor-pointer"
        >
          Open Operations Admin Panel
        </button>
        <button
          type="button"
          onClick={resetDemoData}
          className="text-xs font-medium text-[#5E5B4C] hover:text-black underline cursor-pointer"
        >
          Reset demo data
        </button>
      </div>

      <ModalDialog
        open={logoutModalOpen}
        onClose={() => setLogoutModalOpen(false)}
        title="Log out of Crewvo?"
        description="You'll need to sign in again to view your events and staff updates."
      >
        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => {
              setLogoutModalOpen(false);
              logout();
            }}
            className="cv-btn cv-btn--inverse cv-btn--block"
          >
            Log Out
          </button>
          <button
            type="button"
            onClick={() => setLogoutModalOpen(false)}
            className="cv-btn cv-btn--secondary cv-btn--block"
          >
            Stay logged in
          </button>
        </div>
      </ModalDialog>
    </div>
  );
};
