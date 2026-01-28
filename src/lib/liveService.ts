import { apiCall } from "./api";
export const liveService = {
    ticketList: (params = {}, id='') => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(`/api/admin/unified_support_dashboard/get_ticket/${id}`);
    }
};
