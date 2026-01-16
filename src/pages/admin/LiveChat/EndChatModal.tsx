import React, { useState, useEffect } from 'react';
import { X, Check, Server, Calculator, AlertTriangle, Image as ImageIcon } from 'lucide-react';
import { ISSUE_TYPES } from './constants';
import { Ticket, SenderType } from '../../../Type/LiveChatTypes';

interface EndChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: { type: 'RESOLVED' | 'ESCALATED'; issue: string; reason: string; escalatedTo?: string }) => void;
  ticket: Ticket;
}

const EndChatModal: React.FC<EndChatModalProps> = ({ isOpen, onClose, onSubmit, ticket }) => {
  const [actionType, setActionType] = useState<'RESOLVED' | 'ESCALATED'>('RESOLVED');
  const [selectedIssue, setSelectedIssue] = useState('');
  const [reason, setReason] = useState('');
  const [selectedImages, setSelectedImages] = useState<Set<string>>(new Set());
  const [escalatedDept, setEscalatedDept] = useState<'Technical' | 'Accounts' | ''>('');

  const vendorImages = ticket.messages
    .filter(m => m.sender === SenderType.VENDOR && m.images && m.images.length > 0)
    .flatMap(m => m.images || []);

  const hasVendorImages = vendorImages.length > 0;

  useEffect(() => {
    if (isOpen) {
      setActionType('RESOLVED');
      setSelectedIssue('');
      setReason('');
      setSelectedImages(new Set());
      setEscalatedDept('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const toggleImageSelection = (imgUrl: string) => {
    const newSet = new Set(selectedImages);
    if (newSet.has(imgUrl)) {
      newSet.delete(imgUrl);
    } else {
      newSet.add(imgUrl);
    }
    setSelectedImages(newSet);
  };

  const handleSubmit = () => {
    if (!selectedIssue || !reason) return;
    if (hasVendorImages && selectedImages.size === 0) return;
    if (actionType === 'ESCALATED' && !escalatedDept) return;

    onSubmit({
      type: actionType,
      issue: selectedIssue,
      reason,
      escalatedTo: escalatedDept
    });
  };

  const isSubmitDisabled = 
    !selectedIssue || 
    !reason || 
    (hasVendorImages && selectedImages.size === 0) ||
    (actionType === 'ESCALATED' && !escalatedDept);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-in fade-in duration-150">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md flex flex-col border border-slate-300">
        
        {/* Compact Header */}
        <div className="px-4 py-3 flex justify-between items-center bg-slate-50 border-b border-slate-200 rounded-t-lg">
          <div>
            <h2 className="text-sm font-bold text-slate-800">Close Ticket</h2>
            <div className="text-[10px] text-slate-500 font-mono">ID: {ticket.id}</div>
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
                   <button 
                     onClick={() => setEscalatedDept('Technical')}
                     className={`flex items-center justify-center gap-2 p-2 rounded border text-xs font-medium ${
                       escalatedDept === 'Technical' 
                         ? 'border-blue-500 bg-blue-50 text-blue-700' 
                         : 'border-slate-200 hover:border-blue-300'
                     }`}
                   >
                      <Server size={14} /> Technical
                   </button>
                   <button 
                     onClick={() => setEscalatedDept('Accounts')}
                     className={`flex items-center justify-center gap-2 p-2 rounded border text-xs font-medium ${
                       escalatedDept === 'Accounts' 
                         ? 'border-indigo-500 bg-indigo-50 text-indigo-700' 
                         : 'border-slate-200 hover:border-indigo-300'
                     }`}
                   >
                      <Calculator size={14} /> Accounts
                   </button>
                </div>
             </div>
          )}

          {/* Dropdown */}
          <div>
            <label className="text-xs font-semibold text-slate-600 mb-1 block uppercase">Issue Category</label>
            <select
              value={selectedIssue}
              onChange={(e) => setSelectedIssue(e.target.value)}
              className="w-full border border-slate-300 rounded px-3 py-2 text-xs text-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-200 outline-none bg-white"
            >
              <option value="">Select Category...</option>
              {ISSUE_TYPES.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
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

          {/* Attachments */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-xs font-semibold text-slate-600 uppercase flex items-center gap-1">
                 <ImageIcon size={12} /> Evidence
              </label>
              <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${hasVendorImages ? (selectedImages.size > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700') : 'text-slate-400 bg-slate-100'}`}>
                {hasVendorImages ? (selectedImages.size > 0 ? `${selectedImages.size} Selected` : "Required") : "N/A"}
              </span>
            </div>
            
            {hasVendorImages ? (
              <div className="flex gap-2 overflow-x-auto py-1">
                {vendorImages.map((img, idx) => {
                  const isSelected = selectedImages.has(img);
                  return (
                    <div 
                      key={idx}
                      onClick={() => toggleImageSelection(img)}
                      className={`relative w-16 h-12 flex-shrink-0 rounded border cursor-pointer overflow-hidden ${
                        isSelected ? 'border-blue-600 ring-2 ring-blue-100' : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <img src={img} alt="Evidence" className="w-full h-full object-cover" />
                      {isSelected && (
                         <div className="absolute inset-0 bg-blue-600/20 flex items-center justify-center">
                            <Check size={12} className="text-white drop-shadow-md" />
                         </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-2 bg-slate-50 border border-dashed border-slate-200 rounded text-center text-[10px] text-slate-400">
                 No images in chat.
              </div>
            )}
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