
export enum VendorStatus {
  Active = 'active',
  Inactive = 'inactive',
  Suspended = 'suspended',
  Banned = 'banned',
}

export enum PremiumTier {
  None = 'None',
  Gold = 'Gold',
  Platinum = 'Platinum',
  Silver = 'Silve r',
  Bronze = 'Bronze'
}

export enum TrekStatus {
  Ongoing = 'ongoing',
  Completed = 'completed',
  Upcoming = 'upcoming',
  Cancelled = 'cancelled',
}

export interface Pagination {
  totalRecords:number;
  currentPage:number;
  totalPages:number;
  pageSize:number;
 }
export interface Vendor {
  id: string;
  user_id:number;
  companyName:string;
  business_name: string;
  business_type:string;
  business_entity:string;
  business_address:string;
  createdAt:Date;
  vin_id: string,
  city: string,
  creditScore : number;
  gstin:string;
  id_proof_path:string,
  pan_card_path:string,
  cancelled_cheque_path:string,
  gstin_certificate_path:string,
  msme_certificate_path:string,
  shop_establishment_path:string,
  application_status: string,
  business_logo: string,
  labour_license_path: string,
  business_license_path: string,
  experience_certificate_path: string,
  insurance_policy_path: string,
  bank_name:string,
  companyAddress: string;
  ownerName: string;
  ownerAddress: string;
  location:string;
  address: string;
  yoe: number;
  premiumTier: PremiumTier;
  credibilityScore: number;
  contact: {
    email: string;
    phone: string;
  };
   OperatorDetails: {
    operatorEmail: string;
    operatorMobile: string;
    operatorName:string;
  };
  status: VendorStatus;
  lastLogoutAddress: string;
  gstNumber?: string;
  businessType: string;
  businessEntity: string;
  panNumber: string;
  adminNotes?: string;
  documents: {
    idProof: string;
    panCard: string;
    cancelledCheque: string;
    gstinCertificate?: string;
    msmeCertificate?: string;
    businessEntityDoc: string;
  };
  bankDetails: {
    accountHolder: string;
    bankName: string;
    ifsc: string;
    accountNumber: string;
  };
  account_holder_name:string,
  bankName:string,
  account_number:string,
  ifsc_code:string,
  rating: {
    average: number;
    cancellations: number;
    disputes: number;
  };
  trekRoutes: TrekRouteSummary;
  trekManagement: Trek[];
  cancellations: Cancellation[];
  disputes: Dispute[];
  wallet: Wallet;
  supportTickets: SupportTicket[];
  coupons: Coupon[];
  notifications: Notification[];
  auditTrail: AuditLog[];
  reviewSummaries: ReviewSummary[];
}

export interface ReviewSummary {
  destination: string;
  uniqueBatches: number;
  averageRating: number;
  totalReviews: number;
}

export interface TrekRouteSummary {
  destinationCount: number;
  mostRouted: string;
  totalTreks: number;
  mostRated: string;
  avgRating: number;
  customersAttracted: number;
  routes: TrekRoute[];
}

export interface TrekRoute {
  id: string;
  destination: string;
  treksCompleted: number;
  avgRating: number;
  customers: number;
}

export interface Trek {
  tbrId: string;
  trek:string;
  trekName:string;
  availableSlots:number;
  sourceCities:[];
  serviceName: string;
  sourceCity: string;
  destination: string;
  departure: string; 
  totalSlots: number;
  Start_date: string;
  end_date: string;
  bookedSlots: number;
  arrival: string;   
  approvedAt: string;
  date:string;
  slots: {
    booked: number;
    total: number;
    cancelled: number;
  };
  historical_revenue:number;
  total_customers:number;
  duration: string;
  status: TrekStatus;
  price: number;
  revenueGenerated: number;
  bookedCustomers: Customer[];
  inclusions: string[];
  exclusions: string[];
  stages: TrekStage[];
  accommodations: Accommodation[];
  financialBreakdown?: TrekFinancials;
}

export interface TrekFinancials {
    policy: 'Standard Policy' | 'Flexible Policy';
    bookingsAmount: number;
    bookingCount: number;
    cancellationAmount: number;
    cancelledTravelers: number;
    disputeAmount: number;
    paybackAmount: number;
    platformCharges: number;
    platformChargeDetails: string;
    netAmount: number;
}

export interface Customer {
    id: string;
    name: string;
    email: string;
    phone: string;
    slotsBooked: number;
    revenue: number;
    paymentPolicy: 'Partial' | 'Full';
    bookingPolicy: 'Standard' | 'Flexible';
    platformShare: number;
    vendorShare: number;
}

export interface TrekStage {
    type: 'boarding' | 'meeting' | 'return';
    location: string;
    station: string;
    datetime: string;
    transport: 'train' | 'bus' | 'flight';
}

export interface Accommodation {
    night: number;
    type: string;
    location: string;
}

export interface Cancellation {
  tbrId: string;
  dateTime: string;
  reason: string;
  trekDate:string;
  amount:number;
  totalTravelers:number;
  status:String;
  type: 'Vendor' | 'Admin';
  refundStatus: 'Completed' | 'Pending' | 'Failed';
  refundAmount: number;
  bookingPolicy: 'Standard' | 'Flexible';
  platformShare: number;
  vendorShare: number;
  cancelReason:String;
  cancelBy:String;
}

export interface Dispute {
  id: string;
  supportTicketId: string;
  supportTicketDateTime: string;
  bookingId: string;
  bookingDateTime: string;
  tbrId: string;
  serviceName: string;
  userId: string;
  userName: string;
  agentId: string;
  agentName: string;
  category: string;
  agentReason: string;
  status: 'Resolved' | 'In Progress' | 'Escalated' | 'Pending';
  dateTime: string;
  keyword: string;
  lastUpdated: string;
  lastUpdatedByAgent: string;
  lastUpdatedByAgentId: string;
  sla: string;
  resolution?: string;
  resolvedDate?: string;
}

export interface Wallet {
  id: string;
  status: 'Active' | 'Freeze' | 'Ban' | 'Flagged';
  totalEarnings: number;
  totalWithdrawn: number;
  avgRevenuePerTrek: number;
  availableBalance: number;
  lockedBalance: number;
  pendingRefundBalance: number;
  withdrawals: WithdrawalRequest[];
  transactions: Transaction[];
}

export interface WithdrawalRequest {
    id: string;
    date: string;
    amount: number;
    details: string;
    status: 'Paid' | 'Pending' | 'Rejected' | 'Processing';
}

export interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  status: 'Completed' | 'Pending' | 'Failed';
  type: 'Credit' | 'Debit';
  evidenceUrl?: string;
}

export interface SupportTicket {
  id: string;
  dateTime: string;
  agentId: string;
  agentName: string;
  category: string;
  agentReason: string;
  status: 'Resolved' | 'In Progress' | 'Escalated' | 'Pending';
  lastComment: string;
}

export interface Coupon {
  id: string;
  code: string;
  description: string;
  creationDate: string;
  startDate: string;
  expiryDate: string;
  usersAttracted: number;
  status: 'Active' | 'Expired' | 'Used';
  type: 'Percentage' | 'Fixed Amount' | 'Group Discount';
  discountValue: number;
  assignedTbrIds: string[];
}

export interface Notification {
  id: string;
  timestamp: string;
  type: 'Push' | 'SMS' | 'Email';
  category: 'Booking' | 'Approval' | 'Dispute' | 'Resolved' | 'Cancellations' | 'Wallet';
  message: string;
  status: 'Sent' | 'Delivered' | 'Failed';
  createdAt: string;
  customer_id: number;
  notification_id: string;
  updatedAt: string;
  vendor_id: number;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  user: string;
  performedByName: string;
  performedById: string;
  action: string;
  reason: string;
  details: string | { field: string; oldValue: string; newValue: string; };
}

export interface DashboardData {
  completed: number;
  ongoing: number;
  cancelled: number;
  upcoming: number;
  activeBookings: number;
  slotsCancelled: number;
  totalTreks?: number;
  totalRevenue?: number;
}
export interface Analytics {
  totalCancelledBatches:number,
  totalRefundAmount:number,
  platformRevenueLoss:number
}

export interface AnalyticsPeriod {
  earnings: number;
  refunds: number;
  cancellations: number;
}

export interface WalletBalance {
  availableBalance: number;
  lockedBalance: number;
  totalEarnings: number;
  totalBalance: number;
  lastWithdrawalDate: string | null;
  nextWithdrawalDate: string;
  canWithdrawNow: boolean;
  analytics: {
    "7days": AnalyticsPeriod;
    "30days": AnalyticsPeriod;
  };
}
export interface DisputeData {
  id: string;
  dispute_id: string;
  booking_id: number;
  amount: number;
  amount_per_person: number;
  total_travelers: number;
  reason: string;
  status: "open" | "in_progress" | "resolved" | "closed";
  issue_type: string;
  issue_category: string;
  priority: "low" | "medium" | "high" | "urgent";
  sla: string;            // e.g. "72h"
  sla_hours: number;
  created_at: string;     // ISO date string
  updated_at: string;     // ISO date string
  trek_title: string;
  batch_tbr_id: string;
  batch_start_date: string; // YYYY-MM-DD
  booking_status: "pending" | "confirmed" | "cancelled";
  resolution_notes: string;
  resolved_at: string;
}
export interface Withdrawal {
  id: number;
  withdrawal_id: string;
  amount: number;
  tbrs_count: number;
  status: "pending" | "approved" | "rejected" | "processing" | "completed";
  notes: string;
  rejected_reason: string | null;
  withdrawal_date: string;       // ISO date string
  status_change_date: string;    // ISO date string
}
export interface VendorInfo {
  vendor_id: string;
  total_coupons: number;
  active_coupons: number;
  inactive_coupons: number;
  expired_coupons: number;
  pending_coupons: number;
  approved_coupons: number;
  rejected_coupons: number;
}

export interface RatingSummary {
  trekId: number;
  trekName: string;
  averageRating: number;
  totalRatings: number;
  totalBatches: number;
  uniqueCustomers: number;
}
