export interface SummaryStats {
  totalGst: number;
  totalPlatformFeeGst: number;
  totalCommissionGst: number;
  totalTcs: number;
  totalTds: number;
  totalLiability: number;
}

export enum CancellationPolicy {
  Standard = 'Standard',
  Flexible = 'Flexible',
}

export interface ActiveBooking {
  vendorId: string;
  tbrId: string;
  completedDate: string;
  basefare: number;
  userCount: number;
}

export interface CancelledBooking {
  cancelledId: string;
  vendorId: string;
  trekCompanyName: string;
  companyGstNumber: string;
  tbrId: string;
  cancellationDate: string;
  basefare: number;
  userCount: number;
  cancellationPolicy: CancellationPolicy;
  daysToDeparture: number;
}