import React, { useState } from "react";
import OperatorFilter from "./Compliance/OperatorFilter";
import { useComplianceData } from './hooks/useComplianceData';
import DataChart from "./Compliance/DataChart";
import ExportDropdown from "./Compliance/ExportDropdown";
import TotalSummary from './Compliance/TotalSummary';
import ActiveBookingsTable from "./Compliance/ActiveBookingsTable";
import DatePicker from "./Compliance/MonthPicker";


const AdminComplianceAnalytics = () => {
  const [dateRange, setDateRange] = useState({
    start: new Date(new Date("2025-11-01").setHours(0, 0, 0, 0)),
    end: new Date(new Date("2026-03-31").setHours(23, 59, 59, 999)),
  });

  const {
    activeBookings,
    summary,
    chartData,
    dateRangeLabel,
    operators,
    selectedVendorId,
    setSelectedVendorId,
    handleExportCsv,
    isLoading,
  } = useComplianceData(dateRange);

  return (
    <div className="min-h-screen bg-[#07090d] text-gray-100 selection:bg-cyan-500/30 font-sans pb-24">
      <div className="max-w-[98%] mx-auto px-4 lg:px-8 py-10 lg:py-16">

        {/* Header */}
        <header className="mb-16 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 no-print">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <div className="h-2 w-10 bg-cyan-500 rounded-full"></div>
              <span className="text-xs font-black uppercase tracking-[0.3em] text-cyan-500/80">
                Audit Dashboard v1.0
              </span>
            </div>
            <h1 className="text-5xl lg:text-6xl font-black tracking-tight text-white">
              Compliance{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-600">
                Analytics
              </span>
            </h1>
          </div>
        </header>

        {/* Toolbar */}
        <div className="isolate relative z-50 flex flex-wrap items-center justify-between gap-6 mb-16 p-6 bg-gray-900/60 rounded-[2.5rem] border border-gray-800/40 backdrop-blur-3xl no-print shadow-[0_30px_60px_-15px_rgba(0,0,0,0.5)]">
          <div className="flex flex-wrap items-center gap-6">
            <DatePicker onDateRangeChange={setDateRange} />
            <div className="h-10 w-px bg-gray-800/60 hidden lg:block"></div>
            <OperatorFilter
              operators={operators}
              selectedOperatorId={selectedVendorId}
              onSelect={setSelectedVendorId}
            />
          </div>
          <ExportDropdown onExportCsv={handleExportCsv} />
        </div>

        {/* Main */}
        <main
          className={`relative z-10 space-y-20 transition-all duration-700 ${isLoading
            ? "opacity-40 grayscale-[0.5]"
            : "opacity-100 grayscale-0"
            }`}
        >
          {/* Summary */}
          <section>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 px-2">
              <div>
                <h2 className="text-3xl font-black text-white tracking-tight">
                  Financial Overview
                </h2>
                <p className="text-gray-500 text-sm font-medium mt-1">
                  Aggregated tax liability for {dateRangeLabel}
                </p>
              </div>
              <div className="text-[10px] font-black text-gray-600 uppercase tracking-widest bg-gray-900/40 px-4 py-2 rounded-full border border-gray-800/50">
                Data Updated: {new Date().toLocaleTimeString()}
              </div>
            </div>

            <TotalSummary summary={summary} isLoading={isLoading} />
          </section>

          {/* Chart */}
          {chartData.length > 0 && (
              <DataChart
                title="Liability Distribution Heatmap"
                data={chartData}
                colorTheme="cyan"
              />
            // <section className="bg-gradient-to-b from-gray-800/20 to-transparent rounded-[3rem] p-1 border border-gray-800/30">
            // </section>
          )}

          {/* Table */}
          <section className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 px-4">
              <h3 className="text-2xl font-black text-white tracking-tight">
                Active Ledger
              </h3>

              <div className="flex items-center gap-4">
                <span className="text-[10px] font-black bg-gray-950/40 px-4 py-2 rounded-full border border-cyan-500/20 text-cyan-500/80 uppercase tracking-widest">
                  Live Stream
                </span>
                <span className="text-xs font-mono text-gray-500 font-bold uppercase tracking-widest">
                  {activeBookings.length} Records
                </span>
              </div>
            </div>

            <div className="bg-gray-900/40 rounded-[2.5rem] border border-gray-800/40 overflow-hidden shadow-3xl backdrop-blur-md">
              {activeBookings.length > 0 ? (
                <ActiveBookingsTable bookings={activeBookings} />
              ) : (
                <div className="py-32 flex flex-col items-center justify-center text-gray-500 gap-4">
                  <p className="text-sm font-bold uppercase tracking-[0.2em]">
                    No active records found
                  </p>
                </div>
              )}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
};

export default AdminComplianceAnalytics;