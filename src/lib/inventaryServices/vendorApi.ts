import { api } from './api';
import { Vendor, VendorRequest } from '../../Type/CouponTypes';

export const vendorApi = {
  // Get all vendors
  getAll: async (): Promise<Vendor[]> => {
    const data = await api.get<{vendors: any[], pagination: any}>('/vendors');
    return (data.vendors || []).map(v => ({
      id: v.id,
      name: v.business_name || (v.user?.name) || 'Unnamed Vendor',
      region: [v.city, v.state].filter(Boolean).join(', ') || v.business_address || 'N/A',
      tier: v.tier || 'STANDARD',
      credibilityScore: v.credibility_score ? Number(v.credibility_score) : 0,
      performanceRating: 0, // Placeholder if not in DB yet
      usageCount: 0 // Placeholder
    })) as Vendor[];
  },

  // Get vendor by ID
  getById: async (id: string): Promise<Vendor> => {
    const v = await api.get<any>(`/vendors/${id}`);
    return {
      id: v.id,
      name: v.business_name || (v.user?.name) || 'Unnamed Vendor',
      region: [v.city, v.state].filter(Boolean).join(', ') || v.business_address || 'N/A',
      tier: v.tier || 'STANDARD',
      credibilityScore: v.credibility_score ? Number(v.credibility_score) : 0,
      performanceRating: 0,
      usageCount: 0
    } as Vendor;
  },

  // Vendor Requests
  requests: {
    getAll: async (): Promise<VendorRequest[]> => {
      return api.get<VendorRequest[]>('/vendor-requests');
    },

    create: async (request: Partial<VendorRequest>): Promise<{ message: string; id: string }> => {
      return api.post('/vendor-requests', request);
    },

    approve: async (id: string, processedBy: string): Promise<{ message: string }> => {
      return api.put(`/vendor-requests/${id}/approve`, { processedBy });
    },

    reject: async (id: string, processedBy: string, reason?: string): Promise<{ message: string }> => {
      return api.put(`/vendor-requests/${id}/reject`, { processedBy, reason });
    },
  },
};
