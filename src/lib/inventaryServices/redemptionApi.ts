import { api } from './api';
import { Redemption, DashboardStats } from '../../Type/CouponTypes';

export const redemptionApi = {
  // Get all redemptions
  getAll: async (): Promise<Redemption[]> => {
    const data = await api.get<{redemptions: Redemption[], pagination: any}>('/redemptions');
    return data.redemptions;
  },

  // Get redemptions with filters
  getFiltered: async (filters: {
    couponCode?: string;
    scope?: string;
    status?: string;
    dateFrom?: string;
    dateTo?: string;
  }): Promise<Redemption[]> => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params.append(key, value);
    });
    return api.get<Redemption[]>(`/redemptions?${params.toString()}`);
  },

  // Get dashboard statistics
  getStats: async (): Promise<DashboardStats> => {
    return api.get<DashboardStats>('/redemptions/stats');
  },

  // Create redemption (for testing)
  create: async (redemption: Partial<Redemption>): Promise<{ message: string; id: string }> => {
    return api.post('/redemptions', redemption);
  },
};
