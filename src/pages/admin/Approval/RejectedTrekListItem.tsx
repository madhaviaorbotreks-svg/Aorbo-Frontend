import React from 'react'; 
import { Star, MapPin, AlertCircle, Crown } from 'lucide-react';
import { Trek } from '../../../../types';

interface RejectedTrekListItemProps {
  trek: Trek;
  onClick: (trek: Trek) => void;
}

export const RejectedTrekListItem: React.FC<RejectedTrekListItemProps> = ({ trek, onClick }) => {
  const { vendor, base_price, trek_status, trek_stages, destinationData, captain } = trek;

  const departureStage = trek_stages.find(stage => stage.is_boarding_point);
  const returnStage = trek_stages[trek_stages.length - 1];

  const departureDate = departureStage ? new Date(departureStage.date_time) : new Date();
  const returnDate = returnStage ? new Date(returnStage.date_time) : new Date();

  const formatTime = (date: Date) =>
    new Intl.DateTimeFormat('en-IN', { hour: '2-digit', minute: '2-digit' }).format(date);

  const formatDateShort = (date: Date) =>
    new Intl.DateTimeFormat('en-IN', { month: 'short', day: 'numeric' }).format(date);

  const formatDateTime = (isoString?: string) => {
    if (!isoString) return 'N/A';
    return new Date(isoString).toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const vendorInfo = vendor.company_info ? JSON.parse(vendor.company_info) : {};

  return (
    <div
      onClick={() => onClick(trek)}
      className="group grid grid-cols-12 gap-4 px-8 py-5 items-center hover:bg-rose-50/40 cursor-pointer transition-all duration-200 border-l-4 border-l-transparent hover:border-l-rose-500"
    >
      {/* Col 1-2: Vendor */}
      <div className="col-span-2 flex items-center space-x-3">
        <div className="relative flex-shrink-0">
          <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-500 text-sm font-bold">
            {vendorInfo.company_name?.[0] || 'V'}
          </div>
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <h4
              className="font-bold text-slate-800 truncate text-sm group-hover:text-rose-700 transition-colors"
              title={vendorInfo.company_name}
            >
              {vendorInfo.company_name || 'Unknown Vendor'}
            </h4>
            <span className="text-[10px] text-slate-400 font-mono">({vendor.vin_id})</span>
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

      {/* Col 5: Trek ID */}
      <div className="col-span-1">
        <span className="font-mono text-[11px] font-bold text-slate-500 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded">
          {trek.batches[0].tbr_id}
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
        <span className="font-bold text-slate-800 text-sm">₹{parseFloat(base_price).toLocaleString()}</span>
      </div>

      {/* Col 10-11: Trek Status */}
      <div className="col-span-2">
        <div className="flex items-start text-xs text-rose-800 bg-rose-50 p-2.5 rounded-lg border border-rose-100 group-hover:bg-rose-100/50 group-hover:border-rose-200 transition-colors">
          <AlertCircle size={14} className="mr-2 mt-0.5 flex-shrink-0 text-rose-600" />
          <p className="line-clamp-2 leading-relaxed font-medium">{trek_status.toUpperCase()}</p>
        </div>
      </div>

      {/* Col 12: Captain */}
      <div className="col-span-1 text-right">
        <div className="flex flex-col items-end">
          <span className="text-xs font-bold text-slate-800 truncate max-w-full">{captain?.name}</span>
          <span className="text-[10px] text-slate-400 font-mono mb-0.5">({captain?.id})</span>
        </div>
      </div>
    </div>
  );
};