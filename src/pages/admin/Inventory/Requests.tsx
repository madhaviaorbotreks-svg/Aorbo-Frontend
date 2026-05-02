
import React, { useState } from 'react';
import { VendorRequest } from '../../../Type/inventoryTypes';
import BatchCancellationRequests from './BatchCancellationRequests';
import DecisionHistory from './DecisionHistory';

interface RequestsProps {
  pendingRequests: any[]; // Batch cancellation requests
  decisionHistory: any[]; // Changed to any[] to handle both VendorRequest and BatchCancellationRequest
  onApprove: (id: string) => void;
  onReject: (id: string, reason: string) => void;
}

const Requests: React.FC<RequestsProps> = ({ 
  pendingRequests, 
  decisionHistory, 
  onApprove, 
  onReject 
}) => {
  const [subTab, setSubTab] = useState<'pending' | 'history'>('pending');

  return (
    <div className="space-y-10">
      <div className="bg-white rounded-2xl shadow-sm border p-1.5 flex w-fit mx-auto lg:mx-0">
        <button
          onClick={() => setSubTab('pending')}
          className={`px-8 py-3 text-[11px] font-black uppercase tracking-widest rounded-xl transition-all duration-300 flex items-center ${
            subTab === 'pending' 
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' 
              : 'text-gray-400 hover:text-gray-600 hover:bg-gray-50'
          }`}
        >
          <i className={`fas fa-ban mr-2 ${subTab === 'pending' ? 'animate-pulse' : ''}`}></i>
          Cancellation Requests ({pendingRequests.length})
        </button>
        <button
          onClick={() => setSubTab('history')}
          className={`px-8 py-3 text-[11px] font-black uppercase tracking-widest rounded-xl transition-all duration-300 flex items-center ${
            subTab === 'history' 
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' 
              : 'text-gray-400 hover:text-gray-600 hover:bg-gray-50'
          }`}
        >
          <i className="fas fa-clipboard-check mr-2"></i>
          Processed ({decisionHistory.length})
        </button>
      </div>

      <div className="transition-opacity duration-300">
        {subTab === 'pending' ? (
          <BatchCancellationRequests 
            requests={pendingRequests} 
            onApprove={onApprove} 
            onReject={onReject} 
          />
        ) : (
          <DecisionHistory records={decisionHistory} />
        )}
      </div>
    </div>
  );
};

export default Requests;
