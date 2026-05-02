
import { 
  Coupon, Vendor, VendorRequest, AuditLog, DiscountModeConfig, 
  PayoutBatch, Badge, BadgeStyling, DEFAULT_COUPON_STYLING,
  CommissionBasis, CommissionType, CouponConfig 
} from '../../../Type/CouponTypes';

export const DEFAULT_DISCOUNT_MODES: DiscountModeConfig[] = [
  { id: 'PERCENTAGE', label: 'Percentage Off', description: 'Standard % discount', isActive: true, isSystem: true },
  { id: 'FLAT', label: 'Flat Amount Off', description: 'Fixed amount discount', isActive: true, isSystem: true },
  { id: 'GROUP_BOOKING', label: 'Group Discount', description: 'For 3+ trekkers', isActive: true, isSystem: false },
  { id: 'EARLY_BIRD', label: 'Early Bird', description: 'Booking 60+ days ahead', isActive: true, isSystem: false },
  { id: 'SEASONAL', label: 'Seasonal Special', description: 'Monsoon/Winter specific', isActive: true, isSystem: false },
];

export const FONTS = [
  'Inter', 'Roboto', 'Open Sans', 'Lato', 'Montserrat', 'Oswald',
  'Source Sans Pro', 'Raleway', 'PT Sans', 'Merriweather',
  'Nunito', 'Playfair Display', 'Poppins', 'Ubuntu'
];

export const CONTAINER_ANIMATIONS = [
  'none', 'animate-float', 'animate-wiggle', 'animate-bounce-subtle',
  'animate-glow', 'animate-pulse-slow', 'animate-shake', 'animate-tada'
];

export const TEXT_ANIMATIONS = [
  'none', 'uppercase', 'italic', 'underline',
  'font-black', 'tracking-widest', 'animate-pulse'
];

export const FONT_WEIGHTS = [
  { label: 'Normal', value: '400' },
  { label: 'Medium', value: '500' },
  { label: 'SemiBold', value: '600' },
  { label: 'Bold', value: '700' },
  { label: 'ExtraBold', value: '800' },
  { label: 'Black', value: '900' }
];

export const LETTER_SPACINGS = [
  { label: 'Tightest', value: 'tracking-tighter' },
  { label: 'Tight', value: 'tracking-tight' },
  { label: 'Normal', value: 'tracking-normal' },
  { label: 'Wide', value: 'tracking-wide' },
  { label: 'Wider', value: 'tracking-wider' },
  { label: 'Widest', value: 'tracking-widest' },
  { label: 'Ultra', value: 'tracking-[0.3em]' }
];

export const PATTERNS = [
  { id: 'none', label: 'No Pattern' },
  { id: 'dots', label: 'Tech Dots' },
  { id: 'stripes', label: 'Speed Stripes' },
  { id: 'glass', label: 'Frosted Glass' }
];

export const createStyling = (
  color1: string,
  color2: string,
  anim: string
): BadgeStyling => ({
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
  letterSpacing: 'tracking-normal',
  bgPattern: 'none',
  patternOpacity: 0.2,
  containerAnimation: anim,
  textAnimation: 'none'
});

// Final constants for live backend integration
export const DEFAULT_COUPON_CONFIG: CouponConfig = {
  discountValue: 0,
  minOrderValue: 0,
  maxDiscount: 0,
  vendorLimit: 0,
  stackPriority: 0,
  influencerName: '',
  influencerMobile: '',
  influencerEmail: '',
  influencerAddress: '',
  bankName: '',
  bankAccountHolder: '',
  bankAccountNumber: '',
  bankIfsc: '',
  upiId: '',
  commissionBasis: 'BOOKING_BEFORE_DISCOUNT' as CommissionBasis,
  commissionType: 'PERCENTAGE' as CommissionType,
  commissionValue: 0,
  payoutRules: {
    releaseOnCompletion: true,
    reverseOnCancel: true,
    lockInDays: 7
  },
  styling: DEFAULT_COUPON_STYLING
};
