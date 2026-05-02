import { api } from './api';
import { WithdrawalRequest, CommissionLog, PayoutBatch } from '../../Type/CouponTypes';

export const withdrawalApi = {
  // Get all withdrawal requests
  getAll: async (): Promise<WithdrawalRequest[]> => {
    const data = await api.get<{withdrawals: WithdrawalRequest[], pagination: any}>('/withdrawals');
    return data.withdrawals;
  },

  // Create withdrawal request
  create: async (request: Partial<WithdrawalRequest>): Promise<{ message: string; id: string }> => {
    return api.post('/withdrawals', request);
  },

  // Approve withdrawal
  approve: async (id: string, processedBy: string): Promise<{ message: string }> => {
    return api.put(`/withdrawals/${id}/approve`, { processedBy });
  },

  // Reject withdrawal
  reject: async (id: string, processedBy: string, rejectionReason: string): Promise<{ message: string }> => {
    return api.put(`/withdrawals/${id}/reject`, { processedBy, rejectionReason });
  },
};

export const commissionApi = {
  // Get commission logs
  getLogs: async (couponCode?: string): Promise<CommissionLog[]> => {
    const endpoint = couponCode ? `/commission-logs?couponCode=${couponCode}` : '/commission-logs';
    const data = await api.get<{commissionLogs: CommissionLog[], pagination: any}>(endpoint);
    return data.commissionLogs;
  },

  // Create commission log
  createLog: async (log: Partial<CommissionLog>): Promise<{ message: string }> => {
    return api.post('/commission-logs', log);
  },
};

export const payoutApi = {
  // Get payout batches
  getAll: async (couponCode?: string): Promise<PayoutBatch[]> => {
    const endpoint = couponCode ? `/payout-batches?couponCode=${couponCode}` : '/payout-batches';
    return api.get<PayoutBatch[]>(endpoint);
  },

  // Create payout batch
  create: async (batch: Partial<PayoutBatch>): Promise<{ message: string; id: string }> => {
    return api.post('/payout-batches', batch);
  },
};
