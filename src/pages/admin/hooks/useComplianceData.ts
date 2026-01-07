
import { useState, useEffect, useMemo, useCallback } from 'react';
import { exportToCsv, calculateActiveBookingValues } from '../Compliance/utils';
import { ChartDataPoint } from '../Compliance/DataChart';
import { activeBookings as mockData, vendorCompanyMap } from '../data/compliance';
import { getAuthToken } from '../../../lib/auth';
const API_BASE_URL = 'http://72.61.239.111:3001/api';

interface DateRange {
  start: Date;
  end: Date;
}

interface DashboardData {
  heatmap : any[],
  ledger : any[],
  summary : {
    totalbase_price: number;
    totalPlatformFeeGst: number;
    totalCommissionGst: number;
    totalTcs: number;
    totalTds: number;
  },
  isLoading: boolean;
  error: string | null;
  handleExportCsv: () => void;
  dateRangeLabel: string;
}

export const useComplianceData = (dateRange: DateRange): DashboardData => {
  const [heatmap, setHeatmap] = useState<any[]>([]);
  const [ledger, setLedger] = useState<any[]>([]);
  const [summary, setSummary] = useState({
    "totalbase_price": 0,
    "totalPlatformFeeGst": 0,
    "totalCommissionGst": 0,
    "totalTcs": 0,
    "totalTds": 0
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const loadDashboard = async () => {
      setIsLoading(true);
      setError(null);
      
      try {
        const query = new URLSearchParams({
          startDate: dateRange.start.toISOString(),
          endDate: dateRange.end.toISOString(),
        });

        const headers = { 
          'Authorization': `Bearer ${getAuthToken()}`,
          'Content-Type': 'application/json'
        };

        // Attempt to fetch from backend
        const response = await fetch(
          `${API_BASE_URL}/vendor/taxes?${query}`,
          { headers }
        );
        
        if (response.ok) {
          const result = await response.json();
            setSummary(result.summary);
            setHeatmap(result.heatmap);
            setLedger(result.ledger);
        } else {
          throw new Error('Failed to fetch data from server');
        }
      } catch (err) {
        // Fallback to local mock data
        if (isMounted) {
          console.warn('Using fallback data:', err);
          setError('Using cached data. Unable to connect to server.');
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    loadDashboard();
    return () => { isMounted = false; };
  }, [dateRange.start, dateRange.end]);

  const handleExportCsv = useCallback(() => {
    const exportData = ledger.map(b => ({    
      'Vendor':b.vendorName,
      'TBR ID': b.tbr_id,
      'GST (5%)': b.totalbase_price.toFixed(2),
      'Platform GST (5%)': b.totalPlatformFeeGst.toFixed(2),
      'Comm. GST (18%)': b.totalCommissionGst.toFixed(2),
      'TCS (1%)': b.totalTcs.toFixed(2),
      'TDS (1%)': b.totalTds.toFixed(2),
      'Total Liability': b.totalLiability.toFixed(2),
    }));
    
    const filename = `Audit_Report_${dateRange.start.toISOString().split('T')[0]}_to_${dateRange.end.toISOString().split('T')[0]}.csv`;
    exportToCsv(filename, exportData);
  }, [dateRange]);

  const dateRangeLabel = useMemo(() => {
    const formatDate = (date: Date) => 
      date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric', 
        year: 'numeric' 
      });
    
    return `${formatDate(dateRange.start)} — ${formatDate(dateRange.end)}`;
  }, [dateRange]);

  return {
    heatmap,
    ledger,
    summary,
    isLoading,
    error,
    handleExportCsv,
    dateRangeLabel
  };
};
