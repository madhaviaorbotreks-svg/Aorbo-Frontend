import { api } from './api';

export const operatorService = {
    getOperators: async () => {
        const response = await api.get<any>('/operators');
        // Support both paginated and flat responses
        if (response && response.rows && Array.isArray(response.rows)) {
            return response.rows;
        }
        return Array.isArray(response) ? response : [];
    },
};
