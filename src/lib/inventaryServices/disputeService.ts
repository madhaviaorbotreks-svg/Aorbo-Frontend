import { api } from './api';

export interface CreateDisputePayload {
  tbrId: string;
  bookingId: string;
  type: 'REFUND_DISPUTE' | 'PAYMENT_DISPUTE' | 'BOOKING_DISPUTE' | 'VENDOR_DISPUTE' | 'OTHER';
  reason: string;
  raisedById: string;
  raisedByName: string;
}

export interface ResolveDisputePayload {
  resolution: string;
  actionTaken: string;
  performedById: string;
  performedByName: string;
}

export const disputeService = {
  /**
   * Create a new dispute (support ticket)
   */
  createDispute: async (payload: CreateDisputePayload): Promise<any> => {
    return api.post<any>('/disputes', payload);
  },

  /**
   * Resolve a dispute
   */
  resolveDispute: async (
    disputeId: string,
    payload: ResolveDisputePayload
  ): Promise<any> => {
    return api.post<any>(`/disputes/${disputeId}/resolve`, payload);
  }
};
