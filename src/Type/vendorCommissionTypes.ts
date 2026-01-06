
export enum SectorName {
  Low = 'Low Credibility',
  Medium = 'Medium Credibility',
  High = 'High Credibility',
}

export enum VendorStatus {
  Active = 'Active',
  Suspended = 'Suspended',
  Banned = 'Banned',
}

export interface Vendor {
  id: string;
  name: string;
  contactEmail: string;
  contactPhone: string;
  status: VendorStatus;
  credibilityScore: number;
  riskScore: number;
  avgRating: number;
  avgResolutionDays: number; // New metric for Credibility Score
  vendorFaultCancellations: number; // New metric for Credibility Score
  totalRevenue: number;
  disputesCount: number;
  cancellationsCount: number;
  lastLogin: Date;
  totalTreks: number;
}

export interface CommissionHistoryEntry {
  timestamp: Date;
  user: string;
  oldCommission: number;
  newCommission: number;
  oldValidFrom: Date;
  newValidFrom: Date;
  oldValidTo: Date;
  newValidTo: Date;
}

export interface Sector {
  name: SectorName;
  currentCommission: number;
  validFrom: Date;
  validTo: Date;
  isLocked: boolean;
  vendors: Vendor[];
  history: CommissionHistoryEntry[];
}

export type ModalState =
  | { name: 'edit'; sector: Sector }
  | { name: 'history'; sector: Sector }
  | { name: 'vendors'; sectorName: SectorName }
  | null;

// --- Tour Types ---
export interface TourStep {
  targetId: string;
  title: string;
  content: string;
  codeSnippet?: string;
  position?: 'top' | 'bottom' | 'left' | 'right' | 'center';
  actionRequired?: boolean;
}
