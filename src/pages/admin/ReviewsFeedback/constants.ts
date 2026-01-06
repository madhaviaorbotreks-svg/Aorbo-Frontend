

import { Review, ReviewStatus, User, Vendor, TrekHighlight, AuditLogEntry } from '../../../Type/ReviewTypes';

export const MOCK_USERS: User[] = [
  { id: 'u101', name: 'Alice Walker', email: 'alice@example.com', avatar: 'https://picsum.photos/32/32?random=1', status: 'ACTIVE', joinedDate: '2023-01-15' },
  { id: 'u102', name: 'Bob Smith', email: 'bob@example.com', avatar: 'https://picsum.photos/32/32?random=2', status: 'SUSPENDED', joinedDate: '2023-03-10' },
  { id: 'u103', name: 'Charlie Davis', email: 'charlie@example.com', avatar: 'https://picsum.photos/32/32?random=3', status: 'ACTIVE', joinedDate: '2023-05-20' },
  { id: 'u808', name: 'Malicious Actor', email: 'spam@example.com', avatar: 'https://picsum.photos/32/32?random=4', status: 'BANNED', joinedDate: '2023-11-01' },
];

export const MOCK_VENDORS: Vendor[] = [
  { id: 'v1', name: 'Himalayan Highs', credibilityScore: 4.8, totalReviews: 145, responseRate: 98, riskLevel: 'LOW' },
  { id: 'v2', name: 'Sherpa Steps', credibilityScore: 3.9, totalReviews: 89, responseRate: 65, riskLevel: 'MEDIUM' },
  { id: 'v3', name: 'Peak Performance', credibilityScore: 2.2, totalReviews: 30, responseRate: 20, riskLevel: 'HIGH' },
];

const generateReviews = (count: number): Review[] => {
  const reviews: Review[] = [];
  const trekNames = ['Everest Base Camp', 'Annapurna Circuit', 'Kilimanjaro via Machame', 'Inca Trail'];
  const possibleHighlights: TrekHighlight[] = ['Safety & Security', 'Organizer Manner', 'Trek Planning', 'Women Safety'];

  for (let i = 0; i < count; i++) {
    const isCritical = Math.random() < 0.2;
    const user = MOCK_USERS[Math.floor(Math.random() * MOCK_USERS.length)];
    const vendor = MOCK_VENDORS[Math.floor(Math.random() * MOCK_VENDORS.length)];
    
    let status = ReviewStatus.PUBLISHED;
    let flagReason = undefined;

    // Only Vendor can auto-flag in this mock scenario, otherwise it's Published.
    // Admin flags must be applied manually by the user in the UI.
    if (Math.random() < 0.1) {
        status = ReviewStatus.VENDOR_FLAGGED;
        flagReason = "Vendor claims false allegations";
    }

    // Generate a date within the last 60 days
    const date = new Date();
    date.setDate(date.getDate() - Math.floor(Math.random() * 60));

    // Randomly assign highlights (0 to 3 highlights)
    const highlights: TrekHighlight[] = [];
    if (!isCritical) { // Mostly positive reviews have highlights
        const numHighlights = Math.floor(Math.random() * 4); 
        const shuffled = [...possibleHighlights].sort(() => 0.5 - Math.random());
        highlights.push(...shuffled.slice(0, numHighlights));
    }

    // Generate Audit Log
    const auditLog: AuditLogEntry[] = [];
    
    // 1. Submitted
    auditLog.push({
        id: `log-submit-${i}`,
        action: 'SUBMITTED',
        performedBy: user.name,
        timestamp: date.toISOString(),
        details: 'Review submitted by user'
    });

    // 2. Published (Auto-Approve simulated)
    if (status === ReviewStatus.PUBLISHED || status === ReviewStatus.VENDOR_FLAGGED) {
         const pubDate = new Date(date);
         pubDate.setMinutes(date.getMinutes() + 1); // 1 min later
         auditLog.push({
            id: `log-pub-${i}`,
            action: 'PUBLISHED',
            performedBy: 'System (Auto-Approve)',
            timestamp: pubDate.toISOString(),
            details: 'Automatically published by system'
        });
    }

    // 3. Vendor Flagged (if applicable)
    if (status === ReviewStatus.VENDOR_FLAGGED) {
        const flagDate = new Date(date);
        flagDate.setHours(date.getHours() + 4); // 4 hours later
        auditLog.push({
            id: `log-flag-${i}`,
            action: 'FLAGGED',
            performedBy: vendor.name,
            timestamp: flagDate.toISOString(),
            details: flagReason
        });
    }

    reviews.push({
      id: `r${i + 1}`,
      bookingId: `BKG-${10000 + i}`,
      trekId: `TBR-${200 + (i % 5)}`,
      trekName: trekNames[i % trekNames.length],
      vendorId: vendor.id,
      vendorName: vendor.name,
      userId: user.id,
      user: user,
      rating: isCritical ? Math.floor(Math.random() * 2) + 1 : Math.floor(Math.random() * 3) + 3,
      content: isCritical 
        ? "The guides were unprofessional and the equipment was dangerous. I would never recommend this company."
        : "Absolutely amazing experience! The views were breathtaking and the service was top notch. Highly recommended.",
      highlights: highlights,
      status: status,
      createdAt: date.toISOString(),
      flagReason: flagReason,
      auditLog: auditLog
    });
  }
  return reviews;
};

export const MOCK_REVIEWS = generateReviews(50);
