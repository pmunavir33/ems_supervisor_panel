export type AuthStep = 'rules' | 'login' | 'register' | 'personal-details';

export type PortalRole = 'supervisor' | 'admin';

export type AppRoute =
  | 'dashboard'
  | 'events'
  | 'event-details'
  | 'staff'
  | 'teams'
  | 'monitor'
  | 'expenses'
  | 'reports'
  | 'earnings'
  | 'notifications'
  | 'profile';

export type AdminRoute =
  | 'admin-dashboard'
  | 'admin-events'
  | 'admin-event-details'
  | 'admin-cancellations'
  | 'admin-shortage'
  | 'admin-users'
  | 'admin-wages'
  | 'admin-fine-chart'
  | 'admin-corrections'
  | 'admin-payroll'
  | 'admin-reports'
  | 'admin-audit-log'
  | 'admin-settings'
  | 'admin-invoice'
  | 'admin-notifications'
  | 'admin-profile';

export type AttendanceStatus = 'Unmarked' | 'Present' | 'Absent' | 'Late';

export interface StaffExpense {
  salary: number;
  longFare: number;
  travelExpense: number;
  otherDeduction: number;
  fine: number;
  otherCharges: number;
  remarks: string;
  calculated: boolean;
}

export interface StaffMember {
  id: string;
  eventId: string;
  name: string;
  initials: string;
  role: string;
  phone: string;
  shiftHours: string;
  confirmed: boolean;
  badgeType: 'Confirmed' | 'Temp badge';
  onSite: boolean;
  isCaptainEligible: boolean;
  specialty?: string;
  teamId: string | null;
  counterZone?: string;
  attendance: AttendanceStatus;
  rating: number | null;
  fineAmount: number;
  fineReason?: string;
  expense: StaffExpense;
}

export interface Team {
  id: string;
  eventId: string;
  name: string;
  locationLabel: string;
  captainId: string;
  memberIds: string[];
}

export interface EventItem {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  dateLabel: string;
  monthShort: string;
  dayNum: string;
  weekdayShort: string;
  timeLabel: string;
  callTime: string;
  venue: string;
  entrance: string;
  city: string;
  status: 'Today' | 'Upcoming' | 'Past';
  assignmentStatus: 'Assigned' | 'Active' | 'Completed';
  info: string;
  imageUrl: string;
}

export interface TempCredential {
  id: string;
  tempId: string;
  tempPassword: string;
  eventId: string;
  shortageRequestId: string;
  assignedPersonName?: string;
  assignedPersonPhone?: string;
  assignedPersonPhoto?: string;
  assignedPersonIdProof?: string;
  closed: boolean;
}

export interface ReportRequest {
  id: string;
  code: string;
  type: 'Shortage' | 'Escalation' | 'Cancellation';
  eventId: string;
  eventTitle: string;
  eventDate: string;
  createdAt: string;
  status: 'Pending' | 'Approved' | 'Rejected' | 'In Review';
  summary: string;
  details: string;
  countNeeded?: number;
  approvedCount?: number;
  roleType?: string;
  issueCategory?: string;
  sendTo?: 'Captain' | 'Admin';
  requesterName?: string;
  requesterRole?: 'Supervisor' | 'Captain' | 'Counter Captain' | 'Staff';
  escalatedToAdmin?: boolean;
  decisionNote?: string;
}

export interface NotificationItem {
  id: string;
  category: 'Shortage Approvals' | 'Cancellation Decisions' | 'Event Changes';
  title: string;
  message: string;
  timeAgo: string;
  read: boolean;
  eventId?: string;
  targetRoute?: AppRoute;
}

export interface EarningEvent {
  id: string;
  eventId: string;
  eventTitle: string;
  dateLabel: string;
  status: 'Paid' | 'Balance Pending';
  basePay: number;
  longFare: number;
  travelExpense: number;
  fine: number;
  otherDeduction: number;
  paidAmount: number;
}

export interface SupervisorProfile {
  id: string;
  staffCode: string;
  name: string;
  role: string;
  phone: string;
  email: string;
  address: string;
  bloodGroup: string;
  dob: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  qualification: string;
  experience: string;
  avatarUrl: string;
  idProofName?: string;
  password: string;
}

export interface ToastMessage {
  id: string;
  title: string;
  subtitle?: string;
  tone?: 'success' | 'neutral' | 'error';
}

/* ==========================================================================
   EMS Admin Types
   ========================================================================== */

export interface AdminProfile {
  id: string;
  adminCode: string;
  name: string;
  username: string;
  email: string;
  phone: string;
  role: string;
  avatarUrl: string;
  password: string;
}

export interface AdminSession {
  id: string;
  device: string;
  location: string;
  startedAt: string;
  isCurrent: boolean;
}

export interface GlobalSettings {
  supervisorAttendanceEnabled: boolean;
  supervisorFinesEnabled: boolean;
  captainPerformanceEnabled: boolean;
}

export type StaffPosition = 'Staff' | 'Counter Captain' | 'Captain' | 'Supervisor';

export interface PositionRate {
  id: string;
  position: StaffPosition;
  billingRate: number;
  wageRate: number; // Always billingRate - 50
  effectiveDate: string;
}

export interface OtherExpenseConfig {
  travelRatePerKm: number; // Default ₹5/km
  longFareAmount: number; // Fixed amount for long-distance events
}

export interface FineChartEntry {
  id: string;
  title: string;
  amount: number;
  description: string;
  active: boolean;
}

export type UserAccountStatus = 'Active' | 'Inactive' | 'Terminated' | 'Pending';

export interface UserHistoryEntry {
  id: string;
  eventTitle: string;
  dateLabel: string;
  role: string;
  attendance: AttendanceStatus;
  rating: number | null;
  pay: number;
}

export interface ManagedUser {
  id: string;
  code: string;
  name: string;
  role: StaffPosition;
  phone: string;
  email: string;
  address: string;
  idProofName: string;
  photoUrl?: string;
  status: UserAccountStatus;
  rulesAgreed: boolean;
  joinedDate: string;
  lastWorkedDate: string;
  inactiveDays: number;
  history: UserHistoryEntry[];
}

export type EventLifecycleStatus = 'OPEN' | 'CLOSED' | 'CANCELLED';

export interface SeatAllocation {
  required: number;
  confirmed: number;
}

export interface ClientPaymentRecord {
  id: string;
  date: string;
  amount: number;
  mode: 'Bank Transfer' | 'UPI' | 'Cheque' | 'Cash';
  reference: string;
}

export interface AdminEventMeta {
  eventId: string;
  eventTeamName: string;
  isoDate: string; // YYYY-MM-DD for date-range filtering
  placeName: string;
  mapsUrl: string;
  roundTripKm: number;
  isLongDistance: boolean;
  guestCount: number;
  eventModel: string;
  openStatus: EventLifecycleStatus;
  seats: {
    staff: SeatAllocation;
    counterCaptain: SeatAllocation;
    supervisor: SeatAllocation;
    reservedCaptain: SeatAllocation;
  };
  clientName: string;
  clientState: 'Kerala' | 'Outside Kerala';
  hasFoodPackage: boolean;
  foodItems: InvoiceFoodItem[];
  clientPayments: ClientPaymentRecord[];
}

export interface AttendanceCorrection {
  id: string;
  eventId: string;
  eventTitle: string;
  staffId: string;
  staffName: string;
  previousStatus: AttendanceStatus;
  newStatus: AttendanceStatus;
  reason: string;
  correctedBy: string;
  correctedAt: string;
}

export interface PayrollLineItem {
  staffId: string;
  staffName: string;
  role: string;
  badgeType: 'Confirmed' | 'Temp badge';
  attendance: AttendanceStatus;
  wageSnapshot: number;
  billingSnapshot: number;
  travelExpense: number;
  longFare: number;
  otherCharges: number;
  fineAmount: number;
  finalPay: number;
}

export interface PayrollAdjustment {
  id: string;
  staffName: string;
  amount: number; // positive or negative
  reason: string;
  createdBy: string;
  createdAt: string;
}

export type PayrollStatus = 'NOT_GENERATED' | 'DRAFT' | 'FINALIZED' | 'PAID';

export interface PayrollRecord {
  id: string;
  eventId: string;
  eventTitle: string;
  eventDate: string;
  isoDate: string;
  status: PayrollStatus;
  generatedAt?: string;
  finalizedAt?: string;
  paidAt?: string;
  travelRatePerKmSnapshot: number;
  longFareSnapshot: number;
  lines: PayrollLineItem[];
  adjustments: PayrollAdjustment[];
}

export interface InvoiceFoodItem {
  id: string;
  category: 'Rice Type' | 'Bread Type' | 'Welcome Drink' | 'Side Dish';
  itemName: string;
  quantity: number;
  rate: number;
}

export interface InvoiceCustomItem {
  id: string;
  description: string;
  quantity: number;
  rate: number;
}

export interface InvoiceRecord {
  id: string;
  invoiceNumber: string;
  eventId: string;
  eventTitle: string;
  eventDate: string;
  isoDate: string;
  clientName: string;
  clientState: 'Kerala' | 'Outside Kerala';
  includeFood: boolean;
  foodItems: InvoiceFoodItem[];
  customItems: InvoiceCustomItem[];
  exportedAt?: string;
  createdAt: string;
}

export type AuditCategory =
  | 'Attendance'
  | 'Fines'
  | 'Cancellations'
  | 'Rates'
  | 'Payroll'
  | 'Settings'
  | 'Users'
  | 'Events'
  | 'Shortage'
  | 'Security';

export interface AuditLogEntry {
  id: string;
  category: AuditCategory;
  action: string;
  target: string;
  beforeValue: string;
  afterValue: string;
  reason?: string;
  actor: string;
  timestamp: string;
}

export type AdminNotificationCategory =
  | 'New Staff Join Requests'
  | 'Supervisor Cancellation Requests'
  | 'Shortage Requests'
  | 'Month-End Report';

export interface AdminNotificationItem {
  id: string;
  category: AdminNotificationCategory;
  title: string;
  message: string;
  timeAgo: string;
  read: boolean;
  targetRoute: AdminRoute;
  eventId?: string;
}
