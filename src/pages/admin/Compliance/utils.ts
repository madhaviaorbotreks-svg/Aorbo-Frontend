
import { CancelledBooking, ActiveBooking } from '../../../../types';

/**
 * Standardized currency formatter for the IN region.
 */
export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
};

export interface TaxBreakdown {
  gst: number;
  platformFee: number;
  platformFeeGst: number;
  commissionGst: number;
  tcs: number;
  tds: number;
  totalLiability: number;
}

/**
 * Source of truth for active booking tax calculations.
 * Used by both UI components and Export utilities.
 */
export const calculateActiveBookingValues = (booking: ActiveBooking): TaxBreakdown => {
  const BASE = booking.basefare;
  const PLATFORM_FEE = 10;
  
  const gst = BASE * 0.05; 
  const platformFeeGst = PLATFORM_FEE * 0.05;
  const commissionGst = BASE * 0.18;
  const tcs = BASE * 0.01;
  const tds = BASE * 0.01;

  const totalLiability = gst + platformFeeGst + commissionGst + tcs + tds;

  return { 
    gst, 
    platformFee: PLATFORM_FEE, 
    platformFeeGst, 
    commissionGst, 
    tcs, 
    tds, 
    totalLiability 
  };
};

export const calculateCancelledBookingValues = (booking: CancelledBooking) => {
  const BASE = booking.basefare;
  return {
    cgst: BASE * 0.025,
    sgst: BASE * 0.025,
    commissionGst: BASE * 0.18,
    tcs: BASE * 0.01,
    tds: BASE * 0.01,
  };
};

/**
 * Secure CSV Exporter with Formula Injection protection.
 */
export const exportToCsv = (filename: string, data: Record<string, any>[]) => {
  if (!data.length) return;
  
  const headers = Object.keys(data[0]);
  
  const rows = data.map(row => 
    headers.map(header => {
      let cell = String(row[header] ?? '');
      // Escape CSV injection characters
      if (['=', '+', '-', '@'].some(char => cell.startsWith(char))) {
        cell = `'${cell}`;
      }
      return `"${cell.replace(/"/g, '""')}"`;
    }).join(',')
  );

  const csvContent = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
