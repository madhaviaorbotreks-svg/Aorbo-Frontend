/* =========================================================
   🔧 SHARED UTILITY FUNCTIONS
   Used by Dashboard, Reports, Exports
   ========================================================= */

/* ---------------------------------------------------------
   🔴 BACKEND NOTE
   ---------------------------------------------------------
   This file is PURE logic.
   ❌ No API / DB code should live here.
   ✔ Safe for frontend + backend reuse later.
---------------------------------------------------------- */

import { CancelledBooking, ActiveBooking } from '../../../Type/ComplianceTypes';

/**
 * Standardized currency formatter for India (INR)
 */
export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
};

export interface TaxBreakdown {
  gst?: number;
  sgst?: number;
  platformFee?: number;
  platformFeeGst?: number;
  commissionGst: number;
  cancelGst: number;
  tcs: number;
  tds: number;
  totalLiability: number;
}

/* =========================================================
   🟢 ACTIVE BOOKING CALCULATIONS
   =========================================================
   MOCK + BACKEND SAFE
---------------------------------------------------------- */
export const calculateActiveBookingValues = (
  booking: ActiveBooking
): TaxBreakdown => {
  const BASE = booking.basefare;
  const USER_COUNT = booking.userCount || 1;
  const PLATFORM_FEE_PER_USER = 10;
  const TOTAL_PLATFORM_FEE = PLATFORM_FEE_PER_USER * USER_COUNT;

  const gst = BASE * 0.05;
  const platformFeeGst = TOTAL_PLATFORM_FEE * 0.05;
  const commissionGst = BASE * 0.18;
  const tcs = BASE * 0.01;
  const tds = BASE * 0.01;

  const totalLiability =
    gst + platformFeeGst + commissionGst + tcs + tds;

  return {
    gst,
    platformFee: TOTAL_PLATFORM_FEE,
    platformFeeGst,
    commissionGst,
    cancelGst: 0,
    tcs,
    tds,
    totalLiability,
  };
};

/* =========================================================
   🟢 CANCELLED BOOKING CALCULATIONS
   =========================================================
   MOCK + BACKEND SAFE
---------------------------------------------------------- */
export const calculateCancelledBookingValues = (
  booking: CancelledBooking
): TaxBreakdown => {
  const BASE = booking.basefare;
  const USER_COUNT = booking.userCount || 1;
  const PLATFORM_FEE_PER_USER = 10;
  const TOTAL_PLATFORM_FEE = PLATFORM_FEE_PER_USER * USER_COUNT;

  const cancelGst = 0; // Explicit business rule
  const pfGstTotal = TOTAL_PLATFORM_FEE * 0.05;
  const commissionGst = BASE * 0.18;

  return {
    gst: 0,
    sgst: 0,
    platformFeeGst: pfGstTotal,
    commissionGst,
    cancelGst,
    tcs: 0,
    tds: 0,
    totalLiability: cancelGst + pfGstTotal + commissionGst,
  };
};

/* =========================================================
   🟢 CSV EXPORTER
   =========================================================
   ✔ Frontend only
   ❌ Backend should generate CSV server-side later
---------------------------------------------------------- */
export const exportToCsv = (
  filename: string,
  data: Record<string, any>[]
) => {
  if (!data.length) return;

  const headers = Object.keys(data[0]);

  const rows = data.map((row) =>
    headers
      .map((header) => {
        let cell = String(row[header] ?? "");

        // Prevent CSV formula injection
        if (["=", "+", "-", "@"].some((c) => cell.startsWith(c))) {
          cell = `'${cell}`;
        }

        return `"${cell.replace(/"/g, '""')}"`;
      })
      .join(",")
  );

  const csvContent = [headers.join(","), ...rows].join("\n");
  const blob = new Blob([csvContent], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();

  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
