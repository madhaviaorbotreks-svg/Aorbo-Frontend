import { useState, useEffect, useMemo, useCallback } from "react";

// ✅ Shared utilities (ONLY export & formatting now)
import { exportToCsv, calculateActiveBookingValues } from '../Compliance/utils';
// ✅ Types
import { ChartDataPoint } from '../Compliance/DataChart';
const API_BASE_URL = "http://72.61.239.111:3003/api/admin";
const AUTH_HEADER = { Authorization: "Bearer staff-secret-key" };

interface DateRange {
  start: Date;
  end: Date;
}

export interface SummaryStats {
  totalGst: number;
  totalPlatformFeeGst: number;
  totalCommissionGst: number;
  totalTcs: number;
  totalTds: number;
  totalLiability: number;
}

export const useComplianceData = (dateRange: DateRange) => {
  const [activeBookings, setActiveBookings] = useState<any[]>([]);
  const [summary, setSummary] = useState<SummaryStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedVendorId, setSelectedVendorId] = useState("all");

  /* -------------------- DATA FETCH (BACKEND) -------------------- */
  const fetchDashboardData = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const query = new URLSearchParams({
        startDate: dateRange.start.toISOString(),
        endDate: dateRange.end.toISOString(),
        vendorId: selectedVendorId
      });

      const [activeRes, summaryRes] = await Promise.all([
        fetch(`${API_BASE_URL}/bookings/active?${query}`, {
          headers: AUTH_HEADER
        }),
        fetch(`${API_BASE_URL}/bookings/summary?${query}`, {
          headers: AUTH_HEADER
        })
      ]);

      if (!activeRes.ok || !summaryRes.ok) {
        throw new Error("Backend unavailable");
      }

      const activeJson = await activeRes.json();
      const summaryJson = await summaryRes.json();

      setActiveBookings(activeJson.data); // 🔑 tax comes from backend
      setSummary(summaryJson.data.active.totals);
    } catch (err) {
      console.error(err);
      setError("Backend unavailable");
    } finally {
      setIsLoading(false);
    }
  }, [dateRange.start, dateRange.end, selectedVendorId]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  /* -------------------- CHART DATA -------------------- */
  const chartData = useMemo<ChartDataPoint[]>(() => {
    return activeBookings
      .map(b => ({
        date: new Date(b.completedDate),
        label: new Date(b.completedDate).toLocaleDateString("en-IN", {
          month: "short",
          day: "numeric"
        }),
        value: b.tax.totalLiability,
        details: [
          { label: "GST (5%)", value: b.tax.gst },
          { label: "Comm. GST (18%)", value: b.tax.commissionGst },
          {
            label: "TCS + TDS",
            value: (b.tax.tcs || 0) + (b.tax.tds || 0)
          }
        ]
      }))
      .sort((a, b) => a.date.getTime() - b.date.getTime());
  }, [activeBookings]);

  /* -------------------- EXPORT -------------------- */
  const handleExportCsv = useCallback(() => {
    exportToCsv(
      `Compliance_Report_${new Date().toISOString().split("T")[0]}.csv`,
      activeBookings.map(b => ({
        "Transaction ID": b.tbrId,
        "Vendor Name": b.trekCompanyName,
        Status: b.status || "active",
        Date: b.completedDate,
        "Base Fare (INR)": b.basefare,
        "Total Liability": b.tax.totalLiability.toFixed(2)
      }))
    );
  }, [activeBookings]);

  return {
    activeBookings,
    summary,
    chartData,
    isLoading,
    error,
    operators: [], // 🔴 backend will provide this later
    selectedVendorId,
    setSelectedVendorId,
    handleExportCsv,
    dateRangeLabel: `${dateRange.start.toLocaleDateString("en-IN", {
      month: "short",
      day: "numeric"
    })} — ${dateRange.end.toLocaleDateString("en-IN", {
      month: "short",
      day: "numeric",
      year: "numeric"
    })}`
  };
};
