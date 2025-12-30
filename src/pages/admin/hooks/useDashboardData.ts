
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
  activeBookings: any[];
  chartData: ChartDataPoint[];
  isLoading: boolean;
  error: string | null;
  handleExportCsv: () => void;
  dateRangeLabel: string;
}

export const useDashboardData = (dateRange: DateRange): DashboardData => {
  const [activeBookings, setActiveBookings] = useState<any[]>([]);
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
          console.log(result);
          
          if (isMounted && result.data) {
            const processedData = result.data.map((booking: any) => ({
              ...booking,
              trekCompanyName: vendorCompanyMap[booking.vendorId]?.name || 'Unknown',
              calculations: calculateActiveBookingValues(booking)
            }));
            setActiveBookings(processedData);
          }
        } else {
          throw new Error('Failed to fetch data from server');
        }
      } catch (err) {
        // Fallback to local mock data
        if (isMounted) {
          console.warn('Using fallback data:', err);
          const filtered = mockData
            .filter(b => {
              const bookingDate = new Date(b.completedDate);
              return bookingDate >= dateRange.start && bookingDate <= dateRange.end;
            })
            .map(b => ({
              ...b,
              trekCompanyName: vendorCompanyMap[b.vendorId]?.name || 'Unknown',
              calculations: calculateActiveBookingValues(b)
            }));
          setActiveBookings(filtered);
          setError('Using cached data. Unable to connect to server.');
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    loadDashboard();
    return () => { isMounted = false; };
  }, [dateRange.start, dateRange.end]);

  const chartData = useMemo((): ChartDataPoint[] => {
    return activeBookings
      .map(booking => ({
        date: new Date(booking.completedDate),
        label: new Date(booking.completedDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        value: booking.calculations.totalLiability,
        details: [
          { label: 'GST', value: booking.calculations.gst },
          { label: 'TCS/TDS', value: booking.calculations.tcs + booking.calculations.tds }
        ]
      }))
      .sort((a, b) => a.date.getTime() - b.date.getTime());
  }, [activeBookings]);

  const handleExportCsv = useCallback(() => {
    const exportData = activeBookings.map(b => ({
      'Audit ID': b.tbrId,
      'Vendor': b.trekCompanyName,
      'Date': b.completedDate,
      'Base Fare': b.basefare,
      'Tax Liability': b.calculations.totalLiability.toFixed(2),
      'GST': b.calculations.gst.toFixed(2),
      'TCS': b.calculations.tcs.toFixed(2),
      'TDS': b.calculations.tds.toFixed(2),
    }));
    
    const filename = `Audit_Report_${dateRange.start.toISOString().split('T')[0]}_to_${dateRange.end.toISOString().split('T')[0]}.csv`;
    exportToCsv(filename, exportData);
  }, [activeBookings, dateRange]);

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
    activeBookings,
    chartData,
    isLoading,
    error,
    handleExportCsv,
    dateRangeLabel
  };
};
