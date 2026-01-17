
import React from 'react';

export type CouponScope = 'PLATFORM' | 'NORMAL' | 'SPECIAL' | 'PREMIUM' | 'INFLUENCER';

export type CouponStatus = 'ACTIVE' | 'DRAFT' | 'INACTIVE' | 'EXPIRED' | 'DELETED';

export type DiscountMode = string; 

export const COUPON_VIEW_ROUTE_MAP: Record<string, string> = {
  OVERVIEW: "dashboard",
  MANAGE_PLATFORM: "platform",
  MANAGE_NORMAL: "normal",
  MANAGE_SPECIAL: "special",
  MANAGE_PREMIUM: "premium",
  MANAGE_INFLUENCER: "influencer",
  SYSTEM_AUDIT: "audit",
  SYSTEM_SETTINGS: "settings",
};

export interface DiscountModeConfig {
  id: string;
  label: string;
  description: string;
  isActive: boolean;
  isSystem: boolean;
}

export interface Vendor {
  id: string;
  name: string;
  tier: 'STANDARD' | 'GOLD' | 'PLATINUM';
  region: string;
  credibilityScore: number;
  performanceRating: number;
}

export type SocialPlatform = 'INSTAGRAM' | 'YOUTUBE' | 'FACEBOOK' | 'TWITTER';

export interface SocialProfile {
  platform: SocialPlatform;
  handle: string;
  url: string;
}

// --- COMMISSION TYPES ---
export type CommissionBasis = 'BOOKING_BEFORE_DISCOUNT' | 'BOOKING_AFTER_DISCOUNT' | 'DISCOUNT_AMOUNT';
export type CommissionType = 'PERCENTAGE' | 'FLAT' | 'TIERED';

export interface CommissionSlab {
  from: number;
  to: number | null; // null represents Infinity
  value: number; // Percentage or Amount based on context (though usually percentage for slabs)
}

export interface PayoutRule {
  releaseOnCompletion: boolean;
  reverseOnCancel: boolean;
  lockInDays: number;
}

export interface CouponConfig {
  discountValue: number;
  maxDiscount?: number;
  minOrderValue?: number;
  vendorFrequency?: 'MONTHLY' | 'LIFETIME';
  vendorLimit?: number;
  tierTarget?: 'GOLD' | 'PLATINUM' | 'BOTH';
  stackPriority?: number;
  
  requestedByVendorId?: string;
  requestedByVendorName?: string;
  specificTrekId?: string;
  specificTrekName?: string;
  
  influencerName?: string;
  influencerMobile?: string;
  influencerEmail?: string;
  influencerAddress?: string;
  influencerSocials?: SocialProfile[];
  
  // New Commission Structure
  commissionBasis?: CommissionBasis;
  commissionType?: CommissionType;
  commissionValue?: number; // For Flat or Percentage (single value)
  commissionSlabs?: CommissionSlab[];
  payoutRules?: PayoutRule;
  
  // Legacy fields (kept for compatibility or mapped to new ones)
  influencerCommissionType?: 'FLAT' | 'PERCENTAGE'; 
  influencerCommissionValue?: number;
  
  // Bank Details
  bankName?: string;
  bankAccountHolder?: string;
  bankAccountNumber?: string;
  bankIfsc?: string;
  upiId?: string;
}

export interface Coupon {
  id: string;
  code: string;
  description: string;
  scope: CouponScope;
  status: CouponStatus;
  mode: DiscountMode;
  
  validFrom: string;
  validTill?: string;
  
  totalUsageLimit: number;
  usageCount: number;
  userLimit: number;
  
  autoApply?: boolean;
  targetCondition?: 'NEW_USER' | 'FIRST_BOOKING' | 'MIN_ORDER' | 'NONE';
  targetVendorIds?: string[];
  
  config: CouponConfig;
  
  createdAt: string;
  createdBy: string;
}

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

export interface AuditLog {
  id: string;
  timestamp: string;
  action: 'CREATE' | 'UPDATE' | 'DELETE' | 'ACTIVATE' | 'DEACTIVATE' | 'CONFIG_CHANGE';
  target: string;
  performer: string;
  details: string;
}

export interface NavItem {
  id: string;
  label: string;
  icon: React.ComponentType<any>;
  view: string;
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

export type CommissionStatus = 'PENDING' | 'PAYABLE' | 'PAID' | 'REVERSED';

export interface Redemption {
    id: string;
    userId?: string;
    userName: string;
    couponCode: string;
    scope: CouponScope; 
    trekName: string;
    trekId: string;
    date: string;
    discountAmount: number;
    platform: string;
    vendorName?: string;
    vendorId?: string;
    influencerName?: string;
    status?: 'CONFIRMED' | 'PENDING' | 'CANCELLED';
    bookingRef?: string;
    
    // Financials
    bookingAmount: number; // Total booking value before discount
    
    // Commission Details (Snapshotted at time of booking)
    commissionBaseAmount?: number;
    commissionRate?: string;
    commissionAmount?: number;
    commissionStatus?: CommissionStatus;
    payoutBatchId?: string;
}

export interface PayoutBatch {
  id: string;
  date: string;
  period: string;
  bookingsCount: number;
  totalAmount: number;
  mode: string; // Bank / UPI
  status: 'PROCESSING' | 'COMPLETED' | 'FAILED';
}

export interface DashboardStats {
    totalRevenue: number;
    activeCoupons: number;
    totalRedemptions: number;
    totalSavings: number;
}

export interface TrendDataPoint {
    name: string;
    savings: number; // Kept for legacy compatibility, but we will chart redemptions
    redemptions: number;
}
