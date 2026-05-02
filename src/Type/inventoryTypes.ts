export enum TrekPolicy {
  STANDARD = 'Standard',
  FLEXIBLE = 'Flexible'
}

export enum RequestType {
  EDIT_DETAILS = 'Edit Details',
  BATCH_CANCELLATION = 'Batch Cancellation'
}

export enum TrekStatus {
  UPCOMING = 'Upcoming',
  ONGOING = 'Ongoing',
  COMPLETED = 'Completed'
}

export enum CancellationRequestStatus {
  NONE = 'NONE',
  REQUESTED = 'REQUESTED',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED'
}

export type AppView = 'inventory' | 'requests' | 'audit';

export interface InventoryFilters {
  tbrIdSearch?: string;
  operatorId?: string;
  requestStatus?: string;
  startDate?: string;
  endDate?: string;
}

export interface Vendor {
  id: string;
  name: string;
  score: number;
}

export interface Performer {
  id: string;
  name: string;
  at?: string;
}

export interface AuditEntry {
  id: string;
  actionTime: string;
  performer: Performer;
  tbr: {
    id: string;
    name: string;
  };
  action: string;
  reason: string;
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
  type: RequestType;
  tbrId: string;
  trekStatus: TrekStatus;
  vendor: Vendor;
  requestedAt: string;
  serviceName: string;
  sourceCities: string[];
  destinations: string[];
  schedule: {
    departure: string;
  };
  details: any;
  actionStatus?: 'Approved' | 'Rejected';
  performedBy?: Performer;
}

export enum CancellationPolicy {
  STANDARD = 'STANDARD',
  FLEXIBLE = 'FLEXIBLE',
  MODERATE = 'MODERATE',
  STRICT = 'STRICT'
}

export interface Booking {
  id: string;
  bookingNumber?: string;       // Human-readable: BI{YEAR}{4-digit-seq} e.g. BI20260001
  date: string;
  status: 'Active' | 'Cancelled' | 'confirmed' | 'pending' | 'cancelled' | 'completed';
  travellerName: string;
  travellerDetails: string;
  subTravellerDetails?: string;
  slots: number;
  totalAmount?: number;
  totalPaid: number;
  vendorShare: number;
  finalBaseFare?: number;
  gst5?: number;
  pf?: number;
  ti?: number;
  tiPolicyId?: string;
  fc?: number;
  fcPolicyId?: string;
  comm10?: number;
  getComm18: number;
  tds1: number;
  taxes: number;
  pendingAmount?: number;
  appPaidTotal?: number;
  realizedTotalPaid?: number;
  availableAmount?: number;
  platformFixedCharges?: number;
  remarks?: string;
  reason?: string;
  cxlId?: string;
  cxlTimeSlab?: string;
  cxlReason?: string;
  refundAmount?: number;
  deductionAmount?: number;
  /* Fix: Added missing couponDetails property */
  couponDetails?: string;
  transactionIds?: string;
  razorpayPaymentId?: string;   // Razorpay payment_id — actual transaction ID
  razorpayOrderId?: string;     // Razorpay order_id — payment intent reference
  travellerId?: string;
  supportTicketId?: string;
  supportTicketDate?: string;
}

export interface TBR {
  id: string;
  tbrId?: string; // Add tbrId if it's used as the display ID
  trekName: string;
  destination: string;
  departureTime: string;
  arrivalTime: string;
  originalPrice: number;
  discountedPrice: number;
  discountValue: number;
  cancellationPolicy: CancellationPolicy;
  isCancelled: boolean;
  isApproved: boolean;
  cancellationRequestStatus: CancellationRequestStatus | null;
  operator: {
    id: string;
    name: string;
    logo: string;
    credibilityScore: number;
    captainName?: string;
    captainPhone?: string;
  };
  bookings: Booking[];
  trekStages: TrekStage[];
  itinerary: {
    day: number;
    dayLabel: string;
    activities: string[];
  }[];
  inclusions: string[];
  exclusions: string[];
  accommodations: string[];
  activities?: any; // Grouped by category
  otherPolicies: string[];
  emergencyProtocols?: string;
  sourceCities?: string[];
  financeSummary?: {
    activePaid: number;
    activeSlots: number;
    cancelledPaid: number;
    cancelledSlots: number;
    refundsIssued: number;
    vendorShare: number;
    pendingPayments: number;
    totalBookings: number;
    activeAvailable: number;
    cancelledAvailable: number;
    totalComm?: number;
    totalPF?: number;
    gstComm?: number;
    gstBase?: number;
    tds?: number;
    cancelledVendorShare?: number;
  };
}

export interface TrekStage {
  stageName: string;
  destination: string;
  transport: 'train' | 'bus' | 'mini bus' | 'car' | 'trekking' | 'none';
  dateTime: string;
  isBoardingPoint: boolean;
  cityId?: number;
  cityName?: string;
}

export interface Batch {
  id: string;
  stages: TrekStage[];
}

export interface LogEntry {
  agentName: string;
  agentId: string;
  timestamp: string;
  changes: string;
  trekId: string;
  trekName: string;
  type: string;
}
