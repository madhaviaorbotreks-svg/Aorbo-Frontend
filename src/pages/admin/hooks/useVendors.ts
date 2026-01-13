import { useState, useEffect, useCallback } from 'react';
import type { Vendor } from '../../../Type/vendorManagementTypes';
import { apiVendorManagement } from '../../../lib/vendorManaService';

interface VendorParams {
  page?: number;
  limit?: number;
  status?: string;
  premium_tier?: string;
  location?: string;
  min_yoe?: number;
  search?: string;
  date_range?: { from: string; to: string };
}

export const useVendors = (initialParams: VendorParams = {}) => {
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchVendors = useCallback(async (params: VendorParams = {}) => {
    try {
      setLoading(true);
      setError(null);
      
      const queryParams: Record<string, any> = {
        page: params.page || 1,
        limit: params.limit || 20,
        ...params,
      };

      const response = await apiVendorManagement.getVendorManagementList(queryParams);
      
      // Adjust based on your API response structure - log response to confirm
      // Common patterns:
      // { data: Vendor[], total: number, page: number, limit: number }
      setVendors(response.data?.vendors || response.data || response.vendors || []);
      setTotal(response.total || response.data?.length || 0);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch vendor list');
      setVendors([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchVendors(initialParams);
  }, [fetchVendors, initialParams]);

  const refetch = fetchVendors;

  return { 
    vendors, 
    total, 
    loading, 
    error, 
    refetch,
    fetchVendors // for manual filtering/pagination
  };
};
