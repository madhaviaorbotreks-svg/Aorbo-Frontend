import React from 'react';
import { Trek, TrekStatus } from '../../../Type/inventoryTypes';

interface TrekCardProps {
  trek: Trek;
  onOpenFinancials: (tbrId: string) => void;
  onOpenDetails: (tbrId: string) => void;
}

const TrekCard: React.FC<TrekCardProps> = ({ trek, onOpenFinancials, onOpenDetails }) => {
  const batch = trek;
  const trekDetails = trek.trek;
  const status = trekDetails.status;
  const isOngoing = status === TrekStatus.ACTIVE;
  const isUpcoming = status === TrekStatus.UPCOMING;
  const isBookable = status !== TrekStatus.COMPLETED && status !== TrekStatus.CANCELLED;
  const basePrice = parseFloat(trekDetails?.base_price || '0');
  const discountValue = parseFloat(trekDetails?.discount_value || '0');
  const finalPrice = trekDetails?.has_discount ? (basePrice - discountValue) : basePrice;
  const formatDate = (dateString: string) => dateString
    ? new Date(dateString).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true })
    : 'N/A';

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col hover:shadow-md transition-shadow">
      <div className="p-6 flex flex-col md:flex-row items-center">
        {/* Left Side: Status & ID */}
        <div className=" md:w-32 flex flex-col items-center md:items-start space-y-3 mb-4 md:mb-0 border-r border-gray-100 pr-6">
          <div className="flex items-center space-x-2">
            <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
              isOngoing ? 'bg-emerald-100 text-emerald-700' : 
              isUpcoming ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-500'
            }`}>
              {isOngoing ? 'ONGOING' : status?.toUpperCase() || 'N/A'}
            </span>
            <div className="w-4 h-4 bg-emerald-500 rounded-full flex items-center justify-center">
              <i className="fas fa-check text-[8px] text-white"></i>
            </div>
          </div>
          <div className="text-xs font-bold text-gray-400"># {batch.tbr_id}</div>
          <div className="flex items-center space-x-2">
             <div className={`w-1.5 h-1.5 rounded-full ${isBookable ? 'bg-emerald-500' : 'bg-gray-400'}`}></div>
             <span className={`text-[10px] font-black uppercase tracking-widest ${isBookable ? 'text-emerald-600' : 'text-gray-400'}`}>
               {isOngoing ? 'LOCKED' : (isBookable ? 'BOOKABLE' : 'CLOSED')}
             </span>
          </div>
        </div>

        {/* Center: Trek Info */}
        <div className="flex-1 px-8 space-y-4 border-r border-gray-100">
           <div className="flex flex-col">
              <h3 className="text-xl font-black text-gray-900 leading-tight">{trekDetails?.title || 'Untitled Trek'}</h3>
              <div className="flex items-center text-indigo-600 text-xs font-bold mt-1">
                <i className="fas fa-location-dot mr-1.5"></i>
                {trekDetails?.destinationData?.name || 'Unknown Destination'}
              </div>
           </div>

           <div className="grid grid-cols-3 gap-8">
              <div>
                 <div className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">DEPARTURE</div>
                 <div className="text-sm font-black text-gray-800">{formatDate(batch.start_date)}</div>
              </div>
              <div>
                 <div className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">ARRIVAL</div>
                 <div className="text-sm font-black text-gray-800">{formatDate(batch.end_date)}</div>
              </div>
              <div>
                 <div className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">OPERATOR</div>
                 <div className="text-sm font-black text-gray-800">{trekDetails?.vendor?.user?.name || 'Unknown Vendor'}</div>
              </div>
           </div>
        </div>

        {/* Right: Pricing & Slots */}
        <div className=" md:w-48 px-8 flex flex-col items-center justify-center space-y-4">
           <div className="text-center">
              <div className="text-[9px] font-black text-gray-400 uppercase tracking-widest">PRICE / SLOT</div>
              <div className="text-3xl font-black text-indigo-600">₹{finalPrice.toLocaleString()}</div>
            {trekDetails?.has_discount && (
              <div className="text-xs text-gray-500 line-through">₹{basePrice.toLocaleString()}</div>
            )}
           </div>
           <div className="text-[10px] font-black text-indigo-900 uppercase">
              <span className="text-indigo-600">{batch.booked_slots}</span> / {batch.capacity} SLOTS
           </div>
        </div>

        {/* Actions Stack */}
        <div className=" md:w-48 pl-8 flex flex-col space-y-2">
           <button 
             onClick={() => onOpenDetails(batch.tbr_id)}
             className=" py-2.5 bg-indigo-600 text-white rounded-lg text-xs font-black uppercase tracking-widest hover:bg-indigo-700 transition shadow-sm"
           >
             TREK DETAILS
           </button>
           <button 
             onClick={() => onOpenFinancials(batch.tbr_id)}
             className=" py-2.5 bg-white text-indigo-600 border border-indigo-200 rounded-lg text-xs font-black uppercase tracking-widest hover:bg-indigo-50 transition shadow-sm"
           >
             BOOKINGS
           </button>
           {isUpcoming && (
             <button className=" py-2.5 bg-white text-red-600 border border-red-100 rounded-lg text-xs font-black uppercase tracking-widest hover:bg-red-50 transition shadow-sm">
               CANCEL TBR
             </button>
           )}
        </div>
      </div>

      {/* Footer */}
      <div className="bg-gray-50/80 px-6 py-2 border-t border-gray-100 flex justify-between items-center">
         <div className="flex space-x-6">
            <div className="text-[9px] font-black text-gray-500 uppercase tracking-widest">
              POLICY: <span className="text-indigo-600">{trekDetails?.duration || 'N/A'}</span>
            </div>
            <div className="text-[9px] font-black text-gray-500 uppercase tracking-widest">
              APPROVED BY: <span className="text-indigo-600">{'Admin'}</span>
            </div>
         </div>
         <div className="text-[8px] text-gray-300 font-bold uppercase tracking-widest">
            REF_{batch.tbr_id}
         </div>
      </div>
    </div>
  );
};

export default TrekCard;
