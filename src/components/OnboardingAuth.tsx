import React, { useState } from 'react';
import {
  AlertCircle,
  Camera,
  Check,
  ChevronDown,
  Eye,
  EyeOff,
  FileUp,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CrewvoStackedLogo, CrewvoWordmark } from './ui';

export const OnboardingAuth: React.FC = () => {
  const {
    authStep,
    setAuthStep,
    agreeToRules,
    login,
    requestAdminPasswordResetOtp,
    resetAdminPasswordWithOtp,
    startRegistrationStep1,
    completeRegistrationStep2,
    profile,
    adminProfile,
  } = useApp();

  // Portal login role
  const [loginRole, setLoginRole] = useState<'supervisor' | 'admin'>('supervisor');

  // Rules state
  const [agreedChecked, setAgreedChecked] = useState(false);

  // Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginLoading, setLoginLoading] = useState(false);

  // Admin Forgot Password (OTP reset) state
  const [forgotMode, setForgotMode] = useState(false);
  const [forgotIdentifier, setForgotIdentifier] = useState('');
  const [sentOtp, setSentOtp] = useState<string | null>(null);
  const [otpInput, setOtpInput] = useState('');
  const [resetNewPassword, setResetNewPassword] = useState('');
  const [forgotError, setForgotError] = useState<string | null>(null);

  // Register step 1 state
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regAddress, setRegAddress] = useState('');
  const [regIdFile, setRegIdFile] = useState<string>('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [regPhotoPreview, setRegPhotoPreview] = useState<string>('');
  const [regError, setRegError] = useState<string | null>(null);

  // Register step 2 state
  const [bloodGroup, setBloodGroup] = useState('O+');
  const [dob, setDob] = useState('1994-06-14');
  const [emergencyPhone, setEmergencyPhone] = useState('');
  const [qualification, setQualification] = useState('');
  const [experience, setExperience] = useState('');

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoginLoading(true);
    window.setTimeout(() => {
      const res = login(loginEmail, loginPassword, loginRole);
      setLoginLoading(false);
      if (!res.ok) {
        setLoginError(res.error || 'Invalid credentials');
      }
    }, 350);
  };

  const fillDemoCredentials = () => {
    if (loginRole === 'admin') {
      setLoginEmail(adminProfile.email);
      setLoginPassword(adminProfile.password);
    } else {
      setLoginEmail(profile.email);
      setLoginPassword(profile.password);
    }
    setLoginError(null);
  };

  const handleSendResetOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setForgotError(null);
    const res = requestAdminPasswordResetOtp(forgotIdentifier);
    if (!res.ok || !res.otp) {
      setForgotError(res.error || 'Account not found.');
      return;
    }
    setSentOtp(res.otp);
  };

  const handleVerifyResetOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setForgotError(null);
    if (!sentOtp) return;
    const res = resetAdminPasswordWithOtp(forgotIdentifier, otpInput, sentOtp, resetNewPassword);
    if (!res.ok) {
      setForgotError(res.error || 'Could not reset password.');
      return;
    }
    setForgotMode(false);
    setSentOtp(null);
    setOtpInput('');
    setResetNewPassword('');
    setLoginEmail(forgotIdentifier);
    setLoginPassword('');
  };

  const handleRegisterStep1Submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim() || !regPhone.trim() || !regEmail.trim() || regPassword.length < 8) {
      setRegError('Please fill all required fields and choose an 8+ character password.');
      return;
    }
    setRegError(null);
    startRegistrationStep1({
      name: regName.trim(),
      phone: regPhone.trim(),
      address: regAddress.trim() || 'London, UK',
      email: regEmail.trim(),
      password: regPassword,
      idProofName: regIdFile || 'Staff_ID_Document.pdf',
      avatarUrl: regPhotoPreview || undefined,
    });
  };

  const handlePersonalDetailsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    completeRegistrationStep2({
      bloodGroup,
      dob,
      emergencyContactPhone: emergencyPhone.trim() || '+44 7700 900 246',
      qualification: qualification.trim() || 'Event Operations Certificate',
      experience: experience.trim() || '3 years in operations',
    });
  };

  return (
    <div className="min-h-screen bg-[#F3F1DC] text-black flex flex-col lg:grid lg:grid-cols-12">
      {/* Left Backstage Black Showcase Panel */}
      <aside className="lg:col-span-5 bg-black text-[#F3F1DC] p-7 sm:p-10 lg:p-12 flex flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-4">
            <CrewvoStackedLogo reversed />
            <span className="px-3 py-1 rounded-full bg-[#2E45FF] text-[#F3F1DC] text-xs font-semibold">
              Supervisor Pass
            </span>
          </div>

          <div className="mt-10 lg:mt-14 max-w-md">
            <h1 className="cv-display text-[36px] sm:text-[44px] leading-[0.95] text-[#F3F1DC]">
              Lead every shift on site.
            </h1>
            <p className="mt-4 text-sm sm:text-base font-normal text-[#F3F1DC]/80 leading-relaxed">
              Review site rules, organize counter captains on the floor, track attendance and fines,
              and calculate crew expenses with zero guesswork.
            </p>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#F3F1DC]/15 grid grid-cols-3 gap-4 text-left">
          <div>
            <div className="font-semibold text-base text-[#F3F1DC]">Teams</div>
            <div className="text-xs font-normal text-[#F3F1DC]/70 mt-1">Captains &amp; rosters</div>
          </div>
          <div>
            <div className="font-semibold text-base text-[#F3F1DC]">Monitor</div>
            <div className="text-xs font-normal text-[#F3F1DC]/70 mt-1">Attendance &amp; fines</div>
          </div>
          <div>
            <div className="font-semibold text-base text-[#F3F1DC]">Expenses</div>
            <div className="text-xs font-normal text-[#F3F1DC]/70 mt-1">Instant payouts</div>
          </div>
        </div>
      </aside>

      {/* Right Interactive Auth Panel */}
      <main className="lg:col-span-7 flex items-center justify-center p-5 sm:p-10 lg:p-14">
        <div className="w-full max-w-lg bg-[#F3F1DC] border border-black/12 rounded-[24px] shadow-[0_12px_32px_rgba(0,0,0,0.12)] p-6 sm:p-8">
          <div className="mb-6 pb-4 border-b border-black/10 flex items-center justify-between">
            <CrewvoWordmark />
            <span className="text-[11px] font-semibold uppercase tracking-[0.04em] text-[#5E5B4C]">
              {authStep === 'rules' && 'Step 01 · Rules'}
              {authStep === 'login' && 'Supervisor Login'}
              {authStep === 'register' && 'Register · 1 / 2'}
              {authStep === 'personal-details' && 'Register · 2 / 2'}
            </span>
          </div>

          {authStep === 'rules' && (
            <div>
              <h2 className="text-2xl font-semibold text-black leading-snug">
                Rules &amp; Regulations
              </h2>
              <p className="text-sm font-normal text-[#5E5B4C] mt-1.5 leading-relaxed">
                A shared standard for a safe, coordinated event floor. Review and agree before
                logging in.
              </p>

              <div className="mt-5 bg-[#F3F1DC] border border-black/12 rounded-[16px] p-4 max-h-72 overflow-y-auto space-y-4">
                <div className="flex items-center justify-between border-b border-black/10 pb-2.5">
                  <span className="text-xs font-semibold text-black">Crewvo Staff Handbook</span>
                  <span className="text-xs font-semibold text-[#2E45FF] tabular-nums">Edition 1.0</span>
                </div>

                <div>
                  <h3 className="font-semibold text-sm text-black">01. Professional conduct</h3>
                  <p className="text-sm text-[#5E5B4C] mt-1 leading-relaxed">
                    Treat colleagues, clients, and event guests with respect. Follow venue safety
                    policies and maintain a disciplined environment on site.
                  </p>
                </div>

                <div className="pt-3 border-t border-black/10">
                  <h3 className="font-semibold text-sm text-black">02. Attendance &amp; timekeeping</h3>
                  <p className="text-sm text-[#5E5B4C] mt-1 leading-relaxed">
                    Arrive on time for call time. Mark attendance accurately during check-in and
                    report absences or shortages to Operations immediately.
                  </p>
                </div>

                <div className="pt-3 border-t border-black/10">
                  <h3 className="font-semibold text-sm text-black">03. Privacy &amp; confidentiality</h3>
                  <p className="text-sm text-[#5E5B4C] mt-1 leading-relaxed">
                    Keep staff contact records, client schedules, and expense breakdowns strictly
                    confidential and use portal tools only for assigned duties.
                  </p>
                </div>

                <div className="pt-3 border-t border-black/10">
                  <h3 className="font-semibold text-sm text-black">04. Team allocation &amp; reporting</h3>
                  <p className="text-sm text-[#5E5B4C] mt-1 leading-relaxed">
                    Assign counter captains on event day, check unassigned staff in the Allocation
                    Tracker, and escalate urgent floor issues promptly.
                  </p>
                </div>
              </div>

              <label className="cv-choice mt-4">
                <input
                  type="checkbox"
                  checked={agreedChecked}
                  onChange={(e) => setAgreedChecked(e.target.checked)}
                  className="cv-choice__input"
                />
                <span className="cv-checkbox__box" aria-hidden="true">
                  {agreedChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                </span>
                <span className="text-sm font-medium text-black">
                  I agree to the above terms &amp; rules
                </span>
              </label>

              <button
                type="button"
                disabled={!agreedChecked}
                onClick={agreeToRules}
                className="cv-btn cv-btn--primary cv-btn--block mt-4"
              >
                Submit &amp; Continue
              </button>
            </div>
          )}

          {authStep === 'login' && (
            <div>
              <div className="cv-segmented grid-cols-2 mb-5" role="tablist" aria-label="Portal Role">
                <button
                  type="button"
                  role="tab"
                  aria-selected={loginRole === 'supervisor'}
                  onClick={() => {
                    setLoginRole('supervisor');
                    setForgotMode(false);
                    setLoginError(null);
                  }}
                  className={`cv-segmented__item ${
                    loginRole === 'supervisor' ? 'bg-[#2E45FF] text-[#F3F1DC] is-active' : ''
                  }`}
                >
                  Supervisor
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={loginRole === 'admin'}
                  onClick={() => {
                    setLoginRole('admin');
                    setForgotMode(false);
                    setLoginError(null);
                  }}
                  className={`cv-segmented__item ${
                    loginRole === 'admin' ? 'bg-black text-[#F3F1DC] is-active' : ''
                  }`}
                >
                  Operations Admin
                </button>
              </div>

              {forgotMode && loginRole === 'admin' ? (
                <div>
                  <h2 className="text-2xl font-semibold text-black leading-snug">
                    Reset Admin Password
                  </h2>
                  <p className="text-sm font-normal text-[#5E5B4C] mt-1.5 leading-relaxed">
                    Forgotten passwords are reset via OTP. Sign-in itself never uses an OTP.
                  </p>

                  {!sentOtp ? (
                    <form onSubmit={handleSendResetOtp} className="mt-5 space-y-4">
                      <div>
                        <label className="cv-field__label">Email, Username, or Phone</label>
                        <div className="cv-input-wrap">
                          <input
                            type="text"
                            required
                            value={forgotIdentifier}
                            onChange={(e) => setForgotIdentifier(e.target.value)}
                            placeholder="admin@crewvo.co · crewvo_admin · +91 98765 43210"
                            className="cv-input"
                          />
                        </div>
                      </div>
                      {forgotError && (
                        <div className="cv-error-msg">
                          <span className="font-medium">{forgotError}</span>
                        </div>
                      )}
                      <button type="submit" className="cv-btn cv-btn--primary cv-btn--block">
                        Send OTP
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setForgotMode(false);
                          setForgotError(null);
                        }}
                        className="cv-btn cv-btn--secondary cv-btn--block"
                      >
                        Back to Login
                      </button>
                    </form>
                  ) : (
                    <form onSubmit={handleVerifyResetOtp} className="mt-5 space-y-4">
                      <div className="rounded-[12px] border border-[#2E45FF]/25 bg-[#2E45FF]/10 px-4 py-3 text-xs font-medium text-[#2E45FF]">
                        Demo OTP generated: <strong className="font-semibold">{sentOtp}</strong>
                      </div>
                      <div>
                        <label className="cv-field__label">6-digit OTP</label>
                        <div className="cv-input-wrap">
                          <input
                            type="text"
                            required
                            value={otpInput}
                            onChange={(e) => setOtpInput(e.target.value)}
                            placeholder="Enter 6-digit OTP"
                            className="cv-input tabular-nums"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="cv-field__label">New Password</label>
                        <div className="cv-input-wrap">
                          <input
                            type="password"
                            required
                            value={resetNewPassword}
                            onChange={(e) => setResetNewPassword(e.target.value)}
                            placeholder="8+ chars, 1 uppercase, 1 number"
                            className="cv-input"
                          />
                        </div>
                      </div>
                      {forgotError && (
                        <div className="cv-error-msg">
                          <span className="font-medium">{forgotError}</span>
                        </div>
                      )}
                      <button type="submit" className="cv-btn cv-btn--primary cv-btn--block">
                        Verify OTP &amp; Update Password
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSentOtp(null);
                          setForgotMode(false);
                          setForgotError(null);
                        }}
                        className="cv-btn cv-btn--secondary cv-btn--block"
                      >
                        Cancel
                      </button>
                    </form>
                  )}
                </div>
              ) : (
                <>
                  <h2 className="text-2xl font-semibold text-black leading-snug">
                    {loginRole === 'admin' ? 'Admin Control Sign In' : 'Welcome back'}
                  </h2>
                  <p className="text-sm font-normal text-[#5E5B4C] mt-1.5 leading-relaxed">
                    {loginRole === 'admin'
                      ? 'Sign in with email, username, or phone number and password.'
                      : "Log in to stay connected with your crew and run today's shift."}
                  </p>

                  <form onSubmit={handleLoginSubmit} className="mt-6 space-y-4">
                    <div>
                      <label className="cv-field__label" htmlFor="login-email">
                        {loginRole === 'admin' ? 'Email, Username, or Phone' : 'Email'}
                      </label>
                      <div className={`cv-input-wrap ${loginError ? 'is-error' : ''}`}>
                        <input
                          id="login-email"
                          type={loginRole === 'admin' ? 'text' : 'email'}
                          required
                          value={loginEmail}
                          onChange={(e) => setLoginEmail(e.target.value)}
                          placeholder={
                            loginRole === 'admin'
                              ? 'admin@crewvo.co · crewvo_admin · +91 98765 43210'
                              : 'maya.patel@rosterly.co'
                          }
                          className="cv-input"
                        />
                      </div>
                    </div>

                    <div>
                      <div className="cv-field__label">
                        <label htmlFor="login-password">Password</label>
                        {loginRole === 'admin' && (
                          <button
                            type="button"
                            onClick={() => {
                              setForgotIdentifier(loginEmail || adminProfile.email);
                              setForgotMode(true);
                              setForgotError(null);
                            }}
                            className="text-xs font-semibold text-[#2E45FF] underline cursor-pointer"
                          >
                            Forgot password?
                          </button>
                        )}
                      </div>
                      <div className={`cv-input-wrap ${loginError ? 'is-error' : ''}`}>
                        <input
                          id="login-password"
                          type={showLoginPassword ? 'text' : 'password'}
                          required
                          value={loginPassword}
                          onChange={(e) => setLoginPassword(e.target.value)}
                          placeholder="Enter your password"
                          className="cv-input"
                        />
                        <button
                          type="button"
                          onClick={() => setShowLoginPassword(!showLoginPassword)}
                          aria-label={showLoginPassword ? 'Hide password' : 'Show password'}
                          className="cv-input__action"
                        >
                          {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    {loginError ? (
                      <div className="cv-error-msg">
                        <div className="flex items-start gap-2.5">
                          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                          <span className="font-medium">{loginError}</span>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between gap-3 rounded-[12px] border border-black/10 bg-black/4 px-4 py-3 text-xs">
                        <span className="flex items-center gap-2 font-normal text-[#5E5B4C]">
                          <Lock className="w-3.5 h-3.5 text-black shrink-0" />
                          {loginRole === 'admin'
                            ? 'Admin sign-in never uses OTP.'
                            : 'Use your registered supervisor email.'}
                        </span>
                        <button
                          type="button"
                          onClick={fillDemoCredentials}
                          className="font-semibold text-[#2E45FF] underline whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          {loginRole === 'admin' ? 'Fill admin login' : 'Fill demo login'}
                        </button>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={loginLoading}
                      className="cv-btn cv-btn--primary cv-btn--block"
                    >
                      {loginLoading ? (
                        <>
                          <span className="cv-spinner cv-spinner--inverse" aria-hidden="true" />
                          <span>Verifying account...</span>
                        </>
                      ) : loginRole === 'admin' ? (
                        'Sign In to Admin Panel'
                      ) : (
                        'Login'
                      )}
                    </button>
                  </form>

                  <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-black/10 text-sm">
                    <button
                      type="button"
                      onClick={() => setAuthStep('register')}
                      className="font-semibold text-[#2E45FF] underline cursor-pointer"
                    >
                      New staff? Register
                    </button>
                    <button
                      type="button"
                      onClick={() => setAuthStep('rules')}
                      className="text-xs font-medium text-[#5E5B4C] hover:text-black flex items-center gap-1.5 cursor-pointer"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Review Rules &amp; Regulations
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          {authStep === 'register' && (
            <div>
              <h2 className="text-2xl font-semibold text-black leading-snug">
                Register New Staff
              </h2>
              <p className="text-sm font-normal text-[#5E5B4C] mt-1.5 leading-relaxed">
                Add your contact details and ID proof to create your pass.
              </p>

              <form onSubmit={handleRegisterStep1Submit} className="mt-5 space-y-4">
                <div className="flex items-center gap-4">
                  <label className="w-16 h-16 rounded-[12px] bg-[#2E45FF]/10 border border-dashed border-[#2E45FF]/40 flex flex-col items-center justify-center text-[#2E45FF] cursor-pointer overflow-hidden shrink-0 hover:bg-[#2E45FF]/14 transition-colors">
                    {regPhotoPreview ? (
                      <img src={regPhotoPreview} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <>
                        <Camera className="w-5 h-5" />
                        <span className="text-[10px] font-semibold mt-0.5">Photo</span>
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          setRegPhotoPreview(URL.createObjectURL(file));
                        }
                      }}
                    />
                  </label>
                  <div>
                    <div className="text-sm font-semibold text-black">Profile photo</div>
                    <div className="text-xs font-normal text-[#5E5B4C] mt-0.5">
                      Helps your event team recognise you on site. JPG or PNG.
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="cv-field__label">Full Name</label>
                    <div className="cv-input-wrap">
                      <input
                        type="text"
                        required
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        placeholder="Enter your full name"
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
                        value={regPhone}
                        onChange={(e) => setRegPhone(e.target.value)}
                        placeholder="+44 7700 900 128"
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
                      value={regAddress}
                      onChange={(e) => setRegAddress(e.target.value)}
                      placeholder="Street, city and postal code"
                      className="cv-input"
                    />
                  </div>
                </div>

                <div>
                  <label className="cv-field__label">ID Proof</label>
                  <label className="cv-upload-box">
                    <FileUp className="w-5 h-5 text-[#2E45FF]" />
                    <span className="text-sm font-semibold text-black">
                      {regIdFile || 'Upload ID Proof'}
                    </span>
                    <span className="text-xs font-normal text-[#5E5B4C]">
                      PDF, JPG or PNG · Up to 10 MB
                    </span>
                    <input
                      type="file"
                      className="hidden"
                      onChange={(e) => setRegIdFile(e.target.files?.[0]?.name || '')}
                    />
                  </label>
                </div>

                <div className="pt-3 border-t border-black/10 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="cv-field__label">Account Email</label>
                    <div className="cv-input-wrap">
                      <input
                        type="email"
                        required
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        placeholder="name@company.com"
                        className="cv-input"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="cv-field__label">Password</label>
                    <div className="cv-input-wrap">
                      <input
                        type={showRegPassword ? 'text' : 'password'}
                        required
                        minLength={8}
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        placeholder="At least 8 characters"
                        className="cv-input"
                      />
                      <button
                        type="button"
                        onClick={() => setShowRegPassword(!showRegPassword)}
                        className="cv-input__action"
                      >
                        {showRegPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>

                {regError && (
                  <div className="cv-error-msg">
                    <span className="font-medium">{regError}</span>
                  </div>
                )}

                <button type="submit" className="cv-btn cv-btn--primary cv-btn--block">
                  Sign Up &amp; Continue
                </button>
              </form>

              <div className="mt-5 text-center">
                <button
                  type="button"
                  onClick={() => setAuthStep('login')}
                  className="text-sm font-semibold text-[#2E45FF] underline cursor-pointer"
                >
                  Already registered? Login
                </button>
              </div>
            </div>
          )}

          {authStep === 'personal-details' && (
            <div>
              <h2 className="text-2xl font-semibold text-black leading-snug">Personal Details</h2>
              <p className="text-sm font-normal text-[#5E5B4C] mt-1.5 leading-relaxed">
                Complete your crew profile so Operations can support you on site.
              </p>

              <div className="mt-4 grid grid-cols-2 gap-2">
                <div className="h-1.5 rounded-full bg-[#2E45FF]" />
                <div className="h-1.5 rounded-full bg-[#2E45FF]" />
              </div>

              <form onSubmit={handlePersonalDetailsSubmit} className="mt-5 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="cv-field__label">Blood Group</label>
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
                    <label className="cv-field__label">Date of Birth</label>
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

                <div>
                  <label className="cv-field__label">Emergency Contact Number</label>
                  <div className="cv-input-wrap">
                    <input
                      type="tel"
                      required
                      value={emergencyPhone}
                      onChange={(e) => setEmergencyPhone(e.target.value)}
                      placeholder="+44 7700 900 246"
                      className="cv-input"
                    />
                  </div>
                </div>

                <div>
                  <label className="cv-field__label">Qualification</label>
                  <div className="cv-input-wrap">
                    <input
                      type="text"
                      value={qualification}
                      onChange={(e) => setQualification(e.target.value)}
                      placeholder="e.g. BA (Hons) Event Management"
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
                      placeholder="e.g. 6 years in event operations"
                      className="cv-input"
                    />
                  </div>
                </div>

                <div className="flex items-start gap-2.5 rounded-[12px] border border-[#2E45FF]/25 bg-[#2E45FF]/10 px-4 py-3 text-xs font-medium text-[#2E45FF]">
                  <Check className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    Your personal details are kept private and used only for staff records and
                    on-site emergencies.
                  </span>
                </div>

                <button type="submit" className="cv-btn cv-btn--primary cv-btn--block">
                  Submit &amp; Enter Portal
                </button>
              </form>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
