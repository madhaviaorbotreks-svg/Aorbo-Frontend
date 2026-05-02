import { api } from './api';
import { DashboardStats, TrendDataPoint, TimeFilter } from '../../Type/CouponTypes';

interface DashboardStatsResponse extends DashboardStats {
  trends?: {
    revenueTrend: number;
    redemptionsTrend: number;
    savingsTrend: number;
  } | null;
}

interface ScopeDistribution {
  name: string;
  value: number;
  color: string;
}

export const dashboardApi = {
  async getStats(timeFilter: TimeFilter = 'ALL', fromDate?: string, toDate?: string): Promise<DashboardStatsResponse> {
    const params = new URLSearchParams();
    if (timeFilter) params.append('timeFilter', timeFilter);
    if (fromDate) params.append('fromDate', fromDate);
    if (toDate) params.append('toDate', toDate);

    return api.get<DashboardStatsResponse>(`/dashboard/stats?${params.toString()}`);
  },

  async getTrendData(timeFilter: TimeFilter = 'ALL', fromDate?: string, toDate?: string): Promise<TrendDataPoint[]> {
    const params = new URLSearchParams();
    if (timeFilter) params.append('timeFilter', timeFilter);
    if (fromDate) params.append('fromDate', fromDate);
    if (toDate) params.append('toDate', toDate);

    return api.get<TrendDataPoint[]>(`/dashboard/trend?${params.toString()}`);
  },

  async getScopeDistribution(timeFilter: TimeFilter = 'ALL', fromDate?: string, toDate?: string): Promise<ScopeDistribution[]> {
    const params = new URLSearchParams();
    if (timeFilter) params.append('timeFilter', timeFilter);
    if (fromDate) params.append('fromDate', fromDate);
    if (toDate) params.append('toDate', toDate);

    return api.get<ScopeDistribution[]>(`/dashboard/scope-distribution?${params.toString()}`);
  }
};
