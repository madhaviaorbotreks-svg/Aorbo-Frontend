import React, { useState } from 'react';
import type { Vendor, SuspensionRecord } from '../../../Type/performanceTypes';
import { XMarkIcon } from './icons/Icons';

interface SuspendVendorModalProps {
    isOpen: boolean;
    onClose: () => void;
    vendor: Vendor;
    onSuspend: (vendor: Vendor, suspensionDetails: SuspensionRecord) => void;
}

export const SuspendVendorModal: React.FC<SuspendVendorModalProps> = ({ isOpen, onClose, vendor, onSuspend }) => {
    const [days, setDays] = useState<number>(30);
    const [reason, setReason] = useState('');
    
    if (!isOpen) return null;

    const handleSubmit = () => {
        const suspensionDetails: SuspensionRecord = {
            date: new Date().toISOString().split('T')[0],
            duration: days,
            reason,
            by: 'Admin', // Assuming the current user is an admin
        };
        onSuspend(vendor, suspensionDetails);
        onClose();
    };

    const suspensionEndDate = new Date();
    suspensionEndDate.setDate(suspensionEndDate.getDate() + days);

    return (
      <div className="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-4" onClick={onClose}>
          <div className="bg-white rounded-lg shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
              <header className="flex items-center justify-between p-4 border-b border-slate-200">
                  <h2 className="text-xl font-bold text-slate-900">Suspend Vendor: {vendor.name}</h2>
                  <button onClick={onClose} className="text-slate-400 hover:text-slate-700"><XMarkIcon className="h-6 w-6"/></button>
              </header>
              <main className="p-6 space-y-6 overflow-y-auto">
                  <div>
                      <label htmlFor="suspend-days" className="block text-sm font-medium text-slate-700">Suspension Duration (days)</label>
                      <input
                          type="number"
                          id="suspend-days"
                          value={days}
                          onChange={(e) => setDays(parseInt(e.target.value, 10) || 0)}
                          className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                          min="1"
                      />
                  </div>
                   <div>
                      <label htmlFor="reason" className="block text-sm font-medium text-slate-700">Reason for Suspension</label>
                      <textarea
                          id="reason"
                          rows={4}
                          value={reason}
                          onChange={(e) => setReason(e.target.value)}
                          className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                          placeholder="Clearly state the reason for suspension..."
                      />
                  </div>

                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
                      <h3 className="font-semibold text-slate-800 mb-2">Email Preview</h3>
                      <div className="text-sm text-slate-600 space-y-2 prose prose-sm max-w-none">
                          <p><strong>From:</strong> admin@platform.com</p>
                          <p><strong>To:</strong> {vendor.email}</p>
                          <p><strong>Subject:</strong> Notice of Temporary Suspension from Platform</p>
                          <hr />
                          <p>Dear {vendor.name},</p>
                          <p>This email is to inform you that your account has been temporarily suspended for a period of <strong>{days} days</strong>, effective immediately. Your services will be reinstated on <strong>{suspensionEndDate.toLocaleDateString()}</strong>.</p>
                          <p>The reason for this suspension is as follows:</p>
                          <blockquote className="border-l-4 border-slate-300 pl-4 italic my-2">
                              {reason || "[Your reason will appear here]"}
                          </blockquote>
                          <p>Please review our terms of service. If you have any questions, please contact support.</p>
                          <p>Sincerely,<br/>The Platform Admin Team</p>
                      </div>
                  </div>

              </main>
              <footer className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end space-x-3">
                  <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50">
                      Cancel
                  </button>
                  <button onClick={handleSubmit} disabled={!reason || days <= 0} className="px-4 py-2 text-sm font-medium text-white bg-orange-600 border border-transparent rounded-md hover:bg-orange-700 disabled:bg-orange-300">
                      Submit and Suspend
                  </button>
              </footer>
          </div>
      </div>
    );
};