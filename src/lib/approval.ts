import { ExampleRequest, ExampleResponse } from '../../types';
import { apiCall } from './api';
import { getAuthToken } from './auth';

const API_BASE = 'http://72.61.239.111:3001/api';

const api = async <T>(url: string, options?: RequestInit): Promise<T> => {
  const token = getAuthToken();
  const res = await fetch(API_BASE + url, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...options,
  });
  const text = await res.text();
  if (!res.ok) {
    throw new Error(`API ${res.status}: ${text}`);
  }
  return JSON.parse(text) as T;
};

const qs = (params?: ExampleRequest) =>
  params
    ? `?${new URLSearchParams(
        Object.entries(params).reduce((a, [k, v]) => {
          if (v != null) a[k] = String(v);
          return a;
        }, {} as Record<string, string>)
      )}`
    : '';


export const fetchAudits = (p?: ExampleRequest): Promise<ExampleResponse> =>
  api(`/audits${qs(p)}`);

export const fetchTreks = (p?: ExampleRequest): Promise<ExampleResponse> =>
  api(`/treks${qs(p)}`);

export const fetchVendors = (p?: ExampleRequest): Promise<ExampleResponse> =>
  api(`/vendor/trekdetails/admin_trek${qs(p)}`);

export const fetchAuditVendors = (page: number = 1, limit: number = 10): Promise<ExampleResponse> =>
  api(`/vendor/trekdetails/trek/audit-logs?page=${page}&limit=${limit}`);

export const fetchDashboard = (p?: ExampleRequest): Promise<ExampleResponse> =>
  api(`/vendor/trekdetails/dashboard/trek-dashboard${qs(p)}`);

export const trekUpdate = (id: string, data:any) => {
    return apiCall(`/api/admin/admin_trek/${id}`, {
        method: "PUT", body: JSON.stringify(data),
    });
};
 
// New function to update trek status
export interface UpdateTrekStatusRequest {
  id: number;
  status: 'approved' | 'rejected';
  reject_reason?: string;
}

export interface UpdateTrekStatusResponse {
  success: boolean;
  message?: string;
  data?: any;
}

export const updateTrekStatus = async (
  data: UpdateTrekStatusRequest
): Promise<UpdateTrekStatusResponse> => {
  return api('/vendor/trekdetails/trek/update-status', {
    method: 'POST',
    body: JSON.stringify(data),
  });
};