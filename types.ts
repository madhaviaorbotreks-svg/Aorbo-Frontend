export enum ApplicationStatus {
  NEW = 'NEW',
  REVERIFICATION_PENDING = 'REVERIFICATION_PENDING', // Waiting for operator to update
  REVERIFICATION_UPDATED = 'REVERIFICATION_UPDATED', // Operator has updated, admin needs to review
  REVERIFICATION = 'REVERIFY',
  IN_PROGRESS = 'IN_PROGRESS',
  ON_HOLD = 'ON_HOLD',
  KYC_UPDATE_PENDING = 'KYC_UPDATE_PENDING', // Approved operator wants to change details
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

export enum BusinessType {
  TRAVEL_AGENCY = 'Travel Agency',
  TOUR_OPERATOR = 'Tour Operator',
  ADVENTURE_COMPANY = 'Adventure Company',
  INDIVIDUAL_GUIDE = 'Individual Guide',
  TREKKING_COMPANY = 'Trekking Company'
}

export enum BusinessEntity {
  SOLE_PROPRIETORSHIP = 'Sole Proprietorship',
  PARTNERSHIP = 'Partnership Firm',
  PRIVATE_LIMITED = 'Private Limited',
  LLP = 'LLP'
}

export interface OperatorDocument {
  name: string;
  url: string;
  oldUrl?: string; // For comparing changes
  type: 'mandatory' | 'optional' | 'entity-specific';
  isUploaded: boolean;
  status?: 'changed' | 'same'; // To track document updates
}

export interface FieldChange {
  oldValue: string;
  newValue: string;
}

export interface Operator {
  id: string;
  vendor_id: string;
  userId: string;
  operatorName: string;
  businessName: string;
  email: string;
  phone: string;
  personalAddress: string;
  businessAddress: string;
  businessType : string;
  // businessEntity: string;
  // Dates
  submissionDate: string; // KYC Submitted
  updatedDate?: string; // Operator updated
  reverificationSentDate?: string; // Admin sent for reverification
  rejectionDate?: string; // Admin rejected
  
  status: ApplicationStatus;
  // businessType: BusinessType;
  businessEntity: BusinessEntity;
  gstin?: string;
  logoUrl?: string;
  
  // Bank Details
  accountHolder: string;
  bankName: string;
  ifsc: string;
  accountNumber: string;
  
  // Documents
  documents: OperatorDocument[];
  
  // Change Tracking (For Reverification Updated)
  fieldChanges?: Record<string, FieldChange>;
  
  // Audit/Admin fields
  adminComment?: string;
  rejectionReason?: string;
  reverificationReason?: string;
  agentId?: string;
  operatorId?: string; // Generated on approval
}

export type ActionType = 'NEW' | 'APPROVED' | 'REJECTED' | 'REVERIFY' |  'APPROVE' | 'REVERIFY' | 'REJECT' | string ;
export interface AuditLogUser {
  id: number;
  name: string;
}

export interface AuditLogEntry {
  id: string;
  action: ActionType;
  targetVendor: string; // Business Name
  targetId: string; // The Operator ID
  adminName: string; // Name of admin performing action
  timestamp: string;
  details: string; // Reason or Generated ID
  // id: number;
  // application_status: ActionType ;
  // vin_id: number | null;
  // status_reason: string | null;
  // remark: string | null;
  // updated_at: string;
  // log_date: string;
  // user: AuditLogUser;
}

export enum LogAction {
  Login = 'Login',
  Logout = 'Logout',
  Warning = 'Warning',
  AutoLogout = 'Auto Logout',
}

export interface AgentLog {
  log_id: string;
  agent_id: string;
  action: LogAction;
  reason?: string;
  timestamp: string;
  logout_timestamp?: string;
}
export interface Agent {
  agent_id: string;
  agent_name: string;
  type: 'vendor' | 'user';
  shift: 'morning' | 'night';
  contact: {
    phone: string;
    email: string;
  };
  created_at: string;
  status: AgentStatus;
  statusDate: string;
  logs: AgentLog[];
  warnings: number;
  autoLogouts: number;
  last_activity_ts: number;
}

export enum AgentStatus {
  Active = 'Active',
  OnHold = 'On Hold',
  Suspended = 'Suspended',
  Offline = 'Offline',
}


export enum Priority {
  High = 'High',
  Medium = 'Medium',
  Low = 'Low',
}

export enum TicketStatus {
  Open = 'Open',
  InProgress = 'In Progress',
  Escalated = 'Escalated',
  Resolved = 'Resolved',
  ResolvedByTech = 'Technical Team',
  ResolvedByAccounts = 'Accounts Team',
}

export interface AgentLog {
  log_id: string;
  agent_id: string;
  action: LogAction;
  reason?: string;
  timestamp: string;
  logout_timestamp?: string;
}

export interface Agent {
  agent_id: string;
  agent_name: string;
  type: 'vendor' | 'user';
  shift: 'morning' | 'night';
  contact: {
    phone: string;
    email: string;
  };
  created_at: string;
  status: AgentStatus;
  statusDate: string;
  logs: AgentLog[];
  warnings: number;
  autoLogouts: number;
  last_activity_ts: number;
}

export interface BaseTicket {
  ticket_id: string;
  created_at: string;
  assigned_agent_id: string;
  assigned_agent_name: string;
  open_time: string;
  close_time?: string;
  duration_sec?: number;
  issue_title: string;
  issue_description: string;
  priority: Priority;
  status: TicketStatus;
  commentary: string;
  technical_notes?: string;
  image_attached: boolean;
  proofs?: string;
  is_technical_resolution?: boolean;
}

export interface VendorTicket extends BaseTicket {
  type: 'vendor';
  vendor_name: string;
  vendor_id: string;
  vendor_email: string;
  vendor_phone: string;
}

export interface UserTicket extends BaseTicket {
  type: 'user';
  user_name: string;
  user_id: string;
  user_email: string;
  user_phone: string;
  category: string;
  trek_id?: string;
  trek_status?: 'Completed' | 'Upcoming' | 'Ongoing' | 'Cancelled';
}

export type Ticket = VendorTicket | UserTicket;

export type Tab = 'vendor' | 'user' | 'agent';
export type ModalViewType = 'vendor_agent_history' | 'user_agent_history' | 'agent_action_history';

export interface AgentPerformance {
  agent_id: string;
  agent_name: string;
  email: string;
  phone: string;
  assigns: number;
  resolved: number;
  escalated: number;
  avgDuration: string;
  resolutionRate: number;
}

export enum CancellationPolicy {
  Standard = 'Standard',
  Flexible = 'Flexible',
}

export interface ActiveBooking {
  vendorId: string;
  tbrId: string;
  completedDate: string;
  basefare: number;
}

export interface CancelledBooking {
  cancelledId: string;
  vendorId: string;
  trekCompanyName: string;
  companyGstNumber: string;
  tbrId: string;
  cancellationDate: string;
  basefare: number;
  cancellationPolicy: CancellationPolicy;
  daysToDeparture: number;
}

export interface TrekSlots {
  total: number;
  booked: number;
}

export interface ExampleResponse {
  success : boolean;
  total: number;
  data:Trek[];
}
export interface AgentAction {
  id: string;
  agentId: string;
  agentName: string;
  agentAvatar: string;
  actionType: 'approve' | 'reject' | 'edit';
  entityId?: string; // e.g. Trek ID
  entityName?: string; // e.g. Trek Name
  timestamp: string;
  details: string;
}
export interface DashboardState {
  summary: {
    approved: number;
    pending: number;
    rejected: number;
    submitted: number;
  };
  submission_volume: {
    label: string;
    unit: 'date' | 'month' | 'year';
    data: { x: string; count: number }[];
  };
  recent_pending: {
    id: number;
    title: string;
    created_at: string;
  }[];
  live_activity: AgentAction[];
}
export interface ChartDataPoint {
  name: string;
  value: number;
}
// Example API request/response types
export interface ExampleRequest {
  // Define request shape
  [key: string]: any;
}

export interface ExampleResponse {
  // Define response shape
  [key: string]: any;
}
export type TrekStatus = 'pending' | 'approved' | 'rejected';

export interface AdminUser {
  id: string;
  name: string;
  avatarUrl?: string;
}
export interface Vendor {
  id: string;
  name: string;
  avatarUrl?: string;
  tier: 'Standard' | 'Gold' | 'Platinum';
  isNew: boolean;
  credibilityScore: number; // 0-5
  rejectionRate?: number; // percentage
  contactEmail?: string;
  contactPhone?: string;
}

export interface TrekPrice {
  original: number;
  discounted?: number;
  discountType?: 'percentage' | 'flat' | 'fixed';
}

export interface TrekStage {
  id: string;
  stage_name?: string; // boarding | meeting | return
  type?: 'boarding' | 'trek_point' | 'return';
  destination?: string;
  location?: string;
  means_of_transport?: string;
  meansOfTransport?: string;
  date_time?: string; // ISO string
  time?: string;
  is_boarding_point?: boolean;
  dayOffset?: number;
  city?: {
    id: number;
    cityName: string;
  };
}

export interface RecurringBatch {
  id: string;
  start_date: string;
  tbr_id?: string;
  startDate?: string;
  endDate?: string;
  end_date: string;
  capacity: number;
  booked_slots: number;
  available_slots: number;
  stages?: TrekStage[];
  bookedSlots?: number;
  availableSlots?: number;
  status?: 'open' | 'closed' | 'full';
}
export interface Image {
  id: number;
  url: string;
  is_cover: boolean;
}

export interface Accommodation {
  id: number;
  type: string; // e.g., 3-star
  details: {
    night: number;
    location: string;
  };
}

export interface DestinationData {
  id: number;
  name: string;
}

export interface Captain {
  id: number;
  name: string;
  email: string;
  phone: string;
  status: string;
}

export interface TrekActivity {
  category: string;
  items: string[];
}

export interface TrekItineraryItem {
  day: number;
  title: string;
  description: string[];
}

export interface TrekHistory {
  modifiedAt: string;
  modifiedBy: AdminUser;
  action: string;
  changes: string[];
}

export interface Trek {
  id: string;
  mtr_id: string;
  title: string;
  serviceName: string;
  description: string;
  vendor: Vendor;
  destination: string;
  destination_id: number;
  destinationData?: DestinationData;
  captain?: Captain;
  captain_id?: number;
  price: TrekPrice;
  stages: TrekStage[];
  isRecurring: boolean;
  recurringBatches?: RecurringBatch[];
  bookingType: 'standard' | 'flexible';
  status: TrekStatus;
  trek_status: TrekStatus;
  submittedAt?: string;
  slots?: {
    total: number;
    booked: number;
    available?: number;
  };
  rejectionReason?: string;
  rejectedBy?: AdminUser;
  rejectedAt?: string;
  images?: Image[];
  imageUrl?: string;
  videoUrl?: string;
  trekCaptain?: {
    name: string;
    phone: string;
  };
  accommodations?: Accommodation[];
  detailedItinerary?: TrekItineraryItem[];
  inclusions?: string[];
  exclusions?: string[];
  inclusions_data?: {id:number, name:string}[];
  activities_data?: {category: string, items: string[]}[];
  activities?: TrekActivity[];
  policies?: string[];
  history?: TrekHistory[];
  city_ids?: number[];
  duration?: string;
  duration_days?: number;
  duration_nights?: number;
  base_price?: string;
  max_participants?: number;
  trekking_rules?: string;
  emergency_protocols?: string;
  organizer_notes?: string;
  discount_value?: string;
  discount_type?: string | null;
  has_discount?: boolean;
  cancellation_policy_id?: number;
  badge_id?: number;
  has_been_edited?: number;
  safety_security_count?: number;
  organizer_manner_count?: number;
  trek_planning_count?: number;
  women_safety_count?: number;
  rating?: number;
  ratingCount?: number;
  categoryRatings?: Record<string, number>;
}
