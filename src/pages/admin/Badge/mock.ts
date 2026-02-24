
import { Badge, AuditLog, VendorUsage, TrekUsage } from '../../../Type/BadgeTypes';

export const FONTS = [
  'Inter', 'Roboto', 'Open Sans', 'Lato', 'Montserrat', 'Oswald', 'Source Sans Pro', 'Raleway', 'PT Sans', 'Merriweather',
  'Nunito', 'Playfair Display', 'Poppins', 'Ubuntu', 'Roboto Mono', 'Lora', 'Quicksand', 'Titillium Web', 'Noto Sans', 'Arimo',
  'Muli', 'Work Sans', 'Fira Sans', 'Karla', 'Inconsolata', 'Exo 2', 'Libre Baskerville', 'Abril Fatface', 'Crimson Text', 'Pacifico',
  'Caveat', 'Comfortaa', 'Righteous', 'Cinzel', 'Bangers', 'Courgette', 'Indie Flower', 'Lobster', 'Satisfy', 'Amatic SC',
  'Anton', 'Dancing Script', 'Gloria Hallelujah', 'Luckiest Guy', 'Orbitron', 'Patua One', 'Shadows Into Light', 'Permanent Marker', 'Kaushan Script', 'Cookie'
];

export const CONTAINER_ANIMATIONS = [
  'none', 'animate-float', 'animate-wiggle', 'animate-bounce-subtle', 'animate-glow', 'animate-spin-slow', 'animate-pulse-slow', 'animate-shake', 'animate-tada', 'animate-tilt', 
  'animate-swing', 'animate-jelly', 'animate-bounce', 'animate-pulse', 'animate-ping', 'animate-spin', 'transition-all', 'duration-500', 'hover:scale-105', 'hover:-translate-y-1',
  'hover:rotate-1', 'hover:shadow-xl', 'active:scale-95', 'opacity-90', 'backdrop-blur-sm', 'border-dashed', 'border-double', 'border-4', 'rounded-none', 'rounded-full',
  'rounded-3xl', 'shadow-inner', 'shadow-2xl', 'outline-dotted', 'outline-offset-4', 'grayscale', 'sepia', 'hue-rotate-15', 'brightness-110', 'contrast-125',
  'skew-x-3', 'skew-y-3', 'scale-110', 'rotate-3', 'translate-x-1', 'blur-sm', 'invert-0', 'saturate-150', 'ring-4', 'ring-offset-2'
];

export const TEXT_ANIMATIONS = [
  'none', 'animate-pulse-slow', 'animate-bounce', 'animate-pulse', 'animate-ping', 'animate-spin-slow', 'tracking-tighter', 'tracking-widest', 'uppercase', 'lowercase',
  'capitalize', 'italic', 'underline', 'overline', 'line-through', 'font-black', 'font-thin', 'font-extrabold', 'font-medium', 'leading-none',
  'leading-loose', 'text-shadow-sm', 'text-shadow-lg', 'drop-shadow-md', 'blur-[0.5px]', 'opacity-80', 'mix-blend-overlay', 'mix-blend-difference', 'antialiased', 'subpixel-antialiased',
  'break-words', 'truncate', 'whitespace-nowrap', 'text-xs', 'text-lg', 'text-xl', 'decoration-double', 'decoration-wavy', 'decoration-dotted', 'indent-2',
  'align-top', 'align-middle', 'align-bottom', 'lining-nums', 'oldstyle-nums', 'proportional-nums', 'tabular-nums', 'diagonal-fractions', 'stacked-fractions', 'ordinal'
];

const createStyling = (color1: string, color2: string, anim: string): any => ({
  bgType: 'gradient',
  bgColor1: color1,
  bgColor1Opacity: 1,
  bgColor2: color2,
  bgColor2Opacity: 0.8,
  gradientDirection: 'to bottom right',
  bgOpacity: 0.9,
  textColor: '#ffffff',
  fontFamily: 'Inter',
  fontSize: 14,
  fontWeight: '700',
  containerAnimation: anim,
  textAnimation: 'none'
});

export const MOCK_BADGES: Badge[] = [
  // ACTIVE
  {
    id: 'CTA-882', name: 'Summit Pro Explorer', description: 'Peak season trek high conversion module.',
    tier: 'BOTH', status: 'ACTIVE', styling: createStyling('#3b82f6', '#1d4ed8', 'animate-float'),
    goldLimits: { maxLifetime: 50, maxPerMonth: 5 }, platinumLimits: { maxLifetime: 100, maxPerMonth: 10 },
    expiryDate: '2025-12-31', createdAt: '2024-05-15T10:00:00Z', createdById: 'ADM-991', creatorName: 'John Admin',
    usageCount: { gold: 125, platinum: 88 }
  },
  {
    id: 'CTA-101', name: 'Winter Trailblazer', description: 'Seasonal Q4 winter expeditions.',
    tier: 'PLATINUM', status: 'ACTIVE', styling: createStyling('#06b6d4', '#0891b2', 'animate-pulse-slow'),
    goldLimits: { maxLifetime: 0, maxPerMonth: 0 }, platinumLimits: { maxLifetime: 200, maxPerMonth: 20 },
    expiryDate: '2025-03-20', createdAt: '2024-11-01T09:00:00Z', createdById: 'ADM-991', creatorName: 'John Admin',
    usageCount: { gold: 0, platinum: 412 }
  },
  {
    id: 'CTA-505', name: 'Desert Mirage', description: 'Sand-dune treks branding.',
    tier: 'GOLD', status: 'ACTIVE', styling: createStyling('#f59e0b', '#78350f', 'none'),
    goldLimits: { maxLifetime: 30, maxPerMonth: 3 }, platinumLimits: { maxLifetime: 0, maxPerMonth: 0 },
    expiryDate: '2026-06-01', createdAt: '2024-12-10T08:30:00Z', createdById: 'ED-202', creatorName: 'Jane Editor',
    usageCount: { gold: 14, platinum: 0 }
  },
  // INACTIVE
  {
    id: 'CTA-202', name: 'Flash Sale Promo', description: 'High-intensity limited promo.',
    tier: 'GOLD', status: 'INACTIVE', styling: createStyling('#f59e0b', '#d97706', 'animate-bounce-subtle'),
    goldLimits: { maxLifetime: 100, maxPerMonth: 50 }, platinumLimits: { maxLifetime: 0, maxPerMonth: 0 },
    expiryDate: '2024-10-15', createdAt: '2024-09-10T14:00:00Z', createdById: 'ED-202', creatorName: 'Jane Editor',
    usageCount: { gold: 88, platinum: 0 }
  },
  {
    id: 'CTA-203', name: 'Spring Revival', description: 'Paused spring season campaign.',
    tier: 'BOTH', status: 'INACTIVE', styling: createStyling('#10b981', '#064e3b', 'animate-glow'),
    goldLimits: { maxLifetime: 20, maxPerMonth: 2 }, platinumLimits: { maxLifetime: 40, maxPerMonth: 4 },
    expiryDate: '2025-05-30', createdAt: '2024-03-10T11:20:00Z', createdById: 'ADM-991', creatorName: 'John Admin',
    usageCount: { gold: 5, platinum: 12 }
  },
  // EXPIRED
  {
    id: 'CTA-303', name: 'Legacy Trek Pass', description: 'Archived route historical pass.',
    tier: 'BOTH', status: 'EXPIRED', styling: createStyling('#64748b', '#475569', 'none'),
    goldLimits: { maxLifetime: 10, maxPerMonth: 1 }, platinumLimits: { maxLifetime: 50, maxPerMonth: 5 },
    expiryDate: '2024-01-01', createdAt: '2023-05-20T10:00:00Z', createdById: 'ADM-991', creatorName: 'John Admin',
    usageCount: { gold: 12, platinum: 48 }
  },
  {
    id: 'CTA-304', name: '2023 Summer Fest', description: 'Old summer festival module.',
    tier: 'PLATINUM', status: 'EXPIRED', styling: createStyling('#ef4444', '#7f1d1d', 'animate-tada'),
    goldLimits: { maxLifetime: 0, maxPerMonth: 0 }, platinumLimits: { maxLifetime: 1000, maxPerMonth: 100 },
    expiryDate: '2023-09-01', createdAt: '2023-06-01T12:00:00Z', createdById: 'ED-202', creatorName: 'Jane Editor',
    usageCount: { gold: 0, platinum: 980 }
  },
  // DELETED
  {
    id: 'CTA-404', name: 'Testing Module X', description: 'Experimental design prototype.',
    tier: 'BOTH', status: 'DELETED', deletedAt: '2024-12-01T16:00:00Z',
    styling: createStyling('#ec4899', '#db2777', 'animate-shake'),
    goldLimits: { maxLifetime: 5, maxPerMonth: 1 }, platinumLimits: { maxLifetime: 10, maxPerMonth: 2 },
    expiryDate: '2025-01-01', createdAt: '2024-11-20T11:00:00Z', createdById: 'ED-202', creatorName: 'Jane Editor',
    usageCount: { gold: 2, platinum: 1 }
  },
  {
    id: 'CTA-405', name: 'Buggy Node 01', description: 'Corrupted styling data.',
    tier: 'GOLD', status: 'DELETED', deletedAt: '2024-10-01T09:00:00Z',
    styling: createStyling('#000000', '#333333', 'none'),
    goldLimits: { maxLifetime: 1, maxPerMonth: 1 }, platinumLimits: { maxLifetime: 0, maxPerMonth: 0 },
    expiryDate: '2024-12-31', createdAt: '2024-09-28T10:00:00Z', createdById: 'ADM-991', creatorName: 'John Admin',
    usageCount: { gold: 0, platinum: 0 }
  }
];

export const MOCK_AUDIT_LOGS: AuditLog[] = [
  { id: 'LOG-001', timestamp: '2024-10-27T10:30:00Z', performerId: 'ADM-991', performerName: 'John Admin', action: 'CREATED', badgeId: 'CTA-102', badgeName: 'Winter Wonder Pass', details: 'Initial deployment for seasonal campaigns.' },
  { id: 'LOG-002', timestamp: '2024-12-01T16:00:00Z', performerId: 'ADM-991', performerName: 'John Admin', action: 'DELETED', badgeId: 'CTA-404', badgeName: 'Testing Module X', details: 'Terminated experimental node.' },
  { id: 'LOG-003', timestamp: '2024-12-05T09:15:00Z', performerId: 'ED-202', performerName: 'Jane Editor', action: 'EDITED', badgeId: 'CTA-882', badgeName: 'Summit Pro Explorer', details: 'Adjusted Gold tier limits.' },
  { id: 'LOG-004', timestamp: '2024-12-28T11:00:00Z', performerId: 'ADM-991', performerName: 'John Admin', action: 'ACTIVATED', badgeId: 'CTA-505', badgeName: 'Desert Mirage', details: 'Node activation for Q1 campaign.' }
];

export const MOCK_VENDORS: VendorUsage[] = [
  { id: 'V-1001', name: 'Everest Legends', tier: 'PLATINUM', credibilityScore: 99, usageCount: 45 },
  { id: 'V-1002', name: 'Nomad Trails', tier: 'GOLD', credibilityScore: 82, usageCount: 28 },
  { id: 'V-1003', name: 'Peak Adventure', tier: 'BOTH' as any, credibilityScore: 95, usageCount: 67 }
];

export const MOCK_TREKS: TrekUsage[] = [
  { id: 'TR-881', name: 'Annapurna Circuit', assignedAt: '2024-10-25T10:00:00Z', departure: '2024-11-15', arrival: '2024-11-28', bookings: 17, totalCapacity: 20 }
];

export const CHART_DATA = [
  { date: '21 Oct', gold: 120, platinum: 150 },
  { date: '22 Oct', gold: 140, platinum: 180 },
  { date: '23 Oct', gold: 110, platinum: 165 },
  { date: '24 Oct', gold: 180, platinum: 210 },
  { date: '25 Oct', gold: 160, platinum: 195 },
  { date: '26 Oct', gold: 200, platinum: 250 },
  { date: '27 Oct', gold: 220, platinum: 280 }
];
