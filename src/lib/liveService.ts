import { apiCall } from "./api";
export const liveService = {
    ticketList: (params = {}, id='') => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(`/api/admin/unified_support_dashboard/get_ticket/${id}`);
    },
    updateTicket: (id: string, data: any) => {
        return apiCall(`/api/admin/support_dashboard/update_status/${id}`, {
            method: "PUT",
            body: JSON.stringify(data),
        });
    },
    getMessageList: (id = '', vendorId='') => {
        return apiCall(`/api/admin/chats/get_messages/${id}/${vendorId}`);
    },

    uploadAttachment: ( senderId: string | number, receiverId: string | number, file: File ) => {
        const formData = new FormData();
        formData.append("sender_id", String(senderId));
        formData.append("receiver_id", String(receiverId));
        formData.append("message_type", "image");
        formData.append("upload_file", file);
        return apiCall(`/api/admin/chats/upload_attachment/`, {
            method: "POST", body: formData,
        });
    },

    getVendorManagementList: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
            `/api/vendor/vindetails/vendormangement/list/${queryString ? `?${queryString}` : ""}`
        );
    },
    getTickets: (id = '', params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
            `/api/admin/assign_task/${id}${queryString ? `?${queryString}` : ""}`
        );
    },
    getUnifiedTickets: (id = '', params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
            `/api/admin/unified_support_dashboard/get_ticket/${id}${queryString ? `?${queryString}` : ""}`
        );
    },
    getLiveDashboardData: (id='' ) => {
        return apiCall(`/api/admin/assign_task/count_task/${id}`)
    },
    // Vendor support (admin side)
    getVendorSupportTickets: (params = {}) => {
        const qs = new URLSearchParams(params).toString();
        return apiCall(`/api/admin/vendor-support/tickets${qs ? `?${qs}` : ""}`);
    },
    assignAgentToTicket: (ticketId, agentId) =>
        apiCall(`/api/admin/vendor-support/tickets/${ticketId}/assign`, {
            method: "PUT",
            body: JSON.stringify({ agent_id: agentId }),
        }),
    getSupportAgents: () => apiCall("/api/admin/vendor-support/agents"),
};
