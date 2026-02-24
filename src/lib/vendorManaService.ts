import { apiCall } from "./api";
export const apiVendorManagement = {
    getVendorManagementList: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
            `/api/vendor/vindetails/vendormangement/list/${queryString ? `?${queryString}` : ""}`
        );
    },
    getTrekRoute:(userId:string) =>
        apiCall(`/api/vendor/vindetails/trek-summary/list?user_id=${userId}`),
    getAdminTreks: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
            `/api/vendor/trekdetails/admin_treks/${queryString ? `?${queryString}` : ""}`
        );
    },
    getTrekDashboard:(vendorId:'string | number')=>
        apiCall(`/api/vendor/trekdetails/dashboard_treks?vendorId=${vendorId}`),
     getTrekManagement: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
            `/api/vendor/trekdetails/trek_list_booking/${queryString ? `?${queryString}` : ""}`
        );
    },
    getCancelTrek: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
            `/api/vendor/trekdetails/cancle_trek/${queryString ? `?${queryString}` : ""}`
        );
    },
    wallet_balance: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
            `/api/vendor/trekdetails/wallet_balance${queryString ? `?${queryString}` : ""}`
        );
    },
    walletHistoryList: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
            `/api/vendor/trekdetails/wallet_history${queryString ? `?${queryString}` : ""}`
        );
    },
    batchTBRwiseList: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
          `/api/vendor/trekdetails/wallet_batch_list${queryString ? `?${queryString}` : ""}`
        );
    },
    disputeList: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
          `/api/vendor/trekdetails/disputes_data${queryString ? `?${queryString}` : ""}`
        );
    },
    couponList: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
          `/api/vendor/trekdetails/coupon_list${queryString ? `?${queryString}` : ""}`
        );
    },
    couponAuditList: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
          `/api/vendor/trekdetails/coupon_audit_list${queryString ? `?${queryString}` : ""}`
        );
    },
    reviewAnalytics: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
          `/api/vendor/trekdetails/review_analytics${queryString ? `?${queryString}` : ""}`
        );
    },
    notificationList: (vendorId: number | string, params = {}) => {
      const queryString = new URLSearchParams(params).toString();
      return apiCall(
        `/api/vendor/vindetails/get_notification_list/${vendorId}${queryString ? `?${queryString}` : ""}`
      );
    },
    auditList: (vendorId: number | string, params = {}) => {
      const queryString = new URLSearchParams(params).toString();
      return apiCall(`/api/vendor/trekdetails/access-logs?vendor_id=${vendorId}${queryString ? `&${queryString}` : ""}`);
    },
    auditLogsList: (vendorId: number | string, params = {}) => {
      const queryString = new URLSearchParams(params).toString();
      return apiCall(`/api/vendor/auth/vendor-activity-log/${vendorId}${queryString ? `&${queryString}` : ""}`);
    },
    saveNotes: (data:any) => {
        return apiCall("/api/vendor/auth/update-notes", {
            method: "POST",
            body: JSON.stringify(data),
        });
    },
    statusChange: ( data = {}) => {
      return apiCall(`/api/vendor/auth/vendor_status_change`, {
        method: "POST",
        body: JSON.stringify(data)
      });
    },
    getVendorDashboard:()=> {
        return apiCall(`/api/vendor/vindetails/dashboard/maindashboard`);
    },
  };
