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
  getTbrs: async () => {
    const response = await api.get<TbrResponse>("/tbrs");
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
  }
};
