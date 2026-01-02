
import type {
  Vendor,
  Kpi,
  PerformanceComparison,
  ComparisonMetric
} from "../../../Type/performanceTypes";

/**
 * BUSINESS POLICY CONFIGURATION - Strictly following Master Manual v3.1
 */
const SCORING_POLICY = {
  WEIGHTS: {
    RATING: 0.60,
    DISPUTE: 0.25,
    CANCELLATION: 0.15
  },
  FACTORS: {
    DISPUTE_DECAY: 0.35,
    CANCELLATION_DECAY: 0.5
  },
  LIMITS: {
    MIN: 1.0,
    MAX: 5.0
  }
};

/**
 * RATING SCORE (R) - Mapping Table
 * 4.6–5.0	5.0
 * 4.1–4.5	4.0
 * 3.6–4.0	3.0
 * 3.0–3.5	2.0
 * <3.0	    1.0
 */
export const mapRatingToPoints = (rating: number = 0): number => {
  if (rating >= 4.6) return 5.0;
  if (rating >= 4.1) return 4.0;
  if (rating >= 3.6) return 3.0;
  if (rating >= 3.0) return 2.0;
  return 1.0;
};

/**
 * CORE SCORING ENGINE
 * CS = (R × 0.60) + (D × 0.25) + (C × 0.15)
 */
export const getCredibilityBreakdown = (vendor: Partial<Vendor>) => {
  const R = mapRatingToPoints(vendor.avgRating);
  
  // D = 5 − (Avg Resolution Days × 0.35)
  // Penalty: Unresolved > 30 Days → −1
  let D = 5 - ((vendor.avgResolutionTimeInDays || 0) * SCORING_POLICY.FACTORS.DISPUTE_DECAY);
  
  // Check for unresolved disputes > 30 days
  // Any dispute containing 'OLD' in its ID is treated as exceeding SLA
  const hasOldDisputes = vendor.pendingDisputes?.some(d => {
      return d.disputeId.includes('OLD') || d.sla.toLowerCase().includes('overdue');
  });
  
  if (hasOldDisputes) D -= 1.0;
  
  // Clamp D between 1.0 and 5.0
  D = Math.max(SCORING_POLICY.LIMITS.MIN, Math.min(SCORING_POLICY.LIMITS.MAX, D));

  // C = 5 − (Vendor-fault Cancellations × 0.5)
  let C = 5 - ((vendor.cancellations || 0) * SCORING_POLICY.FACTORS.CANCELLATION_DECAY);
  C = Math.max(SCORING_POLICY.LIMITS.MIN, Math.min(SCORING_POLICY.LIMITS.MAX, C));

  const total = (R * SCORING_POLICY.WEIGHTS.RATING) + 
                (D * SCORING_POLICY.WEIGHTS.DISPUTE) + 
                (C * SCORING_POLICY.WEIGHTS.CANCELLATION);

  return {
    ratingScore: R.toFixed(1),
    disputeScore: D.toFixed(2),
    cancellationScore: C.toFixed(2),
    totalScore: total.toFixed(2)
  };
};

export const calculateCredibilityScore = (
  avgRating: number,
  avgResolutionTimeInDays: number = 0,
  cancellations: number = 0,
  pendingDisputes: any[] = []
): number => {
  const breakdown = getCredibilityBreakdown({ avgRating, avgResolutionTimeInDays, cancellations, pendingDisputes });
  return parseFloat(breakdown.totalScore);
};

export const calculateRiskScore = (vendor: Partial<Vendor>): number => {
  const cancelRisk = (vendor.cancellations || 0) * 0.8;
  const disputeRisk = (vendor.disputes || 0) * 1.2;
  const ratingPenalty = (vendor.avgRating && vendor.avgRating < 3.5) ? (4 - vendor.avgRating) : 0;
  
  return Math.min(5, Math.max(0, (cancelRisk + disputeRisk + ratingPenalty) / 2));
};

export const calculateDashboardStats = (vendors: Vendor[], descriptionSuffix: string): Kpi[] => {
  if (!vendors.length) {
    return [
      { title: 'TOTAL VENDORS', value: '0', description: 'Matching filters', type: 'neutral' },
      { title: 'AVG CREDIBILITY SCORE', value: 'N/A', description: 'N/A', type: 'positive' },
      { title: 'TOTAL REVENUE', value: '₹0', description: descriptionSuffix, type: 'positive' },
      { title: 'TOTAL REVIEWS', value: '0', description: 'Matching filters', type: 'positive' },
      { title: 'TOTAL BOOKINGS', value: '0', description: 'Matching filters', type: 'positive' },
      { title: 'CUSTOMERS ATTRACTED', value: '0', description: 'Matching filters', type: 'positive' },
      { title: 'USERS VIA COUPONS', value: '0', description: 'Matching filters', type: 'positive' },
      { title: 'TOTAL DISPUTES', value: '0', description: 'Matching filters', type: 'negative' },
      { title: 'CANCELLATIONS', value: '0', description: 'Matching filters', type: 'negative' },
      { title: 'VENDOR TREK CANCELLATIONS', value: '0', description: 'Matching filters', type: 'negative' },
    ];
  }

  const totals = vendors.reduce((acc, v) => ({
    revenue: acc.revenue + (v.revenue || 0),
    bookings: acc.bookings + (v.bookings || 0),
    reviews: acc.reviews + (v.reviews?.length || 0),
    customers: acc.customers + (v.customersAttracted || 0),
    coupons: acc.coupons + (v.uniqueUsersViaCoupons || 0),
    disputes: acc.disputes + (v.disputes || 0),
    cancellations: acc.cancellations + (v.cancellations || 0),
    credibilitySum: acc.credibilitySum + (v.credibilityScore || 0)
  }), {
    revenue: 0, bookings: 0, reviews: 0, customers: 0, 
    coupons: 0, disputes: 0, cancellations: 0, credibilitySum: 0
  });

  const formatLakhs = (n: number) => n >= 100000 ? `₹${(n / 100000).toFixed(2)}L` : `₹${n.toLocaleString('en-IN')}`;
  const avgCred = (totals.credibilitySum / vendors.length).toFixed(1);

  const kpis: [string, string | number, string, Kpi['type']][] = [
    ['TOTAL VENDORS', vendors.length, 'Matching filters', 'neutral'],
    ['AVG CREDIBILITY SCORE', `${avgCred} / 5`, 'For filtered vendors', 'positive'],
    ['TOTAL REVENUE', formatLakhs(totals.revenue), descriptionSuffix, 'positive'],
    ['TOTAL REVIEWS', totals.reviews.toLocaleString(), 'For filtered vendors', 'positive'],
    ['TOTAL BOOKINGS', totals.bookings.toLocaleString(), 'For filtered vendors', 'positive'],
    ['CUSTOMERS ATTRACTED', totals.customers.toLocaleString(), 'For filtered vendors', 'positive'],
    ['USERS VIA COUPONS', totals.coupons.toLocaleString(), 'From promotions', 'positive'],
    ['TOTAL DISPUTES', totals.disputes.toLocaleString(), 'Active disputes', 'negative'],
    ['CANCELLATIONS', totals.cancellations.toLocaleString(), 'Cancelled bookings', 'negative'],
    ['VENDOR TREK CANCELLATIONS', totals.cancellations.toLocaleString(), 'By vendors only', 'negative'],
  ];

  return kpis.map(([title, value, description, type]) => ({
    title, value: String(value), description, type
  }));
};

export const calculatePerformanceComparison = (vendors: Vendor[]): PerformanceComparison => {
  const TIERS = ['Platinum', 'Gold', 'Normal'] as const;
  
  const groups = {
    Platinum: vendors.filter(v => v.vendorType === 'Platinum'),
    Gold: vendors.filter(v => v.vendorType === 'Gold'),
    Normal: vendors.filter(v => v.vendorType === 'Normal')
  };

  const getTierAvg = (tier: keyof typeof groups, key: keyof Vendor) => {
    const arr = groups[tier];
    return arr.length ? arr.reduce((s, v) => s + (v[key] as number || 0), 0) / arr.length : 0;
  };

  const createMetric = (name: string, key: keyof Vendor, fmt: (v: number) => string): ComparisonMetric => {
    const raw = {
      p: getTierAvg('Platinum', key),
      g: getTierAvg('Gold', key),
      n: getTierAvg('Normal', key)
    };
    return {
      metric: name,
      platinumRaw: raw.p, goldRaw: raw.g, normalRaw: raw.n,
      platinumDisplay: fmt(raw.p), goldDisplay: fmt(raw.g), normalDisplay: fmt(raw.n),
    };
  };

  return {
    performanceMetrics: [
      createMetric('Avg. Credibility Score', 'credibilityScore', v => v.toFixed(2)),
      createMetric('Avg. Revenue', 'revenue', v => `₹${(v/100000).toFixed(1)}L`),
      createMetric('Avg. Bookings', 'bookings', v => Math.round(v).toString()),
      createMetric('Avg. Rating', 'avgRating', v => v.toFixed(2)),
    ],
    operationalHealth: [
      createMetric('Avg. Cancellations', 'cancellations', v => v.toFixed(1)),
      createMetric('Avg. Disputes', 'disputes', v => v.toFixed(1)),
    ],
    customerEngagement: [
      createMetric('Avg. Customers Attracted', 'customersAttracted', v => Math.round(v).toString()),
    ]
  };
};
