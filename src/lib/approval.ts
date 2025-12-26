// approval.ts
import { ExampleRequest, ExampleResponse } from './../../types';
const API_BASE_URL = 'http://72.61.239.111:3001/api';

export async function apiClient<T = any>(
  url: string, options?: RequestInit
): Promise<T> {
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {}),
    },
  });
  if (!response.ok) {
    throw new Error(`API error: ${response.status}`);
  }
  return response.json();
}

// Helper to build query string
const buildQuery = (params?: ExampleRequest): string => {
  if (!params) return '';
  const query = new URLSearchParams(
    Object.entries(params).reduce((acc, [key, value]) => {
      if (value !== undefined && value !== null) {
        acc[key] = String(value);
      }
      return acc;
    }, {} as Record<string, string>)
  );

  return query.toString() ? `?${query.toString()}` : '';
};

// Audit APIs
export async function fetchAudits(params?: ExampleRequest): Promise<ExampleResponse> {
  return apiClient(
    `${API_BASE_URL}/audits${buildQuery(params)}`,
    { method: 'GET' }
  );
}

// Trek APIs
export async function fetchTreks(params?: ExampleRequest): Promise<ExampleResponse> {
  return apiClient(
    `${API_BASE_URL}/treks${buildQuery(params)}`,
    { method: 'GET' }
  );
}

// Vendor APIs
export async function fetchVendors(params?: ExampleRequest): Promise<ExampleResponse> {
  return apiClient(
    `${API_BASE_URL}/vendors${buildQuery(params)}`,
    { method: 'GET' }
  );
}
