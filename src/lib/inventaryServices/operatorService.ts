import { api } from './api';

export const operatorService = {
    getOperators: async () => {
        // Fixed: Use new endpoint that only returns vendors with TBRs
        // This prevents showing operators in dropdown that have no TBRs to filter
        const response = await api.get<any>('/vendors/with-tbrs');
        
        // The api.ts handleResponse returns the data directly for this endpoint
        const operators = response || [];
        
        console.log('operatorService.getOperators - response:', response);
        console.log('operatorService.getOperators - operators:', operators);
        
        // The backend already formats the data correctly, just return it
        // Each operator has: { id, name, businessName }
        
        console.log('operatorService.getOperators - final operators:', operators);
        return operators;
    },
};
