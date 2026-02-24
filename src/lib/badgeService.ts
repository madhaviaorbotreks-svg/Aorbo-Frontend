import { Badge, AuditLog } from '../Type/BadgeTypes';


const API_BASE_URL = process.env.VITE_API_URL || 'http://72.61.239.111:3003/api';

interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
}

class ApiClient {
  private baseURL: string;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;

    const config: RequestInit = {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    };

    try {
      const response = await fetch(url, config);

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || error.error || `HTTP ${response.status}`);
      }

      const data = await response.json();

      // Transform snake_case to camelCase for responses only
      return transformToCamelCase<T>(data);
    } catch (error) {
      console.error(`API Error [${endpoint}]:`, error);
      throw error;
    }
  }

  async get<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'GET' });
  }

  async post<T>(endpoint: string, data: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async put<T>(endpoint: string, data: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async patch<T>(endpoint: string, data: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }
}

export const apiClient = new ApiClient(API_BASE_URL);

/**
 * Badge Service - Business logic for badge operations
 */
export class BadgeService {
  /**
   * Validate badge data before creation/update
   */
  static validateBadge(badge: Partial<Badge>): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!badge.name || badge.name.trim().length === 0) {
      errors.push('Badge name is required');
    }

    if (!badge.tier) {
      errors.push('Badge tier is required');
    }

    if (!badge.expiryDate) {
      errors.push('Expiry date is required');
    }

    if (badge.expiryDate && new Date(badge.expiryDate) < new Date()) {
      errors.push('Expiry date must be in the future');
    }

    if (badge.tier === 'GOLD' || badge.tier === 'BOTH') {
      if (!badge.goldLimits || badge.goldLimits.maxLifetime < 0) {
        errors.push('Gold lifetime limit must be >= 0');
      }
      if (!badge.goldLimits || badge.goldLimits.maxPerMonth < 0) {
        errors.push('Gold monthly limit must be >= 0');
      }
    }

    if (badge.tier === 'PLATINUM' || badge.tier === 'BOTH') {
      if (!badge.platinumLimits || badge.platinumLimits.maxLifetime < 0) {
        errors.push('Platinum lifetime limit must be >= 0');
      }
      if (!badge.platinumLimits || badge.platinumLimits.maxPerMonth < 0) {
        errors.push('Platinum monthly limit must be >= 0');
      }
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  /**
   * Calculate badge usage percentage
   */
  static calculateUsagePercentage(badge: Badge): { gold: number; platinum: number } {
    const goldPercentage = badge.goldLimits.maxLifetime > 0
      ? (badge.usageCount.gold / badge.goldLimits.maxLifetime) * 100
      : 0;

    const platinumPercentage = badge.platinumLimits.maxLifetime > 0
      ? (badge.usageCount.platinum / badge.platinumLimits.maxLifetime) * 100
      : 0;

    return {
      gold: Math.min(goldPercentage, 100),
      platinum: Math.min(platinumPercentage, 100)
    };
  }

  /**
   * Check if badge is expired
   */
  static isExpired(badge: Badge): boolean {
    return new Date(badge.expiryDate) < new Date();
  }

  /**
   * Check if badge is near expiry (within 30 days)
   */
  static isNearExpiry(badge: Badge): boolean {
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
    return new Date(badge.expiryDate) <= thirtyDaysFromNow && !this.isExpired(badge);
  }

  /**
   * Get badge status color
   */
  static getStatusColor(status: Badge['status']): string {
    switch (status) {
      case 'ACTIVE':
        return 'bg-emerald-100 text-emerald-700';
      case 'INACTIVE':
        return 'bg-slate-100 text-slate-700';
      case 'EXPIRED':
        return 'bg-amber-100 text-amber-700';
      case 'DELETED':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-slate-100 text-slate-700';
    }
  }

  /**
   * Get tier color
   */
  static getTierColor(tier: Badge['tier']): string {
    switch (tier) {
      case 'GOLD':
        return 'bg-amber-100 text-amber-700';
      case 'PLATINUM':
        return 'bg-indigo-100 text-indigo-700';
      case 'BOTH':
        return 'bg-emerald-100 text-emerald-700';
      default:
        return 'bg-slate-100 text-slate-700';
    }
  }

  /**
   * Format date for display
   */
  static formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  /**
   * Format datetime for display
   */
  static formatDateTime(dateString: string): string {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}

export const badgeApi = {
  // Get all badges
  getAll: async (): Promise<Badge[]> => {
    const badges = await apiClient.get<any[]>('/admin/badges');
    // Transform and parse JSON fields
    return badges.map(badge => {
      // Parse styling or create from color field
      let styling = null;
      if (badge.styling) {
        styling = typeof badge.styling === 'string' ? JSON.parse(badge.styling) : badge.styling;
      } else if (badge.color) {
        // Create basic styling from color field
        styling = {
          bgType: 'solid',
          bgColor1: badge.color,
          bgColor1Opacity: 1,
          bgColor2: badge.color,
          bgColor2Opacity: 1,
          gradientDirection: 'to right',
          bgOpacity: 1,
          textColor: '#ffffff',
          fontFamily: 'Inter',
          fontSize: 12,
          fontWeight: 700,
          letterSpacing: 'tracking-wider',
          containerAnimation: '',
          textAnimation: '',
          bgPattern: 'none',
          patternOpacity: 0.2
        };
      }

      return {
        ...badge,
        id: badge.id?.toString() || badge.id,
        styling,
        goldLimits: badge.goldLimits ? (typeof badge.goldLimits === 'string' ? JSON.parse(badge.goldLimits) : badge.goldLimits) : null,
        platinumLimits: badge.platinumLimits ? (typeof badge.platinumLimits === 'string' ? JSON.parse(badge.platinumLimits) : badge.platinumLimits) : null,
        usageCount: {
          gold: badge.usageCountGold || 0,
          platinum: badge.usageCountPlatinum || 0
        },
        creatorName: badge.createdByName || badge.creatorName || 'System',
        createdById: badge.createdById || badge.createdById
      };
    });
  },

  // Get badge by ID
  getById: async (id: string): Promise<Badge> => {
    const badge = await apiClient.get<any>(`/admin/badges/${id}`);
    
    // Parse styling or create from color field
    let styling = null;
    if (badge.styling) {
      styling = typeof badge.styling === 'string' ? JSON.parse(badge.styling) : badge.styling;
    } else if (badge.color) {
      // Create basic styling from color field
      styling = {
        bgType: 'solid',
        bgColor1: badge.color,
        bgColor1Opacity: 1,
        bgColor2: badge.color,
        bgColor2Opacity: 1,
        gradientDirection: 'to right',
        bgOpacity: 1,
        textColor: '#ffffff',
        fontFamily: 'Inter',
        fontSize: 12,
        fontWeight: 700,
        letterSpacing: 'tracking-wider',
        containerAnimation: '',
        textAnimation: '',
        bgPattern: 'none',
        patternOpacity: 0.2
      };
    }

    // Transform and parse JSON fields
    return {
      ...badge,
      id: badge.id?.toString() || badge.id,
      styling,
      goldLimits: badge.goldLimits ? (typeof badge.goldLimits === 'string' ? JSON.parse(badge.goldLimits) : badge.goldLimits) : null,
      platinumLimits: badge.platinumLimits ? (typeof badge.platinumLimits === 'string' ? JSON.parse(badge.platinumLimits) : badge.platinumLimits) : null,
      usageCount: {
        gold: badge.usageCountGold || 0,
        platinum: badge.usageCountPlatinum || 0
      },
      creatorName: badge.createdByName || badge.creatorName || 'System',
      createdById: badge.createdById || badge.createdById
    };
  },

  // Create badge
  create: async (badge: Partial<Badge>): Promise<{ message: string; id: string }> => {
    return apiClient.post('/admin/badges', badge);
  },

  // Update badge
  update: async (id: string, badge: Partial<Badge>): Promise<{ message: string }> => {
    return apiClient.put(`/admin/badges/${id}`, badge);
  },

  // Toggle status
  toggleStatus: async (id: string, status: string, performerId?: string, performerName?: string): Promise<{ message: string }> => {
    return apiClient.patch(`/admin/badges/${id}/status`, { status, performerId, performerName });
  },

  // Delete badge (soft delete)
  delete: async (id: string, performerId?: string, performerName?: string): Promise<{ message: string }> => {
    return apiClient.delete(`/admin/badges/${id}?performerId=${performerId}&performerName=${performerName}`);
  },
};

// Utility to transform snake_case to camelCase
export function transformToCamelCase<T>(obj: any): T {
  if (Array.isArray(obj)) {
    return obj.map(v => transformToCamelCase(v)) as any;
  } else if (obj !== null && obj.constructor === Object) {
    return Object.keys(obj).reduce((result, key) => {
      const camelKey = key.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
      result[camelKey] = transformToCamelCase(obj[key]);
      return result;
    }, {} as any);
  }
  return obj;
}

export const auditApi = {
  // Get all audit logs (filtered for badges only in CTA Badge Admin)
  getAll: async (): Promise<AuditLog[]> => {
    const response = await apiClient.get<any>('/audit-logs?module=BADGE');
    // Backend returns { logs: [...], pagination: {...} }
    const logs = response.logs || [];
    // Transform backend field names to frontend field names
    return logs.map((log:any) => ({
      id: log.id,
      timestamp: log.timestamp,
      action: log.action,
      badgeId: log.entityId || log.badgeId,
      badgeName: log.entityName || log.badgeName,
      performerId: log.performerId,
      performerName: log.performerName || log.performer,
      details: log.details
    }));
  },

  // Get audit logs by entity
  getByEntity: async (entityId: string, module: string): Promise<AuditLog[]> => {
    const response = await apiClient.get<any>(`/audit-logs?entityId=${entityId}&module=${module}`);
    // Backend returns { logs: [...], pagination: {...} }
    const logs = response.logs || [];
    // Transform backend field names to frontend field names
    return logs.map((log:any) => ({
      id: log.id,
      timestamp: log.timestamp,
      action: log.action,
      badgeId: log.entityId || log.badgeId,
      badgeName: log.entityName || log.badgeName,
      performerId: log.performerId,
      performerName: log.performerName || log.performer,
      details: log.details
    }));
  },
};