import React from 'react';
import { Star, MapPin, AlertCircle, Crown } from 'lucide-react';
import { Trek } from '../../../../types';

interface RejectedTrekListItemProps {
  trek: Trek;
  onClick: (trek: Trek) => void;
}

export const RejectedTrekListItem: React.FC<RejectedTrekListItemProps> = ({ trek, onClick }) => {
  const { vendor, price, rejectionReason, rejectedBy, rejectedAt } = trek;

  const credScoreDisplay = vendor.credibilityScore.toFixed(1);
  const isCredHigh = vendor.credibilityScore >= 4.0;
  
  const departureDate = new Date(trek.stages[0]?.time || Date.now());
  const returnDate = new Date(trek.stages[trek.stages.length - 1]?.time || Date.now());

  const formatTime = (date: Date) => {
    return new Intl.DateTimeFormat('en-IN', { hour: '2-digit', minute: '2-digit' }).format(date);
  };

  const formatDateShort = (date: Date) => {
    return new Intl.DateTimeFormat('en-IN', { month: 'short', day: 'numeric' }).format(date);
  };

  const formatDateTime = (isoString?: string) => {
      if (!isoString) return 'N/A';
      return new Date(isoString).toLocaleString('en-IN', { 
          day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
      });
  };

  return (
    <div 
      onClick={() => onClick(trek)}
      className="group grid grid-cols-12 gap-4 px-8 py-5 items-center hover:bg-rose-50/40 cursor-pointer transition-all duration-200 border-l-4 border-l-transparent hover:border-l-rose-500"
    >
      {/* Col 1-2: Vendor */}
      <div className="col-span-2 flex items-center space-x-3">
        <div className="relative flex-shrink-0">
          <img src={vendor.avatarUrl} alt={vendor.name} className="w-10 h-10 rounded-full object-cover border-2 border-slate-100 group-hover:border-rose-200 transition-colors" />
           {vendor.tier === 'Platinum' && (
            <div className="absolute -bottom-1 -right-1 bg-slate-800 text-white rounded-full p-0.5 border-2 border-white shadow-sm">
              <Crown size={10} fill="#e2e8f0" />
            </div>
          )}
          {vendor.tier === 'Gold' && (
            <div className="absolute -bottom-1 -right-1 bg-amber-400 text-white rounded-full p-0.5 border-2 border-white shadow-sm">
              <Star size={10} fill="currentColor" />
            </div>
          )}
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
              <h4 className="font-bold text-slate-800 truncate text-sm group-hover:text-rose-700 transition-colors" title={vendor.name}>{vendor.name}</h4>
              <span className="text-[10px] text-slate-400 font-mono">({vendor.id})</span>
          </div>
          <div className="flex items-center space-x-1 mt-0.5">
             {vendor.isNew ? (
                 <span className="text-[9px] font-black bg-cyan-100 text-cyan-700 px-1.5 py-0.5 rounded">
                     NEW
                 </span>
             ) : (
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${isCredHigh ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>
                   Score: {credScoreDisplay}
                </span>
             )}
          </div>
        </div>
      </div>

      {/* Col 3-4: Service */}
      <div className="col-span-2 pr-4">
        <h3 className="font-bold text-slate-800 text-sm leading-snug group-hover:text-slate-900 transition-colors line-clamp-2" title={trek.serviceName}>
            {trek.serviceName}
        </h3>
      </div>

      {/* Col 5: TBR ID (Conditional) */}
      <div className="col-span-1">
        <div className="flex flex-col items-start gap-1.5">
             {trek.isRecurring ? (
                <span className="text-[9px] font-black uppercase text-purple-700 bg-purple-100 px-1.5 py-0.5 rounded w-fit">
                    Recurring
                </span>
            ) : (
                <span className="font-mono text-[11px] font-bold text-slate-500 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded group-hover:bg-white group-hover:border-rose-200 transition-colors">
                    {trek.id}
                </span>
            )}
            <span className={`text-[9px] font-black uppercase px-1.5 py-0.5 rounded w-fit border ${
                trek.bookingType === 'flexible' 
                ? 'text-blue-600 bg-blue-50 border-blue-100' 
                : 'text-slate-500 bg-slate-50 border-slate-200'
            }`}>
                {trek.bookingType || 'Standard'}
            </span>
        </div>
      </div>

      {/* Col 6: Destination */}
      <div className="col-span-1">
        <div className="flex items-start text-slate-600 truncate" title={trek.destination}>
            <MapPin size={14} className="mr-1.5 text-slate-400 flex-shrink-0 mt-0.5" />
            <span className="truncate text-xs font-medium">{trek.destination}</span>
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
        <span className="font-bold text-slate-800 text-sm">₹{(price.discounted || price.original).toLocaleString()}</span>
      </div>

      {/* Col 10-11: Rejection Reason */}
      <div className="col-span-2">
        <div className="flex items-start text-xs text-rose-800 bg-rose-50 p-2.5 rounded-lg border border-rose-100 group-hover:bg-rose-100/50 group-hover:border-rose-200 transition-colors">
            <AlertCircle size={14} className="mr-2 mt-0.5 flex-shrink-0 text-rose-600" />
            <p className="line-clamp-2 leading-relaxed font-medium">{rejectionReason}</p>
        </div>
      </div>

      {/* Col 12: Rejected By */}
      <div className="col-span-1 text-right">
         <div className="flex flex-col items-end">
            <span className="text-xs font-bold text-slate-800 truncate max-w-full">{rejectedBy?.name || 'System'}</span>
            <span className="text-[10px] text-slate-400 font-mono mb-0.5">({rejectedBy?.id || 'SYS'})</span>
            <span className="text-[10px] text-slate-400 flex items-center bg-slate-50 px-1.5 py-0.5 rounded border border-slate-100">
                {formatDateTime(rejectedAt)}
            </span>
         </div>
      </div>

    </div>
  );
};