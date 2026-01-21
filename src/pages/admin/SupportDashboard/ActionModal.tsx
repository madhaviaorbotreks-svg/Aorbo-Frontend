
import React, { useState } from 'react';
import { Ticket } from '../../../Type/SupportDashboardTypes';
import { XIcon } from './icons';

interface ActionModalProps {
  ticket: Ticket;
  action: 'escalate' | 'resolve';
  onClose: () => void;
  onSubmit: (reason: string) => void;
}

const ActionModal: React.FC<ActionModalProps> = ({ ticket, action, onClose, onSubmit }) => {
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (reason.trim()) {
      onSubmit(reason);
    } else {
      setError('A reason is required.');
    }
  };

  const title = action === 'escalate' ? 'Escalate Ticket' : 'Resolve Ticket';
  const label = action === 'escalate' ? 'Reason for escalation' : 'Resolution details';
  const buttonText = action === 'escalate' ? 'Escalate' : 'Resolve';
  const buttonClass = action === 'escalate' 
    ? 'bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 shadow-md' 
    : 'bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 shadow-md';

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4 backdrop-blur-sm" aria-modal="true" role="dialog">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden animate-fadeIn">
        <form onSubmit={handleSubmit}>
          <div className="flex justify-between items-center p-5 border-b bg-slate-50">
            <h2 className="text-xl font-bold text-slate-800">{title}: {ticket.id}</h2>
            <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-700"><XIcon className="h-6 w-6" /></button>
          </div>
          
          <div className="p-6 space-y-4">
            <div>
                <p className="text-sm text-slate-600">You are about to <span className="font-bold text-slate-800 uppercase">{action}</span> this ticket.</p>
                <div className="mt-3 text-sm bg-slate-50 p-4 rounded-lg border border-slate-200">
                    <p><span className="font-bold text-slate-700">Requester:</span> {ticket?.requester?.name}</p>
                    <p className="mt-1"><span className="font-bold text-slate-700">Issue:</span> {ticket?.issueReason}</p>
                </div>
            </div>
            <div>
              <label htmlFor="action-reason" className="block text-sm font-bold text-slate-700 mb-1">{label}</label>
              <textarea
                id="action-reason"
                value={reason}
                onChange={(e) => {
                    setReason(e.target.value);
                    if (error) setError('');
                }}
                placeholder="Please provide details..."
                className="w-full border border-slate-300 rounded-lg p-3 text-sm focus:ring-indigo-500 focus:border-indigo-500 shadow-sm"
                rows={4}
                aria-required="true"
              />
              {error && <p className="text-sm text-red-600 mt-1 font-medium">{error}</p>}
            </div>
          </div>

          <div className="flex justify-end items-center p-5 border-t bg-slate-50">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-white text-slate-700 text-sm font-semibold rounded-lg hover:bg-slate-100 mr-3 border border-slate-300 shadow-sm">Cancel</button>
            <button type="submit" className={`px-6 py-2 text-white text-sm font-bold rounded-lg transform transition-transform active:scale-95 ${buttonClass}`}>
              {buttonText} Ticket
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ActionModal;
