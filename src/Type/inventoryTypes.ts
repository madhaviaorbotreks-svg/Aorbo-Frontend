
export type PremiumStatus = 'Platinum' | 'Gold' | 'None';
export type TrekStatus = 'Upcoming' | 'Ongoing' | 'Completed' | 'Cancelled';
export type PolicyType = 'Flexible' | 'Standard';

export interface Vendor {
    id: string;
    name: string;
    logo: string;
    credibilityScore: number;
    premium: PremiumStatus;
    email: string;
    contact: string;
    joinedDate: string; // ISO format
}

export interface Captain {
    name: string;
    email: string;
    contact: string;
}

export interface Approval {
    agentName: string;
    agentId: string;
    time: string;
}

export interface Financials {
    pricePerSlot: number;
    totalCommission: number;
    totalPlatformFee: number;
    totalPlatformShare: number; // Commission + Platform Fee
    revenueFromBookings: number;
    revenueFromCancellations: number;
}

export interface TrekRecord {
    id: string;
    serviceName: string;
    destination: string;
    sourceCities: string[];
    departure: string;
    arrival: string;
    duration?: string; // e.g., "3D/2N"
    policy: PolicyType;
    slotsBooked: number;
    totalSlots: number;
    promoBadge?: string;
    vendor: Vendor;
    captain: Captain;
    status: TrekStatus;
    approval: Approval;
    financials: Financials;
}


export enum TrekPolicy {
  STANDARD = 'Standard',
  FLEXIBLE = 'Flexible'
}

export enum RequestType {
  EDIT_DETAILS = 'Edit Trek Details',
  BATCH_CANCELLATION = 'Batch Cancellation'
}

export interface ItineraryDay {
  day: number;
  title: string;
  activities: string[];
}

export interface BatchStop {
  type: 'BOARDING' | 'TREK POINT' | 'RETURN';
  mode?: string;
  location: string;
  dateTime: string;
}

export interface Accommodation {
  night: number;
  details: string;
}

export interface Trek {
  tbrId: any;
  id: string;
  seriesId?: string; // For grouping recurring treks
  status: TrekStatus;
  policy: TrekPolicy;
  serviceName: string;
  sourceCities: string[];
  destinations: string[];
  departureDate: string;
  departureTime: string;
  arrivalDate: string;
  arrivalTime: string;
  duration: string;
  operator: {
    name: string;
    tier: 'Gold' | 'Platinum' | 'Standard';
    credibilityScore: number;
    phone: string;
    email: string;
    logo?: string;
  };
  pricing: {
    original: number;
    discounted?: number;
  };
  slots: {
    total: number;
    booked: number;
  };
  captain: {
    name: string;
    phone: string;
    email: string;
  };
  approval: {
    agentName: string;
    agentId: string;
    dateTime: string;
  };
  // Detailed info for the trek page
  gallery: { type: 'video' | 'image'; url: string }[];
  itinerary: ItineraryDay[];
  routeMap: BatchStop[];
  inclusions: string[];
  exclusions: string[];
  accommodations: Accommodation[];
  activities: { category: string; items: string[] }[];
  policies: string[];
}

export interface VendorRequest {
  id: string;
  tbrId: string;
  trekStatus: TrekStatus;
  vendor: {
    name: string;
    phone: string;
    email: string;
    score: number;
  };
  serviceName: string;
  sourceCities: string[];
  destinations: string[];
  schedule: {
    departure: string;
    arrival: string;
  };
  requestedAt: string;
  type: RequestType;
  details: {
    captainChange?: {
      old: { name: string; phone: string; email: string };
      new: { name: string; phone: string; email: string };
    };
    accommodationChanges?: {
      night: string; // 'Night 1', 'Night 2', 'All', etc.
      old: string;
      new: string;
    }[];
    cancellationReason?: string;
    vendorRemarks?: string;
  };
  performedBy?: {
    name: string;
    id: string;
    at: string;
  };
  actionStatus?: 'Approved' | 'Rejected';
}

export interface AuditEntry {
  id: string;
  actionTime: string;
  performer: {
    name: string;
    id: string;
  };
  tbr: {
    id: string;
    name: string;
  };
  action: string;
  reason: string;
}

export interface PaginationState {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface Filters {
  destination_id?: string;
  vendor_name?: string;
  status?: string;
  date_from?: string;
  date_to?: string;
  search?: string;
}
