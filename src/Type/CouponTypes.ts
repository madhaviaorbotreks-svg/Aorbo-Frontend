// =====================================================================
// CouponTypes.ts — Migrated from trekadmin-coupon-panel/src/types/index.ts
// =====================================================================

import React from 'react';

/* =======================
   SHARED / ENUMS
======================= */

export type Tier = 'GOLD' | 'PLATINUM' | 'BOTH';

export type BadgeStatus = 'ACTIVE' | 'INACTIVE' | 'EXPIRED' | 'DELETED';

export type TimeFilter =
  | 'ALL'
  | 'THIS MONTH'
  | 'LAST MONTH'
  | 'THIS YEAR'
  | 'LAST YEAR'
  | 'CUSTOM';

export type CouponScope =
  | 'PLATFORM'
  | 'NORMAL'
  | 'SPECIAL'
  | 'PREMIUM'
  | 'INFLUENCER';

export type CouponStatus =
  | 'ACTIVE'
  | 'DRAFT'
  | 'INACTIVE'
  | 'EXPIRED'
  | 'DELETED';

export type DiscountMode = string;

/* =======================
   BADGE SYSTEM
======================= */

export type GradientDirection =
  | 'to right' | 'to left' | 'to top' | 'to bottom'
  | 'to top right' | 'to bottom right' | 'to bottom left' | 'to top left'
  | '45deg' | '90deg' | '135deg' | '180deg' | '225deg' | '270deg' | '315deg';

export interface BadgeStyling {
  bgType: 'solid' | 'gradient';
  bgColor1: string;
  bgColor1Opacity: number;

  bgColor2?: string;
  bgColor2Opacity?: number;
  gradientDirection?: GradientDirection;

  bgOpacity: number;
  textColor: string;
  fontFamily: string;
  fontSize: number;
  fontWeight: string;
  letterSpacing?: string;
  bgPattern?: 'none' | 'dots' | 'stripes' | 'glass';
  patternOpacity?: number;

  containerAnimation: string;
  textAnimation: string;
}

export interface UsageLimit {
  maxLifetime: number;
  maxPerMonth: number;
}

export interface BadgeHistoryItem {
  timestamp: string;
  performerName: string;
  performerId: string;
  details: string;
  previousValue?: string;
  newValue?: string;
}

export interface Badge {
  id: string;
  name: string;
  description: string;

  tier: Tier;
  status: BadgeStatus;
  styling: BadgeStyling;

  goldLimits: UsageLimit;
  platinumLimits: UsageLimit;

  expiryDate: string;

  createdAt: string;
  createdById: string;
  creatorName: string;

  deletedAt?: string;
  lastActionAt?: string;
  lastActionBy?: string;
  lastActionById?: string;

  usageCount: {
    gold: number;
    platinum: number;
  };

  history?: BadgeHistoryItem[];
}

/* =======================
   DISCOUNT MODES
======================= */

export interface DiscountModeConfig {
  id: string;
  label: string;
  description: string;
  isActive: boolean;
  isSystem: boolean;
}

/* =======================
   VENDOR & SOCIAL
======================= */

export interface Vendor {
  id: string;
  name: string;
  tier: 'STANDARD' | 'GOLD' | 'PLATINUM';
  region: string;
  credibilityScore: number;
  performanceRating: number;
  usageCount: number;
}

export interface VendorUsage {
  id: string;
  name: string;
  tier: Tier;
  credibilityScore: number;
  usageCount: number;
}

export interface TrekUsage {
  id: string;
  name: string;
  assignedAt: string;
  departure: string;
  arrival: string;
  bookings: number;
  totalCapacity: number;
}

export type SocialPlatform =
  | 'INSTAGRAM'
  | 'YOUTUBE'
  | 'FACEBOOK'
  | 'TWITTER';

export interface SocialProfile {
  platform: SocialPlatform;
  handle: string;
  url: string;
}

/* =======================
   COMMISSION & PAYOUT
======================= */

export type CommissionBasis =
  | 'BOOKING_BEFORE_DISCOUNT'
  | 'BOOKING_AFTER_DISCOUNT'
  | 'DISCOUNT_AMOUNT';

export type CommissionType =
  | 'PERCENTAGE'
  | 'FLAT'
  | 'TIERED';

export type CommissionStatus =
  | 'PENDING'
  | 'PAYABLE'
  | 'PAID'
  | 'REVERSED';

export interface CommissionSlab {
  from: number;
  to: number | null;
  value: number;
}

export interface PayoutRule {
  releaseOnCompletion: boolean;
  reverseOnCancel: boolean;
  lockInDays: number;
}

/* =======================
   COUPON VISUAL CUSTOMIZATION
======================= */

export interface CouponColors {
  primaryBgColor: string;
  secondaryBgColor?: string;
  gradientAngle?: number;
  titleColor: string;
  subtitleColor: string;
  codeColor: string;
  sideTextColor: string;
  discountValueColor: string;
  offerTextColor: string;
  borderColor?: string;
  accentColor?: string;
  codeContainerBg: string;
  codeContainerBorder?: string;
}

export interface CouponDimensions {
  ticketWidth: number;
  ticketHeight?: number;
  titleFontSize: number;
  subtitleFontSize: number;
  codeFontSize: number;
  sideTextFontSize: number;
  discountValueFontSize: number;
  offerTextFontSize: number;
  sideCircleRadius: number;
  sideCircleDiameter: number;
  cornerRadius: number;
  padding?: number;
  margin?: number;
}

export interface CouponStyling {
  style: 'classic' | 'modern' | 'minimal' | 'gradient' | 'custom';
  colors: CouponColors;
  dimensions: CouponDimensions;
  fontFamily?: string;
  fontWeight?: 'normal' | 'bold' | 'light' | 'medium' | 'semibold';
  shadow?: boolean;
  shadowColor?: string;
  shadowBlur?: number;
  pattern?: 'none' | 'dots' | 'stripes' | 'waves' | 'grid';
  patternOpacity?: number;
  hoverEffect?: boolean;
  animationType?: 'none' | 'pulse' | 'glow' | 'bounce';
  sideTextPosition?: number;
  imageUrl?: string;
  imageHeight?: number;
}

export const DEFAULT_COUPON_STYLING: CouponStyling = {
  style: 'classic',
  colors: {
    primaryBgColor: '#4CAF50',
    secondaryBgColor: '#81C784',
    gradientAngle: 135,
    titleColor: '#000000',
    subtitleColor: 'rgba(0, 0, 0, 0.87)',
    codeColor: '#000000',
    sideTextColor: '#000000',
    discountValueColor: '#000000',
    offerTextColor: '#000000',
    borderColor: '#FFFFFF',
    accentColor: '#FFC107',
    codeContainerBg: '#FFFFFF',
    codeContainerBorder: '#FFFFFF'
  },
  dimensions: {
    ticketWidth: 350,
    ticketHeight: 180,
    titleFontSize: 10,
    subtitleFontSize: 8,
    codeFontSize: 10,
    sideTextFontSize: 11,
    discountValueFontSize: 12,
    offerTextFontSize: 11,
    sideCircleRadius: 10,
    sideCircleDiameter: 20,
    cornerRadius: 15,
    padding: 16,
    margin: 8
  },
  fontFamily: 'Poppins, Inter, system-ui, sans-serif',
  fontWeight: 'medium',
  shadow: true,
  shadowColor: 'rgba(0,0,0,0.1)',
  shadowBlur: 10,
  pattern: 'none',
  patternOpacity: 0.1,
  hoverEffect: true,
  animationType: 'none',
  sideTextPosition: 0
};

/* =======================
   COUPON CONFIG
======================= */

export interface CouponConfig {
  discountValue: number;
  maxDiscount?: number;
  minOrderValue?: number;

  vendorFrequency?: 'MONTHLY' | 'LIFETIME';
  vendorLimit?: number;
  tierTarget?: Tier;
  stackPriority?: number;

  requestedByVendorId?: string;
  requestedByVendorName?: string;

  influencerName?: string;
  influencerMobile?: string;
  influencerEmail?: string;
  influencerAddress?: string;
  influencerSocials?: SocialProfile[];

  commissionBasis?: CommissionBasis;
  commissionType?: CommissionType;
  commissionValue?: number;
  commissionSlabs?: CommissionSlab[];
  payoutRules?: PayoutRule;

  bankName?: string;
  bankAccountHolder?: string;
  bankAccountNumber?: string;
  bankIfsc?: string;
  upiId?: string;

  styling?: CouponStyling;

  // Legacy fields kept for backward compat
  specificTrekId?: string;
  specificTrekName?: string;
  influencerCommissionType?: 'FLAT' | 'PERCENTAGE';
  influencerCommissionValue?: number;
}

/* =======================
   COUPON
======================= */

export interface Coupon {
  id: string;
  code: string;
  description: string;

  scope: CouponScope;
  status: CouponStatus;
  mode: DiscountMode;

  validFrom: string;
  validTill?: string;
  
  // Database fields often mapped in different cases
  valid_from?: string;
  valid_until?: string;
  
  totalUsageLimit: number;
  usageCount: number;
  userLimit: number;

  autoApply?: boolean;
  targetCondition?: 'NEW_USER' | 'FIRST_BOOKING' | 'MIN_ORDER' | 'NONE';
  targetVendorIds?: string[];
  target_vendor_ids?: string | string[];

  config: CouponConfig;

  createdAt: string;
  createdBy: string;
  created_by?: string;

  // Additional fields used in views
  discount_type?: string;
  discount_value?: number;
  max_discount_amount?: number;
  current_uses?: number;
  max_uses?: number;
  color?: string;
  vendor?: {
    id: string;
    business_name?: string;
    user?: {
      name: string;
    };
  };
  vendor_id?: string;
  vendorId?: string;
  vendor_name?: string;
  title?: string;
}

/* =======================
   VENDOR REQUEST
======================= */

export interface VendorRequest {
  id: string;
  vendorName: string;
  vendorId?: string;
  vendorTier: 'STANDARD' | 'GOLD' | 'PLATINUM';

  requestDate: string;

  requestedCode: string;
  discountType: 'PERCENTAGE' | 'FLAT';
  discountValue: number;

  trekId?: string;
  trekName?: string;

  reason: string;
  conditions?: string;

  status: 'PENDING' | 'APPROVED' | 'REJECTED';
}

/* =======================
   AUDIT & CONFIRMATION
======================= */

export type TargetType = 'COUPON' | 'BADGE';

export interface AuditLog {
  id: string;
  timestamp: string;
  action:
  | 'CREATE'
  | 'UPDATE'
  | 'DELETE'
  | 'ACTIVATE'
  | 'DEACTIVATE'
  | 'CONFIG_CHANGE'
  | 'EXPIRE'
  | 'TERMINATE';
  target: string;
  targetName?: string;
  targetType: TargetType;
  performer: string;
  performerId?: string;
  details: string;
}

export interface ConfirmationState {
  isOpen: boolean;
  title: string;
  message: string;
  type: 'DANGER' | 'WARNING' | 'INFO' | 'SUCCESS';
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
}

/* =======================
   REDEMPTION & PAYOUT
======================= */

export interface Redemption {
  id: string;
  userId?: string;
  userName: string;

  couponCode: string;
  scope: CouponScope;

  trekName: string;
  trekId: string;

  date: string;
  platform: string;

  discountAmount: number;
  bookingAmount: number;

  vendorName?: string;
  vendorId?: string;
  influencerName?: string;

  status?: 'CONFIRMED' | 'PENDING' | 'CANCELLED';
  bookingRef?: string;

  commissionBaseAmount?: number;
  commissionRate?: string;
  commissionAmount?: number;
  commissionStatus?: CommissionStatus;
  payoutBatchId?: string;
}

export interface PayoutBatch {
  id: string;
  couponCode: string;
  date: string;
  period: string;
  bookingsCount: number;
  totalAmount: number;
  mode: string;
  status: 'PROCESSING' | 'COMPLETED' | 'FAILED';
}

/* =======================
   WITHDRAWAL
======================= */

export interface WithdrawalRequest {
  id: string;
  userId?: string;
  couponCode: string;
  influencerName?: string;

  requestedAt: string;
  amount: number;
  pendingAtRequest: number;

  status: 'PENDING' | 'APPROVED' | 'REJECTED';

  processedAt?: string;
  processedBy?: string;
  rejectionReason?: string;
}

export interface CommissionLog {
  id: string;
  timestamp: string;
  action: 'WITHDRAWAL_APPROVED' | 'WITHDRAWAL_REJECTED' | 'WITHDRAWAL_REQUESTED';
  amount: number;
  performer: string;
  details: string;
}

/* =======================
   DASHBOARD
======================= */

export interface DashboardStats {
  totalRevenue: number;
  activeCoupons: number;
  totalRedemptions: number;
  totalSavings: number;
}

export interface TrendDataPoint {
  name: string;
  savings: number;
  redemptions: number;
}

/* =======================
   NAVIGATION
======================= */

export interface NavItem {
  id: string;
  label: string;
  icon: React.ComponentType<any>;
  view: string;
}

/* =======================
   SCOPE CONFIGURATION
======================= */

export interface CouponScopeConfig {
  scope: CouponScope;
  requiresVendor: boolean;
  allowsVendor: boolean;
  requiresTargetVendors: boolean;
  requiresTierConfig: boolean;
  requiresInfluencerConfig: boolean;
  description: string;
  businessLogic: string;
}

export const COUPON_SCOPE_CONFIGS: Record<CouponScope, CouponScopeConfig> = {
  PLATFORM: {
    scope: 'PLATFORM',
    requiresVendor: false,
    allowsVendor: false,
    requiresTargetVendors: false,
    requiresTierConfig: false,
    requiresInfluencerConfig: false,
    description: 'Platform-wide coupons managed by admin, independent of vendors',
    businessLogic: 'vendor_id must be NULL, applies to all treks across all vendors',
  },
  NORMAL: {
    scope: 'NORMAL',
    requiresVendor: true,
    allowsVendor: true,
    requiresTargetVendors: false,
    requiresTierConfig: false,
    requiresInfluencerConfig: false,
    description: 'Partner coupons created by vendors, requires admin approval',
    businessLogic: "vendor_id is REQUIRED, applies only to that specific vendor's treks",
  },
  SPECIAL: {
    scope: 'SPECIAL',
    requiresVendor: false,
    allowsVendor: false,
    requiresTargetVendors: true,
    requiresTierConfig: false,
    requiresInfluencerConfig: false,
    description: 'Special deal coupons targeting specific vendors',
    businessLogic: 'vendor_id must be NULL, targetVendorIds array is REQUIRED',
  },
  PREMIUM: {
    scope: 'PREMIUM',
    requiresVendor: false,
    allowsVendor: false,
    requiresTargetVendors: false,
    requiresTierConfig: true,
    requiresInfluencerConfig: false,
    description: 'Tier-based coupons for Gold/Platinum customers',
    businessLogic: 'vendor_id must be NULL, config.tierTarget is REQUIRED (GOLD/PLATINUM/BOTH)',
  },
  INFLUENCER: {
    scope: 'INFLUENCER',
    requiresVendor: false,
    allowsVendor: false,
    requiresTargetVendors: false,
    requiresTierConfig: false,
    requiresInfluencerConfig: true,
    description: 'Influencer coupons with commission tracking',
    businessLogic: 'vendor_id must be NULL, config.influencerName and commissionType are REQUIRED',
  },
};

export const validateCouponFormByScope = (scope: CouponScope, formData: Partial<Coupon> & { targetVendorIds?: string[] }): string[] => {
  const errors: string[] = [];
  const config = COUPON_SCOPE_CONFIGS[scope];

  if (config.requiresVendor && !formData.vendor_id && !formData.vendorId) {
    errors.push(`${scope} coupons require a vendor selection`);
  }
  if (!config.allowsVendor && (formData.vendor_id || formData.vendorId)) {
    errors.push(`${scope} coupons cannot be assigned to a specific vendor`);
  }
  if (config.requiresTargetVendors) {
    const ids = formData.targetVendorIds || (formData.target_vendor_ids as string[] | undefined);
    if (!ids || ids.length === 0) {
      errors.push('Special deal coupons must target at least one vendor');
    }
  }
  if (config.requiresTierConfig) {
    if (!formData.config?.tierTarget) {
      errors.push('Premium coupons must specify a customer tier target (GOLD, PLATINUM, or BOTH)');
    } else if (!['GOLD', 'PLATINUM', 'BOTH'].includes(formData.config.tierTarget)) {
      errors.push('Premium coupons must target GOLD, PLATINUM, or BOTH tiers');
    }
  }
  if (config.requiresInfluencerConfig) {
    if (!formData.config?.influencerName) {
      errors.push('Influencer coupons must specify an influencer name');
    }
    if (!formData.config?.commissionType) {
      errors.push('Influencer coupons must specify a commission type');
    }
    if (!formData.config?.commissionValue || formData.config.commissionValue <= 0) {
      errors.push('Influencer coupons must have a positive commission value');
    }
  }

  return errors;
};

/* =======================
   ROUTE MAP (arbo-trck-web integration)
======================= */

export const COUPON_VIEW_ROUTE_MAP: Record<string, string> = {
  OVERVIEW:           'dashboard',
  MANAGE_PLATFORM:    'platform',
  MANAGE_NORMAL:      'normal',
  MANAGE_SPECIAL:     'special',
  MANAGE_PREMIUM:     'premium',
  MANAGE_PREMIUM_REQUESTS: 'premium-requests',
  MANAGE_INFLUENCER:  'influencer',
  SYSTEM_AUDIT:       'audit',
  SYSTEM_SETTINGS:    'settings',
  DISCOVERY_MANAGER:  'discovery',
  HISTORY:            'history',
};
