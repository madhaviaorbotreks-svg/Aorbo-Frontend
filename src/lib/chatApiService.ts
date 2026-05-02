// lib/chatApiService.ts
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const chatApiService = {
  // Get all chats (tickets)
  async getChats(page: number = 1, limit: number = 20) {
    const response = await axiosInstance.get(`/api/admin/chats?page=${page}&limit=${limit}`);
    return response.data;
  },

  // Get chat statistics
  async getChatStats() {
    const response = await axiosInstance.get('/api/admin/chats/stats');
    return response.data;
  },

  // Get specific chat messages
  async getChatMessages(chatId: number, page: number = 1, limit: number = 50) {
    const response = await axiosInstance.get(`/api/admin/chats/${chatId}/messages?page=${page}&limit=${limit}`);
    return response.data;
  },

  // Mark messages as read
  async markAsRead(chatId: number) {
    const response = await axiosInstance.put(`/api/admin/chats/${chatId}/read`);
    return response.data;
  },

  // Send message (via REST API - optional, you can use WebSocket)
  async sendMessageViaApi(chatId: number, message: string, messageType: string = 'text') {
    const response = await axiosInstance.post(`/api/admin/chats/${chatId}/messages`, {
      message,
      messageType,
    });
    return response.data;
  },

  // Close chat
  async closeChat(chatId: number, data: {
    status: 'resolved' | 'escalated';
    issue: string;
    reason: string;
    escalatedTo?: string;
  }) {
    const response = await axiosInstance.put(`/api/admin/chats/${chatId}`, data);
    return response.data;
  },

  // Get agent profile (you might need to create this endpoint)
  async getAgentProfile() {
    // This is a mock - you need to create this endpoint in backend
    const response = await axiosInstance.get('/api/admin/profile');
    return response.data;
  },
};