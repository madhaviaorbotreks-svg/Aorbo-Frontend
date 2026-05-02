import React, { useState, useMemo, useRef } from 'react';
import { TBR, TBRStatus, Vendor } from '../../../Type/PayoutTypes';
import { 
  formatFullTimestamp, 
  getStartOfCycle, 
  getEndOfCycle,
  addWeeks
} from '../../../lib/util/formatters';

interface TBRManagementProps {
  tbrs: TBR[];
  vendors: Vendor[];
  reloadData: any;
}

const TBRManagement: React.FC<TBRManagementProps> = ({ tbrs, vendors, reloadData }) => {
  const now = new Date();
  const dateInputRef = useRef<HTMLInputElement>(null);
  
  // Track the current selected cycle start (Wednesday)
  const [selectedCycleStart, setSelectedCycleStart] = useState<Date>(getStartOfCycle(now));
  const [statusFilter, setStatusFilter] = useState('ALL');

  const selectedCycleEnd = useMemo(() => getEndOfCycle(selectedCycleStart), [selectedCycleStart]);

  // Safety check: ensure vendors is always an array with additional validation
  const vendorsList = useMemo(() => {
    if (!vendors) return [];
    if (Array.isArray(vendors)) return vendors;
    // If vendors is an object with a data property that's an array
    if (typeof vendors === 'object' && 'data' in vendors && Array.isArray(vendors.data)) {
      return vendors.data;
    }
    console.warn('Vendors is not an array:', vendors);
    return [];
  }, [vendors]);
  
  const getVendorDetails = (vendorId: string) => {
    if (!vendorId || vendorsList.length === 0) return undefined;
    return vendorsList.find(v => v?.id === vendorId);
  };

  const downloadAuditTrailCSV = () => {
    const headers = [
      'TBR ID', 'Trek Name', 'Vendor ID', 'Vendor Name', 'Vendor Email', 'Vendor Contact',
      'Bank Account', 'IFSC Code', 'Status', 'Vendor Share Amount', 'TDS Amount',
      'Net Amount', 'Booking Time', 'Departure Time', 'Arrival Time', 'Settlement Ready Date',
      'Slots', 'Base Fare', 'GST', 'Commission', 'Platform Fee', 'Dispute Ticket ID', 'Failure Reason',
      'Instant Payout Reason', 'Instant Payout Authorized By', 'Instant Payout Date',
      'Batch Payout ID', 'Batch Payout Authorized By', 'Batch Payout Date'
    ];

    const csvData = filteredTBRs.map(tbr => {
      const vendor = getVendorDetails(tbr.vendor_id);
      return {
        'TBR ID': tbr.id || '',
        'Trek Name': tbr.trek_name || '',
        'Vendor ID': tbr.vendor_id || '',
        'Vendor Name': tbr.vendor_name || '',
        'Vendor Email': vendor?.email || '',
        'Vendor Contact': vendor?.contact_number || '',
        'Bank Account': vendor?.bank_details?.account_number || '',
        'IFSC Code': vendor?.bank_details?.ifsc_code || '',
        'Status': tbr.booking_status,
        'Vendor Share Amount': tbr.vendor_share_final,
        'TDS Amount': tbr.tds_final,
        'Net Amount': tbr.vendor_share_final - tbr.tds_final,
        'Booking Time': tbr.booking_time,
        'Departure Time': tbr.departure_datetime,
        'Arrival Time': tbr.arrival_datetime,
        'Settlement Ready Date': tbr.settlement_ready_date,
        'Slots': tbr.slots,
        'Base Fare': tbr.base_fare_final,
        'GST': tbr.gst_final,
        'Commission': tbr.commission_final,
        'Platform Fee': tbr.platform_fee_final,
        'Dispute Ticket ID': tbr.dispute_ticket_id || '',
        'Failure Reason': tbr.failure_reason || '',
        'Instant Payout Reason': tbr.instant_payout_reason || '',
        'Instant Payout Authorized By': tbr.instant_payout_authorized_by || '',
        'Instant Payout Date': tbr.instant_payout_date || '',
        'Batch Payout ID': tbr.batch_payout_id || '',
        'Batch Payout Authorized By': tbr.batch_payout_authorized_by || '',
        'Batch Payout Date': tbr.batch_payout_date || ''
      };
    });

    // Convert to CSV format
    const csvContent = [
      headers.join(','),
      ...csvData.map(row => 
        headers.map(header => {
          const value = (row as Record<string, any>)[header];
          // Escape commas and quotes in values
          if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
            return `"${value.replace(/"/g, '""')}"`;
          }
          return value;
        }).join(',')
      )
    ].join('\n');

    // Create and download file
    const filterLabel = statusFilter === 'ALL' ? 'all' : statusFilter.toLowerCase().replace('_', '_');
    const cycleLabel = formatFullTimestamp(selectedCycleStart).split(' ')[0] + '_to_' + formatFullTimestamp(selectedCycleEnd).split(' ')[0];
    const filename = `audit_trail_${filterLabel}_${cycleLabel}_${new Date().toISOString().split('T')[0]}.csv`;
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePreviousWeek = () => {
    setSelectedCycleStart(prev => addWeeks(prev, -1));
  };

  const handleNextWeek = () => {
    setSelectedCycleStart(prev => addWeeks(prev, 1));
  };

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedDate = new Date(e.target.value);
    if (!isNaN(selectedDate.getTime())) {
      setSelectedCycleStart(getStartOfCycle(selectedDate));
    }
  };

  const filteredTBRs = useMemo(() => {
    const start = new Date(selectedCycleStart);
    start.setHours(0, 0, 0, 0);
    const end = new Date(selectedCycleEnd);
    end.setHours(23, 59, 59, 999);

    return tbrs.filter(tbr => {
      const readyDate = new Date(tbr.settlement_ready_date);
      const inWindow = readyDate >= start && readyDate <= end;
      if (!inWindow) return false;
      if (statusFilter !== 'ALL' && tbr.booking_status !== statusFilter) return false;
      return true;
    });
  }, [selectedCycleStart, selectedCycleEnd, statusFilter, tbrs]);

  const getStatusBadge = (status: TBRStatus) => {
    const styles = {
      [TBRStatus.PAID_OUT]: 'bg-emerald-50 text-emerald-600 border-emerald-100',
      [TBRStatus.SETTLEMENT_READY]: 'bg-indigo-50 text-indigo-600 border-indigo-100',
      [TBRStatus.SETTLEMENT_PROCESSING]: 'bg-amber-50 text-amber-600 border-amber-100',
      [TBRStatus.DISPUTED]: 'bg-rose-50 text-rose-600 border-rose-100',
      [TBRStatus.FINANCIALLY_LOCKED]: 'bg-slate-50 text-slate-500 border-slate-100',
      [TBRStatus.SETTLEMENT_FAILED]: 'bg-rose-600 text-white border-rose-700 shadow-sm',
    };
    const labels = {
      [TBRStatus.PAID_OUT]: 'PAID',
      [TBRStatus.SETTLEMENT_READY]: 'READY',
      [TBRStatus.SETTLEMENT_PROCESSING]: 'PROCESSING',
      [TBRStatus.DISPUTED]: 'ISSUE',
      [TBRStatus.FINANCIALLY_LOCKED]: 'LOCK',
      [TBRStatus.SETTLEMENT_FAILED]: 'FAILED',
    };
    return (
      <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider border ${styles[status]}`}>
        {labels[status]}
      </span>
    );
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300 w-full max-w-[1600px] mx-auto pb-12">
      <header className="flex flex-col lg:flex-row items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-slate-900 leading-tight">Weekly Payout Audit Trail</h1>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Itemized Settlement Ledger</p>
        </div>

        {/* Audit Window Navigation Component */}
        <div className="flex items-center space-x-3">
          <div className="bg-white border border-slate-200 rounded-2xl flex items-center shadow-sm overflow-hidden min-w-[380px] relative">
            <button 
              onClick={handlePreviousWeek}
              className="px-5 py-4 hover:bg-slate-50 border-r border-slate-100 text-slate-400 hover:text-indigo-600 transition-colors"
              title="Previous Week"
            >
              <i className="fa-solid fa-chevron-left"></i>
            </button>
            
            <div className="flex-1 text-center px-4 relative group cursor-pointer" onClick={() => dateInputRef.current?.showPicker()}>
              <p className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.15em] mb-0.5 flex items-center justify-center">
                <i className="fa-solid fa-calendar-day mr-2 text-[10px]"></i>
                Audit Window (Maturity)
              </p>
              <p className="text-sm font-bold text-slate-900 leading-none group-hover:text-indigo-600 transition-colors">
                {formatFullTimestamp(selectedCycleStart)} — {formatFullTimestamp(selectedCycleEnd)}
              </p>
              <input 
                ref={dateInputRef}
                type="date" 
                className="absolute inset-0 opacity-0 cursor-pointer pointer-events-none" 
                onChange={handleDateChange}
              />
            </div>

            <button 
              onClick={handleNextWeek}
              className="px-5 py-4 hover:bg-slate-50 border-l border-slate-100 text-slate-400 hover:text-indigo-600 transition-colors"
              title="Next Week"
            >
              <i className="fa-solid fa-chevron-right"></i>
            </button>
          </div>
          
          <button 
            onClick={() => setSelectedCycleStart(getStartOfCycle(now))}
            className="w-12 h-12 bg-white border border-slate-200 rounded-2xl flex items-center justify-center text-slate-400 hover:text-indigo-600 hover:border-indigo-200 transition-all shadow-sm"
            title="Jump to Current Week"
          >
            <i className="fa-solid fa-clock-rotate-left text-sm"></i>
          </button>
        </div>
      </header>

      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex flex-wrap bg-slate-200/50 p-1.5 rounded-2xl w-fit gap-1">
          {['ALL', 'SETTLEMENT_READY', 'SETTLEMENT_PROCESSING', 'FINANCIALLY_LOCKED', 'PAID_OUT', 'DISPUTED', 'SETTLEMENT_FAILED'].map(f => (
            <button 
              key={f} 
              onClick={() => setStatusFilter(f)} 
              className={`px-6 py-2 text-[10px] font-black rounded-xl transition-all uppercase tracking-widest ${statusFilter === f ? 'bg-white text-indigo-700 shadow-md' : 'text-slate-500 hover:text-slate-800'}`}
            >
              {f === 'SETTLEMENT_READY' ? 'READY' : f === 'PAID_OUT' ? 'PAID' : f === 'SETTLEMENT_FAILED' ? 'FAILED' : f === 'SETTLEMENT_PROCESSING' ? 'PROCESSING' : f.replace('_', ' ')}
            </button>
          ))}
        </div>
        
        <button
          onClick={downloadAuditTrailCSV}
          className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-emerald-700 transition-all shadow-sm flex items-center space-x-2"
        >
          <i className="fa-solid fa-download"></i>
          <span>Download CSV</span>
        </button>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left whitespace-nowrap">
            <thead className="bg-slate-50 border-b border-slate-100 sticky top-0 z-10">
              <tr className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                <th className="px-8 py-6">TBR & Vendor Profile</th>
                <th className="px-8 py-6 text-center">Status</th>
                <th className="px-8 py-6">Timeline (Departure → Matures → Arrival)</th>
                <th className="px-8 py-6 text-right font-black text-slate-900">Vendor Share</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredTBRs.length === 0 ? (
                <tr><td colSpan={4} className="px-8 py-32 text-center text-slate-400 font-bold uppercase tracking-[0.2em] italic opacity-30">No activity for the selected audit window</td></tr>
              ) : (
                filteredTBRs.map(tbr => {
                  const vendor = getVendorDetails(tbr.vendor_id);
                  return (
                    <tr key={tbr.id} className="hover:bg-slate-50/50 transition-colors group">
                      <td className="px-8 py-6">
                        <div className="flex items-start space-x-3">
                          <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center font-black text-xs shrink-0">{tbr.vendor_name[0]}</div>
                          <div>
                            <p className="font-black text-slate-900 text-sm leading-tight mb-1">{tbr.trek_name}</p>
                            <p className="text-[9px] text-indigo-600 font-black uppercase tracking-tighter">{tbr.vendor_name} <span className="mx-1 text-slate-300">•</span> {tbr.id}</p>
                            {vendor && (
                              <p className="text-[8px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">{vendor.bank_details.bank_name} ({vendor.bank_details.ifsc_code})</p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-6 text-center">{getStatusBadge(tbr.booking_status)}</td>
                      <td className="px-8 py-6">
                        <div className="space-y-1.5">
                          <p className="text-slate-600 font-bold text-xs leading-none flex items-center">
                            <i className="fa-solid fa-plane-departure mr-2 text-[10px] text-slate-300"></i>
                            Departure: {formatFullTimestamp(tbr.departure_datetime)}
                          </p>
                          <p className="text-[10px] text-indigo-600 font-black uppercase flex items-center tracking-widest">
                            <i className="fa-solid fa-calendar-check mr-2"></i>
                            Matures: {formatFullTimestamp(tbr.settlement_ready_date)}
                          </p>
                          <p className="text-[10px] text-slate-600 font-black uppercase flex items-center tracking-widest">
                            <i className="fa-solid fa-plane-arrival mr-2"></i>
                            Arrival: {formatFullTimestamp(tbr.arrival_datetime)}
                          </p>
                          {tbr.instant_payout_reason && (
                            <div className="mt-3 p-2 bg-amber-50 border border-amber-200 rounded-lg">
                              <p className="text-[9px] font-bold text-amber-700 uppercase tracking-widest mb-1 flex items-center">
                                <i className="fa-solid fa-bolt mr-1"></i>
                                Instant Payout
                              </p>
                              <p className="text-[8px] text-amber-600 font-medium leading-tight mb-1">
                                <span className="font-bold">Reason:</span> {tbr.instant_payout_reason}
                              </p>
                              <p className="text-[8px] text-amber-600 font-medium">
                                <span className="font-bold">By:</span> {tbr.instant_payout_authorized_by} | {formatFullTimestamp(tbr.instant_payout_date || '')}
                              </p>
                            </div>
                          )}
                          {tbr.batch_payout_id && (
                            <div className="mt-3 p-2 bg-blue-50 border border-blue-200 rounded-lg">
                              <p className="text-[9px] font-bold text-blue-700 uppercase tracking-widest mb-1 flex items-center">
                                <i className="fa-solid fa-layer-group mr-1"></i>
                                Batch Payout
                              </p>
                              <p className="text-[8px] text-blue-600 font-medium leading-tight mb-1">
                                <span className="font-bold">Batch ID:</span> {tbr.batch_payout_id}
                              </p>
                              <p className="text-[8px] text-blue-600 font-medium">
                                <span className="font-bold">By:</span> {tbr.batch_payout_authorized_by} | {formatFullTimestamp(tbr.batch_payout_date || '')}
                              </p>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-8 py-6 text-right">
                        <p className="text-lg font-black text-slate-900 tracking-tighter">₹{tbr.vendor_share_final.toLocaleString()}</p>
                        <p className="text-[9px] text-indigo-400 font-black uppercase tracking-widest leading-none mt-1">Vendor Share</p>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-slate-900 text-white p-8 rounded-[2.5rem] shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6 border border-white/5">
        <div className="flex items-center space-x-12">
          <div className="flex flex-col">
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Window Batch Total</span>
            <span className="text-xl font-black text-white">{filteredTBRs.length} Transactions</span>
          </div>
          <div className="h-12 w-px bg-slate-800"></div>
          <div className="flex flex-col">
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Matured Net Volume</span>
            <span className="text-xl font-black text-indigo-400">₹{filteredTBRs.reduce((sum, t) => sum + (t.vendor_share_final - t.tds_final), 0).toLocaleString()}</span>
          </div>
        </div>
        <div className="bg-white/5 px-8 py-4 rounded-2xl border border-white/10 shadow-inner">
          <span className="text-[10px] font-black text-rose-400 uppercase tracking-widest block mb-1 text-right">Tax Pool Retention (2%)</span>
          <span className="text-2xl font-black text-white">₹{filteredTBRs.reduce((sum, t) => sum + t.tds_final, 0).toLocaleString()}</span>
        </div>
      </div>
    </div>
  );
};

export default TBRManagement;