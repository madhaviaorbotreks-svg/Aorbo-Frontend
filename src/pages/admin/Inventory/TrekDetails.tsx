
import React, { useEffect, useState } from 'react';
import { Trek, TrekStatus, Accommodation } from '../../../Type/inventoryTypes';
import { MOCK_TREKS } from './inventoryData';

interface TrekDetailsProps {
  tbrId: string;
  onBack: () => void;
  onOpenTrek: (id: string) => void;
}

const TrekDetails: React.FC<TrekDetailsProps> = ({ tbrId, onBack, onOpenTrek }) => {
  const initialTrek = MOCK_TREKS.find(t => t.id === tbrId);
  const [trek, setTrek] = useState<Trek | null>(initialTrek || null);
  const [isEditingCaptain, setIsEditingCaptain] = useState(false);
  const [isEditingAccommodation, setIsEditingAccommodation] = useState(false);

  // Local state for editing to prevent immediate global state mutation
  const [tempCaptain, setTempCaptain] = useState(trek?.captain || { name: '', phone: '', email: '' });
  const [tempAccommodations, setTempAccommodations] = useState<Accommodation[]>(trek?.accommodations || []);

  // Auto-scroll to top when trek ID changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const newTrek = MOCK_TREKS.find(t => t.id === tbrId) || null;
    setTrek(newTrek);
    if (newTrek) {
      setTempCaptain(newTrek.captain);
      setTempAccommodations(newTrek.accommodations);
    }
  }, [tbrId]);

  if (!trek) return <div className="p-8 text-center font-bold text-gray-400">Trek not found</div>;

  const linkedTreks = trek.seriesId ? MOCK_TREKS.filter(t => t.seriesId === trek.seriesId && t.id !== trek.id) : [];

  const statusColors: any = {
    [TrekStatus.UPCOMING]: 'bg-blue-100 text-blue-700',
    [TrekStatus.ACTIVE]: 'bg-green-100 text-green-700 border border-green-200',
    [TrekStatus.COMPLETED]: 'bg-gray-100 text-gray-600',
    [TrekStatus.CANCELLED]: 'bg-red-100 text-red-700',
  };

  const handleSaveCaptain = () => {
    setTrek(prev => prev ? { ...prev, captain: tempCaptain } : null);
    setIsEditingCaptain(false);
  };

  const handleSaveAccommodations = () => {
    setTrek(prev => prev ? { ...prev, accommodations: tempAccommodations } : null);
    setIsEditingAccommodation(false);
  };

  const addAccommodationNight = () => {
    const nextNight = tempAccommodations.length > 0 
      ? Math.max(...tempAccommodations.map(a => a.night)) + 1 
      : 1;
    setTempAccommodations([...tempAccommodations, { night: nextNight, details: '' }]);
  };

  const removeAccommodationNight = (night: number) => {
    setTempAccommodations(tempAccommodations.filter(a => a.night !== night));
  };

  const updateAccommodationDetail = (night: number, details: string) => {
    setTempAccommodations(tempAccommodations.map(a => a.night === night ? { ...a, details } : a));
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-top-4 duration-500 pb-20">
      {/* Header Bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-full transition">
            <i className="fas fa-arrow-left text-gray-600"></i>
          </button>
          <div>
            <div className="flex items-center space-x-3">
              <span className="text-xs font-bold text-gray-400">{trek.id}</span>
              <span className="px-2 py-0.5 bg-indigo-100 text-indigo-700 text-[10px] font-black uppercase rounded">
                {trek.policy} POLICY
              </span>
            </div>
            <h2 className="text-2xl font-black text-gray-900 leading-tight">{trek.serviceName}</h2>
          </div>
        </div>
        <div className="flex space-x-3">
          <button className="flex items-center px-4 py-2 bg-white border border-indigo-100 rounded-xl text-indigo-600 font-bold text-sm hover:bg-indigo-50 transition shadow-sm">
            <i className="fas fa-edit mr-2"></i> Edit Details
          </button>
          <button className="flex items-center px-4 py-2 bg-white border border-gray-100 rounded-xl text-gray-600 font-bold text-sm hover:bg-gray-50 transition shadow-sm">
            <i className="fas fa-history mr-2"></i> Logs
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Section */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Gallery Section */}
          <section className="space-y-4">
            <div className="flex items-center text-[10px] font-black text-indigo-600 uppercase tracking-widest mb-2">
              <i className="fas fa-images mr-2"></i> Gallery & Media
            </div>
            <div className="grid grid-cols-4 gap-4 h-[400px]">
              <div className="col-span-2 row-span-2 relative rounded-[2rem] overflow-hidden shadow-lg border border-gray-100">
                {trek.gallery[0].type === 'video' ? (
                  <video src={trek.gallery[0].url} className="w-full h-full object-cover" controls autoPlay muted loop />
                ) : (
                  <img src={trek.gallery[0].url} className="w-full h-full object-cover" />
                )}
                <div className="absolute top-4 right-4 bg-black/40 p-2 rounded-full text-white backdrop-blur-sm">
                  <i className="fas fa-volume-mute"></i>
                </div>
              </div>
              {trek.gallery.slice(1, 5).map((item, idx) => (
                <div key={idx} className="relative rounded-2xl overflow-hidden shadow-md border border-gray-100 group">
                  <img src={item.url} className="w-full h-full object-cover group-hover:scale-110 transition duration-500" />
                </div>
              ))}
            </div>
          </section>

          {/* Route Map - Dark Theme */}
          <section className="bg-[#0b1222] p-10 rounded-[3rem] shadow-2xl text-white">
            <h3 className="text-indigo-400 text-xs font-black uppercase tracking-widest flex items-center mb-10">
              <i className="fas fa-route mr-3"></i> Route Map & Batches
            </h3>
            <div className="relative pl-10 space-y-12">
              <div className="absolute left-[2.25rem] top-2 bottom-2 w-px bg-white/20 border-l border-dashed"></div>
              {trek.routeMap.map((stop, i) => (
                <div key={i} className="relative flex items-start">
                  <div className={`absolute -left-10 mt-1 h-5 w-5 rounded-full z-10 border-4 border-[#0b1222] ${
                    stop.type === 'BOARDING' ? 'bg-emerald-500' : stop.type === 'TREK POINT' ? 'bg-indigo-500' : 'bg-red-500'
                  }`}></div>
                  <div>
                    <div className="flex items-center space-x-3 mb-1">
                      <span className="text-[10px] font-black uppercase tracking-widest opacity-60">
                        {stop.type} {stop.mode && `• ${stop.mode}`}
                      </span>
                    </div>
                    <div className="text-xl font-black">{stop.location}</div>
                    <div className="text-sm opacity-50 font-bold">{trek.departureDate}, {stop.dateTime}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Itinerary */}
          <section className="space-y-6">
            <h3 className="text-indigo-600 text-xs font-black uppercase tracking-widest flex items-center">
              <i className="fas fa-map-marked mr-3"></i> Detailed Itinerary
            </h3>
            <div className="space-y-4">
              {trek.itinerary.map(day => (
                <div key={day.day} className="bg-white rounded-3xl border border-gray-100 p-8 shadow-sm hover:shadow-md transition group">
                  <div className="flex items-start space-x-8">
                    <span className="px-3 py-1 bg-indigo-600 text-white text-[10px] font-black rounded-lg shrink-0 uppercase tracking-widest">
                      DAY {day.day}
                    </span>
                    <div className="flex-1">
                      <h4 className="text-xl font-black text-gray-900 mb-6 group-hover:text-indigo-600 transition">{day.title}</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-12">
                        {day.activities.map((act, i) => (
                          <div key={i} className="flex items-center text-sm font-bold text-gray-600">
                            <i className="fas fa-check-circle text-emerald-500 mr-3 opacity-60"></i>
                            {act}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Linked TBRs (Other Recurring Batches) */}
          {linkedTreks.length > 0 && (
            <section className="pt-12 border-t space-y-8">
              <div className="flex items-center justify-between">
                <h3 className="text-gray-900 text-xl font-black flex items-center">
                  <i className="fas fa-sync-alt mr-3 text-indigo-500 animate-spin-slow"></i> Other Recurring Batches
                </h3>
                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Series ID: {trek.seriesId}</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {linkedTreks.map(t => (
                  <div 
                    key={t.id} 
                    onClick={() => onOpenTrek(t.id)} 
                    className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm hover:border-indigo-300 hover:shadow-xl transition-all cursor-pointer group"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <div className="text-[10px] font-black text-gray-400 uppercase tracking-tighter">{t.id}</div>
                        <div className="text-sm font-black text-gray-800">{t.departureDate}</div>
                      </div>
                      <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase ${statusColors[t.status]}`}>
                        {t.status}
                      </span>
                    </div>
                    <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden mb-2">
                      <div className="bg-indigo-500 h-full transition-all duration-1000" style={{ width: `${(t.slots.booked/t.slots.total)*100}%` }}></div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-[9px] font-black text-gray-400 uppercase">{t.slots.booked}/{t.slots.total} Slots Filled</span>
                      <i className="fas fa-chevron-right text-gray-200 group-hover:text-indigo-400 transition text-xs"></i>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Right Sidebar */}
        <div className="space-y-8">
          {/* Overview Card */}
          <div className="bg-white p-10 rounded-[2.5rem] border shadow-2xl shadow-indigo-100/40 space-y-10">
             <div className="bg-amber-50 p-6 rounded-3xl border border-amber-200 border-dashed relative overflow-hidden">
                <div className="absolute top-0 right-0 p-1 opacity-10">
                  <i className="fas fa-award text-4xl text-amber-600"></i>
                </div>
                <div className="text-[9px] font-black text-amber-600 uppercase tracking-widest mb-2">PREMIUM CTA BADGE</div>
                <span className="px-4 py-2 bg-amber-500 text-white text-xs font-black uppercase rounded-xl shadow-lg shadow-amber-200">
                  BESTSELLER
                </span>
             </div>

             <div className="space-y-8">
                <div>
                   <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Departure From</div>
                   <div className="flex flex-wrap gap-2">
                      {trek.sourceCities.map(city => (
                        <span key={city} className="px-4 py-2 bg-indigo-50 text-indigo-700 text-xs font-black rounded-2xl border border-indigo-100">
                          {city}
                        </span>
                      ))}
                   </div>
                </div>

                <div className="flex items-start space-x-5">
                   <div className="h-12 w-12 bg-indigo-600 text-white rounded-2xl flex items-center justify-center shrink-0 shadow-lg shadow-indigo-200">
                      <i className="fas fa-location-dot"></i>
                   </div>
                   <div>
                      <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-0.5">Destination</div>
                      <div className="text-lg font-black text-gray-900 leading-tight">{trek.destinations[0]}</div>
                   </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                   <div className="bg-gray-50/80 p-5 rounded-3xl border border-gray-100">
                      <div className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Capacity</div>
                      <div className="text-md font-black text-gray-900">{trek.slots.total} Seats</div>
                   </div>
                   <div className="bg-gray-50/80 p-5 rounded-3xl border border-gray-100">
                      <div className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Duration</div>
                      <div className="text-md font-black text-gray-900">{trek.duration}</div>
                   </div>
                </div>

                {/* Lead Trek Captain Section */}
                <div className="space-y-4">
                   <div className="flex items-center justify-between">
                     <div className="text-orange-600 text-[10px] font-black uppercase tracking-widest flex items-center">
                       <i className="fas fa-user-tie mr-2"></i> Lead Trek Captain
                     </div>
                     {!isEditingCaptain ? (
                       <button onClick={() => setIsEditingCaptain(true)} className="text-indigo-600 text-[10px] font-black uppercase hover:underline">
                         Edit
                       </button>
                     ) : (
                       <div className="flex space-x-2">
                         <button onClick={handleSaveCaptain} className="text-emerald-600 text-[10px] font-black uppercase hover:underline">
                           Save
                         </button>
                         <button onClick={() => { setIsEditingCaptain(false); setTempCaptain(trek.captain); }} className="text-red-600 text-[10px] font-black uppercase hover:underline">
                           Cancel
                         </button>
                       </div>
                     )}
                   </div>
                   
                   <div className="p-6 bg-white rounded-3xl border border-orange-100 space-y-4 shadow-sm relative overflow-hidden">
                      <div className="absolute top-0 right-0 -mr-4 -mt-4 h-12 w-12 bg-orange-50 rounded-full"></div>
                      {!isEditingCaptain ? (
                        <>
                          <div className="text-md font-black text-gray-900 uppercase tracking-tight">{trek.captain.name}</div>
                          <div className="space-y-2">
                             <div className="text-xs text-gray-500 font-bold flex items-center"><i className="fas fa-phone-alt mr-3 text-indigo-400"></i> {trek.captain.phone}</div>
                             <div className="text-xs text-gray-500 font-bold flex items-center"><i className="fas fa-envelope mr-3 text-indigo-400"></i> {trek.captain.email}</div>
                          </div>
                        </>
                      ) : (
                        <div className="space-y-3 relative z-10">
                          <div>
                            <label className="text-[8px] font-black text-gray-400 uppercase">Name</label>
                            <input 
                              type="text" 
                              className="w-full text-sm font-bold border-b border-gray-100 focus:border-indigo-500 outline-none pb-1"
                              value={tempCaptain.name}
                              onChange={(e) => setTempCaptain({ ...tempCaptain, name: e.target.value })}
                            />
                          </div>
                          <div>
                            <label className="text-[8px] font-black text-gray-400 uppercase">Phone</label>
                            <input 
                              type="text" 
                              className="w-full text-xs font-bold border-b border-gray-100 focus:border-indigo-500 outline-none pb-1"
                              value={tempCaptain.phone}
                              onChange={(e) => setTempCaptain({ ...tempCaptain, phone: e.target.value })}
                            />
                          </div>
                          <div>
                            <label className="text-[8px] font-black text-gray-400 uppercase">Email</label>
                            <input 
                              type="email" 
                              className="w-full text-xs font-bold border-b border-gray-100 focus:border-indigo-500 outline-none pb-1"
                              value={tempCaptain.email}
                              onChange={(e) => setTempCaptain({ ...tempCaptain, email: e.target.value })}
                            />
                          </div>
                        </div>
                      )}
                   </div>
                </div>

                <div className="bg-emerald-50/50 p-8 rounded-[3rem] border border-emerald-100 shadow-inner">
                   <div className="text-[10px] font-black text-emerald-700 uppercase tracking-widest mb-6">Pricing Highlights</div>
                   <div className="flex flex-col mb-4">
                     <span className="text-[9px] font-black text-gray-400 uppercase">Standard Base Price</span>
                     <span className="text-lg text-gray-400 line-through font-bold">₹{trek.pricing.original.toLocaleString()}</span>
                   </div>
                   <div className="flex items-end justify-between">
                      <div className="flex flex-col">
                        <span className="text-[9px] font-black text-emerald-700 uppercase">Discounted Fare (Per Head)</span>
                        <span className="text-4xl font-black text-emerald-900 leading-none">₹{trek.pricing.discounted?.toLocaleString()}</span>
                      </div>
                      <span className="px-3 py-1.5 bg-emerald-100 text-emerald-700 text-[10px] font-black rounded-xl shadow-sm">
                        ₹{trek.pricing.original - (trek.pricing.discounted || 0)} OFF
                      </span>
                   </div>
                </div>
             </div>
          </div>

          {/* Accommodation List in Sidebar */}
          <div className="bg-white p-10 rounded-[2.5rem] border shadow-sm space-y-8">
             <div className="flex items-center justify-between">
               <div className="flex items-center text-indigo-600 text-xs font-black uppercase tracking-widest">
                 <i className="fas fa-bed mr-2"></i> Accommodations
               </div>
               {!isEditingAccommodation ? (
                 <button onClick={() => setIsEditingAccommodation(true)} className="text-indigo-600 text-[10px] font-black uppercase hover:underline">
                   Edit
                 </button>
               ) : (
                 <div className="flex space-x-2">
                   <button onClick={handleSaveAccommodations} className="text-emerald-600 text-[10px] font-black uppercase hover:underline">
                     Save
                   </button>
                   <button onClick={() => { setIsEditingAccommodation(false); setTempAccommodations(trek.accommodations); }} className="text-red-600 text-[10px] font-black uppercase hover:underline">
                     Cancel
                   </button>
                 </div>
               )}
             </div>
             
             <div className="space-y-4">
                {(!isEditingAccommodation ? trek.accommodations : tempAccommodations).map((acc, index) => (
                  <div key={acc.night} className="relative flex items-center space-x-5 p-5 bg-gray-50 rounded-3xl hover:bg-indigo-50/30 transition group cursor-default">
                     <div className="h-7 w-7 rounded-full bg-white flex items-center justify-center border border-indigo-100 group-hover:bg-indigo-600 group-hover:border-indigo-600 transition shadow-sm shrink-0">
                        <i className="fas fa-check text-[10px] text-indigo-600 group-hover:text-white transition"></i>
                     </div>
                     <div className="flex-1 text-xs font-black text-gray-700 leading-tight">
                        <span className="text-indigo-500 uppercase block text-[8px] mb-0.5">NIGHT {acc.night}</span>
                        {!isEditingAccommodation ? (
                          acc.details
                        ) : (
                          <input 
                            type="text" 
                            className="w-full bg-transparent border-b border-gray-200 focus:border-indigo-500 outline-none pb-1"
                            value={acc.details}
                            onChange={(e) => updateAccommodationDetail(acc.night, e.target.value)}
                            placeholder="Add accommodation details..."
                          />
                        )}
                     </div>
                     {isEditingAccommodation && (
                       <button 
                         onClick={() => removeAccommodationNight(acc.night)} 
                         className="p-1 text-red-400 hover:text-red-600 transition"
                       >
                         <i className="fas fa-times"></i>
                       </button>
                     )}
                  </div>
                ))}

                {isEditingAccommodation && (
                  <button 
                    onClick={addAccommodationNight}
                    className="w-full py-4 border-2 border-dashed border-gray-200 rounded-3xl text-gray-400 hover:border-indigo-300 hover:text-indigo-500 transition font-bold text-xs"
                  >
                    <i className="fas fa-plus mr-2"></i> Add Night
                  </button>
                )}
             </div>
          </div>

          {/* Vendor Profile */}
          <div className="bg-white p-10 rounded-[2.5rem] border shadow-sm space-y-8">
             <div className="flex items-center justify-between text-indigo-600 text-xs font-black uppercase tracking-widest">
               <span>Vendor Profile</span>
               <span className="text-[8px] text-gray-400 font-bold tracking-tighter">(READ ONLY)</span>
             </div>
             <div className="flex items-center space-x-5">
                <img src={trek.operator.logo} className="h-20 w-20 rounded-[2rem] border-4 border-white shadow-xl object-cover" />
                <div>
                   <div className="text-xl font-black text-gray-900 leading-none mb-2">{trek.operator.name}</div>
                   <div className="flex items-center space-x-3">
                      <span className="px-3 py-1 bg-indigo-600 text-white text-[10px] font-black rounded-lg uppercase tracking-widest">{trek.operator.tier}</span>
                      <span className="text-[10px] font-black text-gray-300">V1.4.2</span>
                   </div>
                </div>
             </div>
             <div className="space-y-4 pt-6 border-t border-dashed">
                <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Credibility & Rating</div>
                <div className="bg-amber-50/50 p-5 rounded-3xl border border-amber-100 flex items-center space-x-4">
                   <div className="h-10 w-10 bg-amber-400 text-white rounded-full flex items-center justify-center text-lg shadow-lg shadow-amber-200">
                     <i className="fas fa-star"></i>
                   </div>
                   <div>
                     <span className="text-2xl font-black text-gray-800">{trek.operator.credibilityScore}</span>
                     <span className="text-xs text-amber-600 font-bold ml-1">/ 5.0 Rating</span>
                   </div>
                </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrekDetails;
