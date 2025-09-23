import { apiCall } from '../api.js';

export const disputesAPI = {
    // Get all disputes with filtering and pagination
    getAllDisputes: async (params = {}) => {
        const queryParams = new URLSearchParams();
        
        Object.keys(params).forEach(key => {
            if (params[key] !== undefined && params[key] !== null && params[key] !== '') {
                queryParams.append(key, params[key]);
            }
        });

        const endpoint = `/api/admin/disputes${queryParams.toString() ? '?' + queryParams.toString() : ''}`;
        return await apiCall(endpoint);
    },

    // Get dispute by ID
    getDisputeById: async (id) => {
        return await apiCall(`/api/admin/disputes/${id}`);
    },

    // Update dispute
    updateDispute: async (id, data) => {
        return await apiCall(`/api/admin/disputes/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    },

    // Get dispute statistics
    getDisputeStats: async () => {
        return await apiCall('/api/admin/disputes/stats');
    }
};
