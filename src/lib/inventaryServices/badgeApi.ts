import { api } from './api';
import { Badge } from '../../Type/CouponTypes';

export const badgeApi = {
  // Get all badges
  getAll: async (): Promise<Badge[]> => {
    const badges = await api.get<any[]>('/badges');
    return badges.map(badge => {
      let styling = null;
      if (badge.styling) {
        styling = typeof badge.styling === 'string' ? JSON.parse(badge.styling) : badge.styling;
      } else if (badge.color) {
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
        goldLimits: badge.gold_limits ? (typeof badge.gold_limits === 'string' ? JSON.parse(badge.gold_limits) : badge.gold_limits) : (badge.goldLimits ? (typeof badge.goldLimits === 'string' ? JSON.parse(badge.goldLimits) : badge.goldLimits) : null),
        platinumLimits: badge.platinum_limits ? (typeof badge.platinum_limits === 'string' ? JSON.parse(badge.platinum_limits) : badge.platinum_limits) : (badge.platinumLimits ? (typeof badge.platinumLimits === 'string' ? JSON.parse(badge.platinumLimits) : badge.platinumLimits) : null),
        status: badge.is_active ? 'ACTIVE' : 'INACTIVE',
        usageCount: {
          gold: badge.usageCountGold || 0,
          platinum: badge.usageCountPlatinum || 0
        },
        createdById: badge.createdById,
        creatorName: badge.creatorName || badge.createdByName || 'System'
      };
    });
  },

  // Get badge by ID
  getById: async (id: string): Promise<Badge> => {
    const badge = await api.get<any>(`/badges/${id}`);

    let styling = null;
    if (badge.styling) {
      styling = typeof badge.styling === 'string' ? JSON.parse(badge.styling) : badge.styling;
    } else if (badge.color) {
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
      goldLimits: badge.gold_limits ? (typeof badge.gold_limits === 'string' ? JSON.parse(badge.gold_limits) : badge.gold_limits) : (badge.goldLimits ? (typeof badge.goldLimits === 'string' ? JSON.parse(badge.goldLimits) : badge.goldLimits) : null),
      platinumLimits: badge.platinum_limits ? (typeof badge.platinum_limits === 'string' ? JSON.parse(badge.platinum_limits) : badge.platinum_limits) : (badge.platinumLimits ? (typeof badge.platinumLimits === 'string' ? JSON.parse(badge.platinumLimits) : badge.platinumLimits) : null),
      status: badge.is_active ? 'ACTIVE' : 'INACTIVE',
      usageCount: {
        gold: badge.usageCountGold || 0,
        platinum: badge.usageCountPlatinum || 0
      },
      createdById: badge.createdById,
      creatorName: badge.creatorName || badge.createdByName || 'System'
    };
  },

  // Create badge
  create: async (badge: Partial<Badge>): Promise<{ message: string; id: string }> => {
    return api.post('/badges', badge);
  },

  // Update badge
  update: async (id: string, badge: Partial<Badge>): Promise<{ message: string }> => {
    return api.put(`/badges/${id}`, badge);
  },

  // Toggle status
  toggleStatus: async (id: string, status: string, performerId?: string, performerName?: string): Promise<{ message: string }> => {
    return api.patch(`/badges/${id}/status`, { status, performerId, performerName });
  },

  // Delete badge (soft delete)
  delete: async (id: string, performerId?: string, performerName?: string): Promise<{ message: string }> => {
    const query = new URLSearchParams();
    if (performerId) query.append('performerId', performerId);
    if (performerName) query.append('performerName', performerName);
    const qs = query.toString();
    return api.delete(`/badges/${id}${qs ? `?${qs}` : ''}`);
  },
};
