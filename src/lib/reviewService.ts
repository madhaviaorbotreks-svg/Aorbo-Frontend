import { apiCall } from "./api";
export const apiReviewService = {
    reviewDashboard: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
          `/api/vendor/vindetails/review_dashboard${queryString ? `?${queryString}` : ""}`
        );
    },
  };
