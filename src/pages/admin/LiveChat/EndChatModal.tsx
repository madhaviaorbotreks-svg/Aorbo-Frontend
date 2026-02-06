import React, { useState, useEffect } from 'react';
import { X, Server, Calculator } from 'lucide-react';
import { ISSUE_TYPES } from './constants';

interface EndChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: { type: 'RESOLVED' | 'ESCALATED'; issue: string; reason: string; escalatedTo?: string }) => void;
  ticket: any;
}

const EndChatModal: React.FC<EndChatModalProps> = ({ isOpen, onClose, onSubmit, ticket }) => {
  console.log(ticket?.issue_category);
  
  const [actionType, setActionType] = useState<'RESOLVED' | 'ESCALATED'>('RESOLVED');
  const [selectedIssue, setSelectedIssue] = useState('');
  const [reason, setReason] = useState('');
  const [escalatedDept, setEscalatedDept] = useState<'Technical' | 'Accounts' | ''>('');

  useEffect(() => {
    if (isOpen) {
      setActionType('RESOLVED');
      setSelectedIssue(ticket?.issue_category || '');
      setReason('');
      const defaultDept = ticket?.issue_type === "accounts_issue" ? "Accounts" : "Technical";
      setEscalatedDept(defaultDept);
    }
  }, [isOpen, ticket]);

  if (!isOpen) return null;

  const handleSubmit = () => {
    if (!selectedIssue || !reason) return;
    if (actionType === 'ESCALATED' && !escalatedDept) return;

    onSubmit({
      type: actionType,
      issue: ticket?.issue_category,
      reason,
      escalatedTo: actionType === 'ESCALATED' ? escalatedDept : undefined
    });
  };

  const isSubmitDisabled = 
    !selectedIssue || 
    !reason || 
    (actionType === 'ESCALATED' && !escalatedDept);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-in fade-in duration-150">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md flex flex-col border border-slate-300">
        
        {/* Compact Header */}
        <div className="px-4 py-3 flex justify-between items-center bg-slate-50 border-b border-slate-200 rounded-t-lg">
          <div>
            <h2 className="text-sm font-bold text-slate-800">Close Ticket</h2>
            <div className="text-[10px] text-slate-500 font-mono">ID: {ticket.ticket_id}</div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700">
            <X size={18} />
          </button>
        </div>

        {/* Dense Content */}
        <div className="px-5 py-4 overflow-y-auto max-h-[70vh] space-y-4">
          
          {/* Action Type */}
          <div>
             <label className="text-xs font-semibold text-slate-600 mb-2 block uppercase">Resolution Type</label>
             <div className="flex gap-2">
               <button
                 onClick={() => setActionType('RESOLVED')}
                 className={`flex-1 py-1.5 px-3 rounded border text-xs font-bold transition-all ${
                   actionType === 'RESOLVED' 
                     ? 'bg-slate-800 text-white border-slate-800' 
                     : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'
                 }`}
               >
                 Resolve
               </button>
               <button
                 onClick={() => setActionType('ESCALATED')}
                 className={`flex-1 py-1.5 px-3 rounded border text-xs font-bold transition-all ${
                   actionType === 'ESCALATED' 
                     ? 'bg-amber-100 text-amber-700 border-amber-300' 
                     : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'
                 }`}
               >
                 Escalate
               </button>
             </div>
          </div>

          {/* Conditional Escalation */}
          {actionType === 'ESCALATED' && (
             <div className="animate-in fade-in slide-in-from-top-1 duration-200">
                <label className="text-xs font-semibold text-slate-600 mb-2 block uppercase">Department</label>
                <div className="grid grid-cols-2 gap-2">
                   {/* Read-only Technical button - no onClick handler */}
                   <div className={`flex items-center justify-center gap-2 p-2 rounded border text-xs font-medium ${
                     escalatedDept === 'Technical' 
                       ? 'border-blue-500 bg-blue-50 text-blue-700 cursor-default' 
                       : 'border-slate-200 bg-slate-100 text-slate-400 cursor-default'
                   }`}>
                      <Server size={14} /> Technical
                   </div>
                   {/* Read-only Accounts button - no onClick handler */}
                   <div className={`flex items-center justify-center gap-2 p-2 rounded border text-xs font-medium ${
                     escalatedDept === 'Accounts' 
                       ? 'border-indigo-500 bg-indigo-50 text-indigo-700 cursor-default' 
                       : 'border-slate-200 bg-slate-100 text-slate-400 cursor-default'
                   }`}>
                      <Calculator size={14} /> Accounts
                   </div>
                </div>
                {/* Display which department is selected */}
                <div className="mt-2 text-xs text-slate-500 italic">
                  Auto-selected based on ticket type: {escalatedDept}
                </div>
             </div>
          )}

          {/* Dropdown */}
          <div>
            <label className="text-xs font-semibold text-slate-600 mb-1 block uppercase">Issue Category</label>
            <div className="px-3 py-2 bg-slate-100 border rounded text-xs font-medium">{ticket?.issue_category}</div>
            {/* <select value={ticket?.issue_category || selectedIssue} disabled className="w-full border border-slate-200 bg-slate-100 rounded px-3 py-2 text-xs text-slate-600 cursor-not-allowed"
            >
              <option value="">{ticket?.issue_category || "No category"}</option>
              {ISSUE_TYPES.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select> */}
          </div>

          {/* Textarea */}
          <div>
            <label className="text-xs font-semibold text-slate-600 mb-1 block uppercase">Remarks</label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={2}
              className="w-full border border-slate-300 rounded px-3 py-2 text-xs text-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-200 outline-none resize-none placeholder:text-slate-400"
              placeholder="Brief summary of resolution..."
            ></textarea>
          </div>
        </div>

        {/* Compact Footer */}
        <div className="px-5 py-3 border-t border-slate-200 bg-slate-50 rounded-b-lg flex justify-end gap-3">
           <button onClick={onClose} className="px-4 py-1.5 text-xs font-bold text-slate-500 hover:text-slate-700 hover:bg-slate-200 rounded transition-colors">
              Cancel
           </button>
           <button
             onClick={handleSubmit}
             disabled={isSubmitDisabled}
             className={`px-4 py-1.5 rounded text-xs font-bold text-white shadow-sm transition-all ${
               isSubmitDisabled 
                ? 'bg-slate-300 cursor-not-allowed' 
                : 'bg-slate-900 hover:bg-slate-800'
             }`}
           >
             Confirm
           </button>
        </div>
      </div>
    </div>
  );
};

export default EndChatModal;