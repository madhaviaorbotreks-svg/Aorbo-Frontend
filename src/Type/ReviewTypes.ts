

export enum ReviewStatus {
  PUBLISHED = 'PUBLISHED',
  ADMIN_FLAGGED = 'ADMIN_FLAGGED',
  VENDOR_FLAGGED = 'VENDOR_FLAGGED',
  REJECTED = 'REJECTED',
  ARCHIVED = 'ARCHIVED',
  SUPPRESSED = 'SUPPRESSED',
}

export type TrekHighlight = 'Safety & Security' | 'Organizer Manner' | 'Trek Planning' | 'Women Safety';

export type AuditAction = 'SUBMITTED' | 'PUBLISHED' | 'FLAGGED' | 'FLAG_DISMISSED' | 'REJECTED' | 'SUPPRESSED';

export interface AuditLogEntry {
  id: string;
  action: AuditAction;
  performedBy: string;
  timestamp: string;
  details?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  status: 'ACTIVE' | 'SUSPENDED' | 'BANNED';
  joinedDate: string;
}

export interface Vendor {
  id: string;
  name: string;
  credibilityScore: number; // 0-5
  totalReviews: number;
  responseRate: number; // 0-100
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
}

export interface Review {
  id: string;
  bookingId: string;
  trekId: string; // TBR-XXX
  trekName: string;
  vendorId: string;
  vendorName: string;
  userId: string;
  user: User;
  rating: number; // 1-5
  content: string;
  highlights?: TrekHighlight[];
  status: ReviewStatus;
  createdAt: string; // ISO String
  flagReason?: string;
  aiAnalysis?: string; // Cache for AI result
  auditLog: AuditLogEntry[];
}

export interface DashboardMetrics {
  totalReviews: number;
  avgRating: number;
  positiveSentiment: number;
  criticalIssues: number;
}
