export interface SummaryStats {
  totalGst: number;
  totalPlatformFeeGst: number;
  totalCommissionGst: number;
  totalCancelGst: number;   // 5% on cancellation deduction (0 when 100% deduction)
  totalTcs: number;         // Always 0 — TCS not applicable (CBIC Circular 194/06/2023)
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