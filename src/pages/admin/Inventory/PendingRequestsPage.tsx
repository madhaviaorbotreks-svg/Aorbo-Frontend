
import React from 'react';
import { TBR, CancellationRequestStatus } from '../../../Type/inventoryTypes';

interface PendingRequestsPageProps {
  requests: TBR[];
  onApprove: (id: string) => void;
  onReject: (id: string, reason: string) => void;
  onViewTBR: (id: string) => void;
}

const PendingRequestsPage: React.FC<PendingRequestsPageProps> = ({ requests, onApprove, onReject, onViewTBR }) => {
  const formatDate = (dateStr?: string) => {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleString('en-US', {
      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  };

  const handleReject = (id: string) => {
    const reason = window.prompt("Mandatory: Provide a reason for rejecting this cancellation request.");
    if (reason && reason.trim()) {
      onReject(id, reason.trim());
    } else if (reason !== null) {
      alert("Rejection requires a reason.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight">Pending Cancellation Requests</h2>
          <p className="text-sm text-slate-500 mt-1">Operator-initiated requests requiring immediate administrative decision.</p>
        </div>
        <div className="bg-rose-50 border border-rose-100 px-4 py-2 rounded-lg">
          <span className="text-[10px] font-black uppercase text-rose-400 block tracking-widest">Queue Size</span>
          <span className="text-xl font-black text-rose-600">{requests.length} Requests</span>
        </div>
      </div>

      {requests.length === 0 ? (
        <div className="bg-white border-2 border-dashed border-slate-200 rounded-2xl py-20 text-center">
          <i className="fa-solid fa-check-circle text-emerald-400 text-5xl mb-4"></i>
          <h3 className="text-xl font-bold text-slate-800">No Pending Requests</h3>
          <p className="text-slate-400">All cancellation requests have been processed.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {requests.map(req => (
            <div key={req.id} className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all border-l-4 border-l-rose-500">
              <div className="p-6">
                <div className="flex flex-col lg:flex-row justify-between gap-6">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <button 
                        onClick={() => onViewTBR(req.id)}
                        className="text-indigo-600 font-mono font-bold hover:underline"
                      >
                        #{req.id}
                      </button>
                      <span className="text-lg font-black text-slate-800">{req.trekName}</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-8 mb-6">
                      <div>
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Requested By</span>
                        <span className="text-sm font-bold text-slate-700">{req.cancellationRequestedBy}</span>
                      </div>
                      <div>
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Requested At</span>
                        <span className="text-sm font-bold text-slate-700">{formatDate(req.cancellationRequestedAt)}</span>
                      </div>
                      <div className="col-span-full bg-slate-50 p-3 rounded-lg border border-slate-100">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block mb-1">Reason for Cancellation</span>
                        <p className="text-sm text-slate-700 font-medium italic">"{req.cancellationRequestReason}"</p>
                      </div>
                      <div>
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Policy Applied</span>
                        <span className="text-xs font-black bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded border border-indigo-100">{req.cancellationPolicy}</span>
                      </div>
                      <div>
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Timeline</span>
                        <span className="text-xs font-bold text-slate-600">{formatDate(req.departureTime)} — {formatDate(req.arrivalTime)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col justify-center gap-3 min-w-[180px]">
                    <button 
                      onClick={() => onApprove(req.id)}
                      className="w-full bg-rose-600 text-white py-2.5 rounded-lg font-black uppercase text-xs tracking-widest hover:bg-rose-700 transition-all shadow-lg shadow-rose-600/20 active:scale-95"
                    >
                      Approve Cancel
                    </button>
                    <button 
                      onClick={() => handleReject(req.id)}
                      className="w-full bg-white border border-slate-300 text-slate-700 py-2.5 rounded-lg font-black uppercase text-xs tracking-widest hover:bg-slate-50 transition-all active:scale-95"
                    >
                      Reject Request
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PendingRequestsPage;
