import React from 'react';
import { Star, MapPin, Crown } from 'lucide-react';
import { Trek } from '../../../../types';

interface TrekListItemProps {
  trek: Trek;
  onClick: (trek: Trek) => void;
}

export const TrekListItem: React.FC<TrekListItemProps> = ({ trek, onClick }) => {
  const { vendor, price, slots } = trek;

  // Credibility calculation for display (0-5 scale)
  const credScoreDisplay = vendor.credibilityScore.toFixed(1);
  const isCredHigh = vendor.credibilityScore >= 4.0;

  // Time calculations
  const departureDate = new Date(trek.stages[0]?.time || Date.now());
  const returnDate = new Date(trek.stages[trek.stages.length - 1]?.time || Date.now());
  const submittedDate = new Date(trek.submittedAt);

  const formatTime = (date: Date) => {
    return new Intl.DateTimeFormat('en-IN', { hour: '2-digit', minute: '2-digit' }).format(date);
  };

  const formatDateShort = (date: Date) => {
    return new Intl.DateTimeFormat('en-IN', { month: 'short', day: 'numeric' }).format(date);
  };
  
  const calculateDuration = (start: Date, end: Date) => {
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return `${diffDays}D ${Math.max(0, diffDays - 1)}N`;
  };

  const discountAmount = price.discounted ? price.original - price.discounted : 0;
  const showDiscount = discountAmount > 0;
  const discountLabel = price.discountType === 'percentage' 
    ? `${Math.round((discountAmount / price.original) * 100)}% OFF` 
    : `FLAT ₹${discountAmount} OFF`;

  return (
    <div 
      onClick={() => onClick(trek)}
      className="group grid grid-cols-12 gap-4 px-8 py-5 items-center hover:bg-indigo-50/30 cursor-pointer transition-all duration-200 border-l-4 border-l-transparent hover:border-l-indigo-500"
    >
      {/* Col 1-2: Vendor */}
      <div className="col-span-2 flex items-center space-x-3">
        <div className="relative flex-shrink-0">
          <img src={vendor.avatarUrl} alt={vendor.name} className="w-10 h-10 rounded-full object-cover border-2 border-slate-100 group-hover:border-indigo-200 transition-colors" />
          {vendor.tier === 'Platinum' && (
            <div className="absolute -bottom-1 -right-1 bg-slate-800 text-white rounded-full p-0.5 border-2 border-white shadow-sm" title="Platinum Partner">
              <Crown size={10} fill="#e2e8f0" />
            </div>
          )}
          {vendor.tier === 'Gold' && (
            <div className="absolute -bottom-1 -right-1 bg-amber-400 text-white rounded-full p-0.5 border-2 border-white shadow-sm" title="Gold Partner">
              <Star size={10} fill="currentColor" />
            </div>
          )}
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-1">
             <h4 className="font-bold text-slate-800 truncate text-sm group-hover:text-indigo-700 transition-colors" title={vendor.name}>{vendor.name}</h4>
             <span className="text-[10px] text-slate-400 font-mono">({vendor.id})</span>
          </div>
          <div className="flex items-center space-x-2 mt-0.5">
             {vendor.isNew ? (
                 <span className="text-[10px] font-black bg-cyan-100 text-cyan-700 px-1.5 py-0.5 rounded">
                     NEW
                 </span>
             ) : (
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${isCredHigh ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>
                    ★ {credScoreDisplay}
                </span>
             )}
          </div>
        </div>
      </div>

      {/* Col 3-4: Service */}
      <div className="col-span-2 pr-4">
        <h3 className="font-bold text-slate-800 text-sm leading-snug group-hover:text-indigo-900 transition-colors line-clamp-2" title={trek.serviceName}>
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
                <span className="font-mono text-[11px] font-bold text-slate-500 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded group-hover:bg-white group-hover:border-indigo-200 transition-colors">
                    {trek.id}
                </span>
            )}
            <span className={`text-[9px] font-black uppercase px-1.5 py-0.5 rounded w-fit border ${
                trek.bookingType === 'flexible' 
                ? 'text-blue-600 bg-blue-50 border-blue-100' 
                : 'text-slate-500 bg-slate-50 border-slate-200'
            }`}>
                {trek.bookingType || 'standard'}
            </span>
        </div>
      </div>

      {/* Col 6: Destination */}
      <div className="col-span-1">
        <div className="flex items-start text-slate-600 truncate" title={trek.destination}>
            <MapPin size={14} className="mr-1.5 text-slate-400 flex-shrink-0 mt-0.5 group-hover:text-indigo-500 transition-colors" />
            <span className="truncate text-xs font-medium">{trek.destination}</span>
        </div>
      </div>

      {/* Col 7: Duration */}
      <div className="col-span-1">
        <span className="text-xs font-bold text-slate-700 bg-slate-50 px-2 py-1 rounded-lg border border-slate-100 group-hover:bg-white group-hover:border-indigo-100 transition-colors">
            {calculateDuration(departureDate, returnDate)}
        </span>
      </div>

      {/* Col 8-9: Schedule */}
      <div className="col-span-2">
         <div className="flex flex-col space-y-1.5 text-xs bg-slate-50 p-2 rounded-lg border border-slate-100 group-hover:bg-white group-hover:border-indigo-100 transition-colors">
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

      {/* Col 10: Price */}
      <div className="col-span-1">
        <div className="flex flex-col items-start">
            {showDiscount && (
                <span className="text-[9px] font-black text-emerald-600 bg-emerald-100 px-1.5 py-0.5 rounded mb-0.5">
                    {discountLabel}
                </span>
            )}
            <span className="font-bold text-indigo-900 text-sm">₹{(price.discounted || price.original).toLocaleString()}</span>
            {showDiscount && (
                <span className="text-[10px] font-medium text-slate-400 line-through">₹{price.original.toLocaleString()}</span>
            )}
        </div>
      </div>

      {/* Col 11: Slots */}
      <div className="col-span-1">
        <div className="text-center">
             <div className="text-xs font-bold text-slate-700 mb-1">{slots.booked} <span className="text-slate-400 font-normal">/ {slots.total}</span></div>
             <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden border border-slate-200">
                 <div 
                    className="bg-gradient-to-r from-indigo-500 to-purple-500 h-full rounded-full" 
                    style={{width: `${(slots.booked / slots.total) * 100}%`}}
                 ></div>
             </div>
        </div>
      </div>

      {/* Col 12: Submitted */}
      <div className="col-span-1 text-right">
         <div className="flex flex-col items-end">
            <span className="text-xs font-bold text-slate-700">{formatDateShort(submittedDate)}</span>
            <span className="text-[10px] text-slate-400 font-mono">{formatTime(submittedDate)}</span>
         </div>
      </div>

    </div>
  );
};