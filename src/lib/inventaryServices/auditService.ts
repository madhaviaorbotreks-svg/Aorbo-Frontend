import { api } from './api';
import { AuditEntry } from '../../Type/inventoryTypes';

export const auditService = {
    /**
     * Get audit logs for VENDOR OPERATIONS only
     * Backend returns: { logs: [...], pagination: {...} }
     */
    getAuditLogs: async () => {
        // Filter by vendor-related modules only (exclude COUPON and BADGE)
        // Note: Our backend returns { success: true, data: { logs: [], pagination: {} } }
        const response: any = await api.get(
            '/audit-logs?module=VENDOR,BATCH,BOOKING,CANCELLATION'
        );
        
        // Transform backend format to frontend format
        const logsArray = response.data?.logs || response.logs || [];
        const transformedLogs: AuditEntry[] = logsArray.map((log: any) => ({
            id: log.id,
            actionTime: log.timestamp,
            performer: {
                id: log.performer_id || 'SYSTEM',
                name: log.performer_name || 'System'
            },
            tbr: {
                id: log.entity_id || 'N/A',
                name: log.entity_name || 'Unknown'
            },
            action: log.action,
            reason: log.details || ''
        }));
        
        return transformedLogs;
    },

    /**
     * Create audit entry
     * NOTE: Backend doesn't have POST /audit-logs endpoint
     * Audit logs are created automatically by other actions (cancellations, payments, etc.)
     * This method is kept for API compatibility but will fail gracefully
     */
    createAuditEntry: async (entry: Partial<AuditEntry>): Promise<AuditEntry> => {
        // Backend doesn't have this endpoint - audit logs are auto-created
        // Return a mock entry for frontend compatibility
        console.warn('createAuditEntry: Backend endpoint not available. Audit logs are auto-created by other actions.');
        return {
            id: `AUD-${Date.now()}`,
            actionTime: new Date().toISOString(),
            performer: entry.performer || { id: 'SYSTEM', name: 'System' },
            tbr: entry.tbr || { id: '', name: '' },
            action: entry.action || 'AUDIT ENTRY',
            reason: entry.reason || ''
        };
    }
};
