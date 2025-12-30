import { useState } from 'react';
import { useDashboardData } from './hooks/useDashboardData';
import DataChart from './Compliance/DataChart';
import ExportDropdown from './Compliance/ExportDropdown';
import TotalSummary from './Compliance/TotalSummary';
import ActiveBookingsTable from './Compliance/ActiveBookingsTable';
import DatePicker from './Compliance/MonthPicker';


const AdminComplianceAnalytics = () => {
  const [dateRange, setDateRange] = useState({
    start: new Date(new Date('2023-11-01').setHours(0, 0, 0, 0)),
    end: new Date(new Date('2023-11-30').setHours(23, 59, 59, 999)),
  });

  const { 
    activeBookings, 
    chartData, 
    dateRangeLabel, 
    handleExportCsv,
    isLoading 
  } = useDashboardData(dateRange);

  console.log(
    activeBookings, 
    chartData, 
    dateRangeLabel, 
    isLoading 
  );
  

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 selection:bg-cyan-500/30 font-sans">
      <div className="max-w-screen-2xl mx-auto px-6 py-10 lg:py-16">
        
        {/* Navigation / Header */}
        <header className="mb-12 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 no-print">
          <div>
            <h1 className="text-4xl lg:text-5xl font-black tracking-tight text-white">
              Compliance <span className="text-cyan-500">Analytics</span>
            </h1>
            <p className="text-gray-400 mt-2 font-medium">Internal Auditing & Financial Oversight</p>
          </div>
        </header>

        {/* Toolbar */}
        <div className="isolate relative z-50 flex flex-wrap items-center justify-between gap-4 mb-12 p-4 bg-gray-800/40 rounded-3xl border border-gray-700/30 backdrop-blur-xl no-print shadow-2xl">
          <DatePicker onDateRangeChange={setDateRange} />
          <ExportDropdown onExportCsv={handleExportCsv} />
        </div>

        {/* Main Dashboard */}
        <main className={`relative z-10 space-y-16 transition-all duration-300 ${isLoading ? 'opacity-50 grayscale' : 'opacity-100'}`}>
          
          {/* Summary KPIs */}
          <section>
            <div className="flex items-center gap-4 mb-8">
              <div className="h-8 w-1.5 bg-cyan-500 rounded-full"></div>
              <h2 className="text-2xl font-black text-white">
                Summary <span className="text-gray-500 font-medium">| {dateRangeLabel}</span>
              </h2>
            </div>
            <TotalSummary activeBookings={activeBookings} />
          </section>

          {/* Visualization */}
          {chartData.length > 0 && (
            <section className="bg-gray-800/20 rounded-[2.5rem] p-2 border border-gray-700/20">
              <DataChart 
                title="Liability Heatmap"
                data={chartData}
                colorTheme="cyan"
              />
            </section>
          )}

          {/* Ledger Table */}
          <section className="space-y-6">
            <div className="flex justify-between items-end px-2">
              <h3 className="text-xl font-bold text-white">Transaction Ledger</h3>
              <span className="text-xs font-mono text-gray-500 uppercase tracking-widest">
                {activeBookings.length} Results
              </span>
            </div>
            
            <div className="bg-gray-800/60 rounded-[2rem] border border-gray-700/40 overflow-hidden shadow-2xl backdrop-blur-sm">
              {activeBookings.length > 0 ? (
                <ActiveBookingsTable bookings={activeBookings} />
              ) : (
                <div className="py-24 flex flex-col items-center text-gray-500 italic">
                  <p className="text-lg">No audit records found for this period.</p>
                  <p className="text-sm mt-1">Try adjusting the date filters above.</p>
                </div>
              )}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
export default AdminComplianceAnalytics;