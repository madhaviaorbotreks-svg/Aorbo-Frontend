import { useState, useEffect, useMemo, useCallback } from "react";
import { exportToCsv } from '../Compliance/utils';
import { ChartDataPoint } from '../Compliance/DataChart';
import { SummaryStats } from "../../../Type/ComplianceTypes";

// @ts-ignore — Vite env
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001') + "/api/admin";

const getAuthHeader = () => {
  const token = localStorage.getItem('aorboToken') || localStorage.getItem('tempToken');
  return { Authorization: `Bearer ${token}` };
};

const r2 = (n: number) => Math.round((n || 0) * 100) / 100;

interface DateRange {
  start: Date;
  end: Date;
}

export const useComplianceData = (dateRange: DateRange) => {
  const [activeBookings, setActiveBookings] = useState<any[]>([]);
  const [summary, setSummary] = useState<SummaryStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedVendorId, setSelectedVendorId] = useState("all");

  /* ─────────────────────────── DATA FETCH ─────────────────────────── */
  const fetchDashboardData = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      // Build query params for both endpoints
      const tbrParams = new URLSearchParams({
        ...(selectedVendorId !== 'all' ? { vendor_id: selectedVendorId } : {}),
        date_from: dateRange.start.toISOString().split('T')[0],
        date_to:   dateRange.end.toISOString().split('T')[0],
        limit:     '200',
      });

      const summaryParams = new URLSearchParams({
        startDate: dateRange.start.toISOString(),
        endDate:   dateRange.end.toISOString(),
        vendorId:  selectedVendorId,
      });

      const [tbrRes, summaryRes] = await Promise.all([
        fetch(`${API_BASE_URL}/taxes/tbr?${tbrParams}`, { headers: getAuthHeader() }),
        fetch(`${API_BASE_URL}/bookings/summary?${summaryParams}`, { headers: getAuthHeader() }),
      ]);

      // ── Active Ledger: TBR-level rows ─────────────────────────────────────
      if (tbrRes.ok) {
        const tbrJson = await tbrRes.json();
        const records: any[] = tbrJson.data?.records || [];

        const transformed = records.map((tbr: any) => {
          // Backend aggregates from bookings when _final fields are null (not locked)
          const baseFare   = r2(tbr.base_fare_final);
          const gst5       = r2(tbr.gst_final       || baseFare * 0.05);
          const commGst18  = r2(tbr.commission_gst_final || baseFare * 0.10 * 0.18);
          const tds        = r2(tbr.tds_final        || (baseFare - baseFare * 0.10 - commGst18) * 0.01);
          const deduction  = r2(tbr.cancellation_deduction_final);
          const cancelGst  = r2(
            tbr.cancellation_gst_final != null
              ? tbr.cancellation_gst_final
              : (baseFare > 0 && deduction >= baseFare ? 0 : deduction * 0.05)
          );
          const pfGst      = r2(tbr.platform_fee_gst_final || ((tbr.platform_fee_final || 10) * 18 / 118));
          const totalLiability = r2(gst5 + commGst18 + cancelGst + pfGst + tds);

          const vendorId   = tbr.vendor_id ? `VIN-${String(tbr.vendor_id).padStart(4, '0')}` : '—';

          return {
            id:              tbr.batch_id,
            status:          tbr.status,
            completedDate:   tbr.end_date || tbr.start_date,
            tbrId:           tbr.tbr_id || `TBR-${tbr.batch_id}`,
            vendorId,
            trekCompanyName: tbr.vendor_name || '—',
            trekName:        tbr.trek_name   || '—',
            basefare:        baseFare,
            tax: { gst: gst5, commissionGst: commGst18, cancelGst, platformFeeGst: pfGst, tds, totalLiability },
          };
        });

        setActiveBookings(transformed);

        // ── Summary KPIs: aggregate from the transformed rows ──────────────
        // This ensures KPIs always match what's shown in the table
        const aggGst5       = r2(transformed.reduce((s, b) => s + (b.tax.gst || 0), 0));
        const aggCommGst18  = r2(transformed.reduce((s, b) => s + (b.tax.commissionGst || 0), 0));
        const aggCancelGst  = r2(transformed.reduce((s, b) => s + (b.tax.cancelGst || 0), 0));
        const aggPfGst      = r2(transformed.reduce((s, b) => s + (b.tax.platformFeeGst || 0), 0));
        const aggTds        = r2(transformed.reduce((s, b) => s + (b.tax.tds || 0), 0));

        setSummary({
          totalGst:            aggGst5,
          totalPlatformFeeGst: aggPfGst,
          totalCommissionGst:  aggCommGst18,
          totalCancelGst:      aggCancelGst,
          totalTcs:            0,  // TCS not applicable — CBIC Circular 194/06/2023
          totalTds:            aggTds,
          totalRevenue:        r2(transformed.reduce((s, b) => s + (b.basefare || 0), 0)),
          totalBookings:       transformed.length,
        } as any);

      } else {
        // Fallback: raw bookings endpoint
        const activeRes = await fetch(
          `${API_BASE_URL}/bookings/active?${summaryParams}`,
          { headers: getAuthHeader() }
        );
        if (activeRes.ok) {
          const activeJson  = await activeRes.json();
          const rawBookings = Array.isArray(activeJson.data) ? activeJson.data : [];

          const transformed = rawBookings.map((b: any) => {
            const baseFare  = r2(parseFloat(b.total_amount || b.final_amount || 0));
            const gst5      = r2(parseFloat(b.gst_amount) > 0 ? b.gst_amount : baseFare * 0.05);
            const comm10    = r2(baseFare * 0.10);
            const commGst18 = r2(comm10 * 0.18);
            const tds       = r2((baseFare - comm10 - commGst18) * 0.01);
            const deduction = r2(parseFloat(b.deduction_amount || 0));
            const cancelGst = baseFare > 0 && deduction >= baseFare ? 0 : r2(deduction * 0.05);
            const pfGst     = r2((parseFloat(b.platform_fees || 0) || 10) * 18 / 118);
            const totalLiability = r2(gst5 + commGst18 + cancelGst + pfGst + tds);
            const vendorId  = b.vendor_id ? `VIN-${String(b.vendor_id).padStart(4, '0')}` : '—';
            const tbrId     = b.batch?.tbr_id || `TBR-${b.batch_id || b.id}`;

            return {
              id:              b.id,
              status:          b.status,
              completedDate:   b.booking_date,
              tbrId,
              vendorId,
              trekCompanyName: b.vendor?.business_name || '—',
              trekName:        b.trek?.title || '—',
              basefare:        r2(parseFloat(b.final_amount || 0)),
              tax: { gst: gst5, commissionGst: commGst18, cancelGst, platformFeeGst: pfGst, tds, totalLiability },
            };
          });

          setActiveBookings(transformed);

          setSummary({
            totalGst:            r2(transformed.reduce((s: number, b: any) => s + (b.tax.gst || 0), 0)),
            totalPlatformFeeGst: r2(transformed.reduce((s: number, b: any) => s + (b.tax.platformFeeGst || 0), 0)),
            totalCommissionGst:  r2(transformed.reduce((s: number, b: any) => s + (b.tax.commissionGst || 0), 0)),
            totalCancelGst:      r2(transformed.reduce((s: number, b: any) => s + (b.tax.cancelGst || 0), 0)),
            totalTcs:            0,
            totalTds:            r2(transformed.reduce((s: number, b: any) => s + (b.tax.tds || 0), 0)),
            totalRevenue:        r2(transformed.reduce((s: number, b: any) => s + (b.basefare || 0), 0)),
            totalBookings:       transformed.length,
          } as any);
        }
      }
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

  /* ─────────────────────────── CHART DATA ─────────────────────────── */
  const chartData = useMemo<ChartDataPoint[]>(() => {
    return activeBookings
      .filter((b: any) => b.completedDate)
      .map((b: any) => {
        const totalLiability = b.tax?.totalLiability || 0;
        const dateStr = b.completedDate;
        return {
          date:  new Date(dateStr),
          label: new Date(dateStr).toLocaleDateString("en-IN", { month: "short", day: "numeric" }),
          value: totalLiability,
          details: [
            { label: "GST (5%)",      value: b.tax?.gst || 0 },
            { label: "Comm. GST",     value: b.tax?.commissionGst || 0 },
            { label: "TDS (1%)",      value: b.tax?.tds || 0 },
          ],
        };
      })
      .sort((a: any, b: any) => a.date.getTime() - b.date.getTime());
  }, [activeBookings]);

  /* ─────────────────────────── EXPORT ─────────────────────────────── */
  const handleExportCsv = useCallback(() => {
    exportToCsv(
      `Compliance_Report_${new Date().toISOString().split("T")[0]}.csv`,
      activeBookings.map((b: any) => ({
        "TBR ID":           b.tbrId,
        "Vendor ID":        b.vendorId,
        "Vendor Name":      b.trekCompanyName,
        "Trek":             b.trekName,
        "Status":           b.status,
        "Date":             b.completedDate,
        "Base Fare":        b.basefare?.toFixed(2),
        "GST (5%)":         b.tax?.gst?.toFixed(2),
        "Fee GST (18%)":    b.tax?.platformFeeGst?.toFixed(2),
        "Comm. GST (18%)":  b.tax?.commissionGst?.toFixed(2),
        "Cancel GST (5%)":  b.tax?.cancelGst?.toFixed(2),
        "TDS (1%)":         b.tax?.tds?.toFixed(2),
        "Total Liability":  b.tax?.totalLiability?.toFixed(2),
      }))
    );
  }, [activeBookings]);

  return {
    activeBookings,
    summary,
    chartData,
    isLoading,
    error,
    operators: [],
    selectedVendorId,
    setSelectedVendorId,
    handleExportCsv,
    dateRangeLabel: `${dateRange.start.toLocaleDateString("en-IN", { month: "short", day: "numeric" })} — ${dateRange.end.toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" })}`,
  };
};
