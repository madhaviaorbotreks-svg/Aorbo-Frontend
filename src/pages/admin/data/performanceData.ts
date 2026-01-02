
import type {
  Vendor,
  Destination,
  CancellationLogItem,
  PendingDisputeItem,
  BookingLogItem,
  SuspensionRecord
} from "../../../Type/performanceTypes";

import {
  calculateCredibilityScore,
  calculateRiskScore
} from "../vendors/domain-logic";

const getRandomTimestamp = (daysBack: number = 90): string => {
    const date = new Date(Date.now() - Math.random() * daysBack * 86400000);
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    const hh = String(date.getHours()).padStart(2, '0');
    const mm = String(date.getMinutes()).padStart(2, '0');
    return `${y}-${m}-${d} ${hh}:${mm}`;
};

const generateHistory = () => {
    return Array.from({ length: 6 }, (_, i) => {
        const d = new Date();
        d.setMonth(d.getMonth() - i);
        return {
            month: d.toLocaleString('default', { month: 'short' }),
            revenue: Math.floor(Math.random() * 50000) + 10000,
            bookings: Math.floor(Math.random() * 50) + 10,
            disputes: Math.floor(Math.random() * 3),
        };
    }).reverse();
};

const generateBookingLog = (count: number): BookingLogItem[] => {
    const names = ['Amit Sharma', 'Priya Patel', 'Rahul Verma', 'Sneha Reddy', 'Vikram Singh', 'Anjali Gupta'];
    const statuses: ('Completed' | 'Confirmed' | 'Pending' | 'Cancelled')[] = ['Completed', 'Confirmed', 'Pending', 'Cancelled'];
    return Array.from({ length: count }, (_, i) => ({
        bookingId: `BK-${1000 + i}`,
        customerName: names[i % names.length],
        customerId: `CUST-${500 + i}`,
        tbrId: `TBR-${200 + i}`,
        bookingDate: getRandomTimestamp(i + 1),
        bookingAmount: Math.floor(Math.random() * 25000) + 5000,
        status: statuses[i % statuses.length],
    }));
};

const generateReviews = (count: number, destinations: string[] = []): Vendor['reviews'] => {
    const comments = [
        "Amazing experience! The guide was very knowledgeable.",
        "Beautiful views but the food could have been better.",
        "A life-changing journey. Highly recommended!",
        "Tough trek but worth every drop of sweat.",
        "Well organized. Safety was clearly a priority.",
        "The equipment was a bit dated, but the staff was friendly."
    ];
    const users = ["John S.", "Maria G.", "Alex K.", "Sarah L.", "Rohan M."];
    
    return Array.from({ length: count }, (_, i) => ({
        id: `REV-${5000 + i}`,
        date: getRandomTimestamp(i + 5),
        bookingId: `BK-${1000 + (i % 15)}`, // Linking some to bookings
        trekId: destinations.length > 0 ? destinations[i % destinations.length] : 'Unknown Destination',
        rating: Math.floor(Math.random() * 2) + 3, // 3-5 stars
        comment: comments[i % comments.length],
        user: users[i % users.length],
        userId: `USER-${200 + i}`,
        flagged: false
    }));
};

const generateCancellationLog = (count: number): CancellationLogItem[] => {
    const reasons = ['Health issues', 'Inclimate weather', 'Logistics error', 'User request', 'Safety protocol'];
    const byOptions: ('Admin' | 'Vendor')[] = ['Admin', 'Vendor'];
    return Array.from({ length: count }, (_, i) => ({
        id: `CAN-${3000 + i}`,
        tbrId: `TBR-${700 + i}`,
        dateTime: getRandomTimestamp(i + 10),
        reason: reasons[i % reasons.length],
        type: i % 2 === 0 ? 'Self' : 'Auto',
        cancelledBy: byOptions[i % byOptions.length],
        refundStatus: 'Completed',
        refundAmount: Math.floor(Math.random() * 15000) + 2000,
    }));
};

const generatePendingDisputes = (count: number): PendingDisputeItem[] => {
    const keywords = ['Refund delay', 'Service quality', 'Equipment mismatch', 'Itinerary change'];
    return Array.from({ length: count }, (_, i) => ({
        disputeId: `DIS-${4000 + i}`,
        tbrId: `TBR-${800 + i}`,
        keyword: keywords[i % keywords.length],
        dateTime: getRandomTimestamp(i),
        lastUpdated: getRandomTimestamp(0.5),
        sla: i === 0 ? '4 hours left' : '24 hours',
    }));
};

const generateSuspensionHistory = (count: number): SuspensionRecord[] => {
    const reasons = ['Document verification', 'Customer complaints', 'Safety audit'];
    const admins = ['System Admin', 'John Doe', 'Sarah Miller'];
    return Array.from({ length: count }, (_, i) => ({
        date: getRandomTimestamp(i + 30),
        duration: (i + 1) * 7,
        reason: reasons[i % reasons.length],
        by: admins[i % admins.length],
    }));
};

const generateActivityLog = () => {
    return Array.from({ length: 10 }, (_, i) => ({
        date: new Date(Date.now() - i * 86400000).toISOString().split('T')[0],
        count: Math.floor(Math.random() * 10)
    }));
};

const vendorPool: Omit<Vendor, 'rank' | 'riskScore'>[] = [
    { id: 'VND-1001', name: 'Elite Himalayan', logo: 'https://picsum.photos/seed/elite/100/100', revenue: 1540000, bookings: 520, cancellations: 1, disputes: 0, avgRating: 4.9, credibilityScore: 0, region: 'North', companyLocation: 'Dehradun, Uttarakhand', trekType: 'Himalayan', vendorType: 'Platinum', status: 'Active', avgResponseTime: 12, onTimePercentage: 99, avgResolutionTimeInDays: 1, performanceHistory: generateHistory(), improvementSuggestions: ['Expand to winter treks'], joinDate: '2023-01-15 09:12', totalTreks: 40, activeTreks: 38, promotionUsage: 0.90, activityLog: generateActivityLog(), customersAttracted: 600, uniqueUsersViaCoupons: 120, email: 'info@elitehimalayan.com', destinations: ['Manali', 'Leh', 'Kedarkantha'], bookingLog: generateBookingLog(20), cancellationLog: generateCancellationLog(1), pendingDisputes: [], suspensionHistory: [], reviews: generateReviews(25, ['Manali', 'Leh', 'Kedarkantha']) },
    { id: 'VND-1002', name: 'Summit Seekers', logo: 'https://picsum.photos/seed/summit/100/100', revenue: 1320000, bookings: 480, cancellations: 2, disputes: 1, avgRating: 4.8, credibilityScore: 0, region: 'North', companyLocation: 'Manali, Himachal Pradesh', trekType: 'Himalayan', vendorType: 'Platinum', status: 'Active', avgResponseTime: 18, onTimePercentage: 97, avgResolutionTimeInDays: 2, performanceHistory: generateHistory(), improvementSuggestions: ['Improve response speed'], joinDate: '2023-03-22 14:05', totalTreks: 35, activeTreks: 32, promotionUsage: 0.85, activityLog: generateActivityLog(), customersAttracted: 520, uniqueUsersViaCoupons: 95, email: 'contact@summitseekers.com', destinations: ['Roopkund', 'Hampta Pass'], bookingLog: generateBookingLog(15), cancellationLog: generateCancellationLog(2), pendingDisputes: generatePendingDisputes(1), suspensionHistory: [], reviews: generateReviews(20, ['Roopkund', 'Hampta Pass']) },
    { id: 'VND-1003', name: 'Golden Trails', logo: 'https://picsum.photos/seed/gold/100/100', revenue: 1100000, bookings: 410, cancellations: 3, disputes: 0, avgRating: 4.7, credibilityScore: 0, region: 'West', companyLocation: 'Mumbai, Maharashtra', trekType: 'Forest', vendorType: 'Gold', status: 'Active', avgResponseTime: 20, onTimePercentage: 95, avgResolutionTimeInDays: 1, performanceHistory: generateHistory(), improvementSuggestions: [], joinDate: '2023-05-10 10:22', totalTreks: 28, activeTreks: 25, promotionUsage: 0.80, activityLog: generateActivityLog(), customersAttracted: 450, uniqueUsersViaCoupons: 80, email: 'trails@gold.com', destinations: ['Mahabaleshwar', 'Lonavala'], bookingLog: generateBookingLog(12), cancellationLog: generateCancellationLog(3), pendingDisputes: [], suspensionHistory: [], reviews: generateReviews(15, ['Mahabaleshwar', 'Lonavala']) },
    { id: 'VND-1004', name: 'Peak Adventures', logo: 'https://picsum.photos/seed/peak/100/100', revenue: 950000, bookings: 380, cancellations: 4, disputes: 1, avgRating: 4.5, credibilityScore: 0, region: 'North', companyLocation: 'Rishikesh, Uttarakhand', trekType: 'Himalayan', vendorType: 'Gold', status: 'Active', avgResponseTime: 22, onTimePercentage: 93, avgResolutionTimeInDays: 3, performanceHistory: generateHistory(), improvementSuggestions: ['Audit safety equipment'], joinDate: '2023-06-05 11:45', totalTreks: 22, activeTreks: 20, promotionUsage: 0.70, activityLog: generateActivityLog(), customersAttracted: 390, uniqueUsersViaCoupons: 70, email: 'peaks@adventure.com', destinations: ['Valley of Flowers', 'Leh'], bookingLog: generateBookingLog(18), cancellationLog: generateCancellationLog(4), pendingDisputes: generatePendingDisputes(1), suspensionHistory: generateSuspensionHistory(1), reviews: generateReviews(12, ['Valley of Flowers', 'Leh']) },
    { id: 'VND-1005', name: 'River Run Treks', logo: 'https://picsum.photos/seed/river/100/100', revenue: 820000, bookings: 320, cancellations: 5, disputes: 2, avgRating: 4.4, credibilityScore: 0, region: 'East', companyLocation: 'Gangtok, Sikkim', trekType: 'Forest', vendorType: 'Normal', status: 'Active', avgResponseTime: 28, onTimePercentage: 90, avgResolutionTimeInDays: 4, performanceHistory: generateHistory(), improvementSuggestions: [], joinDate: '2023-08-14 16:30', totalTreks: 20, activeTreks: 15, promotionUsage: 0.60, activityLog: generateActivityLog(), customersAttracted: 310, uniqueUsersViaCoupons: 45, email: 'river@treks.com', destinations: ['Sandakphu'], bookingLog: generateBookingLog(10), cancellationLog: generateCancellationLog(5), pendingDisputes: generatePendingDisputes(2), suspensionHistory: [], reviews: generateReviews(10, ['Sandakphu']) },
    { id: 'VND-1006', name: 'Wilderness Ways', logo: 'https://picsum.photos/seed/wild/100/100', revenue: 750000, bookings: 290, cancellations: 8, disputes: 3, avgRating: 4.2, credibilityScore: 0, region: 'South', companyLocation: 'Bangalore, Karnataka', trekType: 'Coastal', vendorType: 'Normal', status: 'On Hold', avgResponseTime: 32, onTimePercentage: 85, avgResolutionTimeInDays: 6, performanceHistory: generateHistory(), improvementSuggestions: ['Resolve pending disputes immediately'], joinDate: '2023-09-01 08:55', totalTreks: 18, activeTreks: 12, promotionUsage: 0.50, activityLog: generateActivityLog(), customersAttracted: 250, uniqueUsersViaCoupons: 30, email: 'hello@wildways.com', destinations: ['Gokarna', 'Varkala'], bookingLog: generateBookingLog(10), cancellationLog: generateCancellationLog(8), pendingDisputes: generatePendingDisputes(3), suspensionHistory: generateSuspensionHistory(2), reviews: generateReviews(8, ['Gokarna', 'Varkala']) },
    { id: 'VND-1007', name: 'Nomad Expeditions', logo: 'https://picsum.photos/seed/nomad/100/100', revenue: 680000, bookings: 260, cancellations: 2, disputes: 0, avgRating: 4.6, credibilityScore: 0, region: 'West', companyLocation: 'Jaipur, Rajasthan', trekType: 'Desert', vendorType: 'Normal', status: 'Active', avgResponseTime: 24, onTimePercentage: 88, avgResolutionTimeInDays: 1, performanceHistory: generateHistory(), improvementSuggestions: [], joinDate: '2023-11-12 13:20', totalTreks: 15, activeTreks: 14, promotionUsage: 0.40, activityLog: generateActivityLog(), customersAttracted: 210, uniqueUsersViaCoupons: 25, email: 'nomad@trek.com', destinations: ['Jaisalmer', 'Pushkar'], bookingLog: generateBookingLog(14), cancellationLog: generateCancellationLog(2), pendingDisputes: [], suspensionHistory: [], reviews: generateReviews(10, ['Jaisalmer', 'Pushkar']) },
    { id: 'VND-1008', name: 'Cloud Walkers', logo: 'https://picsum.photos/seed/cloud/100/100', revenue: 610000, bookings: 240, cancellations: 10, disputes: 5, avgRating: 3.8, credibilityScore: 0, region: 'North', companyLocation: 'Chandigarh, PB/HR', trekType: 'Himalayan', vendorType: 'Normal', status: 'Suspended', avgResponseTime: 48, onTimePercentage: 75, avgResolutionTimeInDays: 10, performanceHistory: generateHistory(), improvementSuggestions: ['Complete mandatory safety training'], joinDate: '2024-01-05 15:40', totalTreks: 12, activeTreks: 5, promotionUsage: 0.20, activityLog: generateActivityLog(), customersAttracted: 180, uniqueUsersViaCoupons: 10, email: 'cloud@walkers.com', destinations: ['Munnar', 'Coorg'], bookingLog: generateBookingLog(8), cancellationLog: generateCancellationLog(10), pendingDisputes: generatePendingDisputes(5), suspensionHistory: generateSuspensionHistory(3), reviews: generateReviews(5, ['Munnar', 'Coorg']) },
    { id: 'VND-1009', name: 'Forest Frontiers', logo: 'https://picsum.photos/seed/forest/100/100', revenue: 540000, bookings: 210, cancellations: 4, disputes: 1, avgRating: 4.1, credibilityScore: 0, region: 'East', companyLocation: 'Guwahati, Assam', trekType: 'Forest', vendorType: 'Normal', status: 'Active', avgResponseTime: 30, onTimePercentage: 82, avgResolutionTimeInDays: 5, performanceHistory: generateHistory(), improvementSuggestions: [], joinDate: getRandomTimestamp(), totalTreks: 14, activeTreks: 11, promotionUsage: 0.35, activityLog: generateActivityLog(), customersAttracted: 160, uniqueUsersViaCoupons: 20, email: 'forest@frontiers.com', destinations: ['Sandakphu', 'Gangtok'], bookingLog: generateBookingLog(12), cancellationLog: generateCancellationLog(4), pendingDisputes: generatePendingDisputes(1), suspensionHistory: [], reviews: generateReviews(8, ['Sandakphu', 'Gangtok']) },
    { id: 'VND-1010', name: 'Coastal Trekkers', logo: 'https://picsum.photos/seed/coast/100/100', revenue: 490000, bookings: 190, cancellations: 6, disputes: 2, avgRating: 4.0, credibilityScore: 0, region: 'South', companyLocation: 'Kochi, Kerala', trekType: 'Coastal', vendorType: 'Normal', status: 'Active', avgResponseTime: 34, onTimePercentage: 80, avgResolutionTimeInDays: 7, performanceHistory: generateHistory(), improvementSuggestions: [], joinDate: getRandomTimestamp(), totalTreks: 11, activeTreks: 8, promotionUsage: 0.30, activityLog: generateActivityLog(), customersAttracted: 140, uniqueUsersViaCoupons: 15, email: 'coast@treks.com', destinations: ['Kumta', 'Karwar'], bookingLog: generateBookingLog(10), cancellationLog: generateCancellationLog(6), pendingDisputes: generatePendingDisputes(2), suspensionHistory: [], reviews: generateReviews(6, ['Kumta', 'Karwar']) },
    { id: 'VND-1011', name: 'Valley Voyagers', logo: 'https://picsum.photos/seed/valley/100/100', revenue: 420000, bookings: 160, cancellations: 3, disputes: 0, avgRating: 4.3, credibilityScore: 0, region: 'North', companyLocation: 'Srinagar, J&K', trekType: 'Forest', vendorType: 'Normal', status: 'Active', avgResponseTime: 26, onTimePercentage: 86, avgResolutionTimeInDays: 2, performanceHistory: generateHistory(), improvementSuggestions: [], joinDate: getRandomTimestamp(), totalTreks: 9, activeTreks: 8, promotionUsage: 0.25, activityLog: generateActivityLog(), customersAttracted: 110, uniqueUsersViaCoupons: 10, email: 'valley@voyage.com', destinations: ['Parvati Valley', 'Tirthan Valley'], bookingLog: generateBookingLog(12), cancellationLog: generateCancellationLog(3), pendingDisputes: [], suspensionHistory: [], reviews: generateReviews(7, ['Parvati Valley', 'Tirthan Valley']) },
    { id: 'VND-1012', name: 'Steep Slopes', logo: 'https://picsum.photos/seed/slope/100/100', revenue: 350000, bookings: 130, cancellations: 15, disputes: 7, avgRating: 3.2, credibilityScore: 0, region: 'North', companyLocation: 'Leh, Ladakh', trekType: 'Himalayan', vendorType: 'Normal', status: 'Banned', avgResponseTime: 72, onTimePercentage: 60, avgResolutionTimeInDays: 14, performanceHistory: generateHistory(), improvementSuggestions: ['Permanent ban for safety violations'], joinDate: '2022-12-01 10:00', totalTreks: 15, activeTreks: 0, promotionUsage: 0.10, activityLog: generateActivityLog(), customersAttracted: 80, uniqueUsersViaCoupons: 5, email: 'slopes@bad.com', destinations: ['Everest Base Camp'], bookingLog: [], cancellationLog: generateCancellationLog(15), pendingDisputes: generatePendingDisputes(7), suspensionHistory: generateSuspensionHistory(5), reviews: generateReviews(5, ['Everest Base Camp']) },
    { id: 'VND-1013', name: 'TrekZone Alpha', logo: 'https://picsum.photos/seed/alpha/100/100', revenue: 280000, bookings: 110, cancellations: 5, disputes: 1, avgRating: 3.9, credibilityScore: 0, region: 'South', companyLocation: 'Chennai, Tamil Nadu', trekType: 'Coastal', vendorType: 'Normal', status: 'Active', avgResponseTime: 30, onTimePercentage: 84, avgResolutionTimeInDays: 5, performanceHistory: generateHistory(), improvementSuggestions: [], joinDate: getRandomTimestamp(), totalTreks: 8, activeTreks: 7, promotionUsage: 0.20, activityLog: generateActivityLog(), customersAttracted: 70, uniqueUsersViaCoupons: 8, email: 'alpha@trek.com', destinations: ['Alleppey'], bookingLog: generateBookingLog(8), cancellationLog: generateCancellationLog(5), pendingDisputes: generatePendingDisputes(1), suspensionHistory: [], reviews: generateReviews(5, ['Alleppey']) },
    { id: 'VND-1014', name: 'Mountain Magic', logo: 'https://picsum.photos/seed/magic/100/100', revenue: 210000, bookings: 90, cancellations: 7, disputes: 4, avgRating: 3.5, credibilityScore: 0, region: 'East', companyLocation: 'Shillong, Meghalaya', trekType: 'Forest', vendorType: 'Normal', status: 'Active', avgResponseTime: 40, onTimePercentage: 78, avgResolutionTimeInDays: 8, performanceHistory: generateHistory(), improvementSuggestions: [], joinDate: getRandomTimestamp(), totalTreks: 10, activeTreks: 6, promotionUsage: 0.15, activityLog: generateActivityLog(), customersAttracted: 50, uniqueUsersViaCoupons: 5, email: 'magic@mountain.com', destinations: ['Shillong', 'Cherrapunji'], bookingLog: generateBookingLog(6), cancellationLog: generateCancellationLog(7), pendingDisputes: generatePendingDisputes(4), suspensionHistory: [], reviews: generateReviews(4, ['Shillong', 'Cherrapunji']) },
    { id: 'VND-1015', name: 'Low Altitude', logo: 'https://picsum.photos/seed/low/100/100', revenue: 150000, bookings: 70, cancellations: 12, disputes: 6, avgRating: 3.1, credibilityScore: 0, region: 'West', companyLocation: 'Pune, Maharashtra', trekType: 'Forest', vendorType: 'Normal', status: 'Suspended', avgResponseTime: 50, onTimePercentage: 70, avgResolutionTimeInDays: 11, performanceHistory: generateHistory(), improvementSuggestions: [], joinDate: getRandomTimestamp(), totalTreks: 12, activeTreks: 2, promotionUsage: 0.05, activityLog: generateActivityLog(), customersAttracted: 40, uniqueUsersViaCoupons: 2, email: 'low@altitude.com', destinations: ['Pune', 'Nashik'], bookingLog: generateBookingLog(5), cancellationLog: generateCancellationLog(12), pendingDisputes: generatePendingDisputes(6), suspensionHistory: generateSuspensionHistory(2), reviews: generateReviews(3, ['Pune', 'Nashik']) }
];

export const DEMO_VENDORS_DATA: Vendor[] = vendorPool.map((v, index) => {

    const credScore = calculateCredibilityScore(v.avgRating, v.avgResolutionTimeInDays, v.cancellations);
    const rScore = calculateRiskScore(v);
    return {
        ...v,
        rank: index + 1,
        credibilityScore: credScore,
        riskScore: rScore
    };
}) as Vendor[];

export const TOP_DESTINATIONS_DATA: Destination[] = [
    { name: 'Manali', bookings: 1250, image: 'https://picsum.photos/seed/Manali/400/300' },
    { name: 'Leh', bookings: 980, image: 'https://picsum.photos/seed/Leh/400/300' },
    { name: 'Munnar', bookings: 750, image: 'https://picsum.photos/seed/Munnar/400/300' },
    { name: 'Kasol', bookings: 620, image: 'https://picsum.photos/seed/Kasol/400/300' },
    { name: 'Roopkund', bookings: 450, image: 'https://picsum.photos/seed/Roopkund/400/300' },
];
