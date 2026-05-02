const getBaseUrl = () => {
    // In DEV mode, use relative URL to go through Vite proxy
    if (import.meta.env.DEV) {
        return '';
    }
    // In production, use the environment variable and ensure no trailing slash
    const envUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';
    return envUrl.replace(/\/$/, '');
};

const BASE_URL = `${getBaseUrl()}/api/admin`;

export class ApiError extends Error {
    constructor(public status: number, message: string) {
        super(message);
        this.name = 'ApiError';
    }
}

async function handleResponse<T>(response: Response): Promise<T> {
    if (!response.ok) {
        let errorMessage = 'An unknown error occurred';
        try {
            const errorData = await response.json();
            errorMessage = errorData.message || errorData.error || `HTTP ${response.status}: ${response.statusText}`;
        } catch {
            errorMessage = `HTTP ${response.status}: ${response.statusText}`;
        }
        throw new ApiError(response.status, errorMessage);
    }
    
    const data = await response.json();
    
    // Handle different response structures
    if (data.success === false) {
        throw new ApiError(500, data.message || data.error || 'API returned success: false');
    }
    
    // Return the data portion if it exists, otherwise return the whole response
    return (data.data !== undefined && data.data !== null) ? data.data : data;
}

const getHeaders = () => {
    const defaultHeaders: Record<string, string> = {
        'Content-Type': 'application/json',
    };

    const token = localStorage.getItem("aorboToken");
    const tempToken = localStorage.getItem("tempToken");

    if (token && token !== "null" && token !== "undefined") {
        defaultHeaders["Authorization"] = `Bearer ${token}`;
    } else if (tempToken && tempToken !== "null" && tempToken !== "undefined") {
        defaultHeaders["Authorization"] = `Bearer ${tempToken}`;
    }

    return defaultHeaders;
};

export const api = {
    get: async <T>(url: string): Promise<T> => {
        const response = await fetch(`${BASE_URL}${url}`, {
            method: 'GET',
            headers: getHeaders(),
        });
        return handleResponse<T>(response);
    },

    post: async <T>(url: string, body: any): Promise<T> => {
        const response = await fetch(`${BASE_URL}${url}`, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify(body),
        });
        return handleResponse<T>(response);
    },

    put: async <T>(url: string, body: any): Promise<T> => {
        const response = await fetch(`${BASE_URL}${url}`, {
            method: 'PUT',
            headers: getHeaders(),
            body: JSON.stringify(body),
        });
        return handleResponse<T>(response);
    },

    patch: async <T>(url: string, body: any): Promise<T> => {
        const response = await fetch(`${BASE_URL}${url}`, {
            method: 'PATCH',
            headers: getHeaders(),
            body: JSON.stringify(body),
        });
        return handleResponse<T>(response);
    },

    delete: async <T>(url: string): Promise<T> => {
        const response = await fetch(`${BASE_URL}${url}`, {
            method: 'DELETE',
            headers: getHeaders(),
        });
        return handleResponse<T>(response);
    },
};

// Legacy apiCall function for backward compatibility
export const apiCall = async <T>(url: string, options: RequestInit = {}): Promise<T> => {
    const response = await fetch(`${BASE_URL}${url}`, {
        ...options,
        headers: {
            ...getHeaders(),
            ...options.headers,
        },
    });
    return handleResponse<T>(response);
};