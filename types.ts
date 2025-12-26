export enum ApplicationStatus {
  NEW = 'NEW',
  REVERIFICATION_PENDING = 'REVERIFICATION_PENDING', // Waiting for operator to update
  REVERIFICATION_UPDATED = 'REVERIFICATION_UPDATED', // Operator has updated, admin needs to review
  REVERIFICATION = 'REVERIFY',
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
  operatorName: string;
  businessName: string;
  email: string;
  phone: string;
  personalAddress: string;
  businessAddress: string;
  
  // Dates
  submissionDate: string; // KYC Submitted
  updatedDate?: string; // Operator updated
  reverificationSentDate?: string; // Admin sent for reverification
  rejectionDate?: string; // Admin rejected
  
  status: ApplicationStatus;
  businessType: BusinessType;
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

export type ActionType = 'APPROVE' | 'REVERIFY' | 'REJECT' |'APPROVED' | 'REJECTED';

export interface AuditLogEntry {
  id: string;
  action: ActionType;
  targetVendor: string; // Business Name
  targetId: string; // The Operator ID
  adminName: string; // Name of admin performing action
  timestamp: string;
  details: string; // Reason or Generated ID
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