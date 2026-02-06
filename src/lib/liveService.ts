import { apiCall } from "./api";
export const liveService = {
    ticketList: (params = {}, id='') => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(`/api/admin/unified_support_dashboard/get_ticket/${id}`);
    },
    updateTicket: (id: string, data: any) => {
        apiCall(`/api/admin/support_dashboard/update_status/${id}`, {
            method: "PUT",
            body: JSON.stringify(data),
        });
    },
    getMessageList: (id = '', vendorId='') => {
        return apiCall(`/api/admin/chats/get_messages/${id}/${vendorId}`);
    }
};
