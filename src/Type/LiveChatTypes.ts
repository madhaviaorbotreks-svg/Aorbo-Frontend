export enum TicketStatus {
  QUEUED = 'queued',
  ACTIVE = 'active', // Currently being handled (Max 3)
  RESOLVED = 'resolved',
  ESCALATED = 'escalated',
  CANCELLED = 'cancelled'
}

export enum SenderType {
  AGENT = 'AGENT',
  VENDOR = 'VENDOR',
  SYSTEM = 'SYSTEM'
}

export interface Message {
  id: string;
  sender: SenderType;
  text: string;
  timestamp: Date;
  images?: string[];
  sender_id: string | number;
  receiver_id: string | number;
  sender_type: string | number;
  message_type: string | number;
  chat_id: string | number;
  is_read?: boolean;
  read_at?: Date;
  file_url?: string;
}

export interface Ticket {
  id: string;
  vendorId: string;
  vendorName: string;
  issueType?: string;
  status: TicketStatus;
  messages: Message[];
  createdAt: Date;
  lastActivityAt: Date;
  agentId?: string;
  ticket_id?: string;
  description?: string;
  unreadCount: number;
  timerStartedAt?: Date; // For the 4-minute compliance
}

export interface AgentProfile {
  id: string;
  name: string;
  email?: string;
  avatar?: string;
  shift?: 'Morning' | 'Afternoon' | 'Night';
  totalAssigns?: number;
}

export interface Notification {
  id: string;
  type: 'warning' | 'info' | 'error' | 'success';
  message: string;
  timestamp: Date;
}

export interface EscalationOption {
  id: string;
  label: string;
}

export interface LoginResponse {
  token: string;
  agent: AgentProfile;
}

export interface AuthError {
  message: string;
  remainingTime?: number; // in seconds, if locked
}