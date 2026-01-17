
export interface BookingLogItem {
    bookingId: string;
    customerName: string;
    customerId: string;
    tbrId: string;
    bookingDate: string; // Expected format: YYYY-MM-DD HH:mm
    bookingAmount: number;
    status: 'Completed' | 'Confirmed' | 'Pending' | 'Cancelled';
}

export interface CancellationLogItem {
    id: string;
    tbrId: string; // The specific TBR identifier for the cancelled booking
    dateTime: string; // Expected format: YYYY-MM-DD HH:mm
    reason: string;
    type: 'Self' | 'Auto';
    cancelledBy: 'Admin' | 'Vendor'; // Who initiated the cancellation
    refundStatus: 'Completed' | 'Pending' | 'Failed';
    refundAmount: number;
}

export interface PendingDisputeItem {
    disputeId: string;
    tbrId: string;
    keyword: string;
    dateTime: string; // Expected format: YYYY-MM-DD HH:mm
    lastUpdated: string; // Expected format: YYYY-MM-DD HH:mm
    sla: string;
}

export interface SuspensionRecord {
    date: string; // Expected format: YYYY-MM-DD HH:mm
    duration: number; // in days
    reason: string;
    by: string; // Admin name
}

export interface Vendor {
    id: string;
    rank: number;
    name: string;
    email: string;
    logo: string;
    revenue: number;
    bookings: number;
    customersAttracted: number;
    cancellations: number;
    disputes: number;
    avgRating: number;
    credibilityScore: number;
    riskScore: number;
    region: 'North' | 'South' | 'East' | 'West';
    companyLocation: string; // Corporate headquarters or base city
    trekType: 'Himalayan' | 'Coastal' | 'Forest' | 'Desert';
    vendorType: 'Platinum' | 'Gold' | 'Normal';
    status: 'Active' | 'On Hold' | 'Suspended' | 'Banned';
    avgResponseTime: number; // in hours
    onTimePercentage: number;
    avgResolutionTimeInDays: number;
    performanceHistory: { month: string; revenue: number; bookings: number; disputes: number }[];
    cancellationReasons?: { reason: string, value: number }[];
    disputeCategories?: { category: string, value: number }[];
    reviews?: {
        id: string;
        date: string;
        bookingId: string;
        trekId: string;
        rating: number;
        comment: string;
        user: string;
        userId: string;
        flagged: boolean;
    }[];
    improvementSuggestions: string[];
    cancellationLog?: CancellationLogItem[];
    pendingDisputes?: PendingDisputeItem[];
    bookingLog?: BookingLogItem[];
    destinations?: string[];
    destinationBreakdown?: { name: string; bookings: number }[];
    joinDate: string; // Expected format: YYYY-MM-DD HH:mm
    totalTreks: number;
    activeTreks: number;
    promotionUsage: number;
    activityLog: { date: string, count: number }[];
    uniqueUsersViaCoupons: number;
    suspensionHistory?: SuspensionRecord[];
}

export interface Kpi {
    title: string;
    value: string;
    description: string;
    type: 'positive' | 'negative' | 'neutral' | 'warning';
}

export type DateRange = 'Today' | 'This Week' | 'This Month' | 'Custom';

export interface FilterOptions {
    vendorType: string;
    status: string;
    minCredibility: number;
    destination: string;
}

export interface SmartInsight {
    id: number;
    type: 'Alert' | 'Growth' | 'Achievement';
    text: string;
}

export interface Destination {
    name: string;
    bookings: number;
    image: string;
}

export interface RatedDestination {
    name: string;
    avgRating: number;
    image: string;
    ratingCount: number;
}

export interface ComparisonMetric {
    metric: string;
    platinumDisplay: string;
    goldDisplay: string;
    normalDisplay: string;
    platinumRaw: number;
    goldRaw: number;
    normalRaw: number;
}

export interface PerformanceComparison {
    performanceMetrics: ComparisonMetric[];
    operationalHealth: ComparisonMetric[];
    customerEngagement: ComparisonMetric[];
}

export interface Notification {
    id: string;
    title: string;
    message: string;
    time: string;
    type: 'alert' | 'info' | 'success';
    isRead: boolean;
}

export interface DashboardApiResponse {
  total_vendors: number;
  total_treks: number;
  total_bookings: number;
  total_revenue: number;
  total_customers: number;
  avg_cs_score: string;
  total_cancelled: number;
  total_disputes: number;
  credibility: string;
  status_filter_used: string;
};
