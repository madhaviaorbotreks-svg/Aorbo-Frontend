import React from 'react';
import { Star, MapPin, Crown } from 'lucide-react';
import { Trek } from '../../../../types';
import { normalizeImagePath } from '../../../lib/mappers/operatorMapper';

interface TrekListItemProps {
  trek: Trek;
  onClick: (trek: Trek) => void;
}

export const TrekListItem: React.FC<TrekListItemProps> = ({ trek, onClick }) => {
  const vendor = trek.vendor || { name: 'Unknown', id: 0 };
  const vendorInfo = trek?.vendor?.company_info ? JSON.parse(trek?.vendor.company_info) : {};

  // Time calculations — trek_stages not included in pending list response, fall back to batch dates
  const firstBatch = trek?.batches?.[0];
  const lastBatch = trek?.batches?.[(trek?.batches?.length ?? 0) - 1];
  const departureDate = trek?.trek_stages?.[0]?.date_time
    ? new Date(trek.trek_stages[0].date_time)
    : firstBatch?.start_date
      ? new Date(firstBatch.start_date)
      : new Date();
  const returnDate = trek?.trek_stages && trek.trek_stages.length > 0 && trek.trek_stages[trek.trek_stages.length - 1]?.date_time
    ? new Date(trek.trek_stages[trek.trek_stages.length - 1].date_time)
    : lastBatch?.end_date
      ? new Date(lastBatch.end_date)
      : new Date();
  const formatTime = (date: Date) =>
    new Intl.DateTimeFormat('en-IN', { 
      hour: '2-digit', 
      minute: '2-digit',
      second: '2-digit',
      hour12: true 
    }).format(date);
  const formatDateShort = (date: Date) =>
    new Intl.DateTimeFormat('en-IN', { month: 'short', day: 'numeric' }).format(date);
  const calculateDuration = (start: Date, end: Date) => {
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return `${diffDays}D ${Math.max(0, diffDays - 1)}N`;
  };

  const basePrice = parseFloat(trek.base_price || '0');
  const discountAmount = trek.has_discount
    ? trek.discount_type === 'percentage'
      ? (basePrice * parseFloat(trek.discount_value)) / 100
      : parseFloat(trek.discount_value)
    : 0;
  const isRecurring = (trek?.batches?.length ?? 0) > 1;
  const showDiscount = discountAmount > 0;
  const discountedPrice = basePrice - discountAmount;
  const discountLabel =
    trek.discount_type === 'percentage'
      ? `${trek.discount_value}% OFF`
      : `FLAT ₹${discountAmount} OFF`;

  return (
    <div
      onClick={() => onClick(trek)}
      className="group grid grid-cols-12 gap-4 px-8 py-5 items-center hover:bg-indigo-50/30 cursor-pointer transition-all duration-200 border-l-4 border-l-transparent hover:border-l-indigo-500"
    >
      {/* Col 1-2: Vendor */}
      <div className="col-span-2 flex items-center space-x-3">
        <div className="relative flex-shrink-0">
          <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center text-xs font-bold overflow-hidden">
            {vendor?.business_logo ? (
              <img 
                src={normalizeImagePath(vendor.business_logo)} 
                alt={vendor?.business_name || "Vendor"} 
                className="w-full h-full object-cover"
                onError={(e) => {
                  // Fallback to initials if image fails
                  e.currentTarget.style.display = 'none';
                }}
              />
            ) : null}
            {!vendor?.business_logo && (vendor?.business_name?.charAt(0)?.toUpperCase() || "V")}
          </div>
        </div>
        <div className="min-w-0">
          <h4 className="font-bold text-slate-800 truncate text-sm group-hover:text-indigo-700 transition-colors">
            {vendor?.business_name || 'Unknown Vendor'}
          </h4>
          <span className="text-[10px] text-slate-400 font-mono">({vendor?.vin_id || 'N/A'})</span>
        </div>
      </div>

      {/* Col 3-4: Trek Title */}
      <div className="col-span-2 pr-4">
        <h3
          className="font-bold text-slate-800 text-sm leading-snug group-hover:text-indigo-900 transition-colors line-clamp-2"
          title={trek.title}
        >
          {trek.title}
        </h3>
      </div>

      {/* Col 5: Policy */}
      <div className="col-span-1">
        <div className="flex flex-col items-start gap-1">
            <span className={`text-[9px] font-black uppercase px-1.5 py-0.5 rounded w-fit border ${
                (trek as any)?.cancellation_policy?.title?.toLowerCase().includes('flexible') || trek?.cancellation_policy_id === 1
                ? 'text-blue-600 bg-blue-50 border-blue-100' 
                : 'text-slate-500 bg-slate-50 border-slate-200'
            }`}>
                {(trek as any)?.cancellation_policy?.title || (trek?.cancellation_policy_id == 1 ? 'Flexible' : 'Standard')}
            </span>
            {isRecurring && (
                <span className="text-[9px] font-black uppercase text-purple-700 bg-purple-100 px-1.5 py-0.5 rounded w-fit">
                    Recurring
                </span>
            )}
        </div>
      </div>

      {/* Col 6: Destination */}
      <div className="col-span-1">
        <div
          className="flex items-start text-slate-600 truncate"
          title={trek.destinationData?.name}
        >
          <MapPin size={14} className="mr-1.5 text-slate-400 flex-shrink-0 mt-0.5 group-hover:text-indigo-500 transition-colors" />
          <span className="truncate text-xs font-medium">{trek.destinationData?.name}</span>
        </div>
      </div>

      {/* Col 7: Duration */}
      <div className="col-span-1">
        <span className="text-xs font-bold text-slate-700 bg-slate-50 px-2 py-1 rounded-lg border border-slate-100 group-hover:bg-white group-hover:border-indigo-100 transition-colors">
          {`${trek?.duration_days ?? "-"}D / ${trek?.duration_nights ?? "-"}N`}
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
          <span className="font-bold text-indigo-900 text-sm">₹{discountedPrice.toLocaleString()}</span>
          {showDiscount && (
            <span className="text-[10px] font-medium text-slate-400 line-through">₹{basePrice.toLocaleString()}</span>
          )}
        </div>
      </div>

      {/* Col 11: Slots */}
      <div className="col-span-1">
        <div className="text-center">
          <div className="text-xs font-bold text-slate-700 mb-1">
            0 <span className="text-slate-400 font-normal">/ {trek.max_participants}</span>
          </div>
          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden border border-slate-200">
            <div className="bg-gradient-to-r from-indigo-500 to-purple-500 h-full rounded-full" style={{ width: `0%` }}></div>
          </div>
        </div>
      </div>

      {/* Col 12: Submitted */}
      <div className="col-span-1 text-right">
        <div className="flex flex-col items-end">
          <span className="text-xs font-bold text-slate-700">{formatDateShort(new Date(trek.createdAt))}</span>
          <span className="text-[10px] text-slate-400 font-mono">{formatTime(new Date(trek.createdAt))}</span>
        </div>
      </div>
    </div>
  );
};
