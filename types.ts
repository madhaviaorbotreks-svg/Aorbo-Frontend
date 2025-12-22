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