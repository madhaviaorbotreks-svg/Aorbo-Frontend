import React, { useState } from 'react';
import { X } from 'lucide-react';

interface RejectReasonModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => void;
  vendorName?: string;
  vendorId?: string;
  // BUGFIX [AV-17]: Replaced fake constructed email with real vendor email prop.
  vendorEmail?: string;
  trekTitle?: string;
}

export const RejectReasonModal: React.FC<RejectReasonModalProps> = ({ 
  isOpen, 
  onClose, 
  onConfirm,
  vendorName = 'Vendor',
  vendorId,
  // BUGFIX [AV-17]: Replaced fake constructed email with real vendor email prop.
  vendorEmail,
  trekTitle = 'Trek Listing'
}) => {
  const [reason, setReason] = useState('');
  
  if (!isOpen) return null;

  const quickReasons = [
    "Incomplete itinerary details",
    "Pricing mismatch with market rates",
    "Vendor documentation missing",
    "Safety standards not met",
    "Dates conflict with existing batches",
    "Unclear cancellation policy"
  ];

  const handleTagClick = (tag: string) => {
    // If the reason box is empty, just set the tag. 
    // If it has text, append the tag on a new line.
    setReason(prev => prev ? `${prev}\n${tag}` : tag);
  };

  // BUGFIX [AV-17]: Replaced fake constructed email with real vendor email prop.
  // Previously: `${vendorName.toLowerCase().replace(/\s+/g, '.')}@vendor.example.com`
  const displayEmail = vendorEmail || '(email not available)';

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose}></div>
      
      {/* Modal Container */}
      <div className="relative bg-white rounded-xl w-full max-w-2xl shadow-2xl overflow-hidden transform transition-all animate-in fade-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
        
        {/* Header - Red Background */}
        <div className="bg-rose-600 p-5 flex items-start justify-between shrink-0">
          <div>
            <h3 className="text-lg font-bold text-white">Reject Trek Listing</h3>
            <p className="text-rose-100 text-sm mt-1">A rejection email will be sent to the vendor.</p>
          </div>
          <button onClick={onClose} className="text-white/80 hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-6 overflow-y-auto">
          
          {/* Section 1: Select Reason */}
          <div className="mb-6">
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">1. Select Reason</h4>
            <div className="flex flex-wrap gap-2">
              {quickReasons.map(tag => (
                <button
                  key={tag}
                  onClick={() => handleTagClick(tag)}
                  className="text-xs font-medium px-3 py-2 rounded-md border border-slate-200 bg-white text-slate-700 hover:border-rose-300 hover:text-rose-600 hover:bg-rose-50 transition-all shadow-sm"
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          {/* Section 2: Reason Details */}
          <div className="mb-8">
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">2. Reason Details</h4>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Type the specific rejection reason here..."
              className="w-full h-32 p-4 border border-rose-200 rounded-xl focus:ring-2 focus:ring-rose-500 focus:border-rose-500 text-sm resize-none shadow-sm placeholder:text-slate-400 bg-white"
            ></textarea>
          </div>

          {/* Email Preview Section */}
          <div className="bg-slate-50 rounded-lg border border-slate-200 overflow-hidden">
             <div className="flex items-center justify-between px-4 py-2 bg-slate-100 border-b border-slate-200">
                <span className="text-xs font-bold text-slate-500 uppercase">Email Preview</span>
                <span className="text-[10px] font-mono bg-white border border-slate-200 px-2 py-0.5 rounded text-slate-500">Read Only</span>
             </div>
             
             <div className="p-5 text-sm text-slate-800 font-sans">
                {/* Email Metadata */}
                <div className="grid grid-cols-[auto,1fr] gap-x-3 gap-y-1 mb-6 text-xs font-mono text-slate-600">
                    <span className="text-right text-slate-400">From:</span>
                    <span>approvals@trekadmin.com</span>
                    
                    <span className="text-right text-slate-400">To:</span>
                    <span>{vendorName} {vendorId && <span className="text-slate-400">({vendorId})</span>} &lt;{displayEmail}&gt;</span>
                    
                    <span className="text-right text-slate-400">Subject:</span>
                    <span className="text-slate-900 font-bold">Action Required: Trek Listing Rejection - {trekTitle}</span>
                </div>

                {/* Email Body */}
                <div className="space-y-4 leading-relaxed">
                    <p>Dear {vendorName},</p>
                    <p>Thank you for submitting your trek listing for <span className="font-semibold">"{trekTitle}"</span>.</p>
                    <p>Unfortunately, we cannot approve it at this time due to the following reason:</p>
                    
                    {/* Reason Highlight Box */}
                    <div className="bg-rose-50 border-l-4 border-rose-400 p-3 my-2 text-rose-800 italic rounded-r">
                        {reason ? reason.split('\n').map((line, i) => (
                            <React.Fragment key={i}>{line}<br/></React.Fragment>
                        )) : (
                            <span className="text-rose-300">[Please enter a reason above]</span>
                        )}
                    </div>

                    <p>Please review our guidelines, update your listing accordingly, and resubmit for approval.</p>
                    
                    <div>
                        <p>Best regards,</p>
                        <p className="font-bold">TrekAdmin Verification Team</p>
                    </div>
                </div>
             </div>
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 flex justify-end space-x-3 bg-white shrink-0">
          <button 
            onClick={onClose} 
            className="px-5 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-100 border border-slate-300 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button 
            onClick={() => onConfirm(reason)}
            disabled={!reason}
            className="px-5 py-2.5 text-sm font-bold text-white bg-rose-500 hover:bg-rose-600 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-rose-200 transition-all flex items-center"
          >
            <span className="mr-1">✓</span> Confirm Rejection
          </button>
        </div>
      </div>
    </div>
  );
};