
import React, { useState, useMemo, useRef, useEffect } from 'react';
import Modal from './Modal';
import { Sector } from '../../../Type/vendorCommissionTypes';
import { formatDateForDisplay, addMonthsAndGoToEndOfMonth } from '../../../lib/date-util';
import DatePicker from './DatePicker';

// Hook for detecting clicks outside of a component
function useOnClickOutside(ref: React.RefObject<HTMLDivElement | null>, handler: () => void) {
  useEffect(() => {
    const listener = (event: MouseEvent | TouchEvent) => {
      if (!ref.current || ref.current.contains(event.target as Node)) {
        return;
      }
      handler();
    };
    document.addEventListener("mousedown", listener);
    document.addEventListener("touchstart", listener);
    return () => {
      document.removeEventListener("mousedown", listener);
      document.removeEventListener("touchstart", listener);
    };
  }, [ref, handler]);
}

interface CommissionEditorModalProps {
  sector: Sector;
  onClose: () => void;
  onSave: (
    sectorId: string, 
    sectorName: Sector['name'],
    newCommission: number,
    newValidFrom: Date,
    newValidTo: Date
  ) => void;
}

const CommissionEditorModal: React.FC<CommissionEditorModalProps> = ({ sector, onClose, onSave }) => {
  const [commission, setCommission] = useState<string>(sector.currentCommission.toString());
  const [validFrom, setValidFrom] = useState<Date | null>(new Date());
  const [validTo, setValidTo] = useState<Date | null>(addMonthsAndGoToEndOfMonth(new Date(), 3));

  const [isStartPickerOpen, setStartPickerOpen] = useState(false);
  const [isEndPickerOpen, setEndPickerOpen] = useState(false);
  
  const startPickerRef = useRef<HTMLDivElement>(null);
  const endPickerRef = useRef<HTMLDivElement>(null);
  useOnClickOutside(startPickerRef, () => setStartPickerOpen(false));
  useOnClickOutside(endPickerRef, () => setEndPickerOpen(false));

  const isFormValid = useMemo(() => {
    const commissionNum = parseFloat(commission);
    if (isNaN(commissionNum) || commissionNum < 0 || commissionNum > 100) return false;
    if (!validFrom || !validTo) return false;
    if (validFrom >= validTo) return false;
    return true;
  }, [commission, validFrom, validTo]);

  const handleSave = () => {
    if (isFormValid && validFrom && validTo) {
      console.log('==>validto', validTo);
  
      // FIXED: Pass parameters in correct order for handleUpdateCommission
      onSave(
        sector.id?.toString() || '', // 1st: sectorId (string)
        sector.name,                 // 2nd: sectorName  
        parseFloat(commission),      // 3rd: newCommission
        validFrom,                   // 4th: newValidFrom
        validTo                      // 5th: newValidTo
      );
    }
  };
  

  const setQuickRange = (months: number) => {
    const from = new Date();
    setValidFrom(from);
    setValidTo(addMonthsAndGoToEndOfMonth(from, months));
  };
  
  const handleApplyStartDate = (date: Date | null) => {
    setValidFrom(date);
    setStartPickerOpen(false);
  };
  
  const handleApplyEndDate = (date: Date | null) => {
    setValidTo(date);
    setEndPickerOpen(false);
  };
  console.log('==>secor',sector)

  return (
    <Modal onClose={onClose} title={`Edit Settings: ${sector.name}`}>
      <div id="commission-editor-modal" className="space-y-6">
        <div>
          <label htmlFor="commission" className="block text-sm font-medium text-slate-700">
            Platform Commission (%)
          </label>
          <input
            type="number"
            id="commission"
            value={commission}
            onChange={(e) => setCommission(e.target.value)}
            className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            placeholder="e.g., 10.5"
            min="0"
            max="100"
            step="0.1"
          />
        </div>

        <div className="space-y-4">
          {/* Start Date Picker */}
          <div className="relative" ref={startPickerRef} id="validity-start-picker">
            <label className="block text-sm font-medium text-slate-700">
                Validity Period (Start)
            </label>
            <button onClick={() => setStartPickerOpen(p => !p)} className="mt-1 w-full flex justify-between items-center text-left px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:text-sm">
                <span className={validFrom ? 'text-slate-900' : 'text-slate-400'}>{sector?.validFrom ? formatDateForDisplay(sector?.validFrom) : 'Select a date'}</span>
                <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
            </button>
            {isStartPickerOpen && (
                <div className="absolute z-20 mt-2">
                    <DatePicker 
                        initialDate={validFrom}
                        onApply={handleApplyStartDate}
                        onClose={() => setStartPickerOpen(false)}
                    />
                </div>
            )}
          </div>
          
          {/* End Date Picker */}
          <div className="relative" ref={endPickerRef}>
            <label className="block text-sm font-medium text-slate-700">
                Validity Period (End)
            </label>
            <button onClick={() => setEndPickerOpen(p => !p)} className="mt-1 w-full flex justify-between items-center text-left px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:text-sm">
                <span className={validTo ? 'text-slate-900' : 'text-slate-400'}>{sector?.validTo ? formatDateForDisplay(sector?.validTo) : 'Select a date'}</span>
                <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
            </button>
             {isEndPickerOpen && (
                <div className="absolute z-20 mt-2">
                    <DatePicker 
                        initialDate={validTo}
                        onApply={handleApplyEndDate}
                        onClose={() => setEndPickerOpen(false)}
                    />
                </div>
            )}
          </div>
        </div>

        <div>
          <p className="block text-sm font-medium text-slate-700 mb-2">Quick Range</p>
          <div className="flex space-x-2">
            {[3, 6, 12].map(months => (
              <button
                key={months}
                onClick={() => setQuickRange(months)}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-md hover:bg-slate-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-400"
              >
                +{months} Months
              </button>
            ))}
          </div>
        </div>

        <div className="flex justify-end space-x-3 pt-4 border-t border-slate-200">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-md shadow-sm hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-400"
          >
            Cancel
          </button>
          <button
            id="form-validation-btn"
            onClick={handleSave}
            disabled={!isFormValid}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-slate-300 disabled:cursor-not-allowed"
          >
            Save Changes
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default CommissionEditorModal;
