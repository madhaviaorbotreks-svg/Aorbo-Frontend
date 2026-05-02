import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';

const apiClient = axios.create({
    baseURL: API_BASE_URL,
    headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.request.use((config) => {
    const token = localStorage.getItem('aorboToken') || localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

// ─── Types ───────────────────────────────────────────────────────────────────

export type CampaignStatus = 'DRAFT' | 'SCHEDULED' | 'SENT' | 'CANCELLED' | 'FAILED' | 'EXPIRED';
export type TargetType = 'USER' | 'VENDOR';
export type NotificationChannel = 'PUSH' | 'SMS' | 'MAIL';
export type NotificationStatus = 'SENT' | 'DELIVERED' | 'OPENED' | 'FAILED';

export interface Campaign {
    id: number;
    name: string;
    target: TargetType;
    category: string;
    channels: NotificationChannel[];
    title: string;
    body: string;
    sms_sender_id?: string;
    from_email?: string;
    audience_filter?: string;
    schedule_type: 'NOW' | 'LATER';
    schedule_time?: string;
    end_time?: string;
    status: CampaignStatus;
    redirect_url?: string;
    reach_count: number;
    open_count: number;
    click_count: number;
    error_count: number;
    is_deleted?: boolean;
    is_ab_test?: boolean;
    variant_b_title?: string;
    variant_b_body?: string;
    created_at: string;
    updated_at: string;
}

export interface Template {
    id: number;
    name: string;
    target: TargetType;
    event_type: string;
    channels: NotificationChannel[];
    message_title?: string;
    body: string;
    from_email?: string;
    sms_sender_id?: string;
    deep_link?: string;
    is_active: boolean;
    is_deleted?: boolean;
    schedule_type: 'IMMEDIATE' | 'RELATIVE';
    relative_time?: string;
    created_at: string;
    updated_at: string;
}

export interface NotificationLog {
    id: number;
    title?: string;
    message?: string;
    template_id?: number;
    template_name?: string;
    campaign_id?: number;
    target?: TargetType;
    entity_id?: string;
    entity_name?: string;
    channel: NotificationChannel;
    status: NotificationStatus;
    sent_at?: string;
    opened_at?: string;
    failure_reason?: string;
    is_campaign?: boolean;
    created_at: string;
}

interface PaginatedResponse<T> {
    success: boolean;
    data: T[];
    pagination: {
        current_page: number;
        total_pages: number;
        total_items: number;
        items_per_page: number;
    };
}

// ─── Campaigns API ───────────────────────────────────────────────────────────

export const campaignApi = {
    getAll: async (params?: Record<string, string | number>): Promise<PaginatedResponse<Campaign>> => {
        const res = await apiClient.get('/api/admin/push/campaigns', { params });
        return res.data;
    },

    getById: async (id: number): Promise<Campaign> => {
        const res = await apiClient.get(`/api/admin/push/campaigns/${id}`);
        return res.data.data;
    },

    create: async (data: Partial<Campaign>): Promise<Campaign> => {
        const res = await apiClient.post('/api/admin/push/campaigns', data);
        return res.data.data;
    },

    update: async (id: number, data: Partial<Campaign>): Promise<Campaign> => {
        const res = await apiClient.put(`/api/admin/push/campaigns/${id}`, data);
        return res.data.data;
    },

    delete: async (id: number): Promise<void> => {
        await apiClient.delete(`/api/admin/push/campaigns/${id}`);
    },

    dispatch: async (id: number): Promise<{ reach: number; sent: number; failed: number }> => {
        const res = await apiClient.post(`/api/admin/push/campaigns/${id}/dispatch`);
        return res.data.data;
    },
};

// ─── Templates API ───────────────────────────────────────────────────────────

export const templateApi = {
    getAll: async (params?: Record<string, string | number>): Promise<PaginatedResponse<Template>> => {
        const res = await apiClient.get('/api/admin/push/templates', { params });
        return res.data;
    },

    getById: async (id: number): Promise<Template> => {
        const res = await apiClient.get(`/api/admin/push/templates/${id}`);
        return res.data.data;
    },

    create: async (data: Partial<Template>): Promise<Template> => {
        const res = await apiClient.post('/api/admin/push/templates', data);
        return res.data.data;
    },

    update: async (id: number, data: Partial<Template>): Promise<Template> => {
        const res = await apiClient.put(`/api/admin/push/templates/${id}`, data);
        return res.data.data;
    },

    delete: async (id: number): Promise<void> => {
        await apiClient.delete(`/api/admin/push/templates/${id}`);
    },
};

// ─── Logs API ────────────────────────────────────────────────────────────────

export const logsApi = {
    getAll: async (params?: Record<string, string | number>): Promise<PaginatedResponse<NotificationLog>> => {
        const res = await apiClient.get('/api/admin/push/logs', { params });
        return res.data;
    },
};
