import { Operator, ActionType, AuditLogEntry } from './../../types';
import { apiCall } from "./api";

// API Configuration

/**
 * Fetch operators with optional filters and pagination
 * BUG FIX #7: Added pagination support (page, limit parameters)
 */
export const fetchOperators = async (
  status?: string | string[], 
  search?: string,
  page: number = 1,
  limit: number = 10
): Promise<{ operators: Operator[]; pagination: any }> => {
  try {
    let endpoint = '/api/vendor/vindetails';
    // conditional API
    if (status === 'KYC_UPDATE_PENDING') {
      endpoint = '/api/vendor/vindetails/kyc/kyc-pending-list';
    }
    const params = new URLSearchParams();
    
    // Handle both single status and array of statuses
    if (status) {
      if (Array.isArray(status)) {
        // For multiple statuses, send as comma-separated values or multiple params
        status.forEach(s => params.append('status', s));
      } else {
        params.append('status', status);
      }
    }
    
    if (search) params.append('search', search);
    
    // BUG FIX #7: Add pagination parameters
    params.append('page', page.toString());
    params.append('limit', limit.toString());

    const finalEndpoint =
      params.toString() ? `${endpoint}?${params.toString()}` : endpoint;

    const response = await apiCall(finalEndpoint);
    
    // BUG FIX #7: Return both operators and pagination data
    return {
      operators: response?.data ?? [],
      pagination: response?.pagination ?? {
        current_page: 1,
        total_pages: 1,
        total_count: 0,
        per_page: limit,
        has_next: false,
        has_prev: false
      }
    };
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