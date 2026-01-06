
import React from 'react';
import Modal from './Modal';
import { Sector, CommissionHistoryEntry } from '../../../Type/vendorCommissionTypes';
import { formatDateForDisplay, formatDateTimeForDisplay } from '../../../lib/date-util';

interface CommissionHistoryModalProps {
  sector: Sector;
  onClose: () => void;
}

const HistoryItem: React.FC<{ entry: CommissionHistoryEntry }> = ({ entry }) => {
  return (
    <div className="p-4 bg-slate-50 rounded-lg">
      <div className="flex justify-between items-center mb-3">
        <p className="font-semibold text-slate-700">
          Change by {entry.user}
        </p>
        <p className="text-xs text-slate-500">
          {formatDateTimeForDisplay(entry.timestamp)} (UTC)
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-slate-500">Old Commission:</span>
          <span className="font-medium text-slate-800">{entry.oldCommission}%</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500">New Commission:</span>
          <span className="font-medium text-green-600">{entry.newCommission}%</span>
        </div>
        <div className="flex justify-between col-span-1 sm:col-span-2 pt-2 mt-2 border-t border-slate-200">
          <span className="text-slate-500">Old Period:</span>
          <span className="font-medium text-slate-800">
            {formatDateForDisplay(entry.oldValidFrom)} - {formatDateForDisplay(entry.oldValidTo)}
          </span>
        </div>
        <div className="flex justify-between col-span-1 sm:col-span-2">
          <span className="text-slate-500">New Period:</span>
          <span className="font-medium text-green-600">
            {formatDateForDisplay(entry.newValidFrom)} - {formatDateForDisplay(entry.newValidTo)}
          </span>
        </div>
      </div>
    </div>
  );
};

const CommissionHistoryModal: React.FC<CommissionHistoryModalProps> = ({ sector, onClose }) => {
  return (
    <Modal onClose={onClose} title={`History: ${sector.name}`}>
      {sector.history.length > 0 ? (
        <div id="history-list-container" className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
          {sector.history.map((entry, index) => (
            <HistoryItem key={`${entry.timestamp.toISOString()}-${index}`} entry={entry} />
          ))}
        </div>
      ) : (
        <div className="text-center py-8">
          <p className="text-slate-500">No history available for this sector.</p>
        </div>
      )}
    </Modal>
  );
};

export default CommissionHistoryModal;
