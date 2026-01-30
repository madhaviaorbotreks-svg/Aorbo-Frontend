import { api } from './api';

export interface SettleViaAppPayload {
  bookingId: string;
  transactionId: string;
}

export interface SettleViaVendorPayload {
  bookingId: string;
  performedById: string;
  performedByName: string;
}

export const paymentService = {
  /**
   * Settle pending amount via App (online payment)
   */
  settleViaApp: async (payload: SettleViaAppPayload): Promise<any> => {
    return api.post<any>('/payments/settle-pending/app', payload);
  },

  /**
   * Settle pending amount via Vendor (offline payment)
   */
  settleViaVendor: async (payload: SettleViaVendorPayload): Promise<any> => {
    return api.post<any>('/payments/settle-pending/vendor', payload);
  }
};
