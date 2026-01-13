import { apiCall } from "./api";
export const apiVendorManagement = {
    // completeKYC: (tempToken:any) =>
    //     apiCall("/api/vendor/registration/complete-kyc", {
    //         method: "POST",
    //         body: JSON.stringify({ tempToken }),
    // }),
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
  };
