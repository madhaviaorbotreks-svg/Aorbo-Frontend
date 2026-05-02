
import React from 'react';
import { VendorRequest } from '../../../Type/inventoryTypes';

interface DecisionHistoryProps {
  records: any[]; // Changed to any[] to handle both VendorRequest and BatchCancellationRequest
}

const DecisionHistory: React.FC<DecisionHistoryProps> = ({ records }) => {
  return (
    <div className="space-y-3">
      {records.map(record => {
        // Safe access with fallbacks for different data structures
        const tbrId = record.tbrId || record.batch?.tbrId || 'N/A';
        const type = record.type || 'Batch Cancellation';
        const vendorName = record.vendor?.name || record.vendor?.businessName || 'Unknown Vendor';
        const performedByName = record.performedBy?.name || 'Unknown';
        const performedById = record.performedBy?.id || 'N/A';
        const performedAt = record.performedBy?.at || 'Unknown time';
        const actionStatus = record.actionStatus || 'Unknown';
        
        return (
          <div key={record.id} className="bg-white border rounded-xl shadow-sm p-4 flex items-center justify-between hover:bg-gray-50/50 transition border-l-4 overflow-hidden" style={{ borderLeftColor: actionStatus === 'Approved' ? '#10b981' : '#ef4444' }}>
            <div className="flex items-center space-x-6">
              <div className={`h-10 w-10 rounded-full flex items-center justify-center text-white shrink-0 ${actionStatus === 'Approved' ? 'bg-emerald-500' : 'bg-red-500'}`}>
                <i className={`fas ${actionStatus === 'Approved' ? 'fa-check' : 'fa-times'}`}></i>
              </div>
              
              <div>
                <div className="text-sm font-bold text-gray-900">{tbrId} &bull; {type}</div>
                <div className="text-xs text-gray-500 mt-0.5">Processed By: <span className="font-bold text-gray-700">{performedByName} (ID: {performedById})</span></div>
              </div>

              <div className="hidden lg:block border-l pl-6">
                <div className="text-[10px] font-bold text-gray-400 uppercase">Vendor</div>
                <div className="text-xs font-semibold text-gray-700">{vendorName}</div>
              </div>
            </div>

            <div className="text-right">
              <div className="text-[10px] font-bold text-gray-400 uppercase">Decision Time</div>
              <div className="text-xs font-bold text-gray-800">{performedAt}</div>
              <span className={`mt-1 inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase ${actionStatus === 'Approved' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                {actionStatus}
              </span>
            </div>
          </div>
        );
      })}
      {records.length === 0 && (
        <div className="p-12 text-center bg-white border border-dashed rounded-2xl text-gray-400">
          <i className="fas fa-history text-4xl mb-3 text-gray-200"></i>
          <p className="font-medium">No decision records yet.</p>
        </div>
      )}
    </div>
  );
};

export default DecisionHistory;
