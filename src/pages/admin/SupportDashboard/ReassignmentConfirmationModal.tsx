
import React from 'react';
import { XIcon, BoltIcon, UserIcon } from './icons';

interface ReassignmentConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  type: 'manual' | 'auto';
  count: number;
  sourceAgentName: string;
  targetAgentName?: string; // Required for manual
}

const ReassignmentConfirmationModal: React.FC<ReassignmentConfirmationModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  type,
  count,
  sourceAgentName,
  targetAgentName
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-[70] flex justify-center items-center p-4 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-200 transform transition-all scale-100">
        <div className="p-6">
          <div className={`flex items-center justify-center w-14 h-14 mx-auto rounded-full mb-5 ${type === 'auto' ? 'bg-gradient-to-br from-fuchsia-100 to-pink-100' : 'bg-gradient-to-br from-indigo-100 to-blue-100'}`}>
            {type === 'auto' ? (
              <BoltIcon className="w-7 h-7 text-fuchsia-600" />
            ) : (
              <UserIcon className="w-7 h-7 text-indigo-600" />
            )}
          </div>
          
          <h3 className="text-xl font-bold text-center text-slate-900 mb-2">
            Confirm {type === 'auto' ? 'Auto-Assignment' : 'Reassignment'}
          </h3>
          
          <div className="text-sm text-slate-600 text-center mb-6 space-y-3">
            {type === 'manual' ? (
              <p>
                Are you sure you want to move <strong>{count}</strong> ticket{count !== 1 && 's'} from{' '}
                <span className="font-bold text-slate-800">{sourceAgentName}</span> to{' '}
                <span className="font-bold text-indigo-700">{targetAgentName}</span>?
              </p>
            ) : (
              <p>
                Are you sure you want to automatically distribute <strong>{count}</strong> ticket{count !== 1 && 's'} from{' '}
                <span className="font-bold text-slate-800">{sourceAgentName}</span> to the rest of the team?
              </p>
            )}
            
            {type === 'auto' && (
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 text-left">
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Distribution Logic:</p>
                    <ul className="text-xs text-slate-600 list-disc list-inside space-y-1">
                        <li>Prioritizes agents with matching expertise.</li>
                        <li>Balances workload based on active ticket counts.</li>
                    </ul>
                </div>
            )}
          </div>

          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2.5 text-sm font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                onConfirm();
                onClose();
              }}
              className={`flex-1 px-4 py-2.5 text-sm font-bold text-white rounded-lg shadow-md focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all transform active:scale-95 ${
                  type === 'auto' 
                  ? 'bg-gradient-to-r from-fuchsia-600 to-pink-600 hover:from-fuchsia-700 hover:to-pink-700 focus:ring-pink-500' 
                  : 'bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 focus:ring-indigo-500'
              }`}
            >
              Confirm {type === 'manual' ? 'Transfer' : 'Auto-Assign'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReassignmentConfirmationModal;
