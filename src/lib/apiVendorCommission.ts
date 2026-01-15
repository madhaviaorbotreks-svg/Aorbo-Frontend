import { apiCall } from "./api";
export const apiVendorCommission = {
    commissionList: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(`/api/vendor/vindetails/commission/list`);
    },
    deleteCommission: (id: string) => apiCall(`/api/vendor/vindetails/commission/delete/${id}`, { method: "DELETE" }),
    createCommission: (faqData: any) =>
        apiCall("/api/vendor/vindetails/commission/create", {
            method: "POST",
            body: JSON.stringify(faqData),
        }),
   
    updateCommission: (id: string, commissionData: any) =>
        apiCall(`/api/vendor/vindetails/commission/update/${id}`, {
            method: "PUT",
            body: JSON.stringify(commissionData),
        }),
    
};
