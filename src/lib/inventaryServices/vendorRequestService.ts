import { api } from './api';
import { VendorRequest } from '../../Type/inventoryTypes';

export const vendorRequestService = {
    getVendorRequests: async () => {
        const response = await api.get<any>('/vendor-requests/pending');
        return response.requests;
    },

    approveRequest: async (id: string) => {
        return api.post<any>(`/vendor-requests/${id}/approve`, {
            performerId: 'ADM-0012',
            performerName: 'Sarah Connor',
            processedBy: 'Sarah Connor (ADM-0012)' // Match backend expectation
        });
    },

    rejectRequest: async (id: string, reason: string) => {
        return api.post<any>(`/vendor-requests/${id}/reject`, {
            reason,
            performerId: 'ADM-0012',
            performerName: 'Sarah Connor',
            processedBy: 'Sarah Connor (ADM-0012)' // Match backend expectation
        });
    }
};
