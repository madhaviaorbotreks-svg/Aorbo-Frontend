import React from 'react';

interface BatchCancellationRequest {
  id: number;
  requestId: number;
  batchId: number;
  tbrId: string;
  vendorId: number;
  reason: string;
  status: string;
  adminResponse?: string;
  requestedAt: string;
  batch?: {
    id: number;
    tbrId: string;
    departureDate: string;
    capacity: number;
    bookedSlots: number;
    status: string;
  };
  trek?: {
    id: number;
    title: string;
    mtrId: string;
    durationDays: number;
    durationNights: number;
  };
  vendor?: {
    id: number;
    name: string;
    businessName: string;
    vinId: string;
    email: string;
    phone: string;
  };
}

interface BatchCancellationRequestsProps {
  requests: BatchCancellationRequest[];
  onApprove: (id: string) => void;
  onReject: (id: string, reason: string) => void;
}

const BatchCancellationRequests: React.FC<BatchCancellationRequestsProps> = ({ 
  requests, 
  onApprove, 
  onReject 
}) => {
  const getStatusBadge = (status: string) => {
    const statusMap: Record<string, { bg: string; text: string }> = {
      'pending': { bg: 'bg-yellow-100', text: 'text-yellow-700' },
      'approved': { bg: 'bg-green-100', text: 'text-green-700' },
      'rejected': { bg: 'bg-red-100', text: 'text-red-700' }
    };
    
    const style = statusMap[status] || { bg: 'bg-gray-100', text: 'text-gray-700' };
    return (
      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${style.bg} ${style.text}`}>
        {status}
      </span>
    );
  };

  return (
    <div className="space-y-4">
      {requests.map(req => (
        <div key={req.id} className="bg-white border rounded-2xl shadow-sm overflow-hidden flex flex-col lg:flex-row animate-in fade-in slide-in-from-bottom-2 duration-300">
          {/* Metadata */}
          <div className="bg-gradient-to-br from-red-50 to-orange-50 p-6 lg:w-80 border-b lg:border-b-0 lg:border-r">
            <div className="flex justify-between items-start mb-4">
              <div>
                <div className="text-xs font-bold text-gray-400 uppercase mb-1">Request ID</div>
                <div className="text-lg font-bold text-gray-900">#{req.id}</div>
              </div>
              {getStatusBadge(req.status)}
            </div>
            
            <div className="space-y-3">
              <div>
                <div className="text-[10px] font-bold text-gray-400 uppercase">TBR ID</div>
                <div className="text-sm font-semibold text-gray-900">{req.tbrId || req.batch?.tbrId || 'N/A'}</div>
              </div>
              
              <div>
                <div className="text-[10px] font-bold text-gray-400 uppercase">Vendor</div>
                <div className="text-sm font-semibold text-gray-900">{req.vendor?.name || 'Unknown'}</div>
                <div className="text-xs text-gray-600">{req.vendor?.vinId}</div>
              </div>
              
              <div>
                <div className="text-[10px] font-bold text-gray-400 uppercase">Requested On</div>
                <div className="text-xs font-medium text-gray-700">
                  {new Date(req.requestedAt).toLocaleDateString('en-IN', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </div>
              </div>

              {req.batch && (
                <div>
                  <div className="text-[10px] font-bold text-gray-400 uppercase">Departure Date</div>
                  <div className="text-xs font-medium text-gray-700">
                    {new Date(req.batch.departureDate).toLocaleDateString('en-IN', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric'
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Details */}
          <div className="flex-1 p-6 space-y-4">
            {req.trek && (
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-1">{req.trek.title}</h3>
                <div className="flex gap-2 text-xs text-gray-500">
                  <span className="px-2 py-0.5 bg-gray-100 rounded">{req.trek.mtrId}</span>
                  <span className="px-2 py-0.5 bg-gray-100 rounded">
                    {req.trek.durationDays}D/{req.trek.durationNights}N
                  </span>
                </div>
              </div>
            )}

            {req.batch && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-[10px] font-bold text-gray-400 uppercase mb-1">Capacity</div>
                  <div className="text-sm text-gray-700">{req.batch.capacity} slots</div>
                </div>
                <div>
                  <div className="text-[10px] font-bold text-gray-400 uppercase mb-1">Booked</div>
                  <div className="text-sm text-gray-700">{req.batch.bookedSlots} slots</div>
                </div>
              </div>
            )}

            <div className="mt-4 p-4 bg-red-50/50 rounded-xl border border-red-100">
              <h4 className="text-xs font-bold text-red-700 uppercase mb-2 flex items-center">
                <i className="fas fa-exclamation-triangle mr-2"></i> Cancellation Reason
              </h4>
              <p className="text-sm text-gray-700 leading-relaxed italic">"{req.reason}"</p>
            </div>

            {req.adminResponse && (
              <div className="mt-2 p-3 bg-gray-50 border border-gray-100 rounded-xl">
                <div className="text-[10px] font-bold text-gray-600 uppercase mb-1">Admin Response</div>
                <p className="text-sm text-gray-700 italic">"{req.adminResponse}"</p>
              </div>
            )}
          </div>

          {/* Actions */}
          {req.status === 'pending' && (
            <div className="p-6 lg:w-48 bg-gray-50 flex flex-col justify-center space-y-3 border-t lg:border-t-0 lg:border-l">
              <button 
                onClick={() => onApprove(req.id.toString())}
                className="w-full py-2.5 bg-green-600 text-white rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-green-700 transition shadow-lg shadow-green-100 flex items-center justify-center gap-2"
              >
                <i className="fas fa-check-circle"></i>
                Approve
              </button>
              <button 
                onClick={() => {
                  const response = prompt('Enter rejection reason:');
                  if (response) onReject(req.id.toString(), response);
                }}
                className="w-full py-2.5 bg-white text-red-600 border border-red-200 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-red-50 transition flex items-center justify-center gap-2"
              >
                <i className="fas fa-times-circle"></i>
                Reject
              </button>
            </div>
          )}
        </div>
      ))}
      
      {requests.length === 0 && (
        <div className="p-12 text-center bg-white border border-dashed rounded-2xl text-gray-400">
          <i className="fas fa-check-circle text-4xl mb-3 text-emerald-200"></i>
          <p className="font-medium text-lg">No pending cancellation requests!</p>
          <p className="text-sm">All batch cancellation requests have been processed.</p>
        </div>
      )}
    </div>
  );
};

export default BatchCancellationRequests;
