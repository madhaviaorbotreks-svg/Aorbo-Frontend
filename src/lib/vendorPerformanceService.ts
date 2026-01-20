import { apiCall } from "./api";
export const apiVendorPerformance = {
    vendorPerformanceDashboard: (params = {}) => {
      const queryString = new URLSearchParams(params).toString();
      return apiCall(`/api/vendor/vindetails/admin/vendor-performance${queryString ? `?${queryString}` : ""}`);
    },
    
    vendorPerformanceList: (params = {}) => {
      const queryString = new URLSearchParams(params).toString();
      return apiCall(`/api/vendor/vindetails/admin/vendor-performance-list${queryString ? `?${queryString}` : ""}`);
    },
    topPerformersList: (params = {})=>{
      const queryString = new URLSearchParams(params).toString();
      return apiCall(`/api/vendor/vindetails/admin/vendor-top-performers${queryString ? `?${queryString}` : ""}`);
    },
    underPerformersList: (params = {})=>{
      const queryString = new URLSearchParams(params).toString();
      return apiCall(`/api/vendor/vindetails/admin/vendor-under-performers${queryString ? `?${queryString}` : ""}`);
    },
    lowPerformersList: (params = {})=>{
      const queryString = new URLSearchParams(params).toString();
      return apiCall(`/api/vendor/vindetails/admin/vendor-low-performers${queryString ? `?${queryString}` : ""}`);
    },
    getAttentionList : (params = {})=>{
      const queryString = new URLSearchParams(params).toString();
      return apiCall(`/api/vendor/vindetails/admin/get-performers${queryString ? `?${queryString}` : ""}`);
    },
    getOverview: (id:string|number)=>{
      return apiCall(`/api/vendor/vindetails/admin/get-overview${id ? `/${id}` : ""}`);
    },
};
