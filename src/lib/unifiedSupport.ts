import { apiCall } from "./api";
export const apiUnifiedSupport = {
    unifiedSupportList: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(`/api/admin/unified_support_dashboard?${queryString}`);
    },
    deletePickupPoint: (id: string) => apiCall(`/api/vendor/vindetails/faq/${id}`, { method: "DELETE" }),
    createFaq: (faqData: any) =>
        apiCall("/api/vendor/vindetails/faq", {
            method: "POST",
            body: JSON.stringify(faqData),
        }),
    bulk_status: (ids: string[], status: string) =>
        apiCall("/api/vendor/vindetails/faqs/bulk-status", {
            method: "POST",
            body: JSON.stringify({ ids, status }),
        }),
    bulk_move: (ids: string[], category_id: string) =>
        apiCall("/api/vendor/vindetails/faqs/bulk-move", {
            method: "POST",
            body: JSON.stringify({ ids, category_id }),
        }),
    bulk_delete: (ids: string[]) =>
        apiCall("/api/vendor/vindetails/faqs/bulk-delete", {
            method: "POST",
            body: JSON.stringify({ ids }),
        }),

    updateFaq: (id: string, faqData: any) =>
        apiCall(`/api/vendor/vindetails/faq/${id}`, {
            method: "PUT",
            body: JSON.stringify(faqData),
        }),
    categoryList: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(`/api/vendor/vindetails/faq_category`);
    },
    createCategory: (categoryData: any) =>
        apiCall("/api/vendor/vindetails/faq_category", {
            method: "POST",
            body: JSON.stringify(categoryData),
        }),

    updateCategory: (id: string, categoryData: any) =>
        apiCall(`/api/vendor/vindetails/faq_category/${id}`, {
            method: "PUT",
            body: JSON.stringify(categoryData),
        }),

    deleteCategory: (id: string) =>
        apiCall(`/api/vendor/vindetails/faq_category/${id}`, { method: "DELETE" }),

    createTicket: (ticketData: any) =>
        apiCall("/api/admin/assign_task/add_issues", {
            method: "POST",
            body: JSON.stringify(ticketData),
        }),
    tickteList: (id: string) => {
        return apiCall(`/api/admin/assign_task/${id}`);
    },

};
