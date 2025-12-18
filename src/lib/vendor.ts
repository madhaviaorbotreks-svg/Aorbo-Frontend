import { Operator, ActionType, AuditLogEntry } from './../../types';

// API Configuration
const API_BASE_URL = 'http://localhost:3001/api';
// In a real app, this would come from a login response/cookie. 
// For this review fix, we match the server's hardcoded secret.
const AUTH_TOKEN = "secure-admin-token-12345"; 

const getHeaders = () => ({
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${AUTH_TOKEN}`
});

/**
 * Fetch operators with optional filters
 */
export const fetchOperators = async (status?: string, search?: string): Promise<Operator[]> => {
  try {
    const params = new URLSearchParams();
    if (status) params.append('status', status);
    if (search) params.append('search', search);

    const response = await fetch(`${API_BASE_URL}/operators?${params.toString()}`, {
      headers: getHeaders()
    });
    
    if (!response.ok) throw new Error('Network response was not ok');
    return await response.json();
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
    const response = await fetch(`${API_BASE_URL}/audit-logs`, {
      headers: getHeaders()
    });
    if (!response.ok) throw new Error('Failed to fetch logs');
    return await response.json();
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};

/**
 * Perform an action on an operator (Approve, Reject, Reverify)
 */
export const performOperatorAction = async (
  id: string, 
  action: ActionType, 
  payload: { reason?: string; comment?: string; vendorId?: string }
): Promise<Operator> => {
  try {
    const response = await fetch(`${API_BASE_URL}/operators/${id}/action`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ action, payload }),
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