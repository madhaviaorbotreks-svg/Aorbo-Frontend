import { Audience, FAQ, Category, AuditLog, FAQStatus } from '../Type/OmniFAQTypes';

// 🔴 MOCK DISABLED
// const USE_MOCK_API = true;
const USE_MOCK_API = false;

// ❌ CRA style (commented)
// const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/api';

// ✅ Vite-compatible backend URL
const API_BASE_URL = 'http://localhost:5000/api';

// Network simulation delay (mock only)
// const MOCK_DELAY = 600;

// ============================================================
// GENERIC FETCH HELPER
// ============================================================
const request = async <T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> => {
  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(
      errorText || `API Error: ${response.status} ${response.statusText}`
    );
  }

  if (response.status === 204) {
    return {} as T;
  }

  return response.json();
};

/* ============================================================
   =================== MOCK CODE (COMMENTED) ==================
   ============================================================

const generateBotData = (): FAQ[] => { ... };

class MockDatabase { ... }

const mockDb = new MockDatabase();

const delay = (ms: number) =>
  new Promise(resolve => setTimeout(resolve, ms));

============================================================ */

// ============================================================
// API CLIENT
// ============================================================
export const api = {
  // ===================== FAQS =====================
  faqs: {
    list: async (audience?: Audience): Promise<FAQ[]> => {
      // if (USE_MOCK_API) { ... }

      const query = audience ? `?audience=${encodeURIComponent(audience)}` : '';
      return request<FAQ[]>(`/faqs${query}`, { method: 'GET' });
    },

    create: async (data: FAQ): Promise<FAQ> => {
      // if (USE_MOCK_API) { ... }

      return request<FAQ>('/faqs', {
        method: 'POST',
        body: JSON.stringify(data),
      });
    },

    update: async (id: string, data: Partial<FAQ>): Promise<FAQ> => {
      // if (USE_MOCK_API) { ... }

      return request<FAQ>(`/faqs/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      });
    },

    delete: async (id: string): Promise<void> => {
      // if (USE_MOCK_API) { ... }

      return request<void>(`/faqs/${id}`, { method: 'DELETE' });
    },

    bulkDelete: async (ids: string[]): Promise<void> => {
      // if (USE_MOCK_API) { ... }

      return request<void>('/faqs/bulk-delete', {
        method: 'POST',
        body: JSON.stringify({ ids }),
      });
    },

    bulkStatus: async (
      ids: string[],
      status: FAQStatus
    ): Promise<void> => {
      // if (USE_MOCK_API) { ... }

      return request<void>('/faqs/bulk-status', {
        method: 'PATCH',
        body: JSON.stringify({ ids, status }),
      });
    },

    bulkMove: async (
      ids: string[],
      categoryId: string
    ): Promise<void> => {
      // if (USE_MOCK_API) { ... }

      return request<void>('/faqs/bulk-move', {
        method: 'PATCH',
        body: JSON.stringify({ ids, categoryId }),
      });
    },
  },

  // ===================== CATEGORIES =====================
  categories: {
    list: async (audience?: Audience): Promise<Category[]> => {
      // if (USE_MOCK_API) { ... }

      const query = audience ? `?audience=${encodeURIComponent(audience)}` : '';
      return request<Category[]>(`/categories${query}`, { method: 'GET' });
    },

    create: async (data: Category): Promise<Category> => {
      // if (USE_MOCK_API) { ... }

      return request<Category>('/categories', {
        method: 'POST',
        body: JSON.stringify(data),
      });
    },

    update: async (
      id: string,
      data: Partial<Category>
    ): Promise<Category> => {
      // if (USE_MOCK_API) { ... }

      return request<Category>(`/categories/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      });
    },

    delete: async (id: string): Promise<void> => {
      // if (USE_MOCK_API) { ... }

      return request<void>(`/categories/${id}`, { method: 'DELETE' });
    },

    reorder: async (categories: Category[]): Promise<void> => {
      // if (USE_MOCK_API) { ... }

      const payload = categories.map((c, index) => ({
        id: c.id,
        order: index,
      }));

      return request<void>('/categories/reorder', {
        method: 'PUT',
        body: JSON.stringify({ categories: payload }),
      });
    },

    toggleStatus: async (
      id: string,
      isActive: boolean
    ): Promise<void> => {
      // if (USE_MOCK_API) { ... }

      return request<void>(`/categories/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive }),
      });
    },
  },

  // ===================== AUDIT LOGS =====================
  logs: {
    list: async (audience?: Audience): Promise<AuditLog[]> => {
      // if (USE_MOCK_API) { ... }

      const query = audience ? `?audience=${encodeURIComponent(audience)}` : '';
      return request<AuditLog[]>(`/audit-logs${query}`, { method: 'GET' });
    },

    create: async (log: AuditLog): Promise<void> => {
      // if (USE_MOCK_API) { ... }

      request<void>('/audit-logs', {
        method: 'POST',
        body: JSON.stringify(log),
      }).catch(err => console.error('Audit log failed', err));
    },
  },
};
