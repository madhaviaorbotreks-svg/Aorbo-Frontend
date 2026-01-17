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
};
