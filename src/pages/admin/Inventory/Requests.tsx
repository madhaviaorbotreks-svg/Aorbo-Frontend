
import React, { useState } from 'react';
import { VendorRequest } from '../../../Type/inventoryTypes';
import PendingRequests from './PendingRequests';
import DecisionHistory from './DecisionHistory';

interface RequestsProps {
  pendingRequests: VendorRequest[];
  decisionHistory: VendorRequest[];
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
}

const Requests: React.FC<RequestsProps> = ({ 
  pendingRequests, 
  decisionHistory, 
  onApprove, 
  onReject 
}) => {
  const [subTab, setSubTab] = useState<'pending' | 'history'>('pending');

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border p-1 flex w-fit">
        <button
          onClick={() => setSubTab('pending')}
          className={`px-6 py-2 text-sm font-bold uppercase tracking-wider rounded-lg transition ${
            subTab === 'pending' 
              ? 'bg-indigo-600 text-white shadow-md' 
              : 'text-gray-400 hover:text-gray-600'
          }`}
        >
          Pending ({pendingRequests.length})
        </button>
        <button
          onClick={() => setSubTab('history')}
          className={`px-6 py-2 text-sm font-bold uppercase tracking-wider rounded-lg transition ${
            subTab === 'history' 
              ? 'bg-indigo-600 text-white shadow-md' 
              : 'text-gray-400 hover:text-gray-600'
          }`}
        >
          History ({decisionHistory.length})
        </button>
      </div>

      {subTab === 'pending' ? (
        <PendingRequests 
          requests={pendingRequests} 
          onApprove={onApprove} 
          onReject={onReject} 
        />
      ) : (
        <DecisionHistory records={decisionHistory} />
      )}
    </div>
  );
};

export default Requests;
