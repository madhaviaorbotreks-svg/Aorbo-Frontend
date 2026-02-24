
export type Tier = 'GOLD' | 'PLATINUM' | 'BOTH';
export type BadgeStatus = 'ACTIVE' | 'INACTIVE' | 'EXPIRED' | 'DELETED';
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

export type TargetType = 'COUPON' | 'BADGE';

export interface AuditLog {
  id: string;
  timestamp: string;
  action:
    | 'CREATE'
    | 'CREATED'
    | 'UPDATE'
    | 'EDITED'
    | 'DELETE'
    | 'DELETED'
    | 'ACTIVATE'
    | 'ACTIVATED'
    | 'DEACTIVATE'
    | 'DEACTIVATED'
    | 'CONFIG_CHANGE'
    | 'EXPIRE'
    | 'EXPIRED'
    | 'TERMINATE';
  badgeId?: string; // For backward compatibility
  badgeName?: string; // For backward compatibility
  target?: string; // Badge ID or Coupon Code
  targetName?: string; // Badge Name
  targetType?: TargetType;
  entityId?: string; // Backend uses entity_id
  entityName?: string; // Backend uses entity_name
  module?: string; // Backend uses module (BADGE, COUPON)
  performer?: string;
  performerId?: string;
  performerName?: string;
  details: string;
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
