
export enum Role {
  Agent = 'Agent',
  TeamHead = 'Team Head',
}

export enum Team {
  Technical = 'Technical',
  Accounts = 'Accounts',
}
export enum TeamRoleId {
  Technical = 4,
  Accounts = 5,
}

export enum Priority {
  Critical = 'Critical',
  High = 'High',
  Medium = 'Medium',
  Low = 'Low',
}

export enum Status {
  New = 'New',
  Assigned = 'Assigned',
  InProgress = 'In Progress',
  AwaitingUser = 'Awaiting User',
  AwaitingVendor = 'Awaiting Vendor',
  Resolved = 'Resolved',
  Closed = 'Closed',
  Reopened = 'Reopened',
}

export enum IssueType {
  Bug = 'Bug',
  FeatureRequest = 'Feature Request',
  Billing = 'Billing',
  AccountAccess = 'Account Access',
  TechnicalSupport = 'Technical Support',
}

export enum NotificationType {
  Warning = 'Warning',
  Error = 'Error',
  Info = 'Info',
  Success = 'Success',
}

export enum HistoryEventType {
  CREATED = 'Created',
  ASSIGNED = 'Assigned',
  STARTED = 'Started',
  STATUS_CHANGED = 'Status Changed',
  COMMENT_ADDED = 'Comment Added',
  ESCALATED = 'Escalated',
  RESOLVED = 'Resolved',
  CLOSED = 'Closed',
}

export interface HistoryEvent {
  id: number;
  timestamp: string;
  type: HistoryEventType;
  actorId: number; // User ID of who performed the action, 0 for system/requester
  details: string;
}

export interface Notification {
  id: string;
  ticketId: string;
  message: string;
  type: NotificationType;
  timestamp: string;
  read: boolean;
}

export interface NotificationSettings {
  slaWarning: boolean;
  slaBreach: boolean;
  escalation: boolean;
  newAssignment: boolean;
  ticketResolved: boolean;
}

export interface CategoryDetails {
  name: string;
  description: string;
}

export interface TrekDetails {
  id: string;
  name: string;
  status: 'Completed' | 'Upcoming' | 'Ongoing' | 'Cancelled';
}

export type AgentStatus = 'Available' | 'Leaving Office';

export interface User {
  id: number;
  assignedAgentId: number;
  agentId: string; // e.g. 'AG007'
  name: string;
  role: Role;
  team: Team;
  status?: AgentStatus;
  expertise?: string[];
  team_lead_id: number;
  roleId: number;
  prefix: string;
}

export interface Comment {
  id: number;
  author: string;
  timestamp: string;
  text: string;
}

export interface LiveChatInfo {
  chatAgentId: string;
  chatAgentName: string;
  chatTranscriptId: string;
  escalationTime: string;
  escalationReason: string;
}

export interface LiveChatAgent {
  id: string;
  name: string;
}
export interface Comment {
  id: number;
  author: string;
  timestamp: string;
  text: string;
}
export interface HistoryEvent {
  id: number;
  timestamp: string;
  type: HistoryEventType;
  actorId: number;
  details: string;
}
export interface Ticket {
  [x: string]: any;
  t: any;
  ticket: any;
  id: string;
  booking_id: number;
  customer_id: number;
  ticket_id: number;
  vendor_id: number;
  assignedAgentId: number;
  Escalate_status: string;
  Escalate_reason: string;
  name: string;
  phone_number: string;
  email: string;
  issue_type: string;
  issue_category: string;
  description: string;
  last_comment: string;
  status: Status;
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  sla: string;
  assigned_to: number;
  disputed_amount: string;
  favoue_status: string | null;
  favour_amount: string | null;
  resolution_notes: string;
  resolved_at: string | null;
  created_at: string;
  updated_at: string;
  customer: {
    id: number;
    name: string;
    email: string;
    phone: string;
    status: string;
  };
  history: HistoryEvent[];
  comments: Comment[]
  category: string;
  issueType: string;
  issueReason: string;
  lastUpdatedAt: string;
  startedAt: string;
  createdAt: string;
  source: string;
}

export interface DashboardStats {
  active: number;
  critical: number;
  queue: number;
  sla: number;
}
export interface TeamPerformanceData {
  cards: {
    active: number;
    critical: number;
    queue: number;
    sla: number;
  } | null;
  agents: User[];
}
export type Metric = 'resolved' | 'avg_time';
export type ComparisonMetric = 'resolved' | 'active' | 'escalated' | 'pending';
export interface TrendDataPoint {
  date: string;  // "2026-01-14"
  value: number; // -38, 0, etc.
}

export interface AgentStat {
  assigned_to: number;
  resolved: string;
  active: string;
  escalated: string;
  avg_time: string;
  "assignedUser.id": number;
  "assignedUser.name": string;
}


export interface PerformanceTrend {
  performanceTrend: TrendDataPoint[];
  metric: string;
  slaBreachTrend: TrendDataPoint[];
  slaWarningTrend: TrendDataPoint[];
  agentStats: AgentStat[];
  agents: User[];
  ticketMetrics: Record<string, any>;
}