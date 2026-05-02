import { ExampleRequest, ExampleResponse } from '../../types';
import { apiCall } from './api';
import { getAuthToken } from './auth';

// FIX: Ensure API_BASE_URL is correctly constructed
// In production: VITE_API_BASE_URL = https://api.aorbotreks.co.in
// In dev: VITE_API_BASE_URL = http://localhost:3001
// Result: API_BASE = https://api.aorbotreks.co.in/api or http://localhost:3001/api
const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001') + '/api';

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

export const fetchVendors = (p?: ExampleRequest, init?: RequestInit): Promise<ExampleResponse> => {
  // If trek_status is 'rejected', call the general treks endpoint with filters
  if (p?.trek_status === 'rejected') {
    return api(`/admin/treks${qs({ ...p, approval_status: 'rejected' })}`, init);
  }
  // Otherwise, call the pending treks endpoint
  return api(`/admin/treks/pending${qs(p)}`, init);
};

// BUGFIX [AL-3] [AL-15]: Added search, action, agent filter params for server-side filtering.
// Filter changes now trigger a fresh API call with updated params.
export const fetchAuditVendors = (page: number = 1, limit: number = 10, search?: string, action?: string, agent?: string): Promise<ExampleResponse> => {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (search) params.set('search', search);
  if (action && action !== 'all') params.set('action', action);
  if (agent && agent !== 'all') params.set('vendor_search', agent);
  return api(`/vendor/trekdetails/trek/audit-logs?${params.toString()}`);
};

// BUGFIX [AL-5]: Fetches distinct agents list from dedicated endpoint (not derived from current page).
export const fetchAuditAgents = (): Promise<ExampleResponse> =>
  api(`/vendor/trekdetails/trek/audit-agents`);

// BUGFIX [AL-12]: Fetches ALL matching audit log records for CSV export (no pagination limit).
export const exportAuditLogs = (params: { search?: string; action?: string; agent?: string }): Promise<ExampleResponse> => {
  const p = new URLSearchParams();
  if (params.search) p.set('search', params.search);
  if (params.action && params.action !== 'all') p.set('action', params.action);
  if (params.agent && params.agent !== 'all') p.set('vendor_search', params.agent);
  return api(`/vendor/trekdetails/trek/audit-logs/export?${p.toString()}`);
};

export const fetchDashboard = (p?: ExampleRequest): Promise<ExampleResponse> =>
  api(`/vendor/trekdetails/dashboard/trek-dashboard${qs(p)}`);

export const trekUpdate = (id: string, data: any) => {
  return apiCall(`/api/admin/admin_trek/${id}`, {
    method: "PUT", body: JSON.stringify(data),
  });
};

// Update trek status (approve/reject)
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
  const { id, status, reject_reason } = data;
  
  // Call the correct admin endpoint: POST /admin/treks/:id/review
  return api(`/admin/treks/${id}/review`, {
    method: 'POST',
    body: JSON.stringify({
      action: status === 'approved' ? 'approve' : 'reject',
      admin_notes: reject_reason || ''
    }),
  });
};