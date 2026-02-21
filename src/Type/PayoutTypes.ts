
export enum TBRStatus {
  FINANCIALLY_LOCKED = 'FINANCIALLY_LOCKED',
  SETTLEMENT_READY = 'SETTLEMENT_READY',
  SETTLEMENT_PROCESSING = 'SETTLEMENT_PROCESSING',
  PAID_OUT = 'PAID_OUT',
  DISPUTED = 'DISPUTED',
  SETTLEMENT_FAILED = 'SETTLEMENT_FAILED'
}

export enum PayoutStatus {
  SUCCESS = 'SUCCESS',
  FAILED = 'FAILED',
  RETRY = 'RETRY',
  PENDING = 'PENDING'
}

export interface BankDetails {
  account_holder_name: string;
  account_number: string;
  ifsc_code: string;
  bank_name: string;
  account_type: 'SAVINGS' | 'CURRENT';
}

export interface TBR {
  id: string;
  trek_id: string;
  vendor_id: string;
  user_id: string;
  trek_name: string;
  vendor_name: string;
  booking_status: TBRStatus;
  booking_time: string;
  departure_datetime: string;
  arrival_datetime: string;
  settlement_ready_date: string;
  slots: number;
  // Immutable Financial Fields
  base_fare_final: number;
  gst_final: number;
  commission_final: number;
  commission_gst_final: number;
  platform_fee_final: number;
  tds_final: number;
  tcs_final: number;
  cancellation_deduction_final: number;
  vendor_share_final: number;
  platform_share_final: number;
  dispute_ticket_id?: string;
  failure_reason?: string;
  // Audit Trail Fields
  instant_payout_reason?: string;
  instant_payout_authorized_by?: string;
  instant_payout_date?: string;
  batch_payout_authorized_by?: string;
  batch_payout_date?: string;
  batch_payout_id?: string;
}

export interface Vendor {
  id: string;
  name: string;
  email: string;
  contact_number: string;
  bank_details: BankDetails;
  balances: {
    locked: number;
    available: number;
    pending_refund: number;
  };
}

export interface ManualWithdrawalRequest {
  id: string;
  vendor_id: string;
  vendor_name: string;
  amount: number;
  requested_at: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
}

export interface PayoutRecord {
  id: string;
  vendor_id: string;
  vendor_name: string;
  payout_cycle_start: string;
  payout_cycle_end: string;
  gross_amount: number;
  tds_total: number;
  net_amount: number;
  payout_reference_id: string;
  status: PayoutStatus;
  created_at: string;
  error_message?: string;
}
