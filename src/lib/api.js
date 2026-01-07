// API configuration
// console.log("🔍 Environment variables:", {
//     VITE_API_BASE_URL: import.meta.env.VITE_API_BASE_URL,
//     MODE: import.meta.env.MODE,
//     DEV: import.meta.env.DEV,
// });

// Temporarily hardcode the correct URL for testing
const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL || "http://localhost:3001";

console.log("🔍 Final API_BASE_URL:", API_BASE_URL);

// Helper function to make API calls
export const apiCall = async (endpoint, options = {}) => {
    const url = `${API_BASE_URL}${endpoint}`;

    const defaultOptions = {
        headers: {
            "Content-Type": "application/json",
        },
    };

    // Add authorization header if token exists
    const token = localStorage.getItem("aorboToken");
    const tempToken = localStorage.getItem("tempToken");

    if (token && token !== "null" && token !== "undefined") {
        defaultOptions.headers["Authorization"] = `Bearer ${token}`;
    } else if (tempToken && tempToken !== "null" && tempToken !== "undefined") {
        defaultOptions.headers["Authorization"] = `Bearer ${tempToken}`;
    }

    const config = {
        ...defaultOptions,
        ...options,
        headers: options.headers
            ? {
                  ...defaultOptions.headers,
                  ...options.headers,
              }
            : defaultOptions.headers,
    };

    try {
        const response = await fetch(url, config);
        const data = await response.json();

        if (!response.ok) {
            const error = new Error(
                data.message ||
                    data.error ||
                    `HTTP error! status: ${response.status}`
            );
            // Preserve the full response data for better error handling
            error.response = { data, status: response.status };
            throw error;
        }

        return data;
    } catch (error) {
        console.error("❌ API call failed:", error);
        throw error;
    }
};

// Admin API methods (for admin panel)
export const apiAdmin = {
    // Generic HTTP methods
    get: (endpoint) => apiCall(endpoint),
    post: (endpoint, data) =>
        apiCall(endpoint, {
            method: "POST",
            body: JSON.stringify(data),
        }),
    // FormData-aware post method
    postFormData: (endpoint, formData) => {
        const token = localStorage.getItem("aorboToken");
        const tempToken = localStorage.getItem("tempToken");
        
        const headers = {};
        if (token && token !== "null" && token !== "undefined") {
            headers["Authorization"] = `Bearer ${token}`;
        } else if (tempToken && tempToken !== "null" && tempToken !== "undefined") {
            headers["Authorization"] = `Bearer ${tempToken}`;
        }
        
        return fetch(`${API_BASE_URL}${endpoint}`, {
            method: "POST",
            body: formData, // Send FormData directly, don't stringify
            headers: headers, // Don't set Content-Type, let browser set it with boundary
        }).then(async (response) => {
            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.message || `HTTP error! status: ${response.status}`);
            }
            return data;
        });
    },
    put: (endpoint, data) =>
        apiCall(endpoint, {
            method: "PUT",
            body: JSON.stringify(data),
        }),
    delete: (endpoint) =>
        apiCall(endpoint, {
            method: "DELETE",
        }),
    patch: (endpoint, data) =>
        apiCall(endpoint, {
            method: "PATCH",
            body: JSON.stringify(data),
        }),

    // Auth endpoints
    login: (email, password) =>
        apiCall("/api/admin/auth/login", {
            method: "POST",
            body: JSON.stringify({ email, password }),
        }),

    logout: () =>
        apiCall("/api/admin/auth/logout", {
            method: "POST",
        }),

    getProfile: () => apiCall("/api/admin/auth/profile"),
    updateProfile: (profileData) =>
        apiCall("/api/admin/auth/profile", {
            method: "PUT",
            body: JSON.stringify(profileData),
        }),

    // User endpoints
    getUsers: () => apiCall("/api/admin/users"),
    getUserById: (id) => apiCall(`/api/admin/users/${id}`),
    createUser: (userData) =>
        apiCall("/api/admin/users", {
            method: "POST",
            body: JSON.stringify(userData),
        }),
    updateUser: (id, userData) =>
        apiCall(`/api/admin/users/${id}`, {
            method: "PUT",
            body: JSON.stringify(userData),
        }),
    updateUserStatuses: (ids, status) =>
        apiCall("/api/admin/users/status", {
            method: "PATCH",
            body: JSON.stringify({ ids, status }),
        }),
    getUserProfileDetails: (id) =>
        apiCall(`/api/admin/users/${id}/profile`),
    getUserBookingHistory: (id, params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
            `/api/admin/users/${id}/bookings-history${
                queryString ? `?${queryString}` : ""
            }`
        );
    },
    getUserSupportTickets: (id) =>
        apiCall(`/api/admin/users/${id}/support-tickets`),
    getUserReviews: (id) =>
        apiCall(`/api/admin/users/${id}/reviews`),
    toggleReviewHide: (customerId, reviewId) =>
        apiCall(`/api/admin/users/${customerId}/reviews/${reviewId}/toggle-hide`, {
            method: "PUT",
        }),
    deleteReview: (customerId, reviewId) =>
        apiCall(`/api/admin/users/${customerId}/reviews/${reviewId}`, {
            method: "DELETE",
        }),
    getUserAnalytics: (id) =>
        apiCall(`/api/admin/users/${id}/analytics`),
    deleteUser: (id) =>
        apiCall(`/api/admin/users/${id}`, {
            method: "DELETE",
        }),

    // Vendor endpoints
    getVendors: () => apiCall("/api/admin/vendors"),
    getVendorById: (id) => apiCall(`/api/admin/vendors/${id}`),
    createVendor: (vendorData) =>
        apiCall("/api/admin/vendors", {
            method: "POST",
            body: JSON.stringify(vendorData),
        }),
    updateVendor: (id, vendorData) =>
        apiCall(`/api/admin/vendors/${id}`, {
            method: "PUT",
            body: JSON.stringify(vendorData),
        }),
    updateVendorStatus: (id, status) =>
        apiCall(`/api/admin/vendors/${id}/status`, {
            method: "PATCH",
            body: JSON.stringify({ status }),
        }),

    // Trek endpoints
    getAllTreks: () => apiCall("/api/admin/treks"),
    getTrekById: (id) => apiCall(`/api/admin/treks/${id}`),
    createTrek: (trekData) =>
        apiCall("/api/admin/treks", {
            method: "POST",
            body: JSON.stringify(trekData),
        }),
    updateTrek: (id, trekData) =>
        apiCall(`/api/admin/treks/${id}`, {
            method: "PUT",
            body: JSON.stringify(trekData),
        }),
    deleteTrek: (id) =>
        apiCall(`/api/admin/treks/${id}`, {
            method: "DELETE",
        }),
    toggleTrekStatus: (id) =>
        apiCall(`/api/admin/treks/${id}/status`, {
            method: "PATCH",
        }),

    // Location endpoints
    // States
    getStates: (params = {}) =>
        apiCall("/api/admin/locations/states", { params }),
    getStateById: (id) => apiCall(`/api/admin/locations/states/${id}`),
    createState: (stateData) =>
        apiCall("/api/admin/locations/states", {
            method: "POST",
            body: JSON.stringify(stateData),
        }),
    updateState: (id, stateData) =>
        apiCall(`/api/admin/locations/states/${id}`, {
            method: "PUT",
            body: JSON.stringify(stateData),
        }),
    deleteState: (id) =>
        apiCall(`/api/admin/locations/states/${id}`, {
            method: "DELETE",
        }),

    // Cities
    getCities: (params = {}) =>
        apiCall("/api/admin/locations/cities", { params }),
    getCityById: (id) => apiCall(`/api/admin/locations/cities/${id}`),
    createCity: (cityData) =>
        apiCall("/api/admin/locations/cities", {
            method: "POST",
            body: JSON.stringify(cityData),
        }),
    updateCity: (id, cityData) =>
        apiCall(`/api/admin/locations/cities/${id}`, {
            method: "PUT",
            body: JSON.stringify(cityData),
        }),
    deleteCity: (id) =>
        apiCall(`/api/admin/locations/cities/${id}`, {
            method: "DELETE",
        }),

    // Destinations
    getDestinations: (params = {}) =>
        apiCall("/api/admin/locations/destinations", { params }),
    getDestinationById: (id) =>
        apiCall(`/api/admin/locations/destinations/${id}`),
    createDestination: (destinationData) =>
        apiCall("/api/admin/locations/destinations", {
            method: "POST",
            body: JSON.stringify(destinationData),
        }),
    updateDestination: (id, destinationData) =>
        apiCall(`/api/admin/locations/destinations/${id}`, {
            method: "PUT",
            body: JSON.stringify(destinationData),
        }),
    deleteDestination: (id) =>
        apiCall(`/api/admin/locations/destinations/${id}`, {
            method: "DELETE",
        }),

    // Pickup Points
    getPickupPoints: (params = {}) =>
        apiCall("/api/admin/locations/pickup-points", { params }),
    getPickupPointById: (id) =>
        apiCall(`/api/admin/locations/pickup-points/${id}`),
    createPickupPoint: (pickupData) =>
        apiCall("/api/admin/locations/pickup-points", {
            method: "POST",
            body: JSON.stringify(pickupData),
        }),
    updatePickupPoint: (id, pickupData) =>
        apiCall(`/api/admin/locations/pickup-points/${id}`, {
            method: "PUT",
            body: JSON.stringify(pickupData),
        }),
    deletePickupPoint: (id) =>
        apiCall(`/api/admin/locations/pickup-points/${id}`, {
            method: "DELETE",
        }),

    // Boarding Points
    getBoardingPoints: (params = {}) =>
        apiCall("/api/admin/boarding-points", { params }),
    getBoardingPointsByCity: (cityId) =>
        apiCall(`/api/admin/boarding-points/city/${cityId}`),
    getBoardingPointById: (id) => apiCall(`/api/admin/boarding-points/${id}`),
    createBoardingPoint: (boardingPointData) =>
        apiCall("/api/admin/boarding-points", {
            method: "POST",
            body: JSON.stringify(boardingPointData),
        }),
    updateBoardingPoint: (id, boardingPointData) =>
        apiCall(`/api/admin/boarding-points/${id}`, {
            method: "PUT",
            body: JSON.stringify(boardingPointData),
        }),
    deleteBoardingPoint: (id) =>
        apiCall(`/api/admin/boarding-points/${id}`, {
            method: "DELETE",
        }),

    // Booking endpoints
    getAllBookings: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
            `/api/admin/bookings${queryString ? `?${queryString}` : ""}`
        );
    },
    getBookingById: (id) => apiCall(`/api/admin/bookings/${id}`),
    updateBookingStatus: (id, status) =>
        apiCall(`/api/admin/bookings/${id}/status`, {
            method: "PATCH",
            body: JSON.stringify({ status }),
        }),

    // Customer endpoints
    getAllCustomers: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
            `/api/admin/customers${queryString ? `?${queryString}` : ""}`
        );
    },
    getCustomerById: (id) => apiCall(`/api/admin/customers/${id}`),
    updateCustomer: (id, customerData) =>
        apiCall(`/api/admin/customers/${id}`, {
            method: "PUT",
            body: JSON.stringify(customerData),
        }),

    // Coupon endpoints
    getCoupons: () => apiCall("/api/admin/coupons"),
    getCouponById: (id) => apiCall(`/api/admin/coupons/${id}`),
    createCoupon: (couponData) =>
        apiCall("/api/admin/coupons", {
            method: "POST",
            body: JSON.stringify(couponData),
        }),
    updateCoupon: (id, couponData) =>
        apiCall(`/api/admin/coupons/${id}`, {
            method: "PUT",
            body: JSON.stringify(couponData),
        }),
    deleteCoupon: (id) =>
        apiCall(`/api/admin/coupons/${id}`, {
            method: "DELETE",
        }),
    toggleCouponStatus: (id) =>
        apiCall(`/api/admin/coupons/${id}/status`, {
            method: "PATCH",
        }),
    getCouponAnalytics: () => apiCall("/api/admin/coupons/analytics"),

    // Cancellation Booking endpoints
    getCancellationBookings: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
            `/api/admin/cancellation-bookings${queryString ? `?${queryString}` : ""}`
        );
    },
    getCancellationBookingById: (id) => apiCall(`/api/admin/cancellation-bookings/${id}`),
    updateCancellationStatus: (id, status, notes, refund_transaction_id) =>
        apiCall(`/api/admin/cancellation-bookings/${id}/status`, {
            method: "PUT",
            body: JSON.stringify({ status, notes, refund_transaction_id }),
        }),
};

// Vendor API methods (for vendor panel)
export const apiVendor = {
    // Generic HTTP methods
    get: (endpoint) => apiCall(endpoint),
    post: (endpoint, data) =>
        apiCall(endpoint, {
            method: "POST",
            body: JSON.stringify(data),
        }),
    put: (endpoint, data) =>
        apiCall(endpoint, {
            method: "PUT",
            body: JSON.stringify(data),
        }),
    delete: (endpoint) =>
        apiCall(endpoint, {
            method: "DELETE",
        }),
    patch: (endpoint, data) =>
        apiCall(endpoint, {
            method: "PATCH",
            body: JSON.stringify(data),
        }),

    // Auth endpoints
    login: (email, password) =>
        apiCall("/api/vendor/auth/login", {
            method: "POST",
            body: JSON.stringify({ email, password }),
        }),

    logout: () =>
        apiCall("/api/vendor/auth/logout", {
            method: "POST",
        }),

    getProfile: () => apiCall("/api/vendor/auth/profile"),
    updateProfile: (profileData) =>
        apiCall("/api/vendor/auth/profile", {
            method: "PUT",
            body: JSON.stringify(profileData),
        }),

    // Analytics endpoints
    getDashboardAnalytics: () => apiCall("/api/vendor/analytics/dashboard"),
    getRevenueAnalytics: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
            `/api/vendor/analytics/revenue${
                queryString ? `?${queryString}` : ""
            }`
        );
    },
    getBookingAnalytics: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
            `/api/vendor/analytics/bookings${
                queryString ? `?${queryString}` : ""
            }`
        );
    },
    getCustomerAnalytics: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
            `/api/vendor/analytics/customers${
                queryString ? `?${queryString}` : ""
            }`
        );
    },
    getTrekAnalytics: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
            `/api/vendor/analytics/treks${queryString ? `?${queryString}` : ""}`
        );
    },
    getRealTimeAnalytics: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
            `/api/vendor/analytics/realtime${
                queryString ? `?${queryString}` : ""
            }`
        );
    },

    // Booking endpoints
    getBookings: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
            `/api/vendor/bookings${queryString ? `?${queryString}` : ""}`
        );
    },
    getBookingById: (id) => apiCall(`/api/vendor/bookings/${id}`),
    getBatchDetails: (batchId) => apiCall(`/api/vendor/bookings/batch/${batchId}`),
    getBatchCancellations: (batchId) => apiCall(`/api/vendor/bookings/batch/${batchId}/cancellations`),
    deleteBooking: (id) =>
        apiCall(`/api/vendor/bookings/${id}`, {
            method: "DELETE",
        }),
    updateBookingStatus: (id, status) =>
        apiCall(`/api/vendor/bookings/${id}/status`, {
            method: "PATCH",
            body: JSON.stringify({ status }),
        }),
    processPayment: (id, paymentData) =>
        apiCall(`/api/vendor/bookings/${id}/payment`, {
            method: "POST",
            body: JSON.stringify(paymentData),
        }),
    cancelBooking: (id, reason) =>
        apiCall(`/api/vendor/bookings/${id}/cancel`, {
            method: "POST",
            body: JSON.stringify({ reason }),
        }),

    // Customer endpoints
    getCustomers: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
            `/api/vendor/customers${queryString ? `?${queryString}` : ""}`
        );
    },
    getCustomerById: (id) => apiCall(`/api/vendor/customers/${id}`),

    // Trek endpoints
    getTreks: () => apiCall("/api/vendor/treks"),
    getTbrStatistics: () => apiCall("/api/vendor/treks/tbr-statistics"),
    getTrekById: (id) => apiCall(`/api/vendor/treks/${id}`),
    createTrek: (trekData) =>
        apiCall("/api/vendor/treks", {
            method: "POST",
            body: JSON.stringify(trekData),
        }),
    updateTrek: (id, trekData) =>
        apiCall(`/api/vendor/treks/${id}`, {
            method: "PUT",
            body: JSON.stringify(trekData),
        }),
    deleteTrek: (id) =>
        apiCall(`/api/vendor/treks/${id}`, {
            method: "DELETE",
        }),
    toggleTrekStatus: (id) =>
        apiCall(`/api/vendor/treks/${id}/status`, {
            method: "PATCH",
        }),
    createBatches: (trekId, batchData) =>
        apiCall(`/api/vendor/treks/${trekId}/batches`, {
            method: "POST",
            body: JSON.stringify(batchData),
        }),

    // New endpoint for Trek Booking Records - get all vendor batches with filters
    getVendorBatches: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
            `/api/vendor/batches${queryString ? `?${queryString}` : ""}`
        );
    },

    // Itinerary items endpoints
    createItineraryItems: (trekId, itineraryData) =>
        apiCall(`/api/vendor/treks/${trekId}/itinerary-items`, {
            method: "POST",
            body: JSON.stringify(itineraryData),
        }),
    updateItineraryItems: (trekId, itineraryData) =>
        apiCall(`/api/vendor/treks/${trekId}/itinerary-items`, {
            method: "PUT",
            body: JSON.stringify(itineraryData),
        }),

    // Trek stages endpoints
    createTrekStages: (trekId, stagesData) =>
        apiCall(`/api/vendor/treks/${trekId}/stages`, {
            method: "POST",
            body: JSON.stringify(stagesData),
        }),
    updateTrekStages: (trekId, stagesData) =>
        apiCall(`/api/vendor/treks/${trekId}/stages`, {
            method: "PUT",
            body: JSON.stringify(stagesData),
        }),

    // Accommodations endpoints
    createAccommodations: (trekId, accommodationsData) =>
        apiCall(`/api/vendor/treks/${trekId}/accommodations`, {
            method: "POST",
            body: JSON.stringify(accommodationsData),
        }),
    updateAccommodations: (trekId, accommodationsData) =>
        apiCall(`/api/vendor/treks/${trekId}/accommodations`, {
            method: "PUT",
            body: JSON.stringify(accommodationsData),
        }),

    // Image upload endpoints
    uploadTrekImages: (trekId, imagesData) =>
        apiCall(`/api/vendor/treks/${trekId}/images`, {
            method: "POST",
            body: JSON.stringify(imagesData),
        }),

    // Booking endpoints
    getBookings: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
            `/api/vendor/bookings${queryString ? `?${queryString}` : ""}`
        );
    },
    getBookingById: (id) => apiCall(`/api/vendor/bookings/${id}`),
    createBooking: (bookingData) =>
        apiCall("/api/vendor/bookings", {
            method: "POST",
            body: JSON.stringify(bookingData),
        }),
    updateBookingStatus: (id, status) =>
        apiCall(`/api/vendor/bookings/${id}/status`, {
            method: "PATCH",
            body: JSON.stringify({ status }),
        }),
    getBookingParticipants: (id) =>
        apiCall(`/api/vendor/bookings/${id}/participants`),
    getBookingAnalytics: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
            `/api/vendor/bookings/analytics${
                queryString ? `?${queryString}` : ""
            }`
        );
    },

    // Customer endpoints
    getCustomers: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
            `/api/vendor/customers${queryString ? `?${queryString}` : ""}`
        );
    },
    getCustomerById: (id) => apiCall(`/api/vendor/customers/${id}`),
    getCustomerTravelers: (customerId) =>
        apiCall(`/api/vendor/customers/${customerId}/travelers`),
    getCustomerAnalytics: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
            `/api/vendor/customers/analytics${
                queryString ? `?${queryString}` : ""
            }`
        );
    },
    updateCustomer: (id, customerData) =>
        apiCall(`/api/vendor/customers/${id}`, {
            method: "PUT",
            body: JSON.stringify(customerData),
        }),
    addCustomer: (customerData) =>
        apiCall("/api/vendor/customers", {
            method: "POST",
            body: JSON.stringify(customerData),
        }),

    // Location endpoints
    getCities: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
            `/api/vendor/locations/cities${
                queryString ? `?${queryString}` : ""
            }`
        );
    },
    searchCities: (searchTerm, limit = 10) => {
        const params = new URLSearchParams({ q: searchTerm, limit });
        const url = `/api/vendor/locations/cities/search?${params}`;
        return apiCall(url);
    },
    getCityById: (id) => apiCall(`/api/vendor/locations/cities/${id}`),
    createCity: (cityData) =>
        apiCall("/api/vendor/locations/cities", {
            method: "POST",
            body: JSON.stringify(cityData),
        }),
    updateCity: (id, cityData) =>
        apiCall(`/api/vendor/locations/cities/${id}`, {
            method: "PUT",
            body: JSON.stringify(cityData),
        }),
    deleteCity: (id) =>
        apiCall(`/api/vendor/locations/cities/${id}`, {
            method: "DELETE",
        }),
    // Boarding Points
    getBoardingPoints: (params = {}) =>
        apiCall("/api/vendor/locations/boarding-points", { params }),
    getBoardingPointsByCity: (cityId) =>
        apiCall(`/api/vendor/locations/cities/${cityId}/boarding-points`),
    getBoardingPointById: (id) =>
        apiCall(`/api/vendor/locations/boarding-points/${id}`),
    createBoardingPoint: (boardingPointData) =>
        apiCall("/api/vendor/locations/boarding-points", {
            method: "POST",
            body: JSON.stringify(boardingPointData),
        }),
    updateBoardingPoint: (id, boardingPointData) =>
        apiCall(`/api/vendor/locations/boarding-points/${id}`, {
            method: "PUT",
            body: JSON.stringify(boardingPointData),
        }),
    deleteBoardingPoint: (id) =>
        apiCall(`/api/vendor/locations/boarding-points/${id}`, {
            method: "DELETE",
        }),

    // Inclusion endpoints
    getInclusions: () => apiCall("/api/vendor/inclusions"),
    searchInclusions: (searchTerm, limit = 10) => {
        const params = new URLSearchParams({ search: searchTerm, limit });
        const url = `/api/vendor/inclusions/search?${params}`;
        return apiCall(url);
    },
    getInclusionById: (id) => apiCall(`/api/vendor/inclusions/${id}`),
    createInclusion: (inclusionData) =>
        apiCall("/api/vendor/inclusions", {
            method: "POST",
            body: JSON.stringify(inclusionData),
        }),
    updateInclusion: (id, inclusionData) =>
        apiCall(`/api/vendor/inclusions/${id}`, {
            method: "PUT",
            body: JSON.stringify(inclusionData),
        }),
    deleteInclusion: (id) =>
        apiCall(`/api/vendor/inclusions/${id}`, {
            method: "DELETE",
        }),

    // Exclusion endpoints
    getExclusions: () => apiCall("/api/vendor/exclusions"),
    searchExclusions: (searchTerm, limit = 10) => {
        console.log("🌐 API searchExclusions called with:", {
            searchTerm,
            limit,
        });
        const params = new URLSearchParams({ search: searchTerm, limit });
        const url = `/api/vendor/exclusions/search?${params}`;
        console.log("🌐 API URL:", url);
        return apiCall(url);
    },
    getExclusionById: (id) => apiCall(`/api/vendor/exclusions/${id}`),
    createExclusion: (exclusionData) =>
        apiCall("/api/vendor/exclusions", {
            method: "POST",
            body: JSON.stringify(exclusionData),
        }),
    updateExclusion: (id, exclusionData) =>
        apiCall(`/api/vendor/exclusions/${id}`, {
            method: "PUT",
            body: JSON.stringify(exclusionData),
        }),
    deleteExclusion: (id) =>
        apiCall(`/api/vendor/exclusions/${id}`, {
            method: "DELETE",
        }),

    // Activity endpoints
    getActivities: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
            `/api/vendor/activities${queryString ? `?${queryString}` : ""}`
        );
    },
    searchActivities: (searchTerm, limit = 10) => {
        console.log("🌐 API searchActivities called with:", {
            searchTerm,
            limit,
        });
        const params = new URLSearchParams({ search: searchTerm, limit });
        const url = `/api/vendor/activities/search?${params}`;
        console.log("🌐 API URL:", url);
        return apiCall(url);
    },
    getActivityCategories: () => apiCall("/api/vendor/activities/categories"),
    createActivity: (activityData) =>
        apiCall("/api/vendor/activities", {
            method: "POST",
            body: JSON.stringify(activityData),
        }),
    createActivityCategory: (categoryData) =>
        apiCall("/api/vendor/activities/categories", {
            method: "POST",
            body: JSON.stringify(categoryData),
        }),

    // State endpoints (vendors can now create states)
    getStates: () => apiCall("/api/vendor/states"),
    createState: (stateData) =>
        apiCall("/api/vendor/states", {
            method: "POST",
            body: JSON.stringify(stateData),
        }),
    validateStateName: (name) =>
        apiCall(`/api/vendor/states/validate?name=${encodeURIComponent(name)}`),
    searchStates: (searchTerm, limit = 10) => {
        console.log("🌐 API searchStates called with:", {
            searchTerm,
            limit,
        });
        const params = new URLSearchParams({ q: searchTerm, limit });
        const url = `/api/vendor/states/search?${params}`;
        console.log("🌐 API URL:", url);
        return apiCall(url);
    },
    getStateById: (id) => apiCall(`/api/vendor/states/${id}`),
    getPopularStates: () => apiCall("/api/vendor/states/popular"),
    getStatesByRegion: (region) =>
        apiCall(`/api/vendor/states/region/${region}`),

    // Destination endpoints
    getDestinations: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
            `/api/vendor/destinations${queryString ? `?${queryString}` : ""}`
        );
    },
    searchDestinations: (searchTerm, limit = 10) => {
        console.log("🌐 API searchDestinations called with:", {
            searchTerm,
            limit,
        });
        const params = new URLSearchParams({ q: searchTerm, limit });
        const url = `/api/vendor/destinations/search?${params}`;
        console.log("🌐 API URL:", url);
        return apiCall(url);
    },

    findDestinations: async (searchTerm, limit = 10) => {
        console.log("🌐 Nominatim search called with:", { searchTerm, limit });
        const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
            searchTerm
        )}&addressdetails=1&limit=${limit}`;
        console.log("🌐 Fetching URL:", url);
        try {
            const response = await fetch(url, {
                headers: {
                    "Accept-Language": "en",    // optional: force English results
                }
            });
            if (!response.ok) throw new Error("Nominatim Error, status " + response.status);
            const data = await response.json();
            return data; // return list of location results
        } catch (error) {
            console.error("Nominatim search failed:", error);
            return [];
        }
    },

    getDestinationById: (id) => apiCall(`/api/vendor/destinations/${id}`),
    createDestination: (destinationData) =>
        apiCall("/api/vendor/destinations", {
            method: "POST",
            body: JSON.stringify(destinationData),
        }),
    updateDestination: (id, destinationData) =>
        apiCall(`/api/vendor/destinations/${id}`, {
            method: "PUT",
            body: JSON.stringify(destinationData),
        }),
    deleteDestination: (id) =>
        apiCall(`/api/vendor/destinations/${id}`, {
            method: "DELETE",
        }),
    toggleDestinationPopularity: (id) =>
        apiCall(`/api/vendor/destinations/${id}/toggle-popularity`, {
            method: "PATCH",
        }),

    // Activity endpoints
    getActivities: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
            `/api/vendor/activities${queryString ? `?${queryString}` : ""}`
        );
    },
    getActivityCategories: () => apiCall("/api/vendor/activities/categories"),

    // Cancellation Policy endpoints
    getCancellationPolicies: () => apiCall("/api/vendor/cancellation-policies"),

    // Badge endpoints
    getBadges: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
            `/api/admin/badges${queryString ? `?${queryString}` : ""}`
        );
    },

    // Trek Captain endpoints
    getTrekCaptains: () => apiCall("/api/vendor/trek-captains"),
    getTrekCaptainById: (id) => apiCall(`/api/vendor/trek-captains/${id}`),
    createTrekCaptain: (captainData) =>
        apiCall("/api/vendor/trek-captains", {
            method: "POST",
            body: JSON.stringify(captainData),
        }),
    updateTrekCaptain: (id, captainData) =>
        apiCall(`/api/vendor/trek-captains/${id}`, {
            method: "PUT",
            body: JSON.stringify(captainData),
        }),
    deleteTrekCaptain: (id) =>
        apiCall(`/api/vendor/trek-captains/${id}`, {
            method: "DELETE",
        }),
    toggleTrekCaptainStatus: (id) =>
        apiCall(`/api/vendor/trek-captains/${id}/toggle-status`, {
            method: "PATCH",
        }),

    // Coupon endpoints
    getCoupons: () => apiCall("/api/vendor/coupons"),
    validateCoupon: (couponData) =>
        apiCall("/api/vendor/coupons/validate", {
            method: "POST",
            body: JSON.stringify(couponData),
        }),

    // Razorpay payment endpoints
    createTrekOrder: (orderData) =>
        apiCall("/api/vendor/bookings/create-trek-order", {
            method: "POST",
            body: JSON.stringify(orderData),
        }),
    verifyPayment: (paymentData) =>
        apiCall("/api/vendor/bookings/verify-payment", {
            method: "POST",
            body: JSON.stringify(paymentData),
        }),

    // Trek endpoints
    createTrek: (trekData) =>
        apiCall("/api/vendor/treks", {
            method: "POST",
            body: JSON.stringify(trekData),
        }),
    updateTrek: (id, trekData) =>
        apiCall(`/api/vendor/treks/${id}`, {
            method: "PUT",
            body: JSON.stringify(trekData),
        }),
    getTrekById: (id) => apiCall(`/api/vendor/treks/${id}`),
    updateBatch: (batchId, batchData) =>
        apiCall(`/api/vendor/treks/batches/${batchId}`, {
            method: "PUT",
            body: JSON.stringify(batchData),
        }),
    getBookingDetailsByTBR: (tbrId) =>
        apiCall(`/api/vendor/treks/tbr/${tbrId}/bookings`),

    // Pending Balance Collection APIs
    getPendingBalanceCollection: (params) =>
        apiCall(
            `/api/vendor/treks/pending-balance?${new URLSearchParams(
                params
            ).toString()}`
        ),
    markPaymentCompleted: (bookingId) =>
        apiCall(`/api/vendor/treks/bookings/${bookingId}/mark-completed`, {
            method: "PATCH",
        }),
    addCustomerRemark: (bookingId, remark) =>
        apiCall(`/api/vendor/treks/bookings/${bookingId}/remark`, {
            method: "POST",
            body: JSON.stringify({ remark }),
        }),

    deleteTrek: (id) =>
        apiCall(`/api/vendor/treks/${id}`, {
            method: "DELETE",
        }),

    // Trek stages endpoints
    createTrekStages: (trekId, stagesData) =>
        apiCall(`/api/vendor/treks/${trekId}/stages`, {
            method: "POST",
            body: JSON.stringify(stagesData),
        }),
    updateTrekStages: (trekId, stagesData) =>
        apiCall(`/api/vendor/treks/${trekId}/stages`, {
            method: "PUT",
            body: JSON.stringify(stagesData),
        }),

    // Itinerary endpoints
    createItineraryItems: (trekId, itineraryData) =>
        apiCall(`/api/vendor/treks/${trekId}/itinerary-items`, {
            method: "POST",
            body: JSON.stringify(itineraryData),
        }),
    updateItineraryItems: (trekId, itineraryData) =>
        apiCall(`/api/vendor/treks/${trekId}/itinerary-items`, {
            method: "PUT",
            body: JSON.stringify(itineraryData),
        }),

    // Accommodation endpoints
    createAccommodations: (trekId, accommodationData) =>
        apiCall(`/api/vendor/treks/${trekId}/accommodations`, {
            method: "POST",
            body: JSON.stringify(accommodationData),
        }),
    updateAccommodations: (trekId, accommodationData) =>
        apiCall(`/api/vendor/treks/${trekId}/accommodations`, {
            method: "PUT",
            body: JSON.stringify(accommodationData),
        }),

    // Image upload endpoints
    uploadTrekImages: (trekId, imageData) =>
        apiCall(`/api/vendor/treks/${trekId}/images`, {
            method: "POST",
            body: JSON.stringify(imageData),
        }),

    // Batch endpoints
    createBatches: (trekId, batchData) =>
        apiCall(`/api/vendor/treks/${trekId}/batches`, {
            method: "POST",
            body: JSON.stringify(batchData),
        }),
    updateBatches: (trekId, batchData) =>
        apiCall(`/api/vendor/treks/${trekId}/batches`, {
            method: "PUT",
            body: JSON.stringify(batchData),
        }),
    getBatches: (trekId) => apiCall(`/api/vendor/treks/${trekId}/batches`),

    // Duplicate trek check endpoint
    checkDuplicateTrek: (data) =>
        apiCall("/api/vendor/treks/check-duplicate", {
            method: "POST",
            body: JSON.stringify(data),
        }),

    // Batch cancellation request endpoint
    requestBatchCancellation: (batchId, data) =>
        apiCall(`/api/vendor/treks/batch/${batchId}/request-cancellation`, {
            method: "POST",
            body: JSON.stringify(data),
        }),

    // Hold Request endpoints
    getHoldRequests: () => apiCall("/api/vendor/hold-requests"),
    getHoldRequestById: (id) => apiCall(`/api/vendor/hold-requests/${id}`),
    createHoldRequest: (holdRequestData) =>
        apiCall("/api/vendor/hold-requests", {
            method: "POST",
            body: JSON.stringify(holdRequestData),
        }),
    updateHoldRequest: (id, holdRequestData) =>
        apiCall(`/api/vendor/hold-requests/${id}`, {
            method: "PUT",
            body: JSON.stringify(holdRequestData),
        }),
    cancelHoldRequest: (id) =>
        apiCall(`/api/vendor/hold-requests/${id}`, {
            method: "DELETE",
        }),
    getHoldRequestStats: () => apiCall("/api/vendor/hold-requests/stats"),

    // Review endpoints
    getReviews: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
            `/api/vendor/reviews${queryString ? `?${queryString}` : ""}`
        );
    },
    getReviewById: (id) => apiCall(`/api/vendor/reviews/${id}`),
    getReviewAnalytics: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
            `/api/vendor/reviews/analytics${
                queryString ? `?${queryString}` : ""
            }`
        );
    },
    getRatingCategories: () => apiCall("/api/vendor/reviews/categories"),
    updateReviewStatus: (id, status) =>
        apiCall(`/api/vendor/reviews/${id}/status`, {
            method: "PATCH",
            body: JSON.stringify({ status }),
        }),
    getVendorRatings: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
            `/api/vendor/reviews/ratings${queryString ? `?${queryString}` : ""}`
        );
    },
    getVendorRatingsUnlimited: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
            `/api/vendor/reviews/ratings/unlimited${
                queryString ? `?${queryString}` : ""
            }`
        );
    },
    reportRating: (id) =>
        apiCall(`/api/vendor/reviews/${id}/report`, {
            method: "POST",
        }),

    // Analytics endpoints
    getDashboardAnalytics: () => apiCall("/api/vendor/analytics/dashboard"),
    getRevenueAnalytics: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
            `/api/vendor/analytics/revenue${
                queryString ? `?${queryString}` : ""
            }`
        );
    },
    getBookingAnalytics: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
            `/api/vendor/analytics/bookings${
                queryString ? `?${queryString}` : ""
            }`
        );
    },
    getCustomerAnalytics: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
            `/api/vendor/analytics/customers${
                queryString ? `?${queryString}` : ""
            }`
        );
    },
    getTrekAnalytics: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
            `/api/vendor/analytics/treks${queryString ? `?${queryString}` : ""}`
        );
    },
    getRealTimeAnalytics: () => apiCall("/api/vendor/analytics/realtime"),

    // Wallet endpoints
    getLockedBalanceDetails: () => apiCall("/api/vendor/wallet/locked-balance-details"),
    getAvailableBalanceDetails: () => apiCall("/api/vendor/wallet/available-balance-details"),
    getTotalEarningsDetails: () => apiCall("/api/vendor/wallet/total-earnings-details"),
    getPendingRefundsDetails: () => apiCall("/api/vendor/wallet/pending-refunds-details"),
    getWalletTransactions: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(`/api/vendor/wallet/transactions${queryString ? `?${queryString}` : ""}`);
    },
    getAnalytics7Days: () => apiCall("/api/vendor/wallet/analytics-7days"),
    getAnalytics30Days: () => apiCall("/api/vendor/wallet/analytics-30days"),
    getAnalyticsYearly: () => apiCall("/api/vendor/wallet/analytics-yearly"),
    getTotalEarnings7Days: () => apiCall("/api/vendor/wallet/total-earnings-7days"),
    getTotalEarnings30Days: () => apiCall("/api/vendor/wallet/total-earnings-30days"),
    getTotalEarningsYearly: () => apiCall("/api/vendor/wallet/total-earnings-yearly"),
    getDisputesData: () => apiCall("/api/vendor/wallet/disputes"),
    getTbrBreakdownDetailed: (page = 1, limit = 10) => apiCall(`/api/vendor/wallet/tbr-breakdown-detailed?page=${page}&limit=${limit}`),
    createWithdrawalRequest: (data) => apiCall("/api/vendor/wallet/withdrawal-request", { method: "POST", body: JSON.stringify(data) }),
    getWithdrawalHistoryNew: (page = 1, limit = 10) => apiCall(`/api/vendor/wallet/withdrawal-history-new?page=${page}&limit=${limit}`),

    // KYC endpoints
    sendOTP: (data) =>
        apiCall("/api/vendor/kyc/send-otp", {
            method: "POST",
            body: JSON.stringify(data),
        }),
    verifyOTP: (data) =>
        apiCall("/api/vendor/kyc/verify-otp", {
            method: "POST",
            body: JSON.stringify(data),
        }),
    createVendorAccount: (data) =>
        apiCall("/api/vendor/kyc/create-account", {
            method: "POST",
            body: JSON.stringify(data),
        }),
    savePersonalBusinessStep: (data) =>
        apiCall("/api/vendor/kyc/personal-business", {
            method: "POST",
            body: JSON.stringify(data),
        }),
    saveDocumentsStep: (formData) => {
        const tempToken = localStorage.getItem("tempToken");
        const token = localStorage.getItem("aorboToken");
        const phoneNumber =
            localStorage.getItem("verifiedPhone") ||
            localStorage.getItem("registrationPhone");

        const headers = {};
        if (token && token !== "null" && token !== "undefined") {
            headers["Authorization"] = `Bearer ${token}`;
        } else if (
            tempToken &&
            tempToken !== "null" &&
            tempToken !== "undefined"
        ) {
            headers["Authorization"] = `Bearer ${tempToken}`;
        }

        // Add phone number to FormData if available
        if (
            phoneNumber &&
            phoneNumber !== "null" &&
            phoneNumber !== "undefined"
        ) {
            formData.append("phone", phoneNumber);
        }

        console.log("Sending FormData to backend:", formData);
        console.log(
            "FormData entries count:",
            Array.from(formData.entries()).length
        );

        return fetch(`${API_BASE_URL}/api/vendor/kyc/documents`, {
            method: "POST",
            body: formData,
            headers: headers,
        }).then(async (response) => {
            const data = await response.json();
            console.log("Backend response:", data);
            if (!response.ok) {
                throw new Error(
                    data.message || `HTTP error! status: ${response.status}`
                );
            }
            return data;
        });
    },
    saveBankDetailsStep: (formData) => {
        const tempToken = localStorage.getItem("tempToken");
        const token = localStorage.getItem("aorboToken");

        const headers = {
            "Content-Type": "application/json",
        };
        if (token && token !== "null" && token !== "undefined") {
            headers["Authorization"] = `Bearer ${token}`;
        } else if (
            tempToken &&
            tempToken !== "null" &&
            tempToken !== "undefined"
        ) {
            headers["Authorization"] = `Bearer ${tempToken}`;
        }

        return fetch(`${API_BASE_URL}/api/vendor/kyc/bank-details`, {
            method: "POST",
            body: JSON.stringify(formData),
            headers: headers,
        }).then(async (response) => {
            const data = await response.json();
            if (!response.ok) {
                throw new Error(
                    data.message || `HTTP error! status: ${response.status}`
                );
            }
            return data;
        });
    },
    // Test function for document upload without authentication
    testDocumentsStep: (formData) => {
        const phoneNumber =
            localStorage.getItem("verifiedPhone") ||
            localStorage.getItem("registrationPhone");

        // Add phone number to FormData if available
        if (
            phoneNumber &&
            phoneNumber !== "null" &&
            phoneNumber !== "undefined"
        ) {
            formData.append("phone", phoneNumber);
        }

        console.log("Testing document upload without authentication");
        console.log(
            "FormData entries count:",
            Array.from(formData.entries()).length
        );

        return fetch(`${API_BASE_URL}/api/vendor/kyc/test-documents`, {
            method: "POST",
            body: formData,
        }).then(async (response) => {
            const data = await response.json();
            console.log("Test backend response:", data);
            if (!response.ok) {
                throw new Error(
                    data.message || `HTTP error! status: ${response.status}`
                );
            }
            return data;
        });
    },
    // Test function for document upload without authentication
    testDocumentsStep: (formData) => {
        const phoneNumber =
            localStorage.getItem("verifiedPhone") ||
            localStorage.getItem("registrationPhone");

        // Add phone number to FormData if available
        if (
            phoneNumber &&
            phoneNumber !== "null" &&
            phoneNumber !== "undefined"
        ) {
            formData.append("phone", phoneNumber);
        }

        console.log("Testing document upload without authentication");
        console.log(
            "FormData entries count:",
            Array.from(formData.entries()).length
        );

        return fetch(`${API_BASE_URL}/api/vendor/kyc/test-documents`, {
            method: "POST",
            body: formData,
        }).then(async (response) => {
            const data = await response.json();
            console.log("Test backend response:", data);
            if (!response.ok) {
                throw new Error(
                    data.message || `HTTP error! status: ${response.status}`
                );
            }
            return data;
        });
    },
    submitKYC: () =>
        apiCall("/api/vendor/kyc/submit", {
            method: "POST",
        }),
    removeDocument: (data) =>
        apiCall("/api/vendor/kyc/remove-document", {
            method: "POST",
            body: JSON.stringify(data),
        }),
    removeBankDocument: (data) =>
        apiCall("/api/vendor/kyc/remove-bank-document", {
            method: "POST",
            body: JSON.stringify(data),
        }),
    getKYCStatus: (data) => {
        const params = data ? `?phone=${encodeURIComponent(data.phone)}` : "";
        return apiCall(`/api/vendor/kyc/status${params}`);
    },
};

// Legacy API methods (for backward compatibility)
export const api = {
    admin: apiAdmin,
    // Auth endpoints
    login: (email, password) =>
        apiCall("/api/auth/login", {
            method: "POST",
            body: JSON.stringify({ email, password }),
        }),

    register: (name, email, phone, password) =>
        apiCall("/api/auth/register", {
            method: "POST",
            body: JSON.stringify({ name, email, phone, password }),
        }),

    // User endpoints
    getUsers: () => apiCall("/api/users"),
    getUserById: (id) => apiCall(`/api/users/${id}`),
    updateUser: (id, userData) =>
        apiCall(`/api/users/${id}`, {
            method: "PUT",
            body: JSON.stringify(userData),
        }),
    deleteUser: (id) =>
        apiCall(`/api/users/${id}`, {
            method: "DELETE",
        }),

    // Vendor endpoints
    getVendors: () => apiCall("/api/vendors"),
    createVendor: (vendorData) =>
        apiCall("/api/vendors", {
            method: "POST",
            body: JSON.stringify(vendorData),
        }),
    updateVendorStatus: (id, status) =>
        apiCall(`/api/vendors/${id}/status`, {
            method: "PATCH",
            body: JSON.stringify({ status }),
        }),

    // Trek endpoints (using new vendor structure)
    getVendorTreks: () => apiCall("/api/vendor/treks"),
    getTrekById: (id) => apiCall(`/api/vendor/treks/${id}`),
    createTrek: (trekData) =>
        apiCall("/api/vendor/treks", {
            method: "POST",
            body: JSON.stringify(trekData),
        }),
    updateTrek: (id, trekData) =>
        apiCall(`/api/vendor/treks/${id}`, {
            method: "PUT",
            body: JSON.stringify(trekData),
        }),
    deleteTrek: (id) =>
        apiCall(`/api/vendor/treks/${id}`, {
            method: "DELETE",
        }),
    toggleTrekStatus: (id) =>
        apiCall(`/api/vendor/treks/${id}/status`, {
            method: "PATCH",
        }),

    // Admin Trek endpoints (using new admin structure)
    getAllTreks: () => apiCall("/api/admin/treks"),

    // Customer endpoints (using new vendor structure)
    getVendorCustomers: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
            `/api/vendor/customers${queryString ? `?${queryString}` : ""}`
        );
    },
    getCustomerById: (id) => apiCall(`/api/vendor/customers/${id}`),
    getCustomerAnalytics: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
            `/api/vendor/customers/analytics${
                queryString ? `?${queryString}` : ""
            }`
        );
    },
    updateCustomer: (id, customerData) =>
        apiCall(`/api/vendor/customers/${id}`, {
            method: "PUT",
            body: JSON.stringify(customerData),
        }),
    addCustomer: (customerData) =>
        apiCall("/api/vendor/customers", {
            method: "POST",
            body: JSON.stringify(customerData),
        }),

    // Booking endpoints (using new vendor structure)
    getAllBookings: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(`/api/bookings${queryString ? `?${queryString}` : ""}`);
    },
    getBookingById: (id) => apiCall(`/api/bookings/${id}`),
    createBooking: (bookingData) =>
        apiCall("/api/bookings", {
            method: "POST",
            body: JSON.stringify(bookingData),
        }),
    updateBooking: (id, bookingData) =>
        apiCall(`/api/bookings/${id}`, {
            method: "PUT",
            body: JSON.stringify(bookingData),
        }),
    cancelBooking: (id, reason) =>
        apiCall(`/api/bookings/${id}/cancel`, {
            method: "PATCH",
            body: JSON.stringify({ reason }),
        }),

    // Vendor booking endpoints (using new vendor structure)
    createVendorBooking: (bookingData) =>
        apiCall("/api/vendor/bookings", {
            method: "POST",
            body: JSON.stringify(bookingData),
        }),
    getVendorBookings: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
            `/api/vendor/bookings${queryString ? `?${queryString}` : ""}`
        );
    },
    getVendorBookingById: (id) => apiCall(`/api/vendor/bookings/${id}`),
    updateVendorBookingStatus: (id, status) =>
        apiCall(`/api/vendor/bookings/${id}/status`, {
            method: "PATCH",
            body: JSON.stringify({ status }),
        }),
    getVendorBookingParticipants: (id) =>
        apiCall(`/api/vendor/bookings/${id}/participants`),
    getVendorBookingAnalytics: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
            `/api/vendor/bookings/analytics${
                queryString ? `?${queryString}` : ""
            }`
        );
    },

    // Trek Captain endpoints
    getTrekCaptains: () => apiCall("/api/vendor/trek-captains"),
    getTrekCaptainById: (id) => apiCall(`/api/vendor/trek-captains/${id}`),
    createTrekCaptain: (captainData) =>
        apiCall("/api/vendor/trek-captains", {
            method: "POST",
            body: JSON.stringify(captainData),
        }),
    updateTrekCaptain: (id, captainData) =>
        apiCall(`/api/vendor/trek-captains/${id}`, {
            method: "PUT",
            body: JSON.stringify(captainData),
        }),
    deleteTrekCaptain: (id) =>
        apiCall(`/api/vendor/trek-captains/${id}`, {
            method: "DELETE",
        }),
    toggleTrekCaptainStatus: (id) =>
        apiCall(`/api/vendor/trek-captains/${id}/toggle-status`, {
            method: "PATCH",
        }),
};

// V1 API methods (for mobile app)
export const apiV1 = {
    // Auth endpoints
    login: (email, password) =>
        apiCall("/api/v1/auth/login", {
            method: "POST",
            body: JSON.stringify({ email, password }),
        }),

    register: (name, email, phone, password) =>
        apiCall("/api/v1/auth/register", {
            method: "POST",
            body: JSON.stringify({ name, email, phone, password }),
        }),

    // User endpoints
    getUserProfile: () => apiCall("/api/v1/users/profile"),
    updateUserProfile: (userData) =>
        apiCall("/api/v1/users/profile", {
            method: "PUT",
            body: JSON.stringify(userData),
        }),
    getAllUsers: () => apiCall("/api/v1/users"),
    getUserById: (id) => apiCall(`/api/v1/users/${id}`),
    updateUser: (id, userData) =>
        apiCall(`/api/v1/users/${id}`, {
            method: "PUT",
            body: JSON.stringify(userData),
        }),
    deleteUser: (id) =>
        apiCall(`/api/v1/users/${id}`, {
            method: "DELETE",
        }),

    // Vendor endpoints
    getAllVendors: () => apiCall("/api/v1/vendors"),
    getVendorById: (id) => apiCall(`/api/v1/vendors/${id}`),
    updateVendor: (id, vendorData) =>
        apiCall(`/api/v1/vendors/${id}`, {
            method: "PUT",
            body: JSON.stringify(vendorData),
        }),
    deleteVendor: (id) =>
        apiCall(`/api/v1/vendors/${id}`, {
            method: "DELETE",
        }),

    // Trek endpoints (public - for mobile app)
    getAllPublicTreks: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(`/api/v1/treks${queryString ? `?${queryString}` : ""}`);
    },
    getPublicTrekById: (id, params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
            `/api/v1/treks/${id}${queryString ? `?${queryString}` : ""}`
        );
    },
    getTreksByCategory: (categoryId, params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
            `/api/v1/treks/category/${categoryId}${
                queryString ? `?${queryString}` : ""
            }`
        );
    },
    searchTreks: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
            `/api/v1/treks/search${queryString ? `?${queryString}` : ""}`
        );
    },

    // Trek endpoints (vendor)
    getVendorTreks: () => apiCall("/api/v1/treks/vendor/my-treks"),
    getVendorTrekById: (id) => apiCall(`/api/v1/treks/vendor/${id}`),
    createVendorTrek: (trekData) =>
        apiCall("/api/v1/treks/vendor", {
            method: "POST",
            body: JSON.stringify(trekData),
        }),
    updateVendorTrek: (id, trekData) =>
        apiCall(`/api/v1/treks/vendor/${id}`, {
            method: "PUT",
            body: JSON.stringify(trekData),
        }),
    deleteVendorTrek: (id) =>
        apiCall(`/api/v1/treks/vendor/${id}`, {
            method: "DELETE",
        }),
    toggleVendorTrekStatus: (id) =>
        apiCall(`/api/v1/treks/vendor/${id}/status`, {
            method: "PATCH",
        }),

    // Trek endpoints (admin)
    getAllAdminTreks: () => apiCall("/api/v1/treks/admin/all"),

    // Location endpoints
    getCities: () => apiCall("/api/v1/locations/cities"),
    createCity: (cityData) =>
        apiCall("/api/v1/locations/cities", {
            method: "POST",
            body: JSON.stringify(cityData),
        }),
    updateCity: (id, cityData) =>
        apiCall(`/api/v1/locations/cities/${id}`, {
            method: "PUT",
            body: JSON.stringify(cityData),
        }),
    deleteCity: (id) =>
        apiCall(`/api/v1/locations/cities/${id}`, {
            method: "DELETE",
        }),

    // State endpoints (public - for mobile app)
    getStates: () => apiCall("/api/v1/states"),
    searchStates: (searchTerm, limit = 10) => {
        console.log("🌐 API v1 searchStates called with:", {
            searchTerm,
            limit,
        });
        const params = new URLSearchParams({ q: searchTerm, limit });
        const url = `/api/v1/states/search?${params}`;
        console.log("🌐 API URL:", url);
        return apiCall(url);
    },
    getStateById: (id) => apiCall(`/api/v1/states/${id}`),
    getPopularStates: () => apiCall("/api/v1/states/popular"),
    getStatesByRegion: (region) => apiCall(`/api/v1/states/region/${region}`),

    // City endpoints (public - for mobile app)
    getCities: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(`/api/v1/cities${queryString ? `?${queryString}` : ""}`);
    },
    getCityById: (id) => apiCall(`/api/v1/cities/${id}`),

    // Destination endpoints (public - for mobile app)
    getDestinations: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
            `/api/v1/destinations${queryString ? `?${queryString}` : ""}`
        );
    },
    getDestinationById: (id) => apiCall(`/api/v1/destinations/${id}`),
    getPopularDestinations: () => apiCall("/api/v1/destinations/popular"),
    getDestinationsByState: (state) =>
        apiCall(`/api/v1/destinations/state/${state}`),

    // Pickup Points
    createPickupPoint: (pickupPointData) =>
        apiCall("/api/v1/locations/pickup-points", {
            method: "POST",
            body: JSON.stringify(pickupPointData),
        }),
    updatePickupPoint: (id, pickupPointData) =>
        apiCall(`/api/v1/locations/pickup-points/${id}`, {
            method: "PUT",
            body: JSON.stringify(pickupPointData),
        }),
    deletePickupPoint: (id) =>
        apiCall(`/api/v1/locations/pickup-points/${id}`, {
            method: "DELETE",
        }),

    // Customer endpoints
    getVendorCustomers: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
            `/api/v1/customers${queryString ? `?${queryString}` : ""}`
        );
    },
    getCustomerById: (id) => apiCall(`/api/v1/customers/${id}`),
    getCustomerAnalytics: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
            `/api/v1/customers/analytics${queryString ? `?${queryString}` : ""}`
        );
    },
    updateCustomer: (id, customerData) =>
        apiCall(`/api/v1/customers/${id}`, {
            method: "PUT",
            body: JSON.stringify(customerData),
        }),

    // Customer Auth endpoints (for mobile app)
    customerFirebaseVerify: (firebaseIdToken) =>
        apiCall("/api/v1/customer/auth/firebase-verify", {
            method: "POST",
            body: JSON.stringify({ firebaseIdToken }),
        }),
    getCustomerProfile: () => apiCall("/api/v1/customer/auth/profile"),
    updateCustomerProfile: (profileData) =>
        apiCall("/api/v1/customer/auth/profile", {
            method: "PUT",
            body: JSON.stringify(profileData),
        }),

    // Coupon endpoints (public - for mobile app)
    getPublicCoupons: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
            `/api/v1/coupons${queryString ? `?${queryString}` : ""}`
        );
    },
    getCouponByCode: (code) => apiCall(`/api/v1/coupons/code/${code}`),
    validatePublicCoupon: (couponData) =>
        apiCall("/api/v1/coupons/validate", {
            method: "POST",
            body: JSON.stringify(couponData),
        }),

    // Mobile payment flow endpoints
    createMobileTrekOrder: (orderData) =>
        apiCall("/api/v1/bookings/create-trek-order", {
            method: "POST",
            body: JSON.stringify(orderData),
        }),
    verifyMobilePayment: (paymentData) =>
        apiCall("/api/v1/bookings/verify-payment", {
            method: "POST",
            body: JSON.stringify(paymentData),
        }),

    // Review endpoints
    getReviews: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
            `/api/vendor/reviews${queryString ? `?${queryString}` : ""}`
        );
    },
    getReviewById: (id) => apiCall(`/api/vendor/reviews/${id}`),
    getReviewAnalytics: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
            `/api/vendor/reviews/analytics${
                queryString ? `?${queryString}` : ""
            }`
        );
    },
    getRatingCategories: () => apiCall("/api/vendor/reviews/categories"),
    updateReviewStatus: (id, status) =>
        apiCall(`/api/vendor/reviews/${id}/status`, {
            method: "PATCH",
            body: JSON.stringify({ status }),
        }),

    // Withdrawal endpoints
    getWithdrawals: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
            `/api/vendor/withdrawals${queryString ? `?${queryString}` : ""}`
        );
    },
    getWithdrawalById: (id) => apiCall(`/api/vendor/withdrawals/${id}`),
    createWithdrawal: (withdrawalData) =>
        apiCall("/api/vendor/withdrawals", {
            method: "POST",
            body: JSON.stringify(withdrawalData),
        }),
    cancelWithdrawal: (id, reason) =>
        apiCall(`/api/vendor/withdrawals/${id}/cancel`, {
            method: "POST",
            body: JSON.stringify({ reason }),
        }),

    // Message endpoints
    getMessages: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
            `/api/vendor/messages${queryString ? `?${queryString}` : ""}`
        );
    },
    getMessageById: (id) => apiCall(`/api/vendor/messages/${id}`),
    createMessage: (messageData) =>
        apiCall("/api/vendor/messages", {
            method: "POST",
            body: JSON.stringify(messageData),
        }),
    markMessageAsRead: (id) =>
        apiCall(`/api/vendor/messages/${id}/read`, {
            method: "PATCH",
        }),
    replyToMessage: (id, replyData) =>
        apiCall(`/api/vendor/messages/${id}/reply`, {
            method: "POST",
            body: JSON.stringify(replyData),
        }),
    archiveMessage: (id) =>
        apiCall(`/api/vendor/messages/${id}/archive`, {
            method: "PATCH",
        }),
    deleteMessage: (id) =>
        apiCall(`/api/vendor/messages/${id}`, {
            method: "DELETE",
        }),

    // Payment endpoints
    getPayments: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
            `/api/vendor/payments${queryString ? `?${queryString}` : ""}`
        );
    },
    getPaymentById: (id) => apiCall(`/api/vendor/payments/${id}`),
    exportPayments: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
            `/api/vendor/payments/export${queryString ? `?${queryString}` : ""}`
        );
    },
    getPaymentStats: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
            `/api/vendor/payments/stats${queryString ? `?${queryString}` : ""}`
        );
    },

    // Report endpoints
    getReports: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
            `/api/vendor/reports${queryString ? `?${queryString}` : ""}`
        );
    },
    exportReport: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
            `/api/vendor/reports/export${queryString ? `?${queryString}` : ""}`
        );
    },
    getReportById: (id) => apiCall(`/api/vendor/reports/${id}`),

    // Settings endpoints
    getSettings: () => apiCall("/api/vendor/settings"),
    updateSettings: (settingsData) =>
        apiCall("/api/vendor/settings", {
            method: "PUT",
            body: JSON.stringify(settingsData),
        }),
    changePassword: (passwordData) =>
        apiCall("/api/vendor/settings/password", {
            method: "POST",
            body: JSON.stringify(passwordData),
        }),

    // Registration endpoints
    sendOTP: (phone) =>
        apiCall("/api/vendor/registration/send-otp", {
            method: "POST",
            body: JSON.stringify({ phone }),
        }),
    verifyOTP: (phone, otp) =>
        apiCall("/api/vendor/registration/verify-otp", {
            method: "POST",
            body: JSON.stringify({ phone, otp }),
        }),
    savePersonalBusinessDetails: (tempToken, personalData, businessData) =>
        apiCall("/api/vendor/registration/save-personal-business", {
            method: "POST",
            body: JSON.stringify({ tempToken, personalData, businessData }),
        }),
    saveBankDetails: (tempToken, bankData) =>
        apiCall("/api/vendor/registration/save-bank-details", {
            method: "POST",
            body: JSON.stringify({ tempToken, bankData }),
        }),
    uploadDocument: (formData) =>
        apiCall("/api/vendor/registration/upload-document", {
            method: "POST",
            body: formData,
            headers: {
                // Don't set Content-Type, let browser set it with boundary
            },
        }),
    saveDocumentsStep: (tempToken) =>
        apiCall("/api/vendor/registration/save-documents-step", {
            method: "POST",
            body: JSON.stringify({ tempToken }),
        }),
    completeKYC: (tempToken) =>
        apiCall("/api/vendor/registration/complete-kyc", {
            method: "POST",
            body: JSON.stringify({ tempToken }),
        }),
    getKYCStatus: (userId) =>
        apiCall(`/api/vendor/registration/kyc-status/${userId}`),
    
    getVendorManagementList: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
            `/api/vendor/vindetails/vendormangement/list/${queryString ? `?${queryString}` : ""}`
        );
    },
    getTrekRoute:(userId) =>
        apiCall(`/api/vendor/vindetails/trek-summary/list?user_id=${userId}`),
    getAdminTreks: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
            `/api/vendor/trekdetails/admin_treks/${queryString ? `?${queryString}` : ""}`
        );
    },
    getTrekDashboard:()=>
        apiCall(`/api/vendor/trekdetails/dashboard_treks`),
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

};

export default apiVendor;
