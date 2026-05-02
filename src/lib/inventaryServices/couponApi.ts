import { api } from './api';
import { Coupon } from '../../Type/CouponTypes';
import { normalizeStatus } from './transformers';

const getAdminBaseUrl = () => {
  // @ts-ignore - Vite env variable
  if (import.meta.env.DEV) return '';
  // @ts-ignore - Vite env variable
  const envUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';
  return envUrl.replace(/\/$/, '');
};

const getAuthHeaders = () => {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  const token = localStorage.getItem('aorboToken');
  const tempToken = localStorage.getItem('tempToken');
  if (token && token !== 'null' && token !== 'undefined') {
    headers['Authorization'] = `Bearer ${token}`;
  } else if (tempToken && tempToken !== 'null' && tempToken !== 'undefined') {
    headers['Authorization'] = `Bearer ${tempToken}`;
  }
  return headers;
};

export const couponApi = {
  // Get all coupons — calls fetch directly to avoid data.data extraction ambiguity
  getAll: async (): Promise<Coupon[]> => {
    try {
      console.log('🔍 Fetching coupons from API...');
      const url = `${getAdminBaseUrl()}/api/admin/coupons?limit=1000`;
      const res = await fetch(url, { method: 'GET', headers: getAuthHeaders() });
      
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}: ${res.statusText}`);
      }
      
      const json = await res.json();
      console.log('📦 Raw API response keys:', Object.keys(json));
      
      // Backend returns: { success: true, data: [...], pagination: {...} }
      // Extract the array from wherever it lives
      let coupons: any[];
      if (Array.isArray(json)) {
        coupons = json;
      } else if (Array.isArray(json.data)) {
        coupons = json.data;
      } else if (Array.isArray(json.coupons)) {
        coupons = json.coupons;
      } else if (json.data && Array.isArray(json.data.coupons)) {
        coupons = json.data.coupons;
      } else {
        console.error('❌ Cannot extract coupons array. Response:', JSON.stringify(json).slice(0, 300));
        return [];
      }
      
      console.log(`✅ Found ${coupons.length} coupons`);
      
      return coupons.map(coupon => {
        let config = coupon.config;
        if (typeof config === 'string' && config) {
          try { config = JSON.parse(config); } catch (e) {}
        }
        let targetVendorIds = coupon.target_vendor_ids;
        if (typeof targetVendorIds === 'string' && targetVendorIds) {
          try { targetVendorIds = JSON.parse(targetVendorIds); } catch (e) {}
        }
        return {
          ...coupon,
          config,
          target_vendor_ids: targetVendorIds,
          status: normalizeStatus(coupon.status) as any
        };
      });
      
    } catch (error: any) {
      console.error('❌ Error in couponApi.getAll:', error);
      throw error;
    }
  },

  // Get coupon by ID
  getById: async (id: string): Promise<Coupon> => {
    const coupon = await api.get<Coupon>(`/coupons/${id}`);
    
    let config = coupon.config;
    if (typeof config === 'string' && config) {
      try { config = JSON.parse(config); } catch (e) {}
    }
    
    let targetVendorIds = coupon.target_vendor_ids;
    if (typeof targetVendorIds === 'string' && targetVendorIds) {
      try { targetVendorIds = JSON.parse(targetVendorIds); } catch (e) {}
    }

    return {
      ...coupon,
      config,
      target_vendor_ids: targetVendorIds,
      status: normalizeStatus(coupon.status) as any
    };
  },

  // Create coupon
  create: async (coupon: Partial<Coupon>): Promise<{ message: string; id: string; code: string; vendor_name?: string; title?: string; target_vendor_ids?: string | string[]; targetVendorIds?: string | string[]; }> => {
    return api.post('/coupons', coupon);
  },

  // Update coupon
  update: async (id: string, coupon: Partial<Coupon>): Promise<{ message: string }> => {
    return api.put(`/coupons/${id}`, coupon);
  },

  // Toggle status
  toggleStatus: async (id: string, status: string, performerId?: string, performerName?: string): Promise<{ message: string }> => {
    return api.patch(`/coupons/${id}/status`, { status, performerId, performerName });
  },

  // Delete coupon (soft delete)
  delete: async (id: string): Promise<{ message: string }> => {
    return api.delete(`/coupons/${id}`);
  },

  // Restore deleted coupon
  restore: async (id: string): Promise<{ message: string; data: Coupon }> => {
    return api.post(`/coupons/${id}/restore`, {});
  },
};
