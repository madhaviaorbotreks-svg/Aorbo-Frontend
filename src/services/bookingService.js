// API service for booking-related operations
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

// Helper function to get auth headers
const getAuthHeaders = () => {
    const token = localStorage.getItem("aorboToken");
    console.log(
        "Token from localStorage:",
        token ? `${token.substring(0, 20)}...` : "NO TOKEN FOUND"
    );

    if (!token || token === "null" || token === "undefined") {
        console.error("No authentication token found in localStorage");
        throw new Error("Authentication required. Please log in.");
    }

    return {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
    };
};

// Check if user is authenticated
export const isAuthenticated = () => {
    const token = localStorage.getItem("aorboToken");
    return !!(token && token !== "null" && token !== "undefined");
};

// API health check function
export const checkApiHealth = async () => {
    try {
        const healthUrl = `${API_BASE_URL}/health`;
        console.log("API Health Check URL:", healthUrl);
        console.log("API Base URL:", API_BASE_URL);

        const response = await fetch(healthUrl, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
            },
        });

        if (!response.ok) {
            throw new Error(`Health check failed: ${response.status}`);
        }

        const data = await response.json();
        console.log("API Health Check Success:", data);
        return data;
    } catch (error) {
        console.error("API Health Check Failed:", error);
        throw error;
    }
};

// Get dashboard overview statistics
export const getDashboardOverview = async () => {
    try {
        const url = `${API_BASE_URL}/api/vendor/bookings/overview`;
        console.log("Dashboard Overview URL:", url);
        console.log("Auth Headers:", getAuthHeaders());

        const response = await fetch(url, {
            headers: getAuthHeaders(),
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error("API Error Response:", errorText);

            if (response.status === 401) {
                throw new Error("Authentication failed. Please log in again.");
            } else if (response.status === 403) {
                throw new Error(
                    "Access denied. You don't have permission to access this resource."
                );
            } else {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
        }

        const contentType = response.headers.get("content-type");
        if (!contentType || !contentType.includes("application/json")) {
            const responseText = await response.text();
            console.error("Non-JSON response:", responseText);
            throw new Error("Server returned non-JSON response");
        }

        const data = await response.json();
        return data.success ? data.data : null;
    } catch (error) {
        console.error("Error fetching dashboard overview:", error);
        throw error;
    }
};

// Get trek instances with customer counts
export const getTrekInstances = async (filters = {}) => {
    try {
        const queryParams = new URLSearchParams();

        if (filters.search) queryParams.append("search", filters.search);
        if (filters.status) queryParams.append("status", filters.status);
        if (filters.dateFilter)
            queryParams.append("dateFilter", filters.dateFilter);
        if (filters.page) queryParams.append("page", filters.page);
        if (filters.limit) queryParams.append("limit", filters.limit);

        const response = await fetch(
            `${API_BASE_URL}/api/vendor/bookings/trek-instances?${queryParams}`,
            {
                headers: getAuthHeaders(),
            }
        );

        if (!response.ok) {
            const errorText = await response.text();
            console.error("API Error Response:", errorText);
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const contentType = response.headers.get("content-type");
        if (!contentType || !contentType.includes("application/json")) {
            const responseText = await response.text();
            console.error("Non-JSON response:", responseText);
            throw new Error("Server returned non-JSON response");
        }

        const data = await response.json();
        return data.success ? data : { data: [], pagination: null };
    } catch (error) {
        console.error("Error fetching trek instances:", error);
        throw error;
    }
};

// Get customer overview statistics
export const getCustomerOverview = async () => {
    try {
        const response = await fetch(
            `${API_BASE_URL}/api/vendor/customers/overview`,
            {
                headers: getAuthHeaders(),
            }
        );

        if (!response.ok) {
            const errorText = await response.text();
            console.error("API Error Response:", errorText);
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const contentType = response.headers.get("content-type");
        if (!contentType || !contentType.includes("application/json")) {
            const responseText = await response.text();
            console.error("Non-JSON response:", responseText);
            throw new Error("Server returned non-JSON response");
        }

        const data = await response.json();
        return data.success ? data.data : null;
    } catch (error) {
        console.error("Error fetching customer overview:", error);
        throw error;
    }
};

// Get all customers with filters
export const getAllCustomers = async (filters = {}, pagination = {}) => {
    try {
        const queryParams = new URLSearchParams();

        // Add filters
        if (filters.search) queryParams.append("search", filters.search);
        if (filters.trekFilter)
            queryParams.append("trekFilter", filters.trekFilter);
        if (filters.paymentFilter)
            queryParams.append("paymentFilter", filters.paymentFilter);
        if (filters.dateFilter)
            queryParams.append("dateFilter", filters.dateFilter);
        if (filters.customFromDate)
            queryParams.append("customFromDate", filters.customFromDate);
        if (filters.customToDate)
            queryParams.append("customToDate", filters.customToDate);
        if (filters.viewMode)
            queryParams.append("viewMode", filters.viewMode);

        // Add pagination
        if (pagination.page) queryParams.append("page", pagination.page);
        if (pagination.limit) queryParams.append("limit", pagination.limit);

        const response = await fetch(
            `${API_BASE_URL}/api/vendor/customers/all?${queryParams}`,
            {
                headers: getAuthHeaders(),
            }
        );

        if (!response.ok) {
            const errorText = await response.text();
            console.error("API Error Response:", errorText);
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const contentType = response.headers.get("content-type");
        if (!contentType || !contentType.includes("application/json")) {
            const responseText = await response.text();
            console.error("Non-JSON response:", responseText);
            throw new Error("Server returned non-JSON response");
        }

        const data = await response.json();
        return data.success
            ? {
                  customers: data.data,
                  pagination: data.pagination,
              }
            : { customers: [], pagination: {} };
    } catch (error) {
        console.error("Error fetching customers:", error);
        throw error;
    }
};

// Get traveler details for a specific booking
export const getBookingTravelers = async (bookingId) => {
    try {
        const response = await fetch(
            `${API_BASE_URL}/api/vendor/customers/booking/${bookingId}/travelers`,
            {
                headers: getAuthHeaders(),
            }
        );

        if (!response.ok) {
            const errorText = await response.text();
            console.error("API Error Response:", errorText);
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const contentType = response.headers.get("content-type");
        if (!contentType || !contentType.includes("application/json")) {
            const responseText = await response.text();
            console.error("Non-JSON response:", responseText);
            throw new Error("Server returned non-JSON response");
        }

        const data = await response.json();
        return data.success ? data.data : null;
    } catch (error) {
        console.error("Error fetching booking travelers:", error);
        throw error;
    }
};

// Get available treks for filtering
export const getAvailableTreks = async () => {
    try {
        const response = await fetch(`${API_BASE_URL}/api/vendor/treks`, {
            headers: getAuthHeaders(),
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error("API Error Response:", errorText);
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const contentType = response.headers.get("content-type");
        if (!contentType || !contentType.includes("application/json")) {
            const responseText = await response.text();
            console.error("Non-JSON response:", responseText);
            throw new Error("Server returned non-JSON response");
        }

        const data = await response.json();
        return data.success ? data.data : [];
    } catch (error) {
        console.error("Error fetching treks:", error);
        throw error;
    }
};
