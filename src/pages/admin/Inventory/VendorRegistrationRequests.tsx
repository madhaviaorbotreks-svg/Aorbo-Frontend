import React from 'react';

interface VendorRegistration {
  id: number;
  vendorId: number;
  vin_id: string;
  user: {
    id: number;
    name: string;
    email: string;
    phone: string;
    status: string;
  };
  businessName: string;
  businessType: string;
  businessEntity: string;
  businessAddress: string;
  gstin: string;
  kycStatus: string;
  kycStep: number;
  applicationStatus: string;
  statusReason?: string;
  remark?: string;
  status: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  submittedAt: string;
  updatedAt: string;
}

interface VendorRegistrationRequestsProps {
  requests: VendorRegistration[];
  onApprove: (id: string) => void;
  onReject: (id: string, reason: string) => void;
}

const VendorRegistrationRequests: React.FC<VendorRegistrationRequestsProps> = ({ 
  requests, 
  onApprove, 
  onReject 
}) => {
  const getStatusBadge = (status: string) => {
    const statusMap: Record<string, { bg: string; text: string }> = {
      'NEW': { bg: 'bg-blue-100', text: 'text-blue-700' },
      'REVERIFICATION_PENDING': { bg: 'bg-yellow-100', text: 'text-yellow-700' },
      'REVERIFICATION_UPDATED': { bg: 'bg-purple-100', text: 'text-purple-700' },
      'APPROVED': { bg: 'bg-green-100', text: 'text-green-700' },
      'REJECTED': { bg: 'bg-red-100', text: 'text-red-700' }
    };
    
    const style = statusMap[status] || { bg: 'bg-gray-100', text: 'text-gray-700' };
    return (
      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${style.bg} ${style.text}`}>
        {status}
      </span>
    );
  };

  const getKycBadge = (kycStatus: string) => {
    const statusMap: Record<string, { bg: string; text: string }> = {
      'pending': { bg: 'bg-gray-100', text: 'text-gray-600' },
      'in_progress': { bg: 'bg-blue-100', text: 'text-blue-600' },
      'completed': { bg: 'bg-green-100', text: 'text-green-600' },
      'rejected': { bg: 'bg-red-100', text: 'text-red-600' }
    };
    
    const style = statusMap[kycStatus] || { bg: 'bg-gray-100', text: 'text-gray-600' };
    return (
      <span className={`px-2 py-1 rounded text-xs font-medium ${style.bg} ${style.text}`}>
        KYC: {kycStatus}
      </span>
    );
  };

  return (
    <div className="space-y-4">
      {requests.map(req => (
        <div key={req.id} className="bg-white border rounded-2xl shadow-sm overflow-hidden flex flex-col lg:flex-row animate-in fade-in slide-in-from-bottom-2 duration-300">
          {/* Vendor Info */}
          <div className="bg-gradient-to-br from-indigo-50 to-purple-50 p-6 lg:w-80 border-b lg:border-b-0 lg:border-r">
            <div className="flex justify-between items-start mb-4">
              <div>
                <div className="text-xs font-bold text-gray-400 uppercase mb-1">VIN ID</div>
                <div className="text-lg font-bold text-gray-900">{req.vin_id || 'Pending'}</div>
              </div>
              {getStatusBadge(req.applicationStatus)}
            </div>
            
            <div className="space-y-3">
              <div>
                <div className="text-[10px] font-bold text-gray-400 uppercase">Contact Person</div>
                <div className="text-sm font-semibold text-gray-900">{req.user.name}</div>
                <div className="text-xs text-gray-600">{req.user.email}</div>
                <div className="text-xs text-gray-600">{req.user.phone}</div>
              </div>
              
              <div>
                <div className="text-[10px] font-bold text-gray-400 uppercase">Submitted On</div>
                <div className="text-xs font-medium text-gray-700">
                  {new Date(req.submittedAt).toLocaleDateString('en-IN', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </div>
              </div>

              <div className="pt-2">
                {getKycBadge(req.kycStatus)}
              </div>
            </div>
          </div>

          {/* Business Details */}
          <div className="flex-1 p-6 space-y-4">
            <div>
              <h3 className="text-lg font-bold text-gray-900 mb-1">{req.businessName}</h3>
              <div className="flex gap-2 text-xs text-gray-500">
                <span className="px-2 py-0.5 bg-gray-100 rounded">{req.businessType}</span>
                <span className="px-2 py-0.5 bg-gray-100 rounded">{req.businessEntity}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="text-[10px] font-bold text-gray-400 uppercase mb-1">Business Address</div>
                <div className="text-sm text-gray-700">{req.businessAddress}</div>
              </div>
              
              <div>
                <div className="text-[10px] font-bold text-gray-400 uppercase mb-1">Location</div>
                <div className="text-sm text-gray-700">
                  {req.city}, {req.state} - {req.pincode}
                </div>
              </div>

              {req.gstin && (
                <div>
                  <div className="text-[10px] font-bold text-gray-400 uppercase mb-1">GSTIN</div>
                  <div className="text-sm font-mono text-gray-700">{req.gstin}</div>
                </div>
              )}

              <div>
                <div className="text-[10px] font-bold text-gray-400 uppercase mb-1">KYC Progress</div>
                <div className="text-sm text-gray-700">Step {req.kycStep} of 5</div>
                <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                  <div 
                    className="bg-indigo-600 h-2 rounded-full transition-all duration-300" 
                    style={{ width: `${(req.kycStep / 5) * 100}%` }}
                  ></div>
                </div>
              </div>
            </div>

            {req.statusReason && (
              <div className="mt-4 p-3 bg-red-50 border border-red-100 rounded-xl">
                <div className="text-[10px] font-bold text-red-600 uppercase mb-1">Previous Rejection Reason</div>
                <p className="text-sm text-red-700 italic">"{req.statusReason}"</p>
              </div>
            )}

            {req.remark && (
              <div className="mt-2 p-3 bg-gray-50 border border-gray-100 rounded-xl">
                <div className="text-[10px] font-bold text-gray-600 uppercase mb-1">Admin Remark</div>
                <p className="text-sm text-gray-700 italic">"{req.remark}"</p>
              </div>
            )}
          </div>

          {/* Actions */}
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
                const reason = prompt('Enter rejection reason:');
                if (reason) onReject(req.id.toString(), reason);
              }}
              className="w-full py-2.5 bg-white text-red-600 border border-red-200 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-red-50 transition flex items-center justify-center gap-2"
            >
              <i className="fas fa-times-circle"></i>
              Reject
            </button>
          </div>
        </div>
      ))}
      
      {requests.length === 0 && (
        <div className="p-12 text-center bg-white border border-dashed rounded-2xl text-gray-400">
          <i className="fas fa-check-circle text-4xl mb-3 text-emerald-200"></i>
          <p className="font-medium text-lg">No pending vendor registrations!</p>
          <p className="text-sm">All vendor registration requests have been processed.</p>
        </div>
      )}
    </div>
  );
};

export default VendorRegistrationRequests;
