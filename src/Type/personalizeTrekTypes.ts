export interface User {
  id: string;
  name: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
}

export interface Contact {
  phone: string;
  email: string;
}

export interface TrekDetails {
  from: string;
  to: string;
  state: string;
}

export interface TrekSubmission {
  id: number;
  submittedAt: string;
  user: User;
  contact: Contact;
  trekDetails: TrekDetails;
  preferredDate: string;
}

export type DealForType = 'self' | 'other_individual' | 'entity';

export interface SubTraveler {
  name: string;
  age: string;
  gender: 'Male' | 'Female' | 'Other';
}

export interface Vendor {
  id: string;
  name: string;
  region: string[];
}

export type TrekStatus = 'Upcoming' | 'Ongoing' | 'Completed';

export interface CompletedDeal {
  id: number; 
  submittedAt: string;
  trekId: string;
  submitterDetails: {
    name: string;
    age: number;
    gender: 'Male' | 'Female' | 'Other';
    id: string;
    phone: string;
    email: string;
  };
  dealFor: {
    type: DealForType;
    name: string; // "For Self", other person's name, or company name
    details?: {
      // For other_individual
      age?: number;
      gender?: 'Male' | 'Female' | 'Other';
      phone?: string;
      email?: string;
      // For entity
      address?: string;
    }
  };
  from: string;
  to: string;
  pickupLocation: string;
  departureDate: string;
  arrivalDate: string;
  duration: string;
  passengers: number;
  invoiceAmount: number;
  dealClosed: string;
  vendorId: string;
  subTravelers?: SubTraveler[];
}