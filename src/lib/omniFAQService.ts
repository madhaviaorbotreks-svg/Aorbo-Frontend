import { apiCall } from "./api";
export const apiOmniFAQ = {
    faqList: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(`/api/vendor/vindetails/faq`);
    },
    deletePickupPoint: (id:string) => apiCall(`/api/vendor/vindetails/faq/${id}`, { method: "DELETE" }),
    createFaq: (faqData:any) =>
        apiCall("/api/vendor/vindetails/faq", {
            method: "POST",
            body: JSON.stringify(faqData),
        }),
  };
