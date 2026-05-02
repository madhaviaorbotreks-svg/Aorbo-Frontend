import React, { useState } from 'react';
import { ApplicationStatus, Operator, ActionType, BusinessEntity } from '../../../../types';
import { X, FileText, CreditCard, User, Building2, AlertCircle, History, ExternalLink, ArrowRightLeft, CheckCircle2, Eye } from 'lucide-react';
import Avatar from './Avatar';
import { ImageViewerModal } from '../../../components/ImageViewerModal';

interface OperatorDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  operator: Operator | null;
  onAction: (action: ActionType, operator: Operator) => void;
}

const OperatorDetailModal: React.FC<OperatorDetailModalProps> = ({
  isOpen,
  onClose,
  operator,
  onAction
}) => {
  const [imageViewer, setImageViewer] = useState<{ isOpen: boolean; url: string | null; title: string }>({
    isOpen: false,
    url: null,
    title: ''
  });

  if (!isOpen || !operator) return null;

  const extractReason = (html?: string | null) => {
    if (!html) return "";
    if (!html.includes("<")) return html.trim();
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, "text/html");
    const div = doc.querySelector("div");
    return div?.textContent?.trim() || html.trim();
  };
  const reason = extractReason(operator?.status_reason);
  // Show changes for both Reverification Updates AND KYC Update Requests
  const hasChanges = (operator.status === ApplicationStatus.REVERIFICATION_UPDATED || operator.status === ApplicationStatus.KYC_UPDATE_PENDING) && operator.fieldChanges;

  // Helper to check if a specific field has changed
  const getFieldChange = (fieldName: string) => {
    if (hasChanges && operator.fieldChanges && operator.fieldChanges[fieldName]) {
      return operator.fieldChanges[fieldName];
    }
    return null;
  };

  const ChangedBadge = () => (
    <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-blue-600 text-white ml-2 shadow-sm">
      CHANGED
    </span>
  );

  // CHANGED: No strikethrough, clear comparison box
  const PreviousValueDisplay = ({ oldValue }: { oldValue: string }) => (
    <div className="mt-3 text-xs flex flex-col w-full animate-in fade-in bg-red-50 border border-red-100 rounded-lg p-2.5">
      <div className="flex items-center text-red-800 font-bold mb-1">
        <History className="w-3.5 h-3.5 mr-1.5" />
        PREVIOUS DATA
      </div>
      <div className="text-red-600 font-medium break-all">
        {oldValue}
      </div>
    </div>
  );

  // Document Logic
  const getRequiredEntityDocs = (entity: BusinessEntity): string[] => {
    switch (entity) {
      case BusinessEntity.SOLE_PROPRIETORSHIP:
        return ["Shop & Est. License"];
      case BusinessEntity.PARTNERSHIP:
        return ["Shop License"];
      case BusinessEntity.PRIVATE_LIMITED:
      case BusinessEntity.LLP:
        return ["Cert. of Incorporation", "Board Resolution"];
      default:
        return ["Labour License"];
    }
  };

  const entityDocs = getRequiredEntityDocs(operator.businessEntity);

  const renderDocumentCard = (title: string, isMandatory: boolean) => {
    const doc = operator.documents.find(d => d.name.toLowerCase().includes(title.toLowerCase()));
    const isUploaded = doc?.isUploaded && doc?.url;
    const isChanged = doc?.status === 'changed';
    
    return (
      <div className={`flex flex-col bg-white border rounded-xl overflow-hidden shadow-sm transition-all duration-300 group
        ${isChanged ? 'border-blue-500 ring-2 ring-blue-100 col-span-2 md:col-span-2' : 'border-gray-200 hover:shadow-md'}`}>
        
        {/* Header */}
        <div className={`px-4 py-3 border-b flex justify-between items-center ${isChanged ? 'bg-blue-50 border-blue-200' : 'bg-gray-50 border-gray-100'}`}>
          <div className="flex items-center">
            <span className="font-bold text-gray-700 text-sm truncate max-w-[150px]" title={title}>{title}</span>
            {isChanged && <span className="ml-2 text-[10px] bg-blue-600 text-white px-2 py-0.5 rounded-full font-bold shadow-sm">NEW UPLOAD</span>}
          </div>
          <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${isMandatory ? 'bg-red-50 text-red-600 border border-red-100' : 'bg-gray-100 text-gray-600 border border-gray-200'}`}>
            {isMandatory ? 'Mandatory' : 'Optional'}
          </span>
        </div>

        {/* Content Area - Split if changed */}
        <div className={`flex ${isChanged ? 'flex-row h-[220px]' : 'flex-col h-[180px]'}`}>
          
          {/* Main/New Document */}
          <div className={`relative flex-1 bg-gray-100 flex items-center justify-center overflow-hidden ${isChanged ? 'border-r border-gray-200' : ''}`}>
             {isUploaded ? (
              <>
                <img src={doc.url || ''} alt={title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[1px] space-x-2">
                  <button
                    onClick={() => setImageViewer({ isOpen: true, url: doc.url || null, title })}
                    className="bg-white text-gray-900 text-xs px-4 py-2 rounded-full font-bold shadow-lg flex items-center hover:bg-gray-50 transform translate-y-2 group-hover:translate-y-0 transition-all"
                  >
                    <Eye className="w-3 h-3 mr-2" />
                    View Full
                  </button>
                  <a href={doc.url} target="_blank" rel="noreferrer" className="bg-indigo-600 text-white text-xs px-4 py-2 rounded-full font-bold shadow-lg flex items-center hover:bg-indigo-700 transform translate-y-2 group-hover:translate-y-0 transition-all">
                    <ExternalLink className="w-3 h-3 mr-2" />
                    Open
                  </a>
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center text-gray-400 p-4 text-center">
                <FileText className="w-8 h-8 mb-2 opacity-30" />
                <span className="text-xs font-medium italic">Not Uploaded</span>
              </div>
            )}
            {isChanged && <div className="absolute top-2 left-2 bg-green-500 text-white px-2 py-1 text-[10px] font-bold rounded shadow-sm">NEW VERSION</div>}
          </div>

          {/* Old Document (Only if changed) */}
          {isChanged && doc.oldUrl && (
             <div className="relative flex-1 bg-red-50 flex items-center justify-center overflow-hidden border-l-4 border-red-100 group/old">
                <img src={doc.oldUrl} alt="Old Version" className="w-full h-full object-cover opacity-80 grayscale hover:grayscale-0 transition-all duration-300" />
                 <div className="absolute top-2 right-2 bg-red-600 text-white px-2 py-1 text-[10px] font-bold rounded shadow-sm">PREVIOUS</div>
                 <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/old:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[1px]">
                     <button
                       onClick={() => setImageViewer({ isOpen: true, url: doc.oldUrl || null, title: `${title} (Previous)` })}
                       className="text-xs bg-white border border-red-200 text-red-600 px-3 py-1.5 rounded-full shadow-sm hover:bg-red-50 flex items-center font-bold"
                     >
                        <Eye className="w-3 h-3 mr-1" /> View Old
                     </button>
                 </div>
             </div>
          )}
        </div>

        {isChanged && (
             <div className="px-3 py-2 bg-blue-50 text-[10px] text-blue-800 flex items-center justify-center font-bold border-t border-blue-200">
               <ArrowRightLeft className="w-3 h-3 mr-1.5" />
               Document was replaced by operator
             </div>
        )}
      </div>
    );
  };

  const InfoField = ({ label, value, fieldKey }: { label: string, value: string, fieldKey?: string }) => {
    const change = fieldKey ? getFieldChange(fieldKey) : null;
    return (
      <div className={`p-4 rounded-lg transition-all border ${change ? 'bg-blue-50/50 border-blue-200 ring-1 ring-blue-100' : 'bg-gray-50 border-transparent'}`}>
        <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider flex items-center mb-1.5">
          {label}
          {change && <ChangedBadge />}
        </label>
        <div className={`flex items-center text-gray-900 font-semibold text-sm ${change ? 'text-blue-900' : ''}`}>
          {value || <span className="text-gray-400 font-normal italic">Not Provided</span>}
        </div>
        {change && <PreviousValueDisplay oldValue={change.oldValue} />}
      </div>
    );
  };

  // Button Visibility Logic
  console.log('Operator Status:', operator.status, 'Type:', typeof operator.status);
  console.log('ApplicationStatus.NEW:', ApplicationStatus.NEW);
  console.log('Status Match:', operator.status === ApplicationStatus.NEW);
  
  // Backend sends 'KYC_SUBMITTED' for new applications, frontend expects 'NEW'
  const isNewApplication = operator.status === ApplicationStatus.NEW || operator.status === 'NEW' || operator.status === 'KYC_SUBMITTED';
  const isReverificationUpdated = operator.status === ApplicationStatus.REVERIFICATION_UPDATED || operator.status === 'REVERIFICATION_UPDATED';
  const isApproved = operator.status === ApplicationStatus.APPROVED || operator.status === 'APPROVED';
  const isRejected = operator.status === ApplicationStatus.REJECTED || operator.status === 'REJECTED';
  const isReverification = operator.status === ApplicationStatus.REVERIFICATION || operator.status === 'REVERIFY';
  const isKycUpdatePending = operator.status === ApplicationStatus.KYC_UPDATE_PENDING || operator.status === 'KYC_UPDATE_PENDING';
  
  const showReverify = isNewApplication || isReverificationUpdated;
  const showReject = isApproved || isNewApplication || isReverification || isReverificationUpdated || isKycUpdatePending;
  const showApprove = isApproved || isNewApplication || isReverification || isReverificationUpdated || isRejected || isKycUpdatePending;
  
  console.log('Button Visibility:', { showReverify, showReject, showApprove });
  
  // Pending State
  const isPending = operator.status === ApplicationStatus.REVERIFICATION_PENDING;
  const isKycUpdate = isKycUpdatePending;
  
  console.log('Pending States:', { isPending, isKycUpdate });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900 bg-opacity-50 backdrop-blur-sm p-4 transition-all duration-300 py-8">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[80vh] flex flex-col overflow-hidden">
        
        {/* Header - Official Look */}
        <div className="px-6 py-5 bg-white border-b border-gray-200 flex justify-between items-center sticky top-0 z-10 shadow-sm">
          <div className="flex items-center gap-8">
            {/* Using New Avatar Component */}
            <Avatar name={operator.operatorName} src={operator.businessLogo} size="md" className="mr-3 flex-shrink-0" />
            <div className="flex-1">
              <div className="flex items-center gap-3">
                 <h2 className="text-2xl font-bold text-gray-900">{operator.operatorName}</h2>
                 {(operator.status === ApplicationStatus.REVERIFICATION_UPDATED || operator.status === ApplicationStatus.KYC_UPDATE_PENDING) && (
                    <span className="px-3 py-1 bg-amber-100 text-amber-800 text-xs font-bold uppercase tracking-wide rounded-full border border-amber-200">
                        Review Updates
                    </span>
                )}
                 {operator.status === ApplicationStatus.REJECTED && (
                    <span className="px-3 py-1 bg-red-100 text-red-800 text-xs font-bold uppercase tracking-wide rounded-full border border-red-200">
                        Rejected
                    </span>
                )}
              </div>
                 {operator.status === ApplicationStatus.REVERIFICATION && (<>
                  Reason :
                    <span className="m-3 px-3 py-1 text-red-800 text-xs font-bold uppercase tracking-wide rounded-full border border-red-200">
                        {reason}
                    </span>
                 </>
                )}
              <div className="flex items-center text-sm text-gray-500 space-x-3 mt-1.5 font-medium">
                {operator.operatorId && <span className="font-mono bg-gray-100 px-2 py-0.5 rounded text-gray-700 text-xs border border-gray-300">ID: {operator.operatorId}</span>}
                <span className="text-blue-700 font-semibold">{operator.businessName}</span>
                <span className="text-gray-300">|</span>
                <span>Submitted: { new Date(operator.submissionDate).toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false })}
                </span>
              </div>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-500 hover:text-gray-900">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto bg-gray-50/50 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent scroll-smooth">
          <div className="max-w-full mx-auto p-6 space-y-6 pb-8 pt-2">
            
            {/* 1. Info Grid: Personal & Business */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Personal Info */}
              <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
                <div className="flex items-center space-x-3 mb-6 pb-4 border-b border-gray-100">
                  <div className="p-2 bg-indigo-50 rounded-lg text-indigo-700">
                    <User className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900">Personal Information</h3>
                </div>
                <div className="space-y-4">
                  <InfoField label="Full Name" value={operator.operatorName} fieldKey="operatorName" />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <InfoField label="Phone Number" value={operator.phone} fieldKey="phone" />
                    <InfoField label="City" value={operator.city} fieldKey="city" />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <InfoField label="State" value={operator.state} fieldKey="state" />
                    <InfoField label="Pin code" value={operator?.pincode} fieldKey="pincode" />
                  </div>
                  <InfoField label="Email Address" value={operator.email} fieldKey="email" />
                  {/* <InfoField label="Personal Address" value={operator.personalAddress} fieldKey="personalAddress" /> */}
                </div>
              </div>

              {/* Business Info */}
              <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
                <div className="flex items-center space-x-3 mb-6 pb-4 border-b border-gray-100">
                   <div className="p-2 bg-blue-50 rounded-lg text-blue-700">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900">Business Information</h3>
                </div>
                <div className="space-y-4">
                  <InfoField label="Business Name" value={operator.businessName} fieldKey="businessName" />
                  <div className="grid grid-cols-2 gap-4">
                    <InfoField label="Business Type" value={operator.businessType} fieldKey="businessType" />
                    <InfoField label="Entity Type" value={operator.businessEntity} fieldKey="businessEntity" />
                  </div>
                  <InfoField label="Business Address" value={operator.businessAddress} fieldKey="businessAddress" />
                  <InfoField label="GSTIN (Optional)" value={operator.gstin || ''} fieldKey="gstin" />
                </div>
              </div>
            </div>

            {/* 2. Documents Section */}
            <div className="bg-white rounded-lg p-8 shadow-sm border border-gray-200">
              <div className="flex items-center space-x-3 mb-8 pb-4 border-b border-gray-100">
                <div className="p-2 bg-teal-50 rounded-lg text-teal-700">
                  <FileText className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-gray-900">Uploaded Documents</h3>
              </div>

              <div className="space-y-10">
                {/* Mandatory General */}
                <div>
                   <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">General Identity Proofs</h4>
                   <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {renderDocumentCard('Labour License', true)}
                      {renderDocumentCard('Business Logo', true)}
                      {renderDocumentCard('PAN Card', true)}
                      {renderDocumentCard('ID Proof (Aadhar/Passport)', true)}
                      {renderDocumentCard('Cancelled Cheque / Passbook', true)}
                   </div>
                </div>

                {/* Entity Specific */}
                  {operator.businessEntity != "Individual/Freelancer" &&
                <div>
                   <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Entity Verification ({operator.businessEntity})</h4>
                   <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {entityDocs.map((doc) => (
                        <React.Fragment key={doc}>
                          {renderDocumentCard(doc, doc === "Board Resolution" ? false : true)}
                        </React.Fragment>
                      ))}
                   </div>
                </div>
                   }

                {/* Optional */}
                <div>
                   <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Optional Certifications</h4>
                   <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {renderDocumentCard('GSTIN Certificate', false)}
                      {renderDocumentCard('MSME Certificate', false)}
                   </div>
                </div>
              </div>
            </div>

            {/* 3. Bank Details */}
            <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
               <div className="flex items-center space-x-3 mb-6 pb-4 border-b border-gray-100">
                <div className="p-2 bg-emerald-50 rounded-lg text-emerald-700">
                  <CreditCard className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-gray-900">Bank Details</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <InfoField label="Account Holder" value={operator.accountHolder} fieldKey="accountHolder" />
                <InfoField label="Bank Name" value={operator.bankName} fieldKey="bankName" />
                <InfoField label="Account Number" value={operator.accountNumber} fieldKey="accountNumber" />
                <InfoField label="IFSC Code" value={operator.ifsc} fieldKey="ifsc" />
              </div>
            </div>

            {/* Review Warnings */}
             {(operator.reverificationReason || operator.rejectionReason) && (
              <div className={`rounded-lg p-6 border-l-4 shadow-sm ${operator.rejectionReason ? 'bg-red-50 border-red-500' : 'bg-amber-50 border-amber-500'}`}>
                <div className="flex items-start space-x-4">
                  <div className={`p-2 rounded-full ${operator.rejectionReason ? 'bg-red-100 text-red-600' : 'bg-amber-100 text-amber-600'}`}>
                    <AlertCircle className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className={`font-bold text-lg ${operator.rejectionReason ? 'text-red-900' : 'text-amber-900'}`}>
                      {operator.rejectionReason ? 'Previously Rejected' : 'Sent for Corrections'}
                    </h4>
                    <p className={`text-sm mt-2 leading-relaxed ${operator.rejectionReason ? 'text-red-800' : 'text-amber-800'}`}>
                      "{operator.rejectionReason || operator.reverificationReason}"
                    </p>
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>

        {/* Footer Actions - COLORFUL BUTTONS */}
        <div className="px-6 py-4 border-t border-gray-200 bg-white sticky bottom-0 z-10 flex justify-between items-center shadow-[0_-5px_15px_-5px_rgba(0,0,0,0.05)]">
          <div className="text-sm text-gray-500 font-medium flex items-center">
             {isPending 
               ? <span className="flex items-center text-amber-700 bg-amber-50 px-3 py-1.5 rounded-md border border-amber-200"><History className="w-4 h-4 mr-2"/> Awaiting Operator Response</span> 
               : "Please review all information carefully."
             }
          </div>
          <div className="flex space-x-4">
            {/* Close Button Always Visible */}
             <button
              onClick={onClose}
               className="px-6 py-2.5 bg-gray-500 hover:bg-gray-600 text-white font-bold rounded-lg transition-all duration-200 whitespace-nowrap"
            >
              Close
            </button>

            {/* Action Buttons - Show for all except REVERIFICATION_PENDING */}
            {!isPending && (
              <>
                {showReverify && (
                  <button
                    onClick={() => onAction('REVERIFY', operator)}
                    className="px-6 py-2.5 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-lg shadow-md transition-all flex items-center whitespace-nowrap"
                  >
                    <AlertCircle className="w-5 h-5 mr-2" />
                    Re-verify
                  </button>
                )}
                
                {showReject && (
                  <button
                    onClick={() => onAction('REJECTED', operator)}
                    className="px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg shadow-md transition-all flex items-center whitespace-nowrap"
                  >
                    <X className="w-5 h-5 mr-2" />
                    {isKycUpdate ? 'Reject Update' : 'Reject'}
                  </button>
                )}

                {showApprove && (
                  <button
                    onClick={() => onAction('APPROVED', operator)}
                    className="px-8 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg shadow-md transition-all flex items-center whitespace-nowrap"
                  >
                    <CheckCircle2 className="w-5 h-5 mr-2" />
                    {isKycUpdate ? 'Approve Update' : operator.status === ApplicationStatus.REJECTED ? 'Reconsider & Approve' : 'Approve Application'}
                  </button>
                )}
              </>
            )}
          </div>
        </div>
        
        {/* Image Viewer Modal */}
        <ImageViewerModal
          isOpen={imageViewer.isOpen}
          imageUrl={imageViewer.url}
          title={imageViewer.title}
          onClose={() => setImageViewer({ isOpen: false, url: null, title: '' })}
        />
      </div>
    </div>
  );
};

export default OperatorDetailModal;