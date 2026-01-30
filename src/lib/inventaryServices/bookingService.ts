import { api } from './api';
import { Booking } from '../../Type/inventoryTypes';

export interface CreateBookingPayload {
  tbrId: string;
  slots: number;
  travellerName: string;
  travellerDetails: string;
  couponDetails?: string;
  policyType?: 'STANDARD' | 'FLEXIBLE';
  paidAmount?: number; // Required for FLEXIBLE policy
}

export interface CancelBookingPayload {
  refundAmount: number;
  deductionAmount?: number;
  vendorShare?: number;
  reason: string;
  mode: string;
  performerId: string;
  performerName: string;
}

export interface PendingBalance {
  bookingId: string;
  tbrId: string;
  traveller_name: string;
  traveller_details: string;
  slots: number;
  total_amount: number;
  paid_amount: number;
  pending_amount: number;
  payment_status: string;
  policy_type: string;
  created_at: string;
  trek_name: string;
  departure_time: string;
  arrival_time: string;
}

export const bookingService = {
  /**
   * Create a new booking
   */
  createBooking: async (payload: CreateBookingPayload): Promise<Booking> => {
    return api.post<Booking>('/bookings', payload);
  },

  /**
   * Cancel a booking
   */
  cancelBooking: async (
    tbrId: string,
    bookingId: string,
    payload: CancelBookingPayload
  ): Promise<any> => {
    return api.post<any>(`/bookings/${tbrId}/bookings/${bookingId}/cancel`, payload);
  },

  /**
   * Get pending balances (for FLEXIBLE policy bookings)
   */
  getPendingBalances: async (filters?: {
    policyType?: string;
    paymentStatus?: string;
    vendorId?: string;
    tbrId?: string;
  }): Promise<{ count: number; bookings: PendingBalance[] }> => {
    const queryParams = new URLSearchParams();
    if (filters?.policyType) queryParams.append('policyType', filters.policyType);
    if (filters?.paymentStatus) queryParams.append('paymentStatus', filters.paymentStatus);
    if (filters?.vendorId) queryParams.append('vendorId', filters.vendorId);
    if (filters?.tbrId) queryParams.append('tbrId', filters.tbrId);

    const queryString = queryParams.toString();
    const url = `/bookings/pending-balances${queryString ? `?${queryString}` : ''}`;
    return api.get<{ count: number; bookings: PendingBalance[] }>(url);
  },

  /**
   * Get active bookings (for taxes panel)
   */
  getActiveBookings: async (filters?: {
    startDate?: string;
    endDate?: string;
    vendorId?: string;
  }): Promise<any[]> => {
    const queryParams = new URLSearchParams();
    if (filters?.startDate) queryParams.append('startDate', filters.startDate);
    if (filters?.endDate) queryParams.append('endDate', filters.endDate);
    if (filters?.vendorId) queryParams.append('vendorId', filters.vendorId);

    const queryString = queryParams.toString();
    const url = `/bookings/active${queryString ? `?${queryString}` : ''}`;
    return api.get<any[]>(url);
  },

  /**
   * Get booking summary (for taxes panel)
   */
  getBookingSummary: async (filters?: {
    startDate?: string;
    endDate?: string;
    vendorId?: string;
  }): Promise<any> => {
    const queryParams = new URLSearchParams();
    if (filters?.startDate) queryParams.append('startDate', filters.startDate);
    if (filters?.endDate) queryParams.append('endDate', filters.endDate);
    if (filters?.vendorId) queryParams.append('vendorId', filters.vendorId);

    const queryString = queryParams.toString();
    const url = `/bookings/summary${queryString ? `?${queryString}` : ''}`;
    return api.get<any>(url);
  },

  /**
   * Preview cancellation (read-only)
   */
  previewCancellation: async (
    tbrId: string,
    bookingId: string
  ): Promise<any> => {
    return api.post<any>(
      `/bookings/${tbrId}/bookings/${bookingId}/cancellation-preview`,
      {}
    );
  }
};
