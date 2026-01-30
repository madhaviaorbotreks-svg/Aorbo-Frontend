
export type PremiumStatus = 'Platinum' | 'Gold' | 'None';
export type TrekStatus = 'Upcoming' | 'Ongoing' | 'Completed' | 'Cancelled';
export type PolicyType = 'Flexible' | 'Standard';

export interface Vendor {
    id: string;
    name: string;
    logo: string;
    credibilityScore: number;
    premium: PremiumStatus;
    email: string;
    contact: string;
    joinedDate: string; // ISO format
}

export interface Captain {
    name: string;
    email: string;
    contact: string;
}

export interface Approval {
    agentName: string;
    agentId: string;
    time: string;
}

export interface Financials {
    pricePerSlot: number;
    totalCommission: number;
    totalPlatformFee: number;
    totalPlatformShare: number; // Commission + Platform Fee
    revenueFromBookings: number;
    revenueFromCancellations: number;
}

export interface TrekRecord {
    id: string;
    serviceName: string;
    destination: string;
    sourceCities: string[];
    departure: string;
    arrival: string;
    duration?: string; // e.g., "3D/2N"
    policy: PolicyType;
    slotsBooked: number;
    totalSlots: number;
    promoBadge?: string;
    vendor: Vendor;
    captain: Captain;
    status: TrekStatus;
    approval: Approval;
    financials: Financials;
}