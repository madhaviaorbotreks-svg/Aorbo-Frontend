import { Operator, ActionType, AuditLogEntry } from './../../types';
import { apiCall } from "./api";

// API Configuration

/**
 * Fetch operators with optional filters
 */
export const fetchOperators = async (status?: string, search?: string): Promise<Operator[]> => {
  try {
    let endpoint = '/api/vendor/vindetails';
    // conditional API
    if (status === 'KYC_UPDATE_PENDING') {
      endpoint = '/api/vendor/vindetails/kyc/kyc-pending-list';
    }
    const params = new URLSearchParams();
    if (status) params.append('status', status);
    if (search) params.append('search', search);

    const finalEndpoint =
      params.toString() ? `${endpoint}?${params.toString()}` : endpoint;

      const response = await apiCall(finalEndpoint);
    return response?.data ?? [];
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
    const response = await apiCall('/api/vendor/vindetails/logs/audit-logs');
    return response ?? [];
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
  payload: { reason?: string; comment?: string; vendorId?: string; emailSubject?: string; emailBody: string; emailBodyHtml:string }
): Promise<Operator> => {
  try {
    const response = await apiCall('/api/vendor/vindetails/change-status', {
      method: 'POST',
      body: JSON.stringify({
        vendor_id: Number(vendorId),
        status: action,
        reason: payload?.emailBodyHtml
      })
    });

    return response?.data;
  } catch (error) {
    console.error('API Action Error:', error);
    throw error;
  }
};

/**
 * Simulates a mobile app update (For testing purposes)
 */
export const submitKycUpdate = async (id: string, updates: Partial<Operator>) => {
  try {
    const response = await apiCall(`/api/operators/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    });
    return response;
  } catch (error) {
    console.error('Update Error:', error);
    throw error;
  }
};