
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
  id: number;
  user_id: number;
  business_logo: string | null;
  vin_id: string | null;
  total_bookings: number;
  total_revenue: string;
  total_customers: number;
  total_cancels: string;
  avg_rating: number | null;
  total_reviews: number;
  credibility: number | null;
  user: {
    id: number;
    name: string;
    email: string;
    status: 'active' | 'inactive' | string;
    created_at: string;
  }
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
  total_vendor: number;
  total_treks: number;
  total_bookings: number;
  total_revenue: number;
  total_customers: number;
  total_cancelled: number;
  total_disputes: number;
  credibility: string;
  status_filter_used: string;
  totalReviews: number;
  usersViaCoupons: number;
  vendorTrekCancellations: number;
  rating: string;
};
