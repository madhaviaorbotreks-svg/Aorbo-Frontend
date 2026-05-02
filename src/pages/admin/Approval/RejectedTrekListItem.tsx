import React from 'react'; 
import { MapPin, AlertCircle } from 'lucide-react';
import { Trek } from '../../../../types';
import { normalizeImagePath } from '../../../lib/mappers/operatorMapper';

interface RejectedTrekListItemProps {
  trek: Trek;
  onClick: (trek: Trek) => void;
}

export const RejectedTrekListItem: React.FC<RejectedTrekListItemProps> = ({ trek, onClick }) => {
  const { vendor, base_price, trek_stages, destinationData, admin_notes, reviewedByAdmin } = trek;



  const departureStage = trek_stages?.find(stage => stage.is_boarding_point);
  const returnStage = trek_stages?.[trek_stages.length - 1];

  const departureDate = departureStage && departureStage.date_time ? new Date(departureStage.date_time) : new Date();
  const returnDate = returnStage && returnStage.date_time ? new Date(returnStage.date_time) : new Date();

  const formatTime = (date: Date) =>
    new Intl.DateTimeFormat('en-IN', { 
      hour: '2-digit', 
      minute: '2-digit',
      second: '2-digit',
      hour12: true 
    }).format(date);

  const formatDateShort = (date: Date) =>
    new Intl.DateTimeFormat('en-IN', { month: 'short', day: 'numeric' }).format(date);



  // Extract vendor information - use business_name directly, not company_info
  const vendorName = vendor?.business_name || 'Unknown Vendor';
  const vendorLogo = vendor?.business_logo ? normalizeImagePath(vendor.business_logo) : null;
  const vendorVinId = vendor?.vin_id || 'N/A';
  
  // Extract rejection information
  const rejectionReason = admin_notes || 'No reason provided';
  const rejectedByName = reviewedByAdmin?.name || 'Unknown Admin';

  return (
    <div
      onClick={() => onClick(trek)}
      className="group grid grid-cols-12 gap-4 px-8 py-5 items-center hover:bg-rose-50/40 cursor-pointer transition-all duration-200 border-l-4 border-l-transparent hover:border-l-rose-500"
    >
      {/* Col 1-2: Vendor */}
      <div className="col-span-2 flex items-center space-x-3">
        <div className="relative flex-shrink-0">
          <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center text-xs font-bold overflow-hidden">
            {vendorLogo ? (
              <img 
                src={vendorLogo} 
                alt={vendorName} 
                className="w-full h-full object-cover"
                onError={(e) => {
                  // Fallback to initials if image fails to load
                  e.currentTarget.style.display = 'none';
                }}
              />
            ) : (
              vendorName.charAt(0).toUpperCase() || 'V'
            )}
          </div>
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <h4
              className="font-bold text-slate-800 truncate text-sm group-hover:text-rose-700 transition-colors"
              title={vendorName}
            >
              {vendorName}
            </h4>
            <span className="text-[10px] text-slate-400 font-mono">({vendorVinId})</span>
          </div>
        </div>
      </div>

      {/* Col 3-4: Trek Name */}
      <div className="col-span-2 pr-4">
        <h3
          className="font-bold text-slate-800 text-sm leading-snug group-hover:text-slate-900 transition-colors line-clamp-2"
          title={trek.title}
        >
          {trek.title}
        </h3>
      </div>

      {/* Col 5: Policy */}
      <div className="col-span-1">
        <span className={`text-[9px] font-black uppercase px-1.5 py-0.5 rounded w-fit border ${
          (trek as any)?.cancellation_policy?.title?.toLowerCase().includes('flexible') || trek?.cancellation_policy_id === 1
            ? 'text-blue-600 bg-blue-50 border-blue-100' 
            : 'text-slate-500 bg-slate-50 border-slate-200'
        }`}>
          {(trek as any)?.cancellation_policy?.title || (trek?.cancellation_policy_id == 1 ? 'Flexible' : 'Standard')}
        </span>
      </div>

      {/* Col 6: Destination */}
      <div className="col-span-1">
        <div className="flex items-start text-slate-600 truncate" title={destinationData?.name}>
          <MapPin size={14} className="mr-1.5 text-slate-400 flex-shrink-0 mt-0.5" />
          <span className="truncate text-xs font-medium">{destinationData?.name}</span>
        </div>
      </div>

      {/* Col 7-8: Schedule */}
      <div className="col-span-2">
        <div className="flex flex-col space-y-1.5 text-xs bg-slate-50 p-2 rounded-lg border border-slate-100 group-hover:bg-white group-hover:border-rose-200 transition-colors">
          <div className="flex items-center">
            <div className="w-2 h-2 rounded-full bg-emerald-400 mr-2 shadow-sm shadow-emerald-200"></div>
            <span className="text-slate-700 font-bold w-14">{formatDateShort(departureDate)}</span>
            <span className="text-slate-400 text-[10px] ml-1">{formatTime(departureDate)}</span>
          </div>
          <div className="flex items-center">
            <div className="w-2 h-2 rounded-full bg-rose-400 mr-2 shadow-sm shadow-rose-200"></div>
            <span className="text-slate-700 font-bold w-14">{formatDateShort(returnDate)}</span>
            <span className="text-slate-400 text-[10px] ml-1">{formatTime(returnDate)}</span>
          </div>
        </div>
      </div>

      {/* Col 9: Price */}
      <div className="col-span-1">
        <span className="font-bold text-slate-800 text-sm">₹{parseFloat(base_price || '0').toLocaleString()}</span>
      </div>

      {/* Col 10-11: Rejection Reason */}
      <div className="col-span-2">
        <div className="flex items-start text-xs text-rose-800 bg-rose-50 p-2.5 rounded-lg border border-rose-100 group-hover:bg-rose-100/50 group-hover:border-rose-200 transition-colors">
          <AlertCircle size={14} className="mr-2 mt-0.5 flex-shrink-0 text-rose-600" />
          <p className="line-clamp-2 leading-relaxed font-medium" title={rejectionReason}>
            {rejectionReason}
          </p>
        </div>
      </div>

      {/* Col 12: Rejected By */}
      <div className="col-span-1 text-right">
        <div className="flex flex-col items-end">
          <span className="text-[10px] text-slate-400 uppercase tracking-wide mb-0.5">Admin</span>
          <span className="text-xs font-bold text-slate-800 truncate max-w-full" title={rejectedByName}>
            {rejectedByName}
          </span>
        </div>
      </div>
    </div>
  );
};