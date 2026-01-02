
import React from 'react';
import { Trek, TrekStatus, TrekPolicy } from '../../../Type/inventoryTypes';

interface TrekCardProps {
  trek: Trek;
  onOpenFinancials: (tbrId: string) => void;
  onOpenDetails: (tbrId: string) => void;
}

const TrekCard: React.FC<TrekCardProps> = ({ trek, onOpenFinancials, onOpenDetails }) => {
  const isOngoing = trek.status === TrekStatus.ACTIVE;
  const isUpcoming = trek.status === TrekStatus.UPCOMING;
  const isBookable = trek.status !== TrekStatus.COMPLETED && trek.status !== TrekStatus.CANCELLED;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col hover:shadow-md transition-shadow">
      <div className="p-6 flex flex-col md:flex-row items-center">
        {/* Left Side: Status & ID */}
        <div className="w-full md:w-32 flex flex-col items-center md:items-start space-y-3 mb-4 md:mb-0 border-r border-gray-100 pr-6">
          <div className="flex items-center space-x-2">
            <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
              isOngoing ? 'bg-emerald-100 text-emerald-700' : 
              isUpcoming ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-500'
            }`}>
              {isOngoing ? 'ONGOING' : trek.status.toUpperCase()}
            </span>
            <div className="w-4 h-4 bg-emerald-500 rounded-full flex items-center justify-center">
              <i className="fas fa-check text-[8px] text-white"></i>
            </div>
          </div>
          <div className="text-xs font-bold text-gray-400"># {trek.id}</div>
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
              <h3 className="text-xl font-black text-gray-900 leading-tight">{trek.serviceName}</h3>
              <div className="flex items-center text-indigo-600 text-xs font-bold mt-1">
                <i className="fas fa-location-dot mr-1.5"></i>
                {trek.destinations[0]}
              </div>
           </div>

           <div className="grid grid-cols-3 gap-8">
              <div>
                 <div className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">DEPARTURE</div>
                 <div className="text-sm font-black text-gray-800">{trek.departureDate}, {trek.departureTime}</div>
              </div>
              <div>
                 <div className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">ARRIVAL</div>
                 <div className="text-sm font-black text-gray-800">{trek.arrivalDate}, {trek.arrivalTime}</div>
              </div>
              <div>
                 <div className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">OPERATOR</div>
                 <div className="text-sm font-black text-gray-800">{trek.operator.name}</div>
              </div>
           </div>
        </div>

        {/* Right: Pricing & Slots */}
        <div className="w-full md:w-48 px-8 flex flex-col items-center justify-center space-y-4">
           <div className="text-center">
              <div className="text-[9px] font-black text-gray-400 uppercase tracking-widest">PRICE / SLOT</div>
              <div className="text-3xl font-black text-indigo-600">₹{trek.pricing.discounted?.toLocaleString()}</div>
           </div>
           <div className="text-[10px] font-black text-indigo-900 uppercase">
              <span className="text-indigo-600">{trek.slots.booked}</span> / {trek.slots.total} SLOTS
           </div>
        </div>

        {/* Actions Stack */}
        <div className="w-full md:w-48 pl-8 flex flex-col space-y-2">
           <button 
             onClick={() => onOpenDetails(trek.id)}
             className="w-full py-2.5 bg-indigo-600 text-white rounded-lg text-xs font-black uppercase tracking-widest hover:bg-indigo-700 transition shadow-sm"
           >
             TREK DETAILS
           </button>
           <button 
             onClick={() => onOpenFinancials(trek.id)}
             className="w-full py-2.5 bg-white text-indigo-600 border border-indigo-200 rounded-lg text-xs font-black uppercase tracking-widest hover:bg-indigo-50 transition shadow-sm"
           >
             BOOKINGS
           </button>
           {isUpcoming && (
             <button className="w-full py-2.5 bg-white text-red-600 border border-red-100 rounded-lg text-xs font-black uppercase tracking-widest hover:bg-red-50 transition shadow-sm">
               CANCEL TBR
             </button>
           )}
        </div>
      </div>

      {/* Footer */}
      <div className="bg-gray-50/80 px-6 py-2 border-t border-gray-100 flex justify-between items-center">
         <div className="flex space-x-6">
            <div className="text-[9px] font-black text-gray-500 uppercase tracking-widest">
              POLICY: <span className="text-indigo-600">{trek.policy.toUpperCase()}</span>
            </div>
            <div className="text-[9px] font-black text-gray-500 uppercase tracking-widest">
              APPROVED BY: <span className="text-indigo-600">{trek.approval.agentName.toUpperCase()}</span>
            </div>
         </div>
         <div className="text-[8px] text-gray-300 font-bold uppercase tracking-widest">
            REF_VH-NW-{trek.id.split('-').pop()}
         </div>
      </div>
    </div>
  );
};

export default TrekCard;
