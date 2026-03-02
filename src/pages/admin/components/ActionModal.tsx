import React, { useState, useEffect, useRef } from 'react';
import { ActionType, Operator, ApplicationStatus } from '../../../../types';
import { X, CheckCircle, AlertTriangle, Ban, Mail, Copy } from 'lucide-react';

interface ActionModalProps {
  isOpen: boolean;
  onClose: () => void;
  actionType: ActionType | null;
  operator: Operator | null;
  onConfirm: (payload: any) => void;
}

const ActionModal: React.FC<ActionModalProps> = ({
  isOpen,
  onClose,
  actionType,
  operator,
  onConfirm
}) => {
  const [reason, setReason] = useState('');
  const [generatedVendorId, setGeneratedVendorId] = useState('');
  const [emailSubject, setEmailSubject] = useState('');
  const [emailBody, setEmailBody] = useState('');

  const hasGeneratedIdForCurrent = useRef<string | null>(null);

  // Reset ID and ref when modal closes or operator/action changes
  useEffect(() => {
    if (!isOpen) {
      setGeneratedVendorId('');
      hasGeneratedIdForCurrent.current = null;
      setReason('');
    }
  }, [isOpen]);

  // Generate vendor ID only when needed and only once per unique combination
  useEffect(() => {
    if (
      isOpen &&
      actionType === 'APPROVED' &&
      operator?.status !== ApplicationStatus.KYC_UPDATE_PENDING &&
      operator
    ) {
      const key = `${operator.id}-${actionType}`;
      if (hasGeneratedIdForCurrent.current !== key || !generatedVendorId) {
        const randomId = `VID-${new Date().getFullYear()}${Math.floor(1000 + Math.random() * 9000)}`;
        setGeneratedVendorId(randomId);
        hasGeneratedIdForCurrent.current = key;
      }
    } else {
      // Clear ID if not an approval case
      setGeneratedVendorId('');
      hasGeneratedIdForCurrent.current = null;
    }
  }, [isOpen, actionType, operator?.id, operator?.status]);

  // Update email template whenever reason, operator, actionType, or generatedVendorId changes
  useEffect(() => {
    if (isOpen && operator && actionType) {
      generateEmailTemplate(actionType, operator, reason);
    }
  }, [reason, actionType, operator, generatedVendorId, isOpen]);

  const generateEmailTemplate = (type: ActionType, op: Operator, currentReason: string) => {
    let subject = '';
    let body = '';
    const firstName = op.operatorName.split(' ')[0];
    const isUpdate = op.status === ApplicationStatus.KYC_UPDATE_PENDING;

    switch (type) {
      case 'APPROVED':
        if (isUpdate) {
           subject = `Profile Update Approved - ${op.businessName}`;
           body = `Dear ${firstName},

Your request to update your profile details for "${op.businessName}" has been APPROVED.

The changes have been applied to your account successfully.

Best Regards,
The Team`;
        } else {
           subject = `Congratulations! Account Approved - ${op.businessName}`;
           body = `Dear ${firstName},

We are thrilled to inform you that your operator account application for "${op.businessName}" has been successfully APPROVED.

Your unique Vendor ID is: ${generatedVendorId}

You can now log in to your dashboard using your registered email address.

Welcome to our platform!

Best Regards,
The Team`;
        }
        break;

      case 'REVERIFY':
        subject = `Action Required: Corrections Needed for ${op.businessName}`;
        body = `Dear ${firstName},

Thank you for your submission. Our team has reviewed your application and we require a few updates to proceed further.

Please address the following issue(s):
${currentReason ? `> ${currentReason}` : '[Reason provided below will be inserted here]'}

Kindly log in to your portal and update the information at your earliest convenience.

Best Regards,
Verification Team`;
        break;

      case 'REJECTED':
        if (isUpdate) {
           subject = `Profile Update Request Declined - ${op.businessName}`;
           body = `Dear ${firstName},

We regret to inform you that your request to update your profile details has been declined.

Reason:
${currentReason ? `> ${currentReason}` : '[Reason provided below will be inserted here]'}

Your profile retains its previous information.

Best Regards,
Admin Team`;
        } else {
           subject = `Application Status Update - ${op.businessName}`;
           body = `Dear ${firstName},

We regret to inform you that your application for an operator account has been declined.

Reason for decision:
${currentReason ? `> ${currentReason}` : '[Reason provided below will be inserted here]'}

If you have any questions or would like to appeal this decision, please contact support.

Best Regards,
Admin Team`;
        }
        break;
    }

    setEmailSubject(subject);
    setEmailBody(body);
  };

  if (!isOpen || !actionType || !operator) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirm({
      reason,
      vendorId: generatedVendorId, // Pass the generated ID
      emailSubject,
      emailBody,
      emailBodyHtml:convertToHtml(emailBody),
      status:actionType,
      vendor_id:operator?.id
    });
  };

  const convertToHtml = (text: string) => {
    const firstName = operator?.operatorName.split(' ')[0];
    const greetingRegex = new RegExp(
      `^Dear\\s+${firstName},?\\s*(\\r?\\n)+`,
      'i'
    );
    const cleanedText = text.replace(greetingRegex, '');

    return cleanedText
      .replace(/\r?\n/g, "<br/>")
      .replace(/> (.*?)(<br\/>|$)/g,
        `<div style="margin:8px 0;padding:10px 14px;background:#fff4f4;border-left:4px solid #e11d48;border-radius:6px;color:#7f1d1d;">
          $1
        </div>`
      );
  };

  const getHeader = () => {
    switch (actionType) {
      case 'APPROVED':
        return (
          <div className="flex items-center space-x-2 text-violet-700">
            <CheckCircle className="w-6 h-6" />
            <span className="text-xl font-bold">
              {operator?.status === ApplicationStatus.KYC_UPDATE_PENDING ? 'Approve Updates' : 'Approve Operator'}
            </span>
          </div>
        );
      case 'REVERIFY':
        return (
          <div className="flex items-center space-x-2 text-amber-600">
            <AlertTriangle className="w-6 h-6" />
            <span className="text-xl font-bold">Send for Re-verification</span>
          </div>
        );
      case 'REJECTED':
        return (
          <div className="flex items-center space-x-2 text-rose-600">
            <Ban className="w-6 h-6" />
            <span className="text-xl font-bold">
               {operator?.status === ApplicationStatus.KYC_UPDATE_PENDING ? 'Reject Updates' : 'Reject Application'}
            </span>
          </div>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900 bg-opacity-70 backdrop-blur-sm p-4 transition-all duration-300">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl transform transition-all flex flex-col max-h-[90vh] overflow-hidden border border-gray-100">
        
        {/* Header */}
        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/80">
          {getHeader()}
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700 transition-colors p-1 rounded-full hover:bg-gray-100">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 scrollbar-thin scrollbar-thumb-gray-200">
          <form id="actionForm" onSubmit={handleSubmit} className="space-y-6">
            
            {/* Operator Summary */}
            <div className="flex items-center justify-between bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
              <div>
                <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">Applicant</p>
                <p className="font-bold text-gray-800 text-lg">{operator.operatorName}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">Business</p>
                <p className="font-semibold text-gray-700">{operator.businessName}</p>
              </div>
            </div>

            {/* Vendor ID Display (New Approvals Only) */}
            {actionType === 'APPROVED' && operator.status !== ApplicationStatus.KYC_UPDATE_PENDING && (
               <div className="bg-violet-50 border border-violet-100 rounded-xl p-4 flex items-center justify-between">
                 <div>
                    <label className="block text-xs font-bold text-violet-600 uppercase tracking-wide mb-1">Generated Vendor ID</label>
                    <div className="text-2xl font-mono font-bold text-violet-900 tracking-wider">{generatedVendorId}</div>
                 </div>
                 <div className="p-2 bg-white rounded-lg shadow-sm">
                    <CheckCircle className="w-6 h-6 text-emerald-500" />
                 </div>
              </div>
            )}

            {/* Email Preview Section */}
            <div className="border border-gray-200 rounded-xl overflow-hidden bg-white shadow-sm">
              <div className="bg-gray-50 px-4 py-3 border-b border-gray-200 flex items-center justify-between">
                <div className="flex items-center space-x-2">
                   <Mail className="w-4 h-4 text-gray-500" />
                   <span className="text-sm font-bold text-gray-700">Email Notification Preview</span>
                </div>
                <span className="text-xs font-medium text-gray-400">Automated Template</span>
              </div>
              <div className="p-5 space-y-4">
                <div className="grid grid-cols-[80px_1fr] gap-3 text-sm items-start">
                  <span className="text-gray-400 font-medium text-right">To:</span>
                  <span className="font-mono text-gray-800 bg-gray-50 px-2 py-1 rounded border border-gray-100 break-all w-full">{operator.email}</span>

                  <span className="text-gray-400 font-medium text-right">From Mail:</span>
                  <span className="font-mono text-gray-800 bg-gray-50 px-2 py-1 rounded border border-gray-100 break-all w-full">contact@aorbotreks.com</span>
                  
                  <span className="text-gray-400 font-medium text-right">Subject:</span>
                  <span className="font-semibold text-gray-800 break-words">{emailSubject}</span>
                </div>
                <div className="border-t border-gray-100 pt-4">
                  <pre className="whitespace-pre-wrap text-sm text-gray-600 font-sans leading-relaxed">
                    {emailBody}
                  </pre>
                </div>
              </div>
            </div>

            {/* Reason Input (Below Email) */}
            {(actionType === 'REVERIFY' || actionType === 'REJECTED') && (
              <div className="space-y-2 pt-2 animate-in fade-in slide-in-from-bottom-2 duration-300">
                <label className="block text-sm font-bold text-gray-700 flex items-center">
                  {actionType === 'REVERIFY' ? 'Reason for Return' : 'Reason for Rejection'} 
                  <span className="text-rose-500 ml-1">*</span>
                </label>
                <textarea
                  required
                  className={`w-full border rounded-xl px-4 py-3 focus:outline-none focus:ring-4 transition-all min-h-[100px] text-gray-700 text-sm shadow-sm
                    ${actionType === 'REVERIFY' 
                      ? 'border-amber-200 focus:ring-amber-100 focus:border-amber-400 bg-amber-50/30' 
                      : 'border-rose-200 focus:ring-rose-100 focus:border-rose-400 bg-rose-50/30'}`}
                  placeholder={actionType === 'REVERIFY' ? "e.g., The updated GST document is still blurry..." : "e.g., Documents do not match business details..."}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                />
                <p className="text-xs text-gray-400">This reason will be inserted into the email template above.</p>
              </div>
            )}

          </form>
        </div>

        {/* Footer Actions */}
        <div className="p-5 border-t border-gray-100 bg-white flex justify-end space-x-3">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 bg-gray-500 hover:bg-gray-600 rounded-lg text-white font-bold text-sm transition-colors shadow-md whitespace-nowrap"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="actionForm"
            className={`px-6 py-2.5 rounded-lg text-white font-bold text-sm shadow-md transform active:scale-95 transition-all flex items-center whitespace-nowrap
              ${actionType === 'APPROVED' ? 'bg-emerald-600 hover:bg-emerald-700' : 
                actionType === 'REVERIFY' ? 'bg-orange-500 hover:bg-orange-600' : 
                'bg-red-600 hover:bg-red-700'}`}
          >
            {actionType === 'APPROVED' && <CheckCircle className="w-4 h-4 mr-2" />}
            {actionType === 'APPROVED' 
               ? (operator?.status === ApplicationStatus.KYC_UPDATE_PENDING ? 'Approve Updates' : 'Confirm Approval') 
               : actionType === 'REVERIFY' 
                  ? 'Send to Operator' 
                  : (operator?.status === ApplicationStatus.KYC_UPDATE_PENDING ? 'Reject Updates' : 'Confirm Rejection')
            }
          </button>
        </div>
      </div>
    </div>
  );
};

export default ActionModal;