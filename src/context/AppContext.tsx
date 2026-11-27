import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  INITIAL_EARNINGS,
  INITIAL_EVENTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PROFILE,
  INITIAL_REPORTS,
  INITIAL_STAFF,
  INITIAL_TEAMS,
} from '../data/seedData';
import {
  INITIAL_ADMIN_EVENT_META,
  INITIAL_ADMIN_NOTIFICATIONS,
  INITIAL_ADMIN_PROFILE,
  INITIAL_ADMIN_SESSIONS,
  INITIAL_AUDIT_LOGS,
  INITIAL_CORRECTIONS,
  INITIAL_FINE_CHART,
  INITIAL_GLOBAL_SETTINGS,
  INITIAL_INVOICES,
  INITIAL_MANAGED_USERS,
  INITIAL_OTHER_EXPENSES,
  INITIAL_PAYROLLS,
  INITIAL_POSITION_RATES,
  INITIAL_TEMP_CREDENTIALS,
} from '../data/adminSeedData';
import {
  AdminEventMeta,
  AdminNotificationItem,
  AdminProfile,
  AdminRoute,
  AdminSession,
  AppRoute,
  AttendanceCorrection,
  AttendanceStatus,
  AuditCategory,
  AuditLogEntry,
  AuthStep,
  ClientPaymentRecord,
  EarningEvent,
  EventItem,
  FineChartEntry,
  GlobalSettings,
  InvoiceCustomItem,
  InvoiceFoodItem,
  InvoiceRecord,
  ManagedUser,
  NotificationItem,
  OtherExpenseConfig,
  PayrollAdjustment,
  PayrollLineItem,
  PayrollRecord,
  PortalRole,
  PositionRate,
  ReportRequest,
  StaffExpense,
  StaffMember,
  StaffPosition,
  SupervisorProfile,
  Team,
  TempCredential,
  ToastMessage,
  UserAccountStatus,
} from '../types';

interface PendingRegistration {
  name: string;
  phone: string;
  address: string;
  email: string;
  password: string;
  idProofName?: string;
  avatarUrl?: string;
}

interface PersistedState {
  hasAgreedRules: boolean;
  isAuthenticated: boolean;
  activePortal: PortalRole;
  profile: SupervisorProfile;
  events: EventItem[];
  staff: StaffMember[];
  teams: Team[];
  reports: ReportRequest[];
  notifications: NotificationItem[];
  earnings: EarningEvent[];
  balanceRequested: boolean;
  selectedEventId: string;

  // Admin state
  adminProfile: AdminProfile;
  adminSessions: AdminSession[];
  globalSettings: GlobalSettings;
  positionRates: PositionRate[];
  otherExpenses: OtherExpenseConfig;
  fineChart: FineChartEntry[];
  managedUsers: ManagedUser[];
  adminEventMeta: AdminEventMeta[];
  tempCredentials: TempCredential[];
  corrections: AttendanceCorrection[];
  payrolls: PayrollRecord[];
  invoices: InvoiceRecord[];
  auditLogs: AuditLogEntry[];
  adminNotifications: AdminNotificationItem[];
}

const STORAGE_KEY = 'rosterly_supervisor_portal_v2';

const SEEDED_ADMIN_REPORTS: ReportRequest[] = [
  ...INITIAL_REPORTS,
  {
    id: 'req-shortage-seed',
    code: 'SR-2045',
    type: 'Shortage',
    eventId: 'evt-wedding',
    eventTitle: 'Riverside Wedding',
    eventDate: 'Sat, 21 Nov',
    createdAt: '40m ago',
    status: 'Pending',
    summary: '3 Catering staff',
    details: 'Need 3 temporary gate & dining servers for evening banquet rush.',
    countNeeded: 3,
    roleType: 'Catering',
    requesterName: 'Maya Patel',
    requesterRole: 'Supervisor',
  },
  {
    id: 'req-cancel-escalated-seed',
    code: 'CR-1044',
    type: 'Cancellation',
    eventId: 'evt-festival',
    eventTitle: 'City Music Festival',
    eventDate: 'Sat, 28 Nov',
    createdAt: '3h ago',
    status: 'Pending',
    summary: 'Family travel commitment (Escalated from Supervisor)',
    details: 'Staff requested cancellation 2 days prior; Supervisor did not respond before work day, escalated to Admin.',
    requesterName: 'Sophie Turner',
    requesterRole: 'Staff',
    escalatedToAdmin: true,
  },
];

const defaultPersistedState: PersistedState = {
  hasAgreedRules: false,
  isAuthenticated: false,
  activePortal: 'supervisor',
  profile: INITIAL_PROFILE,
  events: INITIAL_EVENTS,
  staff: INITIAL_STAFF,
  teams: INITIAL_TEAMS,
  reports: SEEDED_ADMIN_REPORTS,
  notifications: INITIAL_NOTIFICATIONS,
  earnings: INITIAL_EARNINGS,
  balanceRequested: false,
  selectedEventId: INITIAL_EVENTS[0].id,

  adminProfile: INITIAL_ADMIN_PROFILE,
  adminSessions: INITIAL_ADMIN_SESSIONS,
  globalSettings: INITIAL_GLOBAL_SETTINGS,
  positionRates: INITIAL_POSITION_RATES,
  otherExpenses: INITIAL_OTHER_EXPENSES,
  fineChart: INITIAL_FINE_CHART,
  managedUsers: INITIAL_MANAGED_USERS,
  adminEventMeta: INITIAL_ADMIN_EVENT_META,
  tempCredentials: INITIAL_TEMP_CREDENTIALS,
  corrections: INITIAL_CORRECTIONS,
  payrolls: INITIAL_PAYROLLS,
  invoices: INITIAL_INVOICES,
  auditLogs: INITIAL_AUDIT_LOGS,
  adminNotifications: INITIAL_ADMIN_NOTIFICATIONS,
};

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('rosterly_supervisor_portal_v1');
    if (!raw) return defaultPersistedState;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const normalizedStaff = (parsed.staff || defaultPersistedState.staff).map((member) => {
      const seedMatch = INITIAL_STAFF.find((s) => s.id === member.id);
      const fallbackSalary = seedMatch?.expense.salary ?? 1200;
      return {
        ...member,
        expense: {
          ...member.expense,
          salary: typeof member.expense?.salary === 'number' ? member.expense.salary : fallbackSalary,
        },
      };
    });
    return {
      ...defaultPersistedState,
      ...parsed,
      staff: normalizedStaff,
      adminProfile: parsed.adminProfile || defaultPersistedState.adminProfile,
      adminSessions: parsed.adminSessions || defaultPersistedState.adminSessions,
      globalSettings: parsed.globalSettings || defaultPersistedState.globalSettings,
      positionRates: parsed.positionRates || defaultPersistedState.positionRates,
      otherExpenses: parsed.otherExpenses || defaultPersistedState.otherExpenses,
      fineChart: parsed.fineChart || defaultPersistedState.fineChart,
      managedUsers: parsed.managedUsers || defaultPersistedState.managedUsers,
      adminEventMeta: parsed.adminEventMeta || defaultPersistedState.adminEventMeta,
      tempCredentials: parsed.tempCredentials || defaultPersistedState.tempCredentials,
      corrections: parsed.corrections || defaultPersistedState.corrections,
      payrolls: parsed.payrolls || defaultPersistedState.payrolls,
      invoices: parsed.invoices || defaultPersistedState.invoices,
      auditLogs: parsed.auditLogs || defaultPersistedState.auditLogs,
      adminNotifications: parsed.adminNotifications || defaultPersistedState.adminNotifications,
    };
  } catch {
    return defaultPersistedState;
  }
}

function formatNow(): string {
  const d = new Date();
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function inferPositionFromRole(role: string): StaffPosition {
  const lower = role.toLowerCase();
  if (lower.includes('supervisor')) return 'Supervisor';
  if (lower.includes('counter captain')) return 'Counter Captain';
  if (lower.includes('captain')) return 'Captain';
  return 'Staff';
}

interface AppContextValue {
  hasAgreedRules: boolean;
  isAuthenticated: boolean;
  activePortal: PortalRole;
  authStep: AuthStep;
  setAuthStep: (step: AuthStep) => void;
  route: AppRoute;
  navigateTo: (route: AppRoute, eventId?: string) => void;
  adminRoute: AdminRoute;
  navigateAdmin: (route: AdminRoute, eventId?: string) => void;
  switchPortal: (portal: PortalRole) => void;
  selectedEventId: string;
  setSelectedEventId: (eventId: string) => void;
  selectedEvent: EventItem;
  profile: SupervisorProfile;
  events: EventItem[];
  staff: StaffMember[];
  teams: Team[];
  reports: ReportRequest[];
  notifications: NotificationItem[];
  earnings: EarningEvent[];
  balanceRequested: boolean;
  pendingRegistration: PendingRegistration | null;
  toasts: ToastMessage[];
  showToast: (title: string, subtitle?: string, tone?: 'success' | 'neutral' | 'error') => void;
  dismissToast: (id: string) => void;

  // Admin state exposure
  adminProfile: AdminProfile;
  adminSessions: AdminSession[];
  globalSettings: GlobalSettings;
  positionRates: PositionRate[];
  otherExpenses: OtherExpenseConfig;
  fineChart: FineChartEntry[];
  managedUsers: ManagedUser[];
  adminEventMeta: AdminEventMeta[];
  tempCredentials: TempCredential[];
  corrections: AttendanceCorrection[];
  payrolls: PayrollRecord[];
  invoices: InvoiceRecord[];
  auditLogs: AuditLogEntry[];
  adminNotifications: AdminNotificationItem[];

  // Auth Actions
  agreeToRules: () => void;
  login: (identifier: string, password: string, portalHint?: PortalRole) => { ok: boolean; error?: string };
  requestAdminPasswordResetOtp: (identifier: string) => { ok: boolean; otp?: string; error?: string };
  resetAdminPasswordWithOtp: (identifier: string, otp: string, expectedOtp: string, newPassword: string) => { ok: boolean; error?: string };
  startRegistrationStep1: (data: PendingRegistration) => void;
  completeRegistrationStep2: (details: {
    bloodGroup: string;
    dob: string;
    emergencyContactPhone: string;
    emergencyContactName?: string;
    qualification: string;
    experience: string;
  }) => void;
  logout: () => void;
  updateProfile: (patch: Partial<SupervisorProfile>) => void;
  changePassword: (currentPassword: string, newPassword: string) => { ok: boolean; error?: string };

  // Staff & Team Actions (Supervisor)
  createTeam: (eventId: string, name: string, captainId: string, memberIds: string[]) => Team;
  moveStaff: (staffId: string, targetTeamId: string) => void;
  assignStaffToTeam: (staffId: string, targetTeamId: string) => void;
  toggleStaffOnSite: (staffId: string) => void;

  // Monitor Actions (Supervisor)
  setStaffAttendance: (staffId: string, status: AttendanceStatus) => void;
  markAllPresent: (eventId: string) => void;
  saveAttendance: (eventId: string) => void;
  updateStaffFine: (staffId: string, amount: number, reason?: string) => void;

  // Expense Actions (Supervisor)
  calculateStaffExpense: (staffId: string) => void;
  calculateAllExpenses: (eventId: string) => void;
  updateStaffExpense: (staffId: string, expense: StaffExpense) => void;
  saveEventExpenses: (eventId: string) => void;

  // Report Actions (Supervisor)
  submitShortage: (payload: { eventId: string; countNeeded: number; roleType: string; notes: string }) => ReportRequest;
  submitEscalation: (payload: {
    eventId: string;
    issueCategory: string;
    sendTo: 'Captain' | 'Admin';
    description: string;
  }) => ReportRequest;
  submitCancellation: (payload: { eventId: string; reason: string }) => ReportRequest;

  // Notifications & Earnings (Supervisor)
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  requestBalance: () => void;
  resetDemoData: () => void;

  // Admin Actions
  updateAdminProfile: (patch: Partial<AdminProfile>) => void;
  changeAdminPassword: (currentPassword: string, newPassword: string) => { ok: boolean; error?: string };
  endOtherAdminSessions: () => void;
  updateGlobalSetting: (key: keyof GlobalSettings, value: boolean) => void;
  updatePositionRate: (position: StaffPosition, billingRate: number, effectiveDate: string) => void;
  updateOtherExpenses: (config: OtherExpenseConfig) => void;
  addFineChartEntry: (entry: { title: string; amount: number; description: string }) => void;
  updateFineChartEntry: (id: string, patch: Partial<FineChartEntry>) => void;
  toggleFineChartActive: (id: string) => void;

  // Admin Users
  approveJoinRequest: (userId: string) => void;
  rejectJoinRequest: (userId: string) => void;
  addManagedUser: (payload: {
    name: string;
    role: StaffPosition;
    phone: string;
    email: string;
    address: string;
  }) => void;
  setManagedUserStatus: (userId: string, status: UserAccountStatus) => void;
  runInactivitySweep: () => number;

  // Admin Events
  createAdminEvent: (payload: {
    title: string;
    eventTeamName: string;
    placeName: string;
    mapsUrl: string;
    roundTripKm: number;
    isLongDistance: boolean;
    isoDate: string;
    timeLabel: string;
    callTime: string;
    guestCount: number;
    eventModel: string;
    staffRequired: number;
    counterCaptainRequired: number;
    supervisorRequired: number;
    reservedCaptainRequired: number;
    clientName: string;
    clientState: 'Kerala' | 'Outside Kerala';
    hasFoodPackage: boolean;
    foodItems: InvoiceFoodItem[];
  }) => EventItem;
  updateAdminEvent: (
    eventId: string,
    patch: {
      title?: string;
      eventTeamName?: string;
      placeName?: string;
      mapsUrl?: string;
      roundTripKm?: number;
      isLongDistance?: boolean;
      guestCount?: number;
      eventModel?: string;
      staffRequired?: number;
      counterCaptainRequired?: number;
      supervisorRequired?: number;
      reservedCaptainRequired?: number;
    }
  ) => void;
  closeAdminEvent: (eventId: string) => void;
  cancelAdminEvent: (eventId: string) => void;
  simulateSeatJoin: (eventId: string, position: 'staff' | 'counterCaptain' | 'supervisor' | 'reservedCaptain') => { ok: boolean; error?: string };
  recordClientPayment: (eventId: string, payment: Omit<ClientPaymentRecord, 'id'>) => void;

  // Admin Cancellations & Shortages
  decideCancellationRequest: (requestId: string, decision: 'Approved' | 'Rejected', note?: string) => void;
  simulateSupervisorEscalation: (requestId: string) => void;
  approveShortageRequest: (requestId: string, approvedCount: number) => void;
  rejectShortageRequest: (requestId: string, reason?: string) => void;
  assignOutsidePersonToTempId: (
    tempCredId: string,
    person: { name: string; phone: string; idProof: string; photo?: string }
  ) => { ok: boolean; error?: string };

  // Admin Corrections
  applyAttendanceCorrection: (payload: {
    eventId: string;
    staffId: string;
    newStatus: AttendanceStatus;
    reason: string;
  }) => void;

  // Admin Payroll
  generatePayrollDraft: (eventId: string) => PayrollRecord;
  finalizePayroll: (payrollId: string) => void;
  addPayrollAdjustment: (payrollId: string, payload: { staffName: string; amount: number; reason: string }) => void;
  markPayrollPaid: (payrollId: string) => void;

  // Admin Invoice
  saveOrCreateInvoice: (payload: {
    eventId: string;
    clientName: string;
    clientState: 'Kerala' | 'Outside Kerala';
    includeFood: boolean;
    foodItems: InvoiceFoodItem[];
    customItems: InvoiceCustomItem[];
  }) => InvoiceRecord;
  markInvoiceExported: (invoiceId: string) => void;

  // Admin Notifications & Month End
  markAdminNotificationRead: (id: string) => void;
  markAllAdminNotificationsRead: () => void;
  triggerMonthEndReportNotification: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [authStep, setAuthStep] = useState<AuthStep>(() =>
    loadInitialState().hasAgreedRules ? 'login' : 'rules'
  );
  const [route, setRoute] = useState<AppRoute>('dashboard');
  const [adminRoute, setAdminRoute] = useState<AdminRoute>('admin-dashboard');
  const [pendingRegistration, setPendingRegistration] = useState<PendingRegistration | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const showToast = (
    title: string,
    subtitle?: string,
    tone: 'success' | 'neutral' | 'error' = 'success'
  ) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, title, subtitle, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const makeAuditEntry = (
    category: AuditCategory,
    action: string,
    target: string,
    beforeValue: string,
    afterValue: string,
    reason?: string,
    actor?: string
  ): AuditLogEntry => ({
    id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    category,
    action,
    target,
    beforeValue,
    afterValue,
    reason,
    actor: actor || `${state.adminProfile.name} (Admin)`,
    timestamp: formatNow(),
  });

  const navigateTo = (nextRoute: AppRoute, eventId?: string) => {
    if (eventId) {
      setState((prev) => ({ ...prev, selectedEventId: eventId }));
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateAdmin = (nextRoute: AdminRoute, eventId?: string) => {
    if (eventId) {
      setState((prev) => ({ ...prev, selectedEventId: eventId }));
    }
    setAdminRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const switchPortal = (portal: PortalRole) => {
    setState((prev) => ({ ...prev, activePortal: portal }));
    if (portal === 'admin') {
      setAdminRoute('admin-dashboard');
      showToast('Switched to Admin Panel', 'Global EMS controls active.');
    } else {
      setRoute('dashboard');
      showToast('Switched to Supervisor Portal', 'Field operations view active.');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const setSelectedEventId = (eventId: string) => {
    setState((prev) => ({ ...prev, selectedEventId: eventId }));
  };

  const selectedEvent =
    state.events.find((e) => e.id === state.selectedEventId) || state.events[0];

  const agreeToRules = () => {
    setState((prev) => ({ ...prev, hasAgreedRules: true }));
    setAuthStep('login');
  };

  const login = (identifier: string, password: string, portalHint?: PortalRole) => {
    const normalized = identifier.trim().toLowerCase();
    const cleanedPhone = identifier.replace(/\s+/g, '');
    const adm = state.adminProfile;
    const admPhone = adm.phone.replace(/\s+/g, '');

    const matchesAdminIdentifier =
      normalized === adm.email.toLowerCase() ||
      normalized === adm.username.toLowerCase() ||
      (cleanedPhone.length >= 6 && cleanedPhone === admPhone);

    if (portalHint === 'admin' || matchesAdminIdentifier) {
      if (matchesAdminIdentifier && password === adm.password) {
        setState((prev) => ({
          ...prev,
          isAuthenticated: true,
          hasAgreedRules: true,
          activePortal: 'admin',
        }));
        setAdminRoute('admin-dashboard');
        return { ok: true };
      }
      if (portalHint === 'admin') {
        return { ok: false, error: 'Invalid admin email/username/phone or password.' };
      }
    }

    const matchesUser =
      normalized === state.profile.email.toLowerCase() && password === state.profile.password;
    const matchesDemoFallback =
      (normalized === 'maya.patel@rosterly.co' || normalized === 'alex.morgan@company.com') &&
      password.length >= 6;

    if (!matchesUser && !matchesDemoFallback) {
      return { ok: false, error: 'Invalid email or password' };
    }
    setState((prev) => ({
      ...prev,
      isAuthenticated: true,
      hasAgreedRules: true,
      activePortal: 'supervisor',
    }));
    setRoute('dashboard');
    return { ok: true };
  };

  const requestAdminPasswordResetOtp = (identifier: string) => {
    const normalized = identifier.trim().toLowerCase();
    const cleanedPhone = identifier.replace(/\s+/g, '');
    const adm = state.adminProfile;
    const matches =
      normalized === adm.email.toLowerCase() ||
      normalized === adm.username.toLowerCase() ||
      (cleanedPhone.length >= 6 && cleanedPhone === adm.phone.replace(/\s+/g, ''));
    if (!matches) {
      return { ok: false, error: 'No Admin account matches that email, username, or phone.' };
    }
    const otp = String(Math.floor(100000 + Math.random() * 900000));
    showToast('Reset OTP sent', `Your one-time verification code is ${otp}`, 'neutral');
    return { ok: true, otp };
  };

  const resetAdminPasswordWithOtp = (
    identifier: string,
    otp: string,
    expectedOtp: string,
    newPassword: string
  ) => {
    if (!otp.trim() || otp.trim() !== expectedOtp) {
      return { ok: false, error: 'Incorrect OTP code.' };
    }
    if (newPassword.length < 8 || !/[A-Z]/.test(newPassword) || !/[0-9]/.test(newPassword)) {
      return {
        ok: false,
        error: 'Password needs 8+ characters, 1 uppercase letter, and 1 number.',
      };
    }
    setState((prev) => ({
      ...prev,
      adminProfile: { ...prev.adminProfile, password: newPassword },
      adminSessions: prev.adminSessions.filter((s) => s.isCurrent),
      auditLogs: [
        makeAuditEntry(
          'Security',
          'Admin Password Reset via OTP',
          identifier,
          'Active sessions: all',
          'Password updated · other sessions ended'
        ),
        ...prev.auditLogs,
      ],
    }));
    showToast('Password reset complete', 'Other active sessions have been signed out.');
    return { ok: true };
  };

  const startRegistrationStep1 = (data: PendingRegistration) => {
    setPendingRegistration(data);
    setAuthStep('personal-details');
  };

  const completeRegistrationStep2 = (details: {
    bloodGroup: string;
    dob: string;
    emergencyContactPhone: string;
    emergencyContactName?: string;
    qualification: string;
    experience: string;
  }) => {
    if (!pendingRegistration) return;
    const newUserReq: ManagedUser = {
      id: `usr-req-${Date.now()}`,
      code: `REQ-${Math.floor(3100 + Math.random() * 800)}`,
      name: pendingRegistration.name,
      role: 'Staff',
      phone: pendingRegistration.phone,
      email: pendingRegistration.email,
      address: pendingRegistration.address || 'Kochi, Kerala',
      idProofName: pendingRegistration.idProofName || 'Staff_ID_Document.pdf',
      photoUrl: pendingRegistration.avatarUrl,
      status: 'Pending',
      rulesAgreed: true,
      joinedDate: new Date().toISOString().slice(0, 10),
      lastWorkedDate: '—',
      inactiveDays: 0,
      history: [],
    };
    const newAdminNotif: AdminNotificationItem = {
      id: `adm-not-${Date.now()}`,
      category: 'New Staff Join Requests',
      title: `New staff join request: ${pendingRegistration.name}`,
      message: `Completed rules, details form, and uploaded ${newUserReq.idProofName}. Ready for Admin approval.`,
      timeAgo: 'Just now',
      read: false,
      targetRoute: 'admin-users',
    };

    setState((prev) => ({
      ...prev,
      hasAgreedRules: true,
      isAuthenticated: true,
      activePortal: 'supervisor',
      managedUsers: [newUserReq, ...prev.managedUsers],
      adminNotifications: [newAdminNotif, ...prev.adminNotifications],
      profile: {
        ...prev.profile,
        name: pendingRegistration.name || prev.profile.name,
        phone: pendingRegistration.phone || prev.profile.phone,
        address: pendingRegistration.address || prev.profile.address,
        email: pendingRegistration.email || prev.profile.email,
        password: pendingRegistration.password || prev.profile.password,
        idProofName: pendingRegistration.idProofName || prev.profile.idProofName,
        avatarUrl: pendingRegistration.avatarUrl || prev.profile.avatarUrl,
        bloodGroup: details.bloodGroup || prev.profile.bloodGroup,
        dob: details.dob || prev.profile.dob,
        emergencyContactPhone: details.emergencyContactPhone || prev.profile.emergencyContactPhone,
        emergencyContactName: details.emergencyContactName || prev.profile.emergencyContactName,
        qualification: details.qualification || prev.profile.qualification,
        experience: details.experience || prev.profile.experience,
      },
    }));
    setPendingRegistration(null);
    setRoute('dashboard');
    showToast('Account created', 'Welcome to Crewvo Supervisor.');
  };

  const logout = () => {
    setState((prev) => ({ ...prev, isAuthenticated: false }));
    setAuthStep('login');
  };

  const updateProfile = (patch: Partial<SupervisorProfile>) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
    }));
    showToast('Profile saved', 'Your details are up to date.');
  };

  const changePassword = (currentPassword: string, newPassword: string) => {
    if (currentPassword !== state.profile.password) {
      return { ok: false, error: 'Current password is incorrect.' };
    }
    if (newPassword.length < 8 || !/[A-Z]/.test(newPassword) || !/[0-9]/.test(newPassword)) {
      return {
        ok: false,
        error: 'Password needs 8+ characters, 1 uppercase letter, and 1 number.',
      };
    }
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, password: newPassword },
    }));
    showToast('Password updated', 'Other active sessions have been signed out.');
    return { ok: true };
  };

  const createTeam = (eventId: string, name: string, captainId: string, memberIds: string[]) => {
    const evt = state.events.find((e) => e.id === eventId);
    const uniqueMemberIds = Array.from(new Set([captainId, ...memberIds]));
    const newTeam: Team = {
      id: `tm-${Date.now()}`,
      eventId,
      name: name.trim(),
      locationLabel: `${evt?.venue.split(',')[0] || 'Event Site'} · ${name.trim()}`,
      captainId,
      memberIds: uniqueMemberIds,
    };

    setState((prev) => {
      const cleanedTeams = prev.teams.map((t) =>
        t.eventId === eventId
          ? { ...t, memberIds: t.memberIds.filter((id) => !uniqueMemberIds.includes(id)) }
          : t
      );
      const updatedStaff = prev.staff.map((member) => {
        if (uniqueMemberIds.includes(member.id)) {
          return {
            ...member,
            teamId: newTeam.id,
            counterZone: newTeam.name,
          };
        }
        return member;
      });
      return {
        ...prev,
        teams: [...cleanedTeams, newTeam],
        staff: updatedStaff,
      };
    });

    const captain = state.staff.find((s) => s.id === captainId);
    showToast(
      'Team created successfully',
      `${newTeam.name} · ${captain?.name || 'Captain'} & ${Math.max(0, uniqueMemberIds.length - 1)} staff assigned`
    );
    return newTeam;
  };

  const moveStaff = (staffId: string, targetTeamId: string) => {
    const member = state.staff.find((s) => s.id === staffId);
    const targetTeam = state.teams.find((t) => t.id === targetTeamId);
    if (!member || !targetTeam) return;

    setState((prev) => ({
      ...prev,
      teams: prev.teams.map((team) => {
        const filtered = team.memberIds.filter((id) => id !== staffId);
        if (team.id === targetTeamId) {
          return { ...team, memberIds: [...filtered, staffId] };
        }
        return { ...team, memberIds: filtered };
      }),
      staff: prev.staff.map((s) =>
        s.id === staffId ? { ...s, teamId: targetTeamId, counterZone: targetTeam.name } : s
      ),
    }));

    showToast('Staff moved successfully', `${member.name} moved to ${targetTeam.name}.`);
  };

  const assignStaffToTeam = (staffId: string, targetTeamId: string) => {
    moveStaff(staffId, targetTeamId);
  };

  const toggleStaffOnSite = (staffId: string) => {
    setState((prev) => ({
      ...prev,
      staff: prev.staff.map((s) => (s.id === staffId ? { ...s, onSite: !s.onSite } : s)),
    }));
  };

  const setStaffAttendance = (staffId: string, status: AttendanceStatus) => {
    if (!state.globalSettings.supervisorAttendanceEnabled) {
      showToast('Attendance locked by Admin', 'Supervisor attendance is disabled in Settings.', 'error');
      return;
    }
    setState((prev) => ({
      ...prev,
      staff: prev.staff.map((s) => (s.id === staffId ? { ...s, attendance: status } : s)),
    }));
  };

  const markAllPresent = (eventId: string) => {
    if (!state.globalSettings.supervisorAttendanceEnabled) {
      showToast('Attendance locked by Admin', 'Supervisor attendance is disabled in Settings.', 'error');
      return;
    }
    setState((prev) => ({
      ...prev,
      staff: prev.staff.map((s) =>
        s.eventId === eventId ? { ...s, attendance: 'Present' } : s
      ),
    }));
  };

  const saveAttendance = (eventId: string) => {
    if (!state.globalSettings.supervisorAttendanceEnabled) {
      showToast('Attendance locked by Admin', 'Supervisor attendance is disabled in Settings.', 'error');
      return;
    }
    const evt = state.events.find((e) => e.id === eventId);
    showToast('Attendance saved', evt ? `${evt.title} attendance records updated.` : undefined);
  };

  const updateStaffFine = (staffId: string, amount: number, reason?: string) => {
    if (!state.globalSettings.supervisorFinesEnabled) {
      showToast('Fines disabled by Admin', 'Supervisor fines are turned off in Admin Settings.', 'error');
      return;
    }
    const member = state.staff.find((s) => s.id === staffId);
    const cleanAmount = Math.max(0, Number(amount) || 0);
    const cleanReason = reason?.trim() || undefined;
    setState((prev) => ({
      ...prev,
      staff: prev.staff.map((s) =>
        s.id === staffId
          ? {
              ...s,
              fineAmount: cleanAmount,
              fineReason: cleanAmount > 0 ? cleanReason : undefined,
              expense: {
                ...s.expense,
                fine: cleanAmount,
              },
            }
          : s
      ),
      auditLogs: member
        ? [
            makeAuditEntry(
              'Fines',
              cleanAmount > 0 ? 'Supervisor Applied Fine' : 'Supervisor Cleared Fine',
              member.name,
              `₹${member.fineAmount}`,
              `₹${cleanAmount}`,
              cleanReason,
              `${state.profile.name} (Supervisor)`
            ),
            ...prev.auditLogs,
          ]
        : prev.auditLogs,
    }));
    showToast(
      cleanAmount > 0 ? 'Fine saved' : 'Fine cleared',
      member
        ? `${member.name}: ${cleanAmount.toFixed(2)}${cleanReason && cleanAmount > 0 ? ` · ${cleanReason}` : ''}`
        : undefined
    );
  };

  const calculateStaffExpense = (staffId: string) => {
    setState((prev) => ({
      ...prev,
      staff: prev.staff.map((s) =>
        s.id === staffId
          ? {
              ...s,
              expense: {
                ...s.expense,
                calculated: true,
              },
            }
          : s
      ),
    }));
  };

  const calculateAllExpenses = (eventId: string) => {
    setState((prev) => ({
      ...prev,
      staff: prev.staff.map((s) =>
        s.eventId === eventId
          ? {
              ...s,
              expense: {
                ...s.expense,
                calculated: true,
              },
            }
          : s
      ),
    }));
    showToast('Expenses calculated', 'Long fare, TE, deductions, and fines computed.');
  };

  const updateStaffExpense = (staffId: string, expense: StaffExpense) => {
    const member = state.staff.find((s) => s.id === staffId);
    setState((prev) => ({
      ...prev,
      staff: prev.staff.map((s) =>
        s.id === staffId
          ? { ...s, fineAmount: expense.fine, expense: { ...expense, calculated: true } }
          : s
      ),
    }));
    showToast(
      'Expense updated',
      member ? `${member.name}'s breakdown is reflected in the staff list.` : undefined
    );
  };

  const saveEventExpenses = (eventId: string) => {
    const evt = state.events.find((e) => e.id === eventId);
    showToast('Expenses saved', evt ? `${evt.title} payouts locked for review.` : undefined);
  };

  const submitShortage = (payload: {
    eventId: string;
    countNeeded: number;
    roleType: string;
    notes: string;
  }) => {
    const evt = state.events.find((e) => e.id === payload.eventId) || state.events[0];
    const code = `SR-${Math.floor(2046 + Math.random() * 900)}`;
    const req: ReportRequest = {
      id: `req-${Date.now()}`,
      code,
      type: 'Shortage',
      eventId: evt.id,
      eventTitle: evt.title,
      eventDate: evt.dateLabel,
      createdAt: 'Just now',
      status: 'Pending',
      summary: `${payload.countNeeded} ${payload.roleType} staff`,
      details: payload.notes || `${payload.countNeeded} additional ${payload.roleType} staff requested.`,
      countNeeded: payload.countNeeded,
      roleType: payload.roleType,
      requesterName: state.profile.name,
      requesterRole: 'Supervisor',
    };

    const notif: NotificationItem = {
      id: `not-${Date.now()}`,
      category: 'Shortage Approvals',
      title: 'Shortage request submitted',
      message: `${code}: ${payload.countNeeded} ${payload.roleType} requested for ${evt.title}.`,
      timeAgo: 'Just now',
      read: false,
      eventId: evt.id,
      targetRoute: 'reports',
    };

    const adminNotif: AdminNotificationItem = {
      id: `adm-not-${Date.now()}`,
      category: 'Shortage Requests',
      title: `Shortage request ${code}: ${evt.title}`,
      message: `${state.profile.name} requested ${payload.countNeeded} ${payload.roleType} temporary IDs.`,
      timeAgo: 'Just now',
      read: false,
      targetRoute: 'admin-shortage',
      eventId: evt.id,
    };

    setState((prev) => ({
      ...prev,
      reports: [req, ...prev.reports],
      notifications: [notif, ...prev.notifications],
      adminNotifications: [adminNotif, ...prev.adminNotifications],
    }));

    return req;
  };

  const submitEscalation = (payload: {
    eventId: string;
    issueCategory: string;
    sendTo: 'Captain' | 'Admin';
    description: string;
  }) => {
    const evt = state.events.find((e) => e.id === payload.eventId) || state.events[0];
    const code = `ES-${Math.floor(3050 + Math.random() * 900)}`;
    const req: ReportRequest = {
      id: `req-${Date.now()}`,
      code,
      type: 'Escalation',
      eventId: evt.id,
      eventTitle: evt.title,
      eventDate: evt.dateLabel,
      createdAt: 'Just now',
      status: 'In Review',
      summary: `${payload.issueCategory} · Sent to ${payload.sendTo}`,
      details: payload.description,
      issueCategory: payload.issueCategory,
      sendTo: payload.sendTo,
      requesterName: state.profile.name,
      requesterRole: 'Supervisor',
    };

    setState((prev) => ({
      ...prev,
      reports: [req, ...prev.reports],
    }));

    showToast('Escalation sent successfully', `Sent to ${payload.sendTo} · ${code}`);
    return req;
  };

  const submitCancellation = (payload: { eventId: string; reason: string }) => {
    const evt = state.events.find((e) => e.id === payload.eventId) || state.events[0];
    const code = `CR-${Math.floor(1045 + Math.random() * 900)}`;
    const req: ReportRequest = {
      id: `req-${Date.now()}`,
      code,
      type: 'Cancellation',
      eventId: evt.id,
      eventTitle: evt.title,
      eventDate: evt.dateLabel,
      createdAt: 'Just now',
      status: 'Pending',
      summary: payload.reason,
      details: payload.reason,
      requesterName: state.profile.name,
      requesterRole: 'Supervisor',
      escalatedToAdmin: false,
    };

    const notif: NotificationItem = {
      id: `not-${Date.now()}`,
      category: 'Cancellation Decisions',
      title: 'Cancellation request received',
      message: `${code} for ${evt.title} is awaiting Operations Admin approval.`,
      timeAgo: 'Just now',
      read: false,
      eventId: evt.id,
      targetRoute: 'reports',
    };

    const adminNotif: AdminNotificationItem = {
      id: `adm-not-${Date.now()}`,
      category: 'Supervisor Cancellation Requests',
      title: `Supervisor cancellation: ${code}`,
      message: `${state.profile.name} requested cancellation for ${evt.title}.`,
      timeAgo: 'Just now',
      read: false,
      targetRoute: 'admin-cancellations',
      eventId: evt.id,
    };

    setState((prev) => ({
      ...prev,
      reports: [req, ...prev.reports],
      notifications: [notif, ...prev.notifications],
      adminNotifications: [adminNotif, ...prev.adminNotifications],
    }));

    return req;
  };

  const markNotificationRead = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  };

  const markAllNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
    showToast('All caught up', 'All notifications marked as read.');
  };

  const requestBalance = () => {
    setState((prev) => ({
      ...prev,
      balanceRequested: true,
      notifications: [
        {
          id: `not-${Date.now()}`,
          category: 'Event Changes',
          title: 'Balance payout requested',
          message: 'Your request for the pending 850 balance has been sent to payroll.',
          timeAgo: 'Just now',
          read: false,
          targetRoute: 'earnings',
        },
        ...prev.notifications,
      ],
    }));
    showToast('Balance request sent', 'Payroll has received your payout request.');
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem('rosterly_supervisor_portal_v1');
    setState(defaultPersistedState);
    setAuthStep('rules');
    setRoute('dashboard');
    setAdminRoute('admin-dashboard');
  };

  /* ========================================================================
     ADMIN ACTIONS
     ======================================================================== */

  const updateAdminProfile = (patch: Partial<AdminProfile>) => {
    setState((prev) => ({
      ...prev,
      adminProfile: { ...prev.adminProfile, ...patch },
    }));
    showToast('Admin profile saved', 'Your account details are updated.');
  };

  const changeAdminPassword = (currentPassword: string, newPassword: string) => {
    if (currentPassword !== state.adminProfile.password) {
      return { ok: false, error: 'Current password is incorrect.' };
    }
    if (newPassword.length < 8 || !/[A-Z]/.test(newPassword) || !/[0-9]/.test(newPassword)) {
      return {
        ok: false,
        error: 'Password needs 8+ characters, 1 uppercase letter, and 1 number.',
      };
    }
    setState((prev) => ({
      ...prev,
      adminProfile: { ...prev.adminProfile, password: newPassword },
      adminSessions: prev.adminSessions.filter((s) => s.isCurrent),
      auditLogs: [
        makeAuditEntry(
          'Security',
          'Changed Admin Password',
          prev.adminProfile.email,
          'Other sessions active',
          'Password updated · other sessions ended'
        ),
        ...prev.auditLogs,
      ],
    }));
    showToast('Password updated', 'All other active Admin sessions have been terminated.');
    return { ok: true };
  };

  const endOtherAdminSessions = () => {
    setState((prev) => ({
      ...prev,
      adminSessions: prev.adminSessions.filter((s) => s.isCurrent),
      auditLogs: [
        makeAuditEntry('Security', 'Ended Other Admin Sessions', 'Admin Account', 'Multiple', 'Current session only'),
        ...prev.auditLogs,
      ],
    }));
    showToast('Sessions cleared', 'Only this current session remains active.');
  };

  const updateGlobalSetting = (key: keyof GlobalSettings, value: boolean) => {
    const labels: Record<keyof GlobalSettings, string> = {
      supervisorAttendanceEnabled: 'Supervisor Attendance',
      supervisorFinesEnabled: 'Supervisor Fines',
      captainPerformanceEnabled: 'Captain Performance Score (1–5)',
    };
    const prevVal = state.globalSettings[key];
    setState((prev) => ({
      ...prev,
      globalSettings: { ...prev.globalSettings, [key]: value },
      auditLogs: [
        makeAuditEntry(
          'Settings',
          `Toggled ${labels[key]}`,
          labels[key],
          prevVal ? 'ON' : 'OFF',
          value ? 'ON' : 'OFF'
        ),
        ...prev.auditLogs,
      ],
    }));
    showToast(`${labels[key]} ${value ? 'enabled' : 'disabled'}`, 'Applied across all portals.');
  };

  const updatePositionRate = (position: StaffPosition, billingRate: number, effectiveDate: string) => {
    const cleanBilling = Math.max(50, Math.round(Number(billingRate) || 50));
    const cleanWage = Math.max(0, cleanBilling - 50);
    const existing = state.positionRates.find((r) => r.position === position);

    setState((prev) => ({
      ...prev,
      positionRates: prev.positionRates.map((r) =>
        r.position === position
          ? { ...r, billingRate: cleanBilling, wageRate: cleanWage, effectiveDate }
          : r
      ),
      auditLogs: [
        makeAuditEntry(
          'Rates',
          'Updated Position Billing & Wage',
          position,
          existing ? `Billing ₹${existing.billingRate} / Wage ₹${existing.wageRate}` : '—',
          `Billing ₹${cleanBilling} / Wage ₹${cleanWage} (Eff: ${effectiveDate})`
        ),
        ...prev.auditLogs,
      ],
    }));
    showToast(
      `${position} rate updated`,
      `Billing ₹${cleanBilling} · Wage ₹${cleanWage} (Billing − ₹50)`
    );
  };

  const updateOtherExpenses = (config: OtherExpenseConfig) => {
    const cleanRate = Math.max(0, Number(config.travelRatePerKm) || 0);
    const cleanLongFare = Math.max(0, Number(config.longFareAmount) || 0);
    setState((prev) => ({
      ...prev,
      otherExpenses: { travelRatePerKm: cleanRate, longFareAmount: cleanLongFare },
      auditLogs: [
        makeAuditEntry(
          'Rates',
          'Updated Other Expense Rules',
          'Travel Expense & Long Fare',
          `₹${prev.otherExpenses.travelRatePerKm}/km · Long Fare ₹${prev.otherExpenses.longFareAmount}`,
          `₹${cleanRate}/km · Long Fare ₹${cleanLongFare}`
        ),
        ...prev.auditLogs,
      ],
    }));
    showToast('Other expenses updated', `TE ₹${cleanRate}/km · Long Fare ₹${cleanLongFare}`);
  };

  const addFineChartEntry = (entry: { title: string; amount: number; description: string }) => {
    const newEntry: FineChartEntry = {
      id: `fc-${Date.now()}`,
      title: entry.title.trim(),
      amount: Math.max(0, Number(entry.amount) || 0),
      description: entry.description.trim(),
      active: true,
    };
    setState((prev) => ({
      ...prev,
      fineChart: [newEntry, ...prev.fineChart],
      auditLogs: [
        makeAuditEntry('Fines', 'Added Fine Chart Entry', newEntry.title, 'None', `₹${newEntry.amount} (Active)`),
        ...prev.auditLogs,
      ],
    }));
    showToast('Fine chart entry added', `${newEntry.title} · ₹${newEntry.amount}`);
  };

  const updateFineChartEntry = (id: string, patch: Partial<FineChartEntry>) => {
    const existing = state.fineChart.find((f) => f.id === id);
    if (!existing) return;
    setState((prev) => ({
      ...prev,
      fineChart: prev.fineChart.map((f) => (f.id === id ? { ...f, ...patch } : f)),
      auditLogs: [
        makeAuditEntry(
          'Fines',
          'Edited Fine Chart Entry',
          existing.title,
          `${existing.title} · ₹${existing.amount}`,
          `${patch.title ?? existing.title} · ₹${patch.amount ?? existing.amount}`
        ),
        ...prev.auditLogs,
      ],
    }));
    showToast('Fine chart updated');
  };

  const toggleFineChartActive = (id: string) => {
    const existing = state.fineChart.find((f) => f.id === id);
    if (!existing) return;
    const nextActive = !existing.active;
    setState((prev) => ({
      ...prev,
      fineChart: prev.fineChart.map((f) => (f.id === id ? { ...f, active: nextActive } : f)),
      auditLogs: [
        makeAuditEntry(
          'Fines',
          nextActive ? 'Enabled Fine Chart Entry' : 'Disabled Fine Chart Entry',
          existing.title,
          existing.active ? 'Active' : 'Disabled',
          nextActive ? 'Active' : 'Disabled'
        ),
        ...prev.auditLogs,
      ],
    }));
    showToast(`${existing.title} ${nextActive ? 'enabled' : 'disabled'}`);
  };

  const approveJoinRequest = (userId: string) => {
    const user = state.managedUsers.find((u) => u.id === userId);
    if (!user) return;
    setState((prev) => ({
      ...prev,
      managedUsers: prev.managedUsers.map((u) =>
        u.id === userId ? { ...u, status: 'Active', inactiveDays: 0 } : u
      ),
      auditLogs: [
        makeAuditEntry('Users', 'Approved Staff Join Request', user.name, 'Pending', 'Active'),
        ...prev.auditLogs,
      ],
    }));
    showToast('Join request approved', `${user.name} is now Active and notified.`);
  };

  const rejectJoinRequest = (userId: string) => {
    const user = state.managedUsers.find((u) => u.id === userId);
    if (!user) return;
    setState((prev) => ({
      ...prev,
      managedUsers: prev.managedUsers.map((u) =>
        u.id === userId ? { ...u, status: 'Terminated' } : u
      ),
      auditLogs: [
        makeAuditEntry('Users', 'Rejected Staff Join Request', user.name, 'Pending', 'Terminated'),
        ...prev.auditLogs,
      ],
    }));
    showToast('Join request rejected', `${user.name} has been notified.`, 'neutral');
  };

  const addManagedUser = (payload: {
    name: string;
    role: StaffPosition;
    phone: string;
    email: string;
    address: string;
  }) => {
    const prefix =
      payload.role === 'Supervisor'
        ? 'SUP'
        : payload.role === 'Captain'
        ? 'CPT'
        : payload.role === 'Counter Captain'
        ? 'CCP'
        : 'STF';
    const newUser: ManagedUser = {
      id: `usr-${Date.now()}`,
      code: `${prefix}-${Math.floor(1200 + Math.random() * 800)}`,
      name: payload.name.trim(),
      role: payload.role,
      phone: payload.phone.trim(),
      email: payload.email.trim(),
      address: payload.address.trim() || 'Kochi, Kerala',
      idProofName: 'Admin_Verified_ID.pdf',
      status: 'Active',
      rulesAgreed: true,
      joinedDate: new Date().toISOString().slice(0, 10),
      lastWorkedDate: new Date().toISOString().slice(0, 10),
      inactiveDays: 0,
      history: [],
    };
    setState((prev) => ({
      ...prev,
      managedUsers: [newUser, ...prev.managedUsers],
      auditLogs: [
        makeAuditEntry('Users', 'Added User Directly', newUser.name, 'None', `${newUser.role} · Active`),
        ...prev.auditLogs,
      ],
    }));
    showToast('User added', `${newUser.name} (${newUser.role}) is now Active.`);
  };

  const setManagedUserStatus = (userId: string, status: UserAccountStatus) => {
    const user = state.managedUsers.find((u) => u.id === userId);
    if (!user) return;
    setState((prev) => ({
      ...prev,
      managedUsers: prev.managedUsers.map((u) => (u.id === userId ? { ...u, status } : u)),
      auditLogs: [
        makeAuditEntry('Users', 'Changed User Status', user.name, user.status, status),
        ...prev.auditLogs,
      ],
    }));
    showToast('User status updated', `${user.name} set to ${status}. History preserved.`);
  };

  const runInactivitySweep = () => {
    let flaggedCount = 0;
    const updated = state.managedUsers.map((u) => {
      if (u.status === 'Active' && u.inactiveDays >= 30) {
        flaggedCount += 1;
        return { ...u, status: 'Inactive' as UserAccountStatus };
      }
      return u;
    });
    if (flaggedCount > 0) {
      setState((prev) => ({
        ...prev,
        managedUsers: updated,
        auditLogs: [
          makeAuditEntry('Users', '1-Month Inactivity Auto-Check', `${flaggedCount} users`, 'Active', 'Inactive'),
          ...prev.auditLogs,
        ],
      }));
      showToast('Inactivity check complete', `${flaggedCount} user(s) inactive ≥ 30 days marked Inactive.`);
    } else {
      showToast('No inactive accounts found', 'All active users worked within the last 30 days.', 'neutral');
    }
    return flaggedCount;
  };

  const createAdminEvent = (payload: {
    title: string;
    eventTeamName: string;
    placeName: string;
    mapsUrl: string;
    roundTripKm: number;
    isLongDistance: boolean;
    isoDate: string;
    timeLabel: string;
    callTime: string;
    guestCount: number;
    eventModel: string;
    staffRequired: number;
    counterCaptainRequired: number;
    supervisorRequired: number;
    reservedCaptainRequired: number;
    clientName: string;
    clientState: 'Kerala' | 'Outside Kerala';
    hasFoodPackage: boolean;
    foodItems: InvoiceFoodItem[];
  }): EventItem => {
    const dt = new Date(`${payload.isoDate}T00:00:00`);
    const validDate = isNaN(dt.getTime()) ? new Date() : dt;
    const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    const weekdays = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
    const monthShort = months[validDate.getMonth()];
    const dayNum = String(validDate.getDate()).padStart(2, '0');
    const weekdayShort = weekdays[validDate.getDay()];
    const dateLabel = validDate.toLocaleDateString('en-GB', {
      weekday: 'short',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    const todayIso = new Date().toISOString().slice(0, 10);
    const status: EventItem['status'] =
      payload.isoDate === todayIso ? 'Today' : payload.isoDate < todayIso ? 'Past' : 'Upcoming';

    const newId = `evt-${Date.now()}`;
    const newEvent: EventItem = {
      id: newId,
      title: payload.title.trim(),
      subtitle: `${payload.eventModel} event · ${payload.eventTeamName.trim()} (${payload.guestCount} guests)`,
      category: payload.eventModel,
      dateLabel,
      monthShort,
      dayNum,
      weekdayShort,
      timeLabel: payload.timeLabel,
      callTime: payload.callTime,
      venue: payload.placeName.trim(),
      entrance: `Maps: ${payload.mapsUrl.trim() || 'Location pin attached'}`,
      city: payload.clientState.toUpperCase(),
      status,
      assignmentStatus: status === 'Today' ? 'Active' : 'Assigned',
      info: `${payload.eventModel} event managed by ${payload.eventTeamName}. Expected guests: ${payload.guestCount}. Round-trip distance: ${payload.roundTripKm} km.`,
      imageUrl: '/src/assets/images/event_riverside_wedding_1794630074857.jpg',
    };

    const newMeta: AdminEventMeta = {
      eventId: newId,
      eventTeamName: payload.eventTeamName.trim(),
      isoDate: payload.isoDate,
      placeName: payload.placeName.trim(),
      mapsUrl: payload.mapsUrl.trim(),
      roundTripKm: Math.max(0, Number(payload.roundTripKm) || 0),
      isLongDistance: payload.isLongDistance,
      guestCount: Math.max(1, Number(payload.guestCount) || 100),
      eventModel: payload.eventModel,
      openStatus: 'OPEN',
      seats: {
        staff: { required: Math.max(0, payload.staffRequired), confirmed: 0 },
        counterCaptain: { required: Math.max(0, payload.counterCaptainRequired), confirmed: 0 },
        supervisor: { required: Math.max(0, payload.supervisorRequired), confirmed: 0 },
        reservedCaptain: { required: Math.max(0, payload.reservedCaptainRequired), confirmed: 0 },
      },
      clientName: payload.clientName.trim() || 'Client Event',
      clientState: payload.clientState,
      hasFoodPackage: payload.hasFoodPackage,
      foodItems: payload.foodItems,
      clientPayments: [],
    };

    setState((prev) => ({
      ...prev,
      events: [newEvent, ...prev.events],
      adminEventMeta: [newMeta, ...prev.adminEventMeta],
      selectedEventId: newId,
      auditLogs: [
        makeAuditEntry('Events', 'Created New OPEN Event', newEvent.title, 'None', `OPEN · ${newMeta.guestCount} guests`),
        ...prev.auditLogs,
      ],
    }));

    showToast('Event created & published as OPEN', 'Now visible to Staff and Captains.');
    return newEvent;
  };

  const updateAdminEvent = (
    eventId: string,
    patch: {
      title?: string;
      eventTeamName?: string;
      placeName?: string;
      mapsUrl?: string;
      roundTripKm?: number;
      isLongDistance?: boolean;
      guestCount?: number;
      eventModel?: string;
      staffRequired?: number;
      counterCaptainRequired?: number;
      supervisorRequired?: number;
      reservedCaptainRequired?: number;
    }
  ) => {
    const evt = state.events.find((e) => e.id === eventId);
    const meta = state.adminEventMeta.find((m) => m.eventId === eventId);
    if (!evt || !meta) return;

    setState((prev) => ({
      ...prev,
      events: prev.events.map((e) =>
        e.id === eventId
          ? {
              ...e,
              title: patch.title ?? e.title,
              venue: patch.placeName ?? e.venue,
              category: patch.eventModel ?? e.category,
            }
          : e
      ),
      adminEventMeta: prev.adminEventMeta.map((m) =>
        m.eventId === eventId
          ? {
              ...m,
              eventTeamName: patch.eventTeamName ?? m.eventTeamName,
              placeName: patch.placeName ?? m.placeName,
              mapsUrl: patch.mapsUrl ?? m.mapsUrl,
              roundTripKm: patch.roundTripKm ?? m.roundTripKm,
              isLongDistance: patch.isLongDistance ?? m.isLongDistance,
              guestCount: patch.guestCount ?? m.guestCount,
              eventModel: patch.eventModel ?? m.eventModel,
              seats: {
                staff: {
                  ...m.seats.staff,
                  required: patch.staffRequired ?? m.seats.staff.required,
                },
                counterCaptain: {
                  ...m.seats.counterCaptain,
                  required: patch.counterCaptainRequired ?? m.seats.counterCaptain.required,
                },
                supervisor: {
                  ...m.seats.supervisor,
                  required: patch.supervisorRequired ?? m.seats.supervisor.required,
                },
                reservedCaptain: {
                  ...m.seats.reservedCaptain,
                  required: patch.reservedCaptainRequired ?? m.seats.reservedCaptain.required,
                },
              },
            }
          : m
      ),
      auditLogs: [
        makeAuditEntry('Events', 'Updated Event Details / Capacity', evt.title, 'Previous config', 'Updated capacity & location'),
        ...prev.auditLogs,
      ],
    }));

    showToast('Event updated', `${patch.title ?? evt.title} saved.`);
  };

  const closeAdminEvent = (eventId: string) => {
    const evt = state.events.find((e) => e.id === eventId);
    const meta = state.adminEventMeta.find((m) => m.eventId === eventId);
    if (!evt || !meta) return;
    setState((prev) => ({
      ...prev,
      adminEventMeta: prev.adminEventMeta.map((m) =>
        m.eventId === eventId ? { ...m, openStatus: 'CLOSED' } : m
      ),
      auditLogs: [
        makeAuditEntry('Events', 'Closed Event Joins', evt.title, meta.openStatus, 'CLOSED'),
        ...prev.auditLogs,
      ],
    }));
    showToast('Event closed', 'New Staff and Captain joins are now stopped.');
  };

  const cancelAdminEvent = (eventId: string) => {
    const evt = state.events.find((e) => e.id === eventId);
    const meta = state.adminEventMeta.find((m) => m.eventId === eventId);
    if (!evt || !meta) return;
    setState((prev) => ({
      ...prev,
      events: prev.events.map((e) =>
        e.id === eventId ? { ...e, assignmentStatus: 'Completed', status: 'Past' } : e
      ),
      adminEventMeta: prev.adminEventMeta.map((m) =>
        m.eventId === eventId
          ? {
              ...m,
              openStatus: 'CANCELLED',
              seats: {
                staff: { ...m.seats.staff, confirmed: 0 },
                counterCaptain: { ...m.seats.counterCaptain, confirmed: 0 },
                supervisor: { ...m.seats.supervisor, confirmed: 0 },
                reservedCaptain: { ...m.seats.reservedCaptain, confirmed: 0 },
              },
            }
          : m
      ),
      notifications: [
        {
          id: `not-${Date.now()}`,
          category: 'Event Changes',
          title: `Event cancelled: ${evt.title}`,
          message: 'Operations Admin cancelled this event. All assignments have been removed.',
          timeAgo: 'Just now',
          read: false,
          eventId,
          targetRoute: 'events',
        },
        ...prev.notifications,
      ],
      auditLogs: [
        makeAuditEntry('Events', 'Cancelled Event', evt.title, meta.openStatus, 'CANCELLED (All assignments cleared)'),
        ...prev.auditLogs,
      ],
    }));
    showToast('Event cancelled', 'Assignments removed and everyone notified.', 'neutral');
  };

  const simulateSeatJoin = (
    eventId: string,
    position: 'staff' | 'counterCaptain' | 'supervisor' | 'reservedCaptain'
  ) => {
    const meta = state.adminEventMeta.find((m) => m.eventId === eventId);
    if (!meta) return { ok: false, error: 'Event metadata not found.' };
    if (meta.openStatus !== 'OPEN') {
      return { ok: false, error: `Event is ${meta.openStatus}. New joins are rejected.` };
    }
    const slot = meta.seats[position];
    if (slot.confirmed >= slot.required) {
      return { ok: false, error: 'All seats for this position are full. Full events reject new joins.' };
    }
    setState((prev) => ({
      ...prev,
      adminEventMeta: prev.adminEventMeta.map((m) =>
        m.eventId === eventId
          ? {
              ...m,
              seats: {
                ...m.seats,
                [position]: { ...m.seats[position], confirmed: m.seats[position].confirmed + 1 },
              },
            }
          : m
      ),
    }));
    showToast('Seat CONFIRMED', 'Live vacancy decreased by 1.');
    return { ok: true };
  };

  const recordClientPayment = (eventId: string, payment: Omit<ClientPaymentRecord, 'id'>) => {
    const evt = state.events.find((e) => e.id === eventId);
    const entry: ClientPaymentRecord = { ...payment, id: `cp-${Date.now()}` };
    setState((prev) => ({
      ...prev,
      adminEventMeta: prev.adminEventMeta.map((m) =>
        m.eventId === eventId ? { ...m, clientPayments: [entry, ...m.clientPayments] } : m
      ),
      auditLogs: [
        makeAuditEntry(
          'Payroll',
          'Recorded Client Payment',
          evt?.title || eventId,
          '—',
          `₹${entry.amount.toLocaleString()} (${entry.mode})`
        ),
        ...prev.auditLogs,
      ],
    }));
    showToast('Client payment recorded', `₹${entry.amount.toLocaleString()} · ${entry.reference}`);
  };

  const decideCancellationRequest = (
    requestId: string,
    decision: 'Approved' | 'Rejected',
    note?: string
  ) => {
    const req = state.reports.find((r) => r.id === requestId);
    if (!req) return;

    setState((prev) => {
      const updatedMeta =
        decision === 'Approved'
          ? prev.adminEventMeta.map((m) => {
              if (m.eventId !== req.eventId) return m;
              const role = req.requesterRole || 'Supervisor';
              if (role === 'Supervisor') {
                return {
                  ...m,
                  seats: {
                    ...m.seats,
                    supervisor: { ...m.seats.supervisor, confirmed: Math.max(0, m.seats.supervisor.confirmed - 1) },
                  },
                };
              }
              if (role === 'Captain') {
                return {
                  ...m,
                  seats: {
                    ...m.seats,
                    reservedCaptain: { ...m.seats.reservedCaptain, confirmed: Math.max(0, m.seats.reservedCaptain.confirmed - 1) },
                  },
                };
              }
              if (role === 'Counter Captain') {
                return {
                  ...m,
                  seats: {
                    ...m.seats,
                    counterCaptain: { ...m.seats.counterCaptain, confirmed: Math.max(0, m.seats.counterCaptain.confirmed - 1) },
                  },
                };
              }
              return {
                ...m,
                seats: {
                  ...m.seats,
                  staff: { ...m.seats.staff, confirmed: Math.max(0, m.seats.staff.confirmed - 1) },
                },
              };
            })
          : prev.adminEventMeta;

      return {
        ...prev,
        reports: prev.reports.map((r) =>
          r.id === requestId ? { ...r, status: decision, decisionNote: note } : r
        ),
        adminEventMeta: updatedMeta,
        notifications: [
          {
            id: `not-${Date.now()}`,
            category: 'Cancellation Decisions',
            title:
              decision === 'Approved'
                ? `Cancellation approved (${req.code})`
                : `Cancellation declined (${req.code})`,
            message:
              decision === 'Approved'
                ? `${req.eventTitle}: Assignment cancelled and seat reopened.`
                : `${req.eventTitle}: Request declined; assignment remains CONFIRMED.`,
            timeAgo: 'Just now',
            read: false,
            eventId: req.eventId,
            targetRoute: 'reports',
          },
          ...prev.notifications,
        ],
        auditLogs: [
          makeAuditEntry(
            'Cancellations',
            `Cancellation ${decision}`,
            `${req.code} · ${req.requesterName || 'Supervisor'} (${req.eventTitle})`,
            'CONFIRMED / Pending',
            decision === 'Approved' ? 'CANCELLED (Seat reopened)' : 'CONFIRMED (Rejected)',
            note
          ),
          ...prev.auditLogs,
        ],
      };
    });

    showToast(
      `Cancellation ${decision.toLowerCase()}`,
      decision === 'Approved' ? 'Seat reopened & requester notified.' : 'Assignment remains CONFIRMED.'
    );
  };

  const simulateSupervisorEscalation = (requestId: string) => {
    const req = state.reports.find((r) => r.id === requestId);
    if (!req) return;
    setState((prev) => ({
      ...prev,
      reports: prev.reports.map((r) =>
        r.id === requestId ? { ...r, escalatedToAdmin: true } : r
      ),
    }));
    showToast('Request escalated to Admin', `${req.code} moved to Admin review queue.`);
  };

  const approveShortageRequest = (requestId: string, approvedCount: number) => {
    const req = state.reports.find((r) => r.id === requestId);
    if (!req) return;
    const count = Math.max(1, Math.round(approvedCount));
    const evtPrefix = req.eventId.replace('evt-', '').slice(0, 3).toUpperCase();
    const newCreds: TempCredential[] = Array.from({ length: count }).map((_, idx) => ({
      id: `tmp-${Date.now()}-${idx}`,
      tempId: `TMP-${evtPrefix}-${Math.floor(200 + Math.random() * 799)}`,
      tempPassword: `CV-${Math.floor(1000 + Math.random() * 8999)}`,
      eventId: req.eventId,
      shortageRequestId: req.id,
      closed: false,
    }));

    setState((prev) => ({
      ...prev,
      reports: prev.reports.map((r) =>
        r.id === requestId ? { ...r, status: 'Approved', approvedCount: count } : r
      ),
      tempCredentials: [...newCreds, ...prev.tempCredentials],
      notifications: [
        {
          id: `not-${Date.now()}`,
          category: 'Shortage Approvals',
          title: `Shortage approved: ${count} Temp IDs issued`,
          message: `${req.code} (${req.eventTitle}): Temporary IDs & passwords are now live in Reports.`,
          timeAgo: 'Just now',
          read: false,
          eventId: req.eventId,
          targetRoute: 'reports',
        },
        ...prev.notifications,
      ],
      auditLogs: [
        makeAuditEntry(
          'Shortage',
          'Approved Temporary IDs',
          `${req.code} · ${req.eventTitle}`,
          `Requested ${req.countNeeded ?? count}`,
          `Approved ${count} event-only Temp ID(s)`
        ),
        ...prev.auditLogs,
      ],
    }));

    showToast('Shortage approved', `${count} temporary ID(s) & passwords generated for Supervisor.`);
  };

  const rejectShortageRequest = (requestId: string, reason?: string) => {
    const req = state.reports.find((r) => r.id === requestId);
    if (!req) return;
    setState((prev) => ({
      ...prev,
      reports: prev.reports.map((r) =>
        r.id === requestId ? { ...r, status: 'Rejected', decisionNote: reason } : r
      ),
      notifications: [
        {
          id: `not-${Date.now()}`,
          category: 'Shortage Approvals',
          title: `Shortage declined (${req.code})`,
          message: reason || `Admin closed shortage request for ${req.eventTitle}.`,
          timeAgo: 'Just now',
          read: false,
          eventId: req.eventId,
          targetRoute: 'reports',
        },
        ...prev.notifications,
      ],
      auditLogs: [
        makeAuditEntry('Shortage', 'Rejected Shortage Request', `${req.code} · ${req.eventTitle}`, 'Pending', 'Rejected', reason),
        ...prev.auditLogs,
      ],
    }));
    showToast('Shortage request rejected', 'Supervisor has been notified.', 'neutral');
  };

  const assignOutsidePersonToTempId = (
    tempCredId: string,
    person: { name: string; phone: string; idProof: string; photo?: string }
  ) => {
    const cred = state.tempCredentials.find((c) => c.id === tempCredId);
    if (!cred) return { ok: false, error: 'Temporary ID not found.' };
    if (cred.closed) return { ok: false, error: 'Temporary ID is already closed.' };

    const req = state.reports.find((r) => r.id === cred.shortageRequestId);
    const assignedForReq = state.tempCredentials.filter(
      (c) => c.shortageRequestId === cred.shortageRequestId && c.assignedPersonName
    ).length;
    const cap = req?.approvedCount ?? 99;
    if (!cred.assignedPersonName && assignedForReq >= cap) {
      return { ok: false, error: `Cannot exceed approved limit of ${cap} outside person(s).` };
    }

    const parts = person.name.trim().split(/\s+/);
    const initials = parts.map((p) => p[0]).join('').slice(0, 2).toUpperCase() || 'TP';
    const wageRule = state.positionRates.find((r) => r.position === 'Staff')?.wageRate ?? 450;
    const meta = state.adminEventMeta.find((m) => m.eventId === cred.eventId);
    const te = (meta?.roundTripKm ?? 20) * state.otherExpenses.travelRatePerKm;
    const longFare = meta?.isLongDistance ? state.otherExpenses.longFareAmount : 0;

    const tempStaffMember: StaffMember = {
      id: `st-tmp-${Date.now()}`,
      eventId: cred.eventId,
      name: person.name.trim(),
      initials,
      role: 'Temporary Staff',
      phone: person.phone.trim(),
      shiftHours: state.events.find((e) => e.id === cred.eventId)?.timeLabel || 'Shift Hours',
      confirmed: false,
      badgeType: 'Temp badge',
      onSite: true,
      isCaptainEligible: false,
      teamId: null,
      counterZone: 'Unassigned',
      attendance: 'Present',
      rating: null,
      fineAmount: 0,
      expense: {
        salary: wageRule,
        longFare,
        travelExpense: te,
        otherDeduction: 0,
        fine: 0,
        otherCharges: 0,
        remarks: `Temp ID: ${cred.tempId}`,
        calculated: false,
      },
    };

    setState((prev) => ({
      ...prev,
      tempCredentials: prev.tempCredentials.map((c) =>
        c.id === tempCredId
          ? {
              ...c,
              assignedPersonName: person.name.trim(),
              assignedPersonPhone: person.phone.trim(),
              assignedPersonIdProof: person.idProof.trim() || 'Outside_ID_Proof.jpg',
              assignedPersonPhoto: person.photo,
            }
          : c
      ),
      staff: [...prev.staff, tempStaffMember],
      auditLogs: [
        makeAuditEntry(
          'Shortage',
          'Registered Outside Person on Temp ID',
          `${cred.tempId} (${person.name.trim()})`,
          'Unassigned Temp Slot',
          `${person.name.trim()} · ${person.phone.trim()}`
        ),
        ...prev.auditLogs,
      ],
    }));

    showToast('Temporary staff added', `${person.name.trim()} linked to ${cred.tempId}.`);
    return { ok: true };
  };

  const applyAttendanceCorrection = (payload: {
    eventId: string;
    staffId: string;
    newStatus: AttendanceStatus;
    reason: string;
  }) => {
    const evt = state.events.find((e) => e.id === payload.eventId);
    const member = state.staff.find((s) => s.id === payload.staffId);
    if (!evt || !member || !payload.reason.trim()) return;

    const correction: AttendanceCorrection = {
      id: `corr-${Date.now()}`,
      eventId: evt.id,
      eventTitle: evt.title,
      staffId: member.id,
      staffName: member.name,
      previousStatus: member.attendance,
      newStatus: payload.newStatus,
      reason: payload.reason.trim(),
      correctedBy: `${state.adminProfile.name} (Admin)`,
      correctedAt: formatNow(),
    };

    setState((prev) => ({
      ...prev,
      staff: prev.staff.map((s) =>
        s.id === member.id ? { ...s, attendance: payload.newStatus } : s
      ),
      corrections: [correction, ...prev.corrections],
      auditLogs: [
        makeAuditEntry(
          'Attendance',
          'Corrected Attendance Record',
          `${member.name} · ${evt.title}`,
          member.attendance,
          payload.newStatus,
          payload.reason.trim()
        ),
        ...prev.auditLogs,
      ],
    }));
    showToast('Attendance corrected', `${member.name}: ${member.attendance} → ${payload.newStatus}`);
  };

  const generatePayrollDraft = (eventId: string): PayrollRecord => {
    const evt = state.events.find((e) => e.id === eventId) || state.events[0];
    const meta = state.adminEventMeta.find((m) => m.eventId === eventId);
    const eventStaff = state.staff.filter((s) => s.eventId === eventId);
    const tePerPresent = (meta?.roundTripKm ?? 20) * state.otherExpenses.travelRatePerKm;
    const longFarePerPresent = meta?.isLongDistance ? state.otherExpenses.longFareAmount : 0;

    const lines: PayrollLineItem[] = eventStaff.map((member) => {
      const pos = inferPositionFromRole(member.role);
      const rate = state.positionRates.find((r) => r.position === pos) || state.positionRates[0];
      const isPresent = member.attendance === 'Present' || member.attendance === 'Late';
      const wageSnapshot = rate.wageRate;
      const billingSnapshot = rate.billingRate;
      const travelExpense = isPresent ? tePerPresent : 0;
      const longFare = isPresent ? longFarePerPresent : 0;
      const otherCharges = isPresent ? member.expense.otherCharges : 0;
      const fineAmount = isPresent ? member.fineAmount : 0;

      // PDF rule: Present earns the wage, and Absent earns ₹0 with no exceptions.
      const finalPay = isPresent
        ? Math.max(0, wageSnapshot + travelExpense + longFare + otherCharges - fineAmount)
        : 0;

      return {
        staffId: member.id,
        staffName: member.name,
        role: member.role,
        badgeType: member.badgeType,
        attendance: member.attendance,
        wageSnapshot,
        billingSnapshot,
        travelExpense,
        longFare,
        otherCharges,
        fineAmount,
        finalPay,
      };
    });

    const existing = state.payrolls.find((p) => p.eventId === eventId);
    const record: PayrollRecord = {
      id: existing?.id || `pay-${eventId}-${Date.now()}`,
      eventId,
      eventTitle: evt.title,
      eventDate: evt.dateLabel,
      isoDate: meta?.isoDate || '2026-11-27',
      status: 'DRAFT',
      generatedAt: formatNow(),
      travelRatePerKmSnapshot: state.otherExpenses.travelRatePerKm,
      longFareSnapshot: state.otherExpenses.longFareAmount,
      lines,
      adjustments: existing?.adjustments || [],
    };

    setState((prev) => {
      const others = prev.payrolls.filter((p) => p.eventId !== eventId);
      return {
        ...prev,
        payrolls: [record, ...others],
        auditLogs: [
          makeAuditEntry(
            'Payroll',
            existing ? 'Regenerated Payroll DRAFT' : 'Generated Payroll DRAFT',
            evt.title,
            existing?.status || 'NOT_GENERATED',
            `DRAFT (${lines.length} staff)`
          ),
          ...prev.auditLogs,
        ],
      };
    });

    showToast('Payroll DRAFT generated', `${lines.length} staff lines (including Temporary staff) computed.`);
    return record;
  };

  const finalizePayroll = (payrollId: string) => {
    const pr = state.payrolls.find((p) => p.id === payrollId);
    if (!pr || pr.status !== 'DRAFT') return;
    setState((prev) => ({
      ...prev,
      payrolls: prev.payrolls.map((p) =>
        p.id === payrollId ? { ...p, status: 'FINALIZED', finalizedAt: formatNow() } : p
      ),
      auditLogs: [
        makeAuditEntry('Payroll', 'Finalized Payroll', pr.eventTitle, 'DRAFT', 'FINALIZED (Locked)'),
        ...prev.auditLogs,
      ],
    }));
    showToast('Payroll finalized & locked', 'Post-finalization edits now require adjustment entries.');
  };

  const addPayrollAdjustment = (
    payrollId: string,
    payload: { staffName: string; amount: number; reason: string }
  ) => {
    const pr = state.payrolls.find((p) => p.id === payrollId);
    if (!pr || !payload.reason.trim()) return;
    const adj: PayrollAdjustment = {
      id: `adj-${Date.now()}`,
      staffName: payload.staffName,
      amount: Number(payload.amount) || 0,
      reason: payload.reason.trim(),
      createdBy: `${state.adminProfile.name} (Admin)`,
      createdAt: formatNow(),
    };
    setState((prev) => ({
      ...prev,
      payrolls: prev.payrolls.map((p) =>
        p.id === payrollId ? { ...p, adjustments: [adj, ...p.adjustments] } : p
      ),
      auditLogs: [
        makeAuditEntry(
          'Payroll',
          'Added Payroll Adjustment Entry',
          `${pr.eventTitle} · ${adj.staffName}`,
          'Locked',
          `${adj.amount >= 0 ? '+' : ''}₹${adj.amount}`,
          adj.reason
        ),
        ...prev.auditLogs,
      ],
    }));
    showToast('Adjustment added', `${adj.staffName}: ${adj.amount >= 0 ? '+' : ''}₹${adj.amount}`);
  };

  const markPayrollPaid = (payrollId: string) => {
    const pr = state.payrolls.find((p) => p.id === payrollId);
    if (!pr) return;
    const closedCount = state.tempCredentials.filter(
      (c) => c.eventId === pr.eventId && !c.closed
    ).length;

    setState((prev) => ({
      ...prev,
      payrolls: prev.payrolls.map((p) =>
        p.id === payrollId ? { ...p, status: 'PAID', paidAt: formatNow() } : p
      ),
      tempCredentials: prev.tempCredentials.map((c) =>
        c.eventId === pr.eventId ? { ...c, closed: true } : c
      ),
      auditLogs: [
        makeAuditEntry(
          'Payroll',
          'Marked Payroll Payment Completed',
          pr.eventTitle,
          pr.status,
          `PAID · ${closedCount} Temp ID(s) closed`
        ),
        ...prev.auditLogs,
      ],
    }));
    showToast(
      'Payment completed',
      closedCount > 0
        ? `Recorded payout and closed ${closedCount} Temporary ID(s).`
        : 'Payroll payment recorded.'
    );
  };

  const saveOrCreateInvoice = (payload: {
    eventId: string;
    clientName: string;
    clientState: 'Kerala' | 'Outside Kerala';
    includeFood: boolean;
    foodItems: InvoiceFoodItem[];
    customItems: InvoiceCustomItem[];
  }): InvoiceRecord => {
    const evt = state.events.find((e) => e.id === payload.eventId) || state.events[0];
    const meta = state.adminEventMeta.find((m) => m.eventId === payload.eventId);
    const existing = state.invoices.find((i) => i.eventId === payload.eventId);

    const record: InvoiceRecord = {
      id: existing?.id || `inv-${Date.now()}`,
      invoiceNumber: existing?.invoiceNumber || `INV-2026-${Math.floor(110 + Math.random() * 880)}`,
      eventId: evt.id,
      eventTitle: evt.title,
      eventDate: evt.dateLabel,
      isoDate: meta?.isoDate || '2026-11-27',
      clientName: payload.clientName.trim() || meta?.clientName || 'Client',
      clientState: payload.clientState,
      includeFood: payload.includeFood,
      foodItems: payload.includeFood ? payload.foodItems : [],
      customItems: payload.customItems,
      exportedAt: existing?.exportedAt,
      createdAt: existing?.createdAt || formatNow(),
    };

    setState((prev) => ({
      ...prev,
      invoices: [record, ...prev.invoices.filter((i) => i.eventId !== payload.eventId)],
      auditLogs: [
        makeAuditEntry(
          'Payroll',
          existing ? 'Updated Client Invoice' : 'Created Client Invoice',
          `${record.invoiceNumber} · ${evt.title}`,
          existing ? 'Previous invoice' : 'None',
          `${record.clientState} GST · ${record.customItems.length} custom item(s)`
        ),
        ...prev.auditLogs,
      ],
    }));

    showToast('Invoice saved', `${record.invoiceNumber} for ${record.clientName}`);
    return record;
  };

  const markInvoiceExported = (invoiceId: string) => {
    setState((prev) => ({
      ...prev,
      invoices: prev.invoices.map((i) =>
        i.id === invoiceId ? { ...i, exportedAt: formatNow() } : i
      ),
    }));
  };

  const markAdminNotificationRead = (id: string) => {
    setState((prev) => ({
      ...prev,
      adminNotifications: prev.adminNotifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
    }));
  };

  const markAllAdminNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      adminNotifications: prev.adminNotifications.map((n) => ({ ...n, read: true })),
    }));
    showToast('All caught up', 'All Admin notifications marked as read.');
  };

  const triggerMonthEndReportNotification = () => {
    const totalPayments = state.adminEventMeta.reduce(
      (sum, m) => sum + m.clientPayments.reduce((s, p) => s + p.amount, 0),
      0
    );
    const notif: AdminNotificationItem = {
      id: `adm-not-me-${Date.now()}`,
      category: 'Month-End Report',
      title: 'Month-End Summary Generated',
      message: `${state.events.length} events · ₹${totalPayments.toLocaleString()} payments · ${state.invoices.length} invoice(s) with GST.`,
      timeAgo: 'Just now',
      read: false,
      targetRoute: 'admin-reports',
    };
    setState((prev) => ({
      ...prev,
      adminNotifications: [notif, ...prev.adminNotifications],
    }));
    showToast('Month-end report sent', 'Added to Admin notification bell.');
  };

  return (
    <AppContext.Provider
      value={{
        hasAgreedRules: state.hasAgreedRules,
        isAuthenticated: state.isAuthenticated,
        activePortal: state.activePortal,
        authStep,
        setAuthStep,
        route,
        navigateTo,
        adminRoute,
        navigateAdmin,
        switchPortal,
        selectedEventId: state.selectedEventId,
        setSelectedEventId,
        selectedEvent,
        profile: state.profile,
        events: state.events,
        staff: state.staff,
        teams: state.teams,
        reports: state.reports,
        notifications: state.notifications,
        earnings: state.earnings,
        balanceRequested: state.balanceRequested,
        pendingRegistration,
        toasts,
        showToast,
        dismissToast,

        adminProfile: state.adminProfile,
        adminSessions: state.adminSessions,
        globalSettings: state.globalSettings,
        positionRates: state.positionRates,
        otherExpenses: state.otherExpenses,
        fineChart: state.fineChart,
        managedUsers: state.managedUsers,
        adminEventMeta: state.adminEventMeta,
        tempCredentials: state.tempCredentials,
        corrections: state.corrections,
        payrolls: state.payrolls,
        invoices: state.invoices,
        auditLogs: state.auditLogs,
        adminNotifications: state.adminNotifications,

        agreeToRules,
        login,
        requestAdminPasswordResetOtp,
        resetAdminPasswordWithOtp,
        startRegistrationStep1,
        completeRegistrationStep2,
        logout,
        updateProfile,
        changePassword,
        createTeam,
        moveStaff,
        assignStaffToTeam,
        toggleStaffOnSite,
        setStaffAttendance,
        markAllPresent,
        saveAttendance,
        updateStaffFine,
        calculateStaffExpense,
        calculateAllExpenses,
        updateStaffExpense,
        saveEventExpenses,
        submitShortage,
        submitEscalation,
        submitCancellation,
        markNotificationRead,
        markAllNotificationsRead,
        requestBalance,
        resetDemoData,

        updateAdminProfile,
        changeAdminPassword,
        endOtherAdminSessions,
        updateGlobalSetting,
        updatePositionRate,
        updateOtherExpenses,
        addFineChartEntry,
        updateFineChartEntry,
        toggleFineChartActive,
        approveJoinRequest,
        rejectJoinRequest,
        addManagedUser,
        setManagedUserStatus,
        runInactivitySweep,
        createAdminEvent,
        updateAdminEvent,
        closeAdminEvent,
        cancelAdminEvent,
        simulateSeatJoin,
        recordClientPayment,
        decideCancellationRequest,
        simulateSupervisorEscalation,
        approveShortageRequest,
        rejectShortageRequest,
        assignOutsidePersonToTempId,
        applyAttendanceCorrection,
        generatePayrollDraft,
        finalizePayroll,
        addPayrollAdjustment,
        markPayrollPaid,
        saveOrCreateInvoice,
        markInvoiceExported,
        markAdminNotificationRead,
        markAllAdminNotificationsRead,
        triggerMonthEndReportNotification,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
