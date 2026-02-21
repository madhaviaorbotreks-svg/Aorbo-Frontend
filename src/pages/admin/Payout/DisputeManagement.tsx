
import React from 'react';
import { TBR, TBRStatus, PayoutRecord, PayoutStatus, Vendor } from '../../../Type/PayoutTypes';
import { formatFullTimestamp } from '../../../lib/util/formatters';

interface DisputeManagementProps {
  tbrs: TBR[];
  setTbrs: React.Dispatch<React.SetStateAction<TBR[]>>;
  setPayoutHistory: React.Dispatch<React.SetStateAction<PayoutRecord[]>>;
  vendors: Vendor[];
  reloadData: () => Promise<void>;
}

const DisputeManagement: React.FC<DisputeManagementProps> = ({ tbrs, setTbrs, setPayoutHistory, vendors, reloadData }) => {
  const disputedTBRs = tbrs.filter(t => t.booking_status === TBRStatus.DISPUTED);

  const handleResolve = async (tbr: TBR, winner: 'VENDOR', immediate: boolean = false) => {
    try {
      // Updated by Krishna - Use correct admin API endpoint
      const response = await fetch(`/api/admin/tbrs/${tbr.id}/resolve-dispute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ winner, immediate })
      });

      const result = await response.json();
      
      // Updated by Krishna - Better error handling
      if (response.ok && result.success) {
        alert(result.message);
        await reloadData();
      } else if (response.status === 404) {
        alert(`TBR ${tbr.id} not found in database. This may be test data. Please use real TBR IDs from your database.`);
      } else {
        alert(`Failed to resolve dispute: ${result.message || result.error || 'Unknown error'}`);
      }
    } catch (error) {
      console.error("Dispute resolution error:", error);
      alert("An error occurred while resolving the dispute. Please check the backend connectivity.");
    }
  };

  const downloadDisputeCSV = () => {
    const headers = [
      'TBR ID', 'Trek Name', 'Vendor ID', 'Vendor Name', 'Vendor Email', 'Vendor Contact',
      'Bank Account', 'IFSC Code', 'Dispute Ticket ID', 'Vendor Share Amount',
      'TDS Amount', 'Net Amount', 'Booking Time', 'Departure Time', 'Arrival Time',
      'Settlement Ready Date', 'Slots', 'Base Fare', 'GST', 'Commission', 'Platform Fee'
    ];

    const csvData: Record<string, string | number>[] = disputedTBRs.map(tbr => {
      const vendor = getVendorDetails(tbr.vendor_id);
      return {
        'TBR ID': tbr.id,
        'Trek Name': tbr.trek_name,
        'Vendor ID': tbr.vendor_id,
        'Vendor Name': tbr.vendor_name,
        'Vendor Email': vendor?.email || '',
        'Vendor Contact': vendor?.contact_number || '',
        'Bank Account': vendor?.bank_details.account_number || '',
        'IFSC Code': vendor?.bank_details.ifsc_code || '',
        'Dispute Ticket ID': tbr.dispute_ticket_id || '',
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
        'Platform Fee': tbr.platform_fee_final
      };
    });

    // Convert to CSV format
    const csvContent = [
      headers.join(','),
      ...csvData.map(row =>
        headers.map(header => {
          const value = row[header];
          // Escape commas and quotes in values
          if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
            return `"${value.replace(/"/g, '""')}"`;
          }
          return value;
        }).join(',')
      )
    ].join('\n');

    // Create and download file
    const filename = `dispute_audit_trail_${new Date().toISOString().split('T')[0]}.csv`;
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

  const getVendorDetails = (vendorId: string) => vendors.find(v => v.id === vendorId);

  return (
    <div className="space-y-6 animate-in slide-in-from-left duration-300 max-w-6xl mx-auto">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Support Tickets & Investigations</h1>
          <p className="text-sm text-slate-500 font-medium mt-1">{disputedTBRs.length} unresolved settlement blocks active.</p>
        </div>

        {disputedTBRs.length > 0 && (
          <button
            onClick={downloadDisputeCSV}
            className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-emerald-700 transition-all shadow-sm flex items-center space-x-2"
          >
            <i className="fa-solid fa-download"></i>
            <span>Download CSV</span>
          </button>
        )}
      </header>

      {disputedTBRs.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-lg p-20 text-center shadow-sm">
          <div className="w-16 h-16 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <i className="fa-solid fa-check-double text-2xl"></i>
          </div>
          <p className="text-sm font-bold text-slate-900">Queue Resolved</p>
          <p className="text-xs font-medium text-slate-400 mt-1">No pending support tickets affecting vendor payouts.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {disputedTBRs.map(tbr => {
            const vendor = getVendorDetails(tbr.vendor_id);
            return (
              <div key={tbr.id} className="bg-white border border-slate-200 rounded-lg shadow-sm flex flex-col md:flex-row overflow-hidden">
                <div className="md:w-72 p-6 bg-slate-50 border-b md:border-b-0 md:border-r border-slate-100 flex flex-col justify-between">
                  <div>
                    <p className="text-[10px] font-bold text-rose-500 uppercase tracking-widest mb-4">Investigation Locked</p>
                    <p className="text-2xl font-bold text-slate-900 mb-1 leading-none">₹{tbr.vendor_share_final.toLocaleString()}</p>
                    <div className="mt-2 space-y-0.5">
                      <p className="text-[11px] font-bold text-slate-800 uppercase tracking-tight">{tbr.vendor_name}</p>
                      {vendor && (
                        <>
                          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tight">ID: {vendor.id}</p>
                          <p className="text-[9px] text-slate-500 font-medium tracking-tight">{vendor.contact_number}</p>
                          <p className="text-[9px] text-slate-400 font-medium lowercase tracking-tight truncate">{vendor.email}</p>
                        </>
                      )}
                    </div>

                    <div className="space-y-4 mt-8 pt-6 border-t border-slate-200">
                      <div>
                        <p className="text-[9px] font-bold text-slate-400 uppercase mb-1">Booking Time</p>
                        <p className="text-[10px] font-semibold text-slate-700">{formatFullTimestamp(tbr.booking_time)}</p>
                      </div>
                      <div>
                        <p className="text-[9px] font-bold text-slate-400 uppercase mb-1">Departure</p>
                        <p className="text-[10px] font-semibold text-slate-700">{formatFullTimestamp(tbr.departure_datetime)}</p>
                      </div>
                      <div>
                        <p className="text-[9px] font-bold text-rose-400 uppercase mb-1">Matures</p>
                        <p className="text-[10px] font-bold text-rose-500">{formatFullTimestamp(tbr.settlement_ready_date)}</p>
                      </div>
                      <div>
                        <p className="text-[9px] font-bold text-slate-400 uppercase mb-1">Arrival</p>
                        <p className="text-[10px] font-semibold text-slate-700">{formatFullTimestamp(tbr.arrival_datetime)}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex-1 p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-50">
                      <div className="flex items-center space-x-2">
                        <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span>
                        <p className="text-sm font-bold text-slate-900">Ticket #{tbr.dispute_ticket_id || 'N/A'}</p>
                      </div>
                      <span className="px-2 py-0.5 bg-rose-50 text-rose-600 rounded text-[9px] font-bold uppercase tracking-widest border border-rose-100">Audit Active</span>
                    </div>

                    <div className="p-4 bg-slate-50 rounded-md border border-slate-100 mb-8">
                      <p className="text-[10px] font-bold text-slate-400 uppercase mb-2">Issue Description</p>
                      <p className="text-xs text-slate-600 italic leading-relaxed font-medium">
                        "Manual flag raised for Departure on {formatFullTimestamp(tbr.departure_datetime)}. Awaiting support verification of trek completion standards."
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <div className="flex-1 min-w-[200px] flex flex-col gap-2">
                      <p className="text-[9px] font-bold text-slate-400 uppercase ml-1">Resolution: Vendor Wins</p>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleResolve(tbr, 'VENDOR', true)}
                          className="flex-1 py-2.5 bg-indigo-600 text-white rounded font-bold text-[10px] uppercase hover:bg-indigo-700 transition-colors shadow-sm active:scale-95"
                        >
                          Release & Pay Now
                        </button>
                        <button
                          onClick={() => handleResolve(tbr, 'VENDOR', false)}
                          className="flex-1 py-2.5 bg-slate-800 text-white rounded font-bold text-[10px] uppercase hover:bg-black transition-colors shadow-sm active:scale-95"
                        >
                          Release to Queue
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default DisputeManagement;
