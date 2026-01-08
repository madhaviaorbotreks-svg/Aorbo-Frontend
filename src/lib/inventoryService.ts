import { getAuthToken } from './auth';
const API_BASE = `${import.meta.env.VITE_API_BASE_URL}/api`;
const token = getAuthToken();

const api = async (url: string, options?: RequestInit) => {
  const res = await fetch(API_BASE + url, {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    ...options,
  });
  
  if (!res.ok) throw new Error(`API Error: ${res.status}`);
  return res.json();
};

export const fetchTrekList = (params?: any) => 
  api(`/vendor/trekdetails/trek/batch-data?${new URLSearchParams(params)}`);

export const updateTrekStatus = (data: any) => 
  api('/vendor/trekdetails/trek/update-status', {
    method: 'POST',
    body: JSON.stringify(data),
  });