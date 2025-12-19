import { Operator, ActionType, AuditLogEntry } from './../../types';

// API Configuration
const API_BASE_URL = 'http://72.61.239.111:3001/api';
// In a real app, this would come from a login response/cookie. 
// For this review fix, we match the server's hardcoded secret.
const AUTH_TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwidXNlcl9pZCI6MiwiZW1haWwiOiJoaW1hbGF5YW5AYW9yYm8uY29tIiwicm9sZSI6InZlbmRvciIsImlhdCI6MTc2NjEyNDc0NSwiZXhwIjoxNzY2NzI5NTQ1fQ.XV5k_offtZORH65n_UDLoa9RGgvmS8zRGh4w0_UYnik"//"secure-admin-token-12345"; 

const getHeaders = () => ({
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${AUTH_TOKEN}`
});

/**
 * Fetch operators with optional filters
 */
export const fetchOperators = async (status?: string, search?: string): Promise<Operator[]> => {
  try {
    let endpoint = '/vendor/vindetails';
    // 🔥 conditional API
    if (status === 'KYC_UPDATE_PENDING') {
      endpoint = '/vendor/vindetails/kyc/kyc-pending-list';
    }
    const params = new URLSearchParams();
    if (status) params.append('status', status);
    if (search) params.append('search', search);

    const url = `${API_BASE_URL}${endpoint}${
      params.toString() ? `?${params.toString()}` : ''
    }`;
    const response = await fetch(url, {
      headers: getHeaders()
    });
    
    if (!response.ok) throw new Error('Network response was not ok');
    const json = await response.json();
    return json.data ?? [];
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};

/**
 * Fetch audit logs
 */
export const fetchAuditLogs = async (): Promise<AuditLogEntry[]> => {
  try {
    const response = await fetch(`${API_BASE_URL}/vendor/vindetails/logs/audit-logs`, {
      headers: getHeaders()
    });
    if (!response.ok) {
      throw new Error('Failed to fetch logs');
    }
    const json = await response.json();
    return json;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};

/**
 * Perform an action on an operator (Approve, Reject, Reverify)
 */
export const performOperatorAction = async (
  vendorId: string, 
  action: ActionType, 
  payload: { reason?: string; comment?: string; vendorId?: string }
): Promise<Operator> => {
  try {
    const response = await fetch(`${API_BASE_URL}/vendor/vindetails/change-status`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({        
          vendor_id: Number(vendorId),
          status: action,
          reason: payload.reason ?? ''
       }),
    });

    if (!response.ok) throw new Error('Action failed');
    const data = await response.json();
    return data.operator;
  } catch (error) {
    console.error('API Action Error:', error);
    throw error;
  }
};

/**
 * Simulates a mobile app update (For testing purposes from the browser console)
 */
export const submitKycUpdate = async (id: string, updates: Partial<Operator>) => {
  try {
    const response = await fetch(`${API_BASE_URL}/operators/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(updates),
    });
    return await response.json();
  } catch (error) {
    console.error('Update Error:', error);
    throw error;
  }
};