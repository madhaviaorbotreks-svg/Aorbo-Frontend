import { api } from './api';
import { AuditLog, DiscountModeConfig } from '../../Type/CouponTypes';

export const auditApi = {
  // Get all audit logs (filtered for COUPON and BADGE modules)
  getAll: async (): Promise<AuditLog[]> => {
    const response = await api.get<any>('/audit-logs?module=COUPON,BADGE&limit=1000');

    // Handle both wrapped and unwrapped responses
    const logs = response.logs || response || [];

    // Transform backend field names to frontend field names
    return logs.map((log: any) => ({
      id: log.id,
      timestamp: log.timestamp,
      action: log.action,
      target: log.entityId || log.entity_id || log.target,
      targetName: log.entityName || log.entity_name || log.targetName,
      targetType: log.module || log.targetType,
      performer: log.performerName || log.performer_name || log.performer,
      performerId: log.performerId || log.performer_id,
      details: log.details
    }));
  },

  // Get filtered audit logs
  getFiltered: async (filters: {
    action?: string;
    targetType?: string;
    performerId?: string;
    dateFrom?: string;
    dateTo?: string;
  }): Promise<AuditLog[]> => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params.append(key, value);
    });
    const logs = await api.get<any[]>(`/audit-logs?${params.toString()}`);
    return logs.map(log => ({
      id: log.id,
      timestamp: log.timestamp,
      action: log.action,
      target: log.entityId || log.target,
      targetName: log.entityName || log.targetName,
      targetType: log.module || log.targetType,
      performer: log.performerName || log.performer,
      performerId: log.performerId,
      details: log.details
    }));
  },
};

export const settingsApi = {
  // Get discount modes
  getDiscountModes: async (): Promise<DiscountModeConfig[]> => {
    return api.get<DiscountModeConfig[]>('/discount-modes');
  },

  // Create discount mode
  createDiscountMode: async (mode: Partial<DiscountModeConfig>): Promise<{ message: string }> => {
    return api.post('/discount-modes', mode);
  },

  // Update discount mode
  updateDiscountMode: async (id: string, mode: Partial<DiscountModeConfig>): Promise<{ message: string }> => {
    return api.put(`/discount-modes/${id}`, mode);
  },

  // Delete discount mode
  deleteDiscountMode: async (id: string): Promise<{ message: string }> => {
    return api.delete(`/discount-modes/${id}`);
  },
};
