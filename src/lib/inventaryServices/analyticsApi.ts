/**
 * Analytics API Service
 * Handles all analytics-related API calls for coupon performance data
 */

import { api } from './api';

export interface AnalyticsOverview {
  totalRevenue: number;
  totalRedemptions: number;
  totalSavings: number;
  activeCoupons: number;
  trends: {
    revenue: number;
    redemptions: number;
    savings: number;
  };
  scopeDistribution: Record<string, number>;
  redemptionByScope: Record<string, number>;
  timeSeriesData: Array<{
    date: string;
    redemptions: number;
    revenue: number;
    savings: number;
  }>;
}

export interface ScopeAnalytics {
  scope: string;
  totalCoupons: number;
  activeCoupons: number;
  totalRedemptions: number;
  totalRevenue: number;
  totalSavings: number;
  averageDiscount: number;
  topCoupons: Array<{
    code: string;
    redemptions: number;
    revenue: number;
    savings: number;
  }>;
  trends: {
    daily: Array<{ date: string; count: number; revenue: number }>;
  };
  // Scope-specific data
  influencers?: Array<{
    name: string;
    couponCode: string;
    redemptions: number;
    revenue: number;
    commission: number;
    commissionPaid: number;
    commissionPending: number;
    socialPlatforms: string[];
  }>;
  vendors?: Array<{
    vendorId: string;
    vendorName: string;
    redemptions: number;
    revenue: number;
    savings: number;
  }>;
  totalCommission?: number;
  paidCommission?: number;
  pendingCommission?: number;
}

export interface TopPerformer {
  code: string;
  scope: string;
  redemptions: number;
  revenue: number;
  savings: number;
}

export interface RedemptionHistoryItem {
  id: string;
  userId: string;
  userName: string;
  couponCode: string;
  trekName: string;
  trekId: string;
  date: string;
  platform: string;
  discountAmount: number;
  bookingAmount: number;
  status: string;
}

export interface RedemptionHistoryResponse {
  redemptions: RedemptionHistoryItem[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export const analyticsApi = {
  /**
   * Get overview analytics for all coupons
   */
  getOverview: async (params?: { 
    period?: string; 
    startDate?: string; 
    endDate?: string; 
  }): Promise<AnalyticsOverview> => {
    try {
      const queryParams = new URLSearchParams();
      if (params?.period) queryParams.append('period', params.period);
      if (params?.startDate) queryParams.append('startDate', params.startDate);
      if (params?.endDate) queryParams.append('endDate', params.endDate);
      
      const url = `/coupon-analytics/overview${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
      const response = await api.get<AnalyticsOverview>(url);
      return response;
    } catch (error) {
      console.error('Failed to fetch overview analytics:', error);
      throw error;
    }
  },

  /**
   * Get scope-specific analytics
   */
  getScopeAnalytics: async (
    scope: string, 
    params?: { startDate?: string; endDate?: string }
  ): Promise<ScopeAnalytics> => {
    try {
      const queryParams = new URLSearchParams();
      if (params?.startDate) queryParams.append('startDate', params.startDate);
      if (params?.endDate) queryParams.append('endDate', params.endDate);
      
      const url = `/coupon-analytics/${scope}${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
      const response = await api.get<ScopeAnalytics>(url);
      return response;
    } catch (error) {
      console.error(`Failed to fetch ${scope} analytics:`, error);
      throw error;
    }
  },

  /**
   * Get top performing coupons
   */
  getTopPerformers: async (params?: { 
    scope?: string; 
    limit?: number; 
  }): Promise<TopPerformer[]> => {
    try {
      const queryParams = new URLSearchParams();
      if (params?.scope) queryParams.append('scope', params.scope);
      if (params?.limit) queryParams.append('limit', params.limit.toString());
      
      const url = `/coupon-analytics/top-performers${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
      const response = await api.get<TopPerformer[]>(url);
      return response;
    } catch (error) {
      console.error('Failed to fetch top performers:', error);
      throw error;
    }
  },

  /**
   * Get redemption history with filters
   */
  getRedemptionHistory: async (params?: {
    scope?: string;
    couponCode?: string;
    startDate?: string;
    endDate?: string;
    page?: number;
    limit?: number;
  }): Promise<RedemptionHistoryResponse> => {
    try {
      const queryParams = new URLSearchParams();
      if (params?.scope) queryParams.append('scope', params.scope);
      if (params?.couponCode) queryParams.append('couponCode', params.couponCode);
      if (params?.startDate) queryParams.append('startDate', params.startDate);
      if (params?.endDate) queryParams.append('endDate', params.endDate);
      if (params?.page) queryParams.append('page', params.page.toString());
      if (params?.limit) queryParams.append('limit', params.limit.toString());
      
      const url = `/coupon-analytics/redemptions${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
      const response = await api.get<RedemptionHistoryResponse>(url);
      return response;
    } catch (error) {
      console.error('Failed to fetch redemption history:', error);
      throw error;
    }
  }
};

export default analyticsApi;