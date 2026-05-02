import { api } from "./api";

export interface TbrResponse {
  tbrs: any[];
  pagination: any;
}

export const tbrService = {
  /**
   * --------------------------------------------------
   * Get list of TBRs
   * Backend returns:
   * {
   *   success: true,
   *   data: { tbrs: [...], pagination: {...} }
   * }
   * --------------------------------------------------
   */
  getTbrs: async (filters?: any) => {
    let queryStr = "";
    if (filters) {
      // Remove undefined values
      const cleanFilters = Object.fromEntries(Object.entries(filters).filter(([_, v]) => v !== undefined && v !== ''));
      queryStr = `?${new URLSearchParams(cleanFilters as any).toString()}`;
    }
    const response = await api.get<TbrResponse>(`/tbrs${queryStr}`);
    return response.tbrs ?? [];
  },

  /**
   * --------------------------------------------------
   * Get single TBR by TBR ID (IMPORTANT)
   * --------------------------------------------------
   */
  getTbrById: async (tbrId: string) => {
    const response = await api.get<any>(`/tbrs/${tbrId}`);
    return response;
  },

  /**
   * --------------------------------------------------
   * Get TBR statistics
   * --------------------------------------------------
   */
  getTbrStatistics: async (tbrId: string) => {
    const response = await api.get<any>(`/tbrs/${tbrId}/statistics`);
    return response;
  },

  /**
   * --------------------------------------------------
   * Cancel Entire Batch (Trek)
   * --------------------------------------------------
   */
  cancelBatch: async (tbrId: string, reason: string) => {
    const response = await api.post<any>(`/tbrs/${tbrId}/cancel`, { reason });
    return response;
  },

  /**
   * --------------------------------------------------
   * Get audit logs for a TBR entity
   * --------------------------------------------------
   */
  getTbrLogs: async (tbrId: string) => {
    const response = await api.get<any>(`/audit-logs?entity_id=${tbrId}`);
    // Backend returns { success: true, message: '...', data: { logs: [...], pagination: {...} } }
    // our api helper returns data.data || data, so response is { logs: [...], pagination: {...} }
    return response.logs || [];
  }
};
