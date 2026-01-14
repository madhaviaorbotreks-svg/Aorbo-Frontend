
export enum Role {
  Agent = 'Agent',
  TeamHead = 'Team Head',
}

export enum Team {
  Technical = 'Technical',
  Accounts = 'Accounts',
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
  agentId: string; // e.g. 'AG007'
  name: string;
  role: Role;
  team: Team;
  status?: AgentStatus;
  expertise?: string[];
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

export interface Ticket {
  id: string;
  requester: {
    id: string; // e.g. 'US015' or 'VD013'
    name: string;
    phone: string;
    email: string;
    type: 'User' | 'Vendor';
  };
  issueType: IssueType;
  category: string;
  priority: Priority;
  status: Status;
  assignedAgentId: number;
  createdAt: string;
  startedAt: string | null;
  lastUpdatedAt: string;
  issueReason: string;
  comments: Comment[];
  history: HistoryEvent[];
  source: 'Live Chat' | 'Web Form' | 'Email';
  liveChatInfo?: LiveChatInfo;
  proofImageUrl?: string;
  trekDetails?: TrekDetails;
  categoryDetails?: CategoryDetails;
  initialLiveChatAgent?: LiveChatAgent;
}

export interface DashboardStats {
  active: number;
  critical: number;
  queue: number;
  sla: number;
}