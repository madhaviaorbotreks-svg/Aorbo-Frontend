
import React from 'react';
import { ManualWithdrawalRequest, TBR, TBRStatus, PayoutRecord, PayoutStatus, Vendor } from '../../../Type/PayoutTypes';
import { formatFullTimestamp } from '../../../lib/util/formatters';

interface ManualRequestsProps {
  requests: ManualWithdrawalRequest[];
  setRequests: React.Dispatch<React.SetStateAction<ManualWithdrawalRequest[]>>;
  tbrs: TBR[];
  setTbrs: React.Dispatch<React.SetStateAction<TBR[]>>;
  setPayoutHistory: React.Dispatch<React.SetStateAction<PayoutRecord[]>>;
  vendors: Vendor[];
  reloadData: () => Promise<void>;
}

const ManualRequests: React.FC<ManualRequestsProps> = ({ requests, setRequests, tbrs, setTbrs, setPayoutHistory, vendors, reloadData }) => {
  const pendingRequests = requests.filter(r => r.status === 'PENDING');

  const handleApprove = async (req: ManualWithdrawalRequest) => {
    try {
      // Updated by Krishna - Use correct admin API endpoint
      const response = await fetch(`/api/admin/withdrawals/${req.id}/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });

      const result = await response.json();
      if (result.success) {
        alert("Withdrawal authorized successfully.");
        await reloadData();
      } else {
        alert(`Failed to authorize: ${result.message || result.error}`);
      }
    } catch (error) {
      console.error("Authorize error:", error);
      alert("An error occurred during authorization.");
    }
  };

  const handleDeny = async (requestId: string) => {
    try {
      // Updated by Krishna - Use correct admin API endpoint
      const response = await fetch(`/api/admin/withdrawals/${requestId}/reject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });

      const result = await response.json();
      if (result.success) {
        alert("Request rejected.");
        await reloadData();
      } else {
        alert(`Failed to reject: ${result.message || result.error}`);
      }
    } catch (error) {
      console.error("Reject error:", error);
    }
  };

  const getVendorDetails = (vendorId: string) => vendors.find(v => v.id === vendorId);

  return (
    <div className="space-y-6 animate-in slide-in-from-right duration-300">
      <header>
        <h1 className="text-2xl font-bold text-slate-900">Manual Withdrawals</h1>
        <p className="text-sm text-slate-500 font-medium mt-1">{pendingRequests.length} requests pending review.</p>
      </header>

      {pendingRequests.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-16 text-center">
          <i className="fa-solid fa-circle-check text-slate-100 text-6xl mb-4"></i>
          <p className="text-sm font-semibold text-slate-400">Queue is clear.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {pendingRequests.map((req) => {
            const vendor = getVendorDetails(req.vendor_id);
            return (
              <div key={req.id} className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-lg flex items-center justify-center font-bold text-xl shadow-sm">
                        {req.vendor_name[0]}
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900 leading-none">{req.vendor_name}</h4>
                        <div className="flex flex-col mt-1 space-y-0.5">
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">ID: {req.vendor_id} <span className="mx-1">•</span> REQ: {req.id}</p>
                          {vendor && (
                            <>
                              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tight">{vendor.contact_number}</p>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 bg-amber-50 text-amber-600 text-[9px] font-bold uppercase rounded border border-amber-100">Review Pending</span>
                  </div>

                  <div className="bg-slate-50 p-4 rounded-lg flex items-center justify-between">
                    <div>
                      <p className="text-[9px] font-bold text-slate-400 uppercase mb-0.5">Disbursement Request</p>
                      <p className="text-xl font-bold text-slate-900">₹{req.amount.toLocaleString()}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[9px] font-bold text-slate-400 uppercase mb-0.5">Date</p>
                      <p className="text-xs font-semibold text-slate-600">{formatFullTimestamp(req.requested_at)}</p>
                    </div>
                  </div>

                  {vendor && (
                    <div className="border border-indigo-50 bg-indigo-50/20 p-4 rounded-lg">
                      <p className="text-[9px] font-black text-indigo-400 uppercase mb-2 tracking-widest">Routing Info</p>
                      <div className="grid grid-cols-2 gap-2 text-[10px]">
                        <div>
                          <p className="text-slate-400 font-bold uppercase mb-0.5">Bank</p>
                          <p className="text-slate-900 font-black">{vendor.bank_details.bank_name}</p>
                        </div>
                        <div>
                          <p className="text-slate-400 font-bold uppercase mb-0.5">IFSC</p>
                          <p className="text-indigo-600 font-black">{vendor.bank_details.ifsc_code}</p>
                        </div>
                        <div className="col-span-2 mt-1">
                          <p className="text-slate-400 font-bold uppercase mb-0.5">Account Number</p>
                          <p className="text-slate-900 font-black tracking-widest font-mono">{vendor.bank_details.account_number}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2 mt-6">
                  <button
                    onClick={() => handleApprove(req)}
                    className="py-2.5 bg-indigo-600 text-white rounded-lg font-bold text-[11px] uppercase tracking-wider hover:bg-indigo-700 transition-colors shadow-md active:scale-95"
                  >
                    Authorize Payout
                  </button>
                  <button
                    onClick={() => handleDeny(req.id)}
                    className="py-2.5 bg-white border border-slate-200 text-slate-500 rounded-lg font-bold text-[11px] uppercase tracking-wider hover:bg-slate-50 transition-colors active:scale-95"
                  >
                    Reject
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="bg-slate-50 border border-slate-200 p-6 rounded-xl flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <i className="fa-solid fa-shield-halved text-slate-300 text-2xl"></i>
          <div>
            <p className="text-xs font-bold text-slate-900">Withdrawal Policy</p>
            <p className="text-[11px] text-slate-500 font-medium max-w-sm">Manual payouts are routed directly to the verified beneficiary bank account on file.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ManualRequests;
