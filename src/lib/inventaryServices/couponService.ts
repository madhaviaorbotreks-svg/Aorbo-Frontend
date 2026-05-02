import { api } from './api';
import { Coupon, CouponScope, CouponStatus } from '../../Type/CouponTypes';

// ─────────────────────────────────────────────────────────────────────────────
// Helpers: map snake_case DB fields → camelCase Coupon interface
// ─────────────────────────────────────────────────────────────────────────────
function mapStatus(dbStatus: string): CouponStatus {
  switch (dbStatus?.toLowerCase()) {
    case 'active':   return 'ACTIVE';
    case 'inactive': return 'INACTIVE';
    case 'expired':  return 'EXPIRED';
    default:         return 'INACTIVE';
  }
}

function mapScope(dbScope: string): CouponScope {
  const s = (dbScope || 'NORMAL').toUpperCase();
  if (['PLATFORM', 'NORMAL', 'SPECIAL', 'PREMIUM', 'INFLUENCER'].includes(s)) {
    return s as CouponScope;
  }
  return 'NORMAL';
}

function mapMode(discountType: string): string {
  if (discountType === 'percentage') return 'PERCENTAGE';
  if (discountType === 'fixed')      return 'FLAT';
  return discountType?.toUpperCase() ?? 'FLAT';
}

function mapCoupon(raw: any): Coupon {
  // Parse the JSON `config` column if present
  let parsedConfig: any = {};
  if (raw.config) {
    try { parsedConfig = typeof raw.config === 'string' ? JSON.parse(raw.config) : raw.config; }
    catch { parsedConfig = {}; }
  }

  // Parse target_vendor_ids JSON column
  let targetVendorIds: string[] | undefined;
  if (raw.target_vendor_ids) {
    try {
      const arr = typeof raw.target_vendor_ids === 'string'
        ? JSON.parse(raw.target_vendor_ids)
        : raw.target_vendor_ids;
      targetVendorIds = Array.isArray(arr) ? arr.map(String) : undefined;
    } catch { targetVendorIds = undefined; }
  }

  // Vendor / creator name
  const vendorName = raw.vendor?.user?.name ?? raw.vendor?.business_name ?? null;
  const createdBy  = vendorName ?? 'Admin';

  return {
    id:             String(raw.id),
    code:           raw.code ?? '',
    description:    raw.description ?? raw.title ?? '',
    scope:          mapScope(raw.scope),
    status:         mapStatus(raw.status),
    mode:           mapMode(raw.discount_type),

    validFrom:      raw.valid_from  ?? '',
    validTill:      raw.valid_until ?? undefined,

    totalUsageLimit: raw.max_uses      ?? 0,
    usageCount:      raw.current_uses  ?? 0,
    userLimit:       raw.per_user_limit ?? 1,

    autoApply:       false,
    targetVendorIds,

    config: {
      discountValue:   parseFloat(raw.discount_value ?? 0),
      maxDiscount:     raw.max_discount_amount ? parseFloat(raw.max_discount_amount) : undefined,
      minOrderValue:   raw.min_amount          ? parseFloat(raw.min_amount)          : undefined,
      ...parsedConfig,
    },

    createdAt: raw.created_at ?? raw.createdAt ?? '',
    createdBy,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Service
// ─────────────────────────────────────────────────────────────────────────────
export interface CouponServiceStats {
  total_coupons:   number;
  total_vendors:   number;
  approval_status: { pending: number; approved: number; rejected: number };
}

export const couponService = {
  /** Fetch all coupons (up to 500) and map to frontend Coupon type */
  getCoupons: async (params?: {
    status?: string;
    approval_status?: string;
    vendor_id?: number;
    search?: string;
    limit?: number;
  }): Promise<Coupon[]> => {
    const qs = new URLSearchParams({
      limit: String(params?.limit ?? 500),
      ...(params?.status           && { status:           params.status }),
      ...(params?.approval_status  && { approval_status:  params.approval_status }),
      ...(params?.vendor_id        && { vendor_id:         String(params.vendor_id) }),
      ...(params?.search           && { search:            params.search }),
    }).toString();

    const data = await api.get<{ coupons: any[]; pagination: any }>(`/coupons?${qs}`);
    return (data?.coupons ?? []).map(mapCoupon);
  },

  /** Dashboard statistics */
  getCouponStats: async (): Promise<CouponServiceStats> => {
    return api.get<CouponServiceStats>('/coupons/stats');
  },

  /** Approve a coupon */
  approveCoupon: async (id: string, adminNotes?: string): Promise<void> => {
    await api.patch(`/coupons/${id}/approve`, { admin_notes: adminNotes ?? '' });
  },

  /** Reject a coupon (admin_notes required by backend) */
  rejectCoupon: async (id: string, adminNotes: string): Promise<void> => {
    await api.patch(`/coupons/${id}/reject`, { admin_notes: adminNotes });
  },

  /** Toggle active/inactive status */
  updateCouponStatus: async (id: string, status: 'active' | 'inactive' | 'expired'): Promise<void> => {
    await api.patch(`/coupons/${id}/status`, { status });
  },

  /** Delete a coupon */
  deleteCoupon: async (id: string): Promise<void> => {
    await api.delete(`/coupons/${id}`);
  },
};
