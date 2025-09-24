import { apiCall } from '../api.js';

export const vendorDisputesAPI = {
    // Get all disputes for the authenticated vendor with filtering and pagination
    getAllDisputes: async (params = {}) => {
        const queryParams = new URLSearchParams();
        
        Object.keys(params).forEach(key => {
            if (params[key] !== undefined && params[key] !== null && params[key] !== '') {
                queryParams.append(key, params[key]);
            }
        });

        const endpoint = `/api/vendor/disputes${queryParams.toString() ? '?' + queryParams.toString() : ''}`;
        return await apiCall(endpoint);
    },

    // Get dispute by ID for vendor
    getDisputeById: async (id) => {
        return await apiCall(`/api/vendor/disputes/${id}`);
    },

    // Note: Vendors cannot update disputes - all updates are handled by admins only

    // Get dispute statistics for vendor dashboard
    getDisputeStats: async () => {
        return await apiCall('/api/vendor/disputes/dashboard-stats');
    }
};
