import axios from 'axios';
import { DiscoveryContent, HomeTheme, TrekForecast } from '../Type/DiscoveryTypes';

const API_BASE_URL =
    import.meta.env.DEV
        ? "" // Uses Vite proxy
        : (import.meta.env.VITE_API_BASE_URL || "https://api.aorbotreks.co.in");

const apiClient = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add auth token interceptor — check both 'aorboToken' and 'token'
apiClient.interceptors.request.use((config) => {
    const token = localStorage.getItem('aorboToken') || localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Discovery Content API
export const discoveryContentApi = {
    getAll: async (category?: string): Promise<DiscoveryContent[]> => {
        const params = category ? { category } : {};
        const response = await apiClient.get('/api/admin/discovery/content', { params });
        return response.data.data?.items || response.data.data || response.data;
    },

    getById: async (id: string): Promise<DiscoveryContent> => {
        const response = await apiClient.get(`/api/admin/discovery/content/${id}`);
        return response.data.data || response.data;
    },

    create: async (content: Partial<DiscoveryContent>): Promise<{ message: string; data: DiscoveryContent }> => {
        const response = await apiClient.post('/api/admin/discovery/content', content);
        return response.data;
    },

    update: async (id: string, content: Partial<DiscoveryContent>): Promise<{ message: string; data: DiscoveryContent }> => {
        const response = await apiClient.put(`/api/admin/discovery/content/${id}`, content);
        return response.data;
    },

    delete: async (id: string): Promise<{ message: string }> => {
        const response = await apiClient.delete(`/api/admin/discovery/content/${id}`);
        return response.data;
    }
};

// Trek Forecast API
export const trekForecastApi = {
    getAll: async (filters?: { season?: string; status?: string }): Promise<TrekForecast[]> => {
        const response = await apiClient.get('/api/admin/discovery/forecasts', { params: filters });
        return response.data.data?.items || response.data.data || response.data;
    },

    getById: async (id: string): Promise<TrekForecast> => {
        const response = await apiClient.get(`/api/admin/discovery/forecasts/${id}`);
        return response.data.data || response.data;
    },

    create: async (forecast: Partial<TrekForecast>): Promise<{ message: string; data: TrekForecast }> => {
        const response = await apiClient.post('/api/admin/discovery/forecasts', forecast);
        return response.data;
    },

    update: async (id: string, forecast: Partial<TrekForecast>): Promise<{ message: string; data: TrekForecast }> => {
        const response = await apiClient.put(`/api/admin/discovery/forecasts/${id}`, forecast);
        return response.data;
    },

    delete: async (id: string): Promise<{ message: string }> => {
        const response = await apiClient.delete(`/api/admin/discovery/forecasts/${id}`);
        return response.data;
    }
};

// Home Themes API
export const homeThemesApi = {
    getAll: async (filters?: { type?: string; status?: string }): Promise<HomeTheme[]> => {
        const response = await apiClient.get('/api/admin/discovery/themes', { params: filters });
        return response.data.data?.items || response.data.data || response.data;
    },

    getById: async (id: string): Promise<HomeTheme> => {
        const response = await apiClient.get(`/api/admin/discovery/themes/${id}`);
        return response.data.data || response.data;
    },

    create: async (theme: Partial<HomeTheme>): Promise<{ message: string; data: HomeTheme }> => {
        const response = await apiClient.post('/api/admin/discovery/themes', theme);
        return response.data;
    },

    update: async (id: string, theme: Partial<HomeTheme>): Promise<{ message: string; data: HomeTheme }> => {
        const response = await apiClient.put(`/api/admin/discovery/themes/${id}`, theme);
        return response.data;
    },

    delete: async (id: string): Promise<{ message: string }> => {
        const response = await apiClient.delete(`/api/admin/discovery/themes/${id}`);
        return response.data;
    }
};

// Image Upload API
export const discoveryImageApi = {
    upload: async (file: File): Promise<{ url: string; filename: string }> => {
        const formData = new FormData();
        formData.append('image', file);
        
        const response = await apiClient.post('/api/admin/discovery/upload', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        
        return response.data.data;
    }
};
