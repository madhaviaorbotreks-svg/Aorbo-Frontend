
import React from 'react';
import { Sector, SectorName } from '../../../Type/vendorCommissionTypes';
import { formatDateForDisplay } from '../../../lib/date-util';

interface SectorCardProps {
  sector: Sector;
  onEdit: () => void;
  onHistory: () => void;
  onViewVendors: () => void;
}

const SectorCard: React.FC<SectorCardProps> = ({ sector, onEdit, onHistory, onViewVendors }) => {
  // Define distinct color themes for each sector
  console.log('==>sectorname',sector)
  const getTheme = () => {
    switch (sector.name) {
      case SectorName.High:
        return {
          gradient: 'bg-gradient-to-br from-blue-500 to-indigo-600',
          lightBg: 'bg-indigo-50',
          textMain: 'text-indigo-900',
          textAccent: 'text-indigo-600',
          buttonPrimary: 'bg-indigo-600 hover:bg-indigo-700 text-white',
          buttonSecondary: 'text-indigo-700 bg-indigo-100 hover:bg-indigo-200',
          border: 'border-indigo-200'
        };
      case SectorName.Medium:
        return {
          gradient: 'bg-gradient-to-br from-emerald-400 to-teal-600',
          lightBg: 'bg-emerald-50',
          textMain: 'text-teal-900',
          textAccent: 'text-teal-600',
          buttonPrimary: 'bg-teal-600 hover:bg-teal-700 text-white',
          buttonSecondary: 'text-teal-700 bg-teal-100 hover:bg-teal-200',
          border: 'border-teal-200'
        };
      case SectorName.Low:
        return {
          gradient: 'bg-gradient-to-br from-rose-400 to-pink-600',
          lightBg: 'bg-rose-50',
          textMain: 'text-rose-900',
          textAccent: 'text-rose-600',
          buttonPrimary: 'bg-rose-600 hover:bg-rose-700 text-white',
          buttonSecondary: 'text-rose-700 bg-rose-100 hover:bg-rose-200',
          border: 'border-rose-200'
        };
      default:
        return {
            gradient: 'bg-gray-500',
            lightBg: 'bg-gray-50',
            textMain: 'text-gray-900',
            textAccent: 'text-gray-600',
            buttonPrimary: 'bg-gray-600',
            buttonSecondary: 'bg-gray-100',
            border: 'border-gray-200'
        };
    }
  };

  const theme = getTheme();

  const getStatus = () => {
    if (!sector.isLocked) {
      return { text: 'Active', color: 'bg-emerald-100 text-emerald-700 border-emerald-200' };
    }
    const daysUntilExpiry = (sector.validTo.getTime() - new Date().getTime()) / (1000 * 3600 * 24);
    if (daysUntilExpiry <= 3 && daysUntilExpiry >= 0) {
      return { text: 'Expiring Soon', color: 'bg-amber-100 text-amber-700 border-amber-200' };
    }
    return { text: 'Locked', color: 'bg-slate-100 text-slate-600 border-slate-200' };
  };

  const status = getStatus();

  return (
    <div id={`sector-card-${sector.name}`} className={`bg-white rounded-2xl shadow-xl overflow-hidden border ${theme.border} transition-all duration-300 hover:shadow-2xl hover:scale-[1.01]`}>
      {/* Colorful Header Section */}
      <div className={`${theme.gradient} p-6 text-white relative overflow-hidden`}>
        {/* Abstract decorative circles */}
        <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 rounded-full bg-white opacity-10"></div>
        <div className="absolute bottom-0 left-0 -ml-8 -mb-8 w-24 h-24 rounded-full bg-white opacity-10"></div>
        
        <div className="relative z-10 flex justify-between items-start">
          <div>
            <h2 className="text-2xl font-bold tracking-wide">{sector.name}</h2>
            <p className="text-white/80 font-medium mt-1">{sector.vendors.length} Active Vendors</p>
          </div>
          <span id={`sector-status-${sector.name}`} className={`px-3 py-1 text-xs font-bold uppercase tracking-wider rounded-full border shadow-sm bg-white/90 ${status.text === 'Active' ? 'text-emerald-700' : 'text-slate-600'}`}>
            {status.text}
          </span>
        </div>
      </div>

      {/* Content Section */}
      <div className="p-6">
        <div className="flex justify-between items-end">
            <div id={`commission-display-${sector.name}`}>
                <p className="text-sm font-medium text-slate-400 uppercase tracking-wider">Platform Commission</p>
                <div className={`flex items-baseline ${theme.textMain}`}>
                    <span className="text-5xl font-extrabold">{sector.currentCommission}</span>
                    <span className="text-2xl font-bold ml-1">%</span>
                </div>
            </div>
            <div className="text-right" id={`validity-display-${sector.name}`}>
                <p className="text-xs font-medium text-slate-400 uppercase mb-1">Validity Period</p>
                 {sector.isLocked ? (
                    <div className={`text-sm font-medium ${theme.textAccent} bg-white border ${theme.border} px-3 py-2 rounded-lg inline-block shadow-sm`}>
                       {formatDateForDisplay(sector.validFrom)} <span className="text-slate-300 mx-1">—</span> {formatDateForDisplay(sector.validTo)}
                    </div>
                ) : (
                    <span className="text-sm text-slate-400 italic">Not currently locked</span>
                )}
            </div>
        </div>

        {/* Action Buttons Grid */}
        <div className="mt-8 grid grid-cols-2 gap-3">
            <button
                id={`btn-view-vendors-${sector.name}`}
                onClick={onViewVendors}
                className={`col-span-1 px-4 py-3 text-sm font-bold rounded-xl shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 ${theme.buttonSecondary}`}
            >
                View Vendors
            </button>
            <button
                id={`btn-history-${sector.name}`}
                onClick={onHistory}
                className={`col-span-1 px-4 py-3 text-sm font-bold rounded-xl shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 ${theme.buttonSecondary}`}
            >
                History
            </button>
            <button
                id={`btn-edit-${sector.name}`}
                onClick={onEdit}
                className={`col-span-2 mt-2 px-4 py-3 text-sm font-bold rounded-xl shadow-md transition-all transform active:scale-95 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 ${theme.buttonPrimary}`}
            >
                {sector.isLocked ? 'Override & Edit Settings' : 'Edit Commission Settings'}
            </button>
        </div>
      </div>
    </div>
  );
};

export default SectorCard;
