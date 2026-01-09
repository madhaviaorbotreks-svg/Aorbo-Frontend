import React, { useState, useEffect } from 'react';
import { Trek, TrekStatus } from '../../../Type/inventoryTypes';

interface TrekDetailsProps {
  trek: Trek;
  onBack: () => void;
  onOpenTrek: (id: string) => void;
}

interface Accommodation {
  night: number;
  details: string;
}

const TrekDetails: React.FC<TrekDetailsProps> = ({ trek, onBack, onOpenTrek }) => {
  const [isEditingCaptain, setIsEditingCaptain] = useState(false);
  const [isEditingAccommodation, setIsEditingAccommodation] = useState(false);
  const [tempCaptain, setTempCaptain] = useState({ name: '', phone: '', email: '' });
  const [tempAccommodations, setTempAccommodations] = useState<Accommodation[]>([]);

  // Extract data from the new structure
  const batch = trek; // The main object is actually a batch
  const trekDetails = trek.trek; // Trek details are nested

  // Initialize data from API
  useEffect(() => {
    if (trekDetails?.captain) {
      setTempCaptain({
        name: trekDetails.captain.name || '',
        phone: trekDetails.captain.phone || '',
        email: trekDetails.captain.email || ''
      });
    }

    // Mock accommodations since API doesn't provide them
    const mockAccommodations: Accommodation[] = [
      { night: 1, details: 'Hotel accommodation with twin sharing' },
      { night: 2, details: 'Camp stay with sleeping bags' },
    ];
    setTempAccommodations(mockAccommodations);
  }, [trek]);

  if (!trek || !trekDetails) return <div className="p-8 text-center font-bold text-gray-400">Trek not found</div>;

  // Get other batches for the same trek
  const linkedTreks = trek.all_batches?.filter(b => b.tbr_id !== batch.tbr_id) || [];

  const statusColors: any = {
    'upcoming': 'bg-blue-100 text-blue-700',
    'active': 'bg-green-100 text-green-700 border border-green-200',
    'ongoing': 'bg-emerald-100 text-emerald-700',
    'completed': 'bg-gray-100 text-gray-600',
    'cancelled': 'bg-red-100 text-red-700',
    'approved': 'bg-green-100 text-green-700',
  };

  const handleSaveCaptain = () => {
    // API call to update captain would go here
    setIsEditingCaptain(false);
  };

  const handleSaveAccommodations = () => {
    // API call to update accommodations would go here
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

  // Format dates
  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', { 
      day: '2-digit', 
      month: 'short', 
      year: 'numeric' 
    });
  };

  // Get trek stages for route map
  const trekStages = trek.trek_stages || [];

  // Get images from API
  const images = trekDetails.images || [];
  const coverImage = images.find(img => img.is_cover) || images[0];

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
              <span className="text-xs font-bold text-gray-400">{batch.tbr_id}</span>
              <span className="px-2 py-0.5 bg-indigo-100 text-indigo-700 text-[10px] font-black uppercase rounded">
                STANDARD POLICY
              </span>
            </div>
            <h2 className="text-2xl font-black text-gray-900 leading-tight">{trekDetails.title}</h2>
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
                {coverImage ? (
                  <img src={`${import.meta.env.VITE_IMAGE_URL}${coverImage.url}`} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-gray-100 flex items-center justify-center">
                    <i className="fas fa-mountain text-4xl text-gray-300"></i>
                  </div>
                )}
              </div>
              {images.slice(1, 5).map((item, idx) => (
                <div key={idx} className="relative rounded-2xl overflow-hidden shadow-md border border-gray-100 group">
                  <img src={`${import.meta.env.VITE_IMAGE_URL}/${item.url}`} className="w-full h-full object-cover group-hover:scale-110 transition duration-500" />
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
              {trekStages.map((stage, i) => (
                <div key={i} className="relative flex items-start">
                  <div className={`absolute -left-10 mt-1 h-5 w-5 rounded-full z-10 border-4 border-[#0b1222] ${
                    stage.stage_name === 'boarding' ? 'bg-emerald-500' : stage.stage_name === 'meeting' ? 'bg-indigo-500' : 'bg-red-500'
                  }`}></div>
                  <div>
                    <div className="flex items-center space-x-3 mb-1">
                      <span className="text-[10px] font-black uppercase tracking-widest opacity-60">
                        {stage.stage_name.toUpperCase()} • {stage.means_of_transport}
                      </span>
                    </div>
                    <div className="text-xl font-black">{stage.destination}</div>
                    <div className="text-sm opacity-50 font-bold">{stage.date_time}</div>
                    {stage.city && (
                      <div className="text-xs opacity-70 mt-1">
                        <i className="fas fa-map-marker-alt mr-1"></i> {stage.city.cityName}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Inclusions & Exclusions */}
          <section className="space-y-6">
            <h3 className="text-indigo-600 text-xs font-black uppercase tracking-widest flex items-center">
              <i className="fas fa-check-circle mr-3"></i> Inclusions & Exclusions
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-emerald-50 p-8 rounded-[2rem] border border-emerald-100">
                <h4 className="text-emerald-700 text-sm font-black uppercase tracking-widest mb-4">Inclusions</h4>
                <div className="space-y-3">
                  {trekDetails.inclusions_data?.map((item, index) => (
                    <div key={index} className="flex items-center text-sm font-bold text-gray-700">
                      <i className="fas fa-check-circle text-emerald-500 mr-3"></i>
                      {item.name}
                    </div>
                  ))}
                </div>
              </div>
              <div className="bg-red-50 p-8 rounded-[2rem] border border-red-100">
                <h4 className="text-red-700 text-sm font-black uppercase tracking-widest mb-4">Exclusions</h4>
                <div className="space-y-3">
                  {trekDetails.exclusions?.map((item, index) => (
                    <div key={index} className="flex items-center text-sm font-bold text-gray-700">
                      <i className="fas fa-times-circle text-red-500 mr-3"></i>
                      {item}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Activities */}
          <section className="space-y-6">
            <h3 className="text-indigo-600 text-xs font-black uppercase tracking-widest flex items-center">
              <i className="fas fa-hiking mr-3"></i> Activities
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {trekDetails.activities_data?.map((activity, index) => (
                <div key={index} className="bg-white p-6 rounded-[1.5rem] border border-gray-100 shadow-sm hover:shadow-md transition">
                  <div className="text-sm font-black text-gray-900">{activity.name}</div>
                  <div className="text-xs text-indigo-600 font-bold mt-1">{activity.category_name}</div>
                </div>
              ))}
            </div>
          </section>

          {/* Linked TBRs (Other Batches) */}
          {linkedTreks.length > 0 && (
            <section className="pt-12 border-t space-y-8">
              <div className="flex items-center justify-between">
                <h3 className="text-gray-900 text-xl font-black flex items-center">
                  <i className="fas fa-sync-alt mr-3 text-indigo-500 animate-spin-slow"></i> Other Batches
                </h3>
                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Trek ID: {trekDetails.id}</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {linkedTreks.map(t => (
                  <div 
                    key={t.tbr_id} 
                    onClick={() => onOpenTrek(t.tbr_id)} 
                    className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm hover:border-indigo-300 hover:shadow-xl transition-all cursor-pointer group"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <div className="text-[10px] font-black text-gray-400 uppercase tracking-tighter">{t.tbr_id}</div>
                        <div className="text-sm font-black text-gray-800">{formatDate(t.start_date)}</div>
                      </div>
                      <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase bg-gray-100 text-gray-600`}>
                        BATCH
                      </span>
                    </div>
                    <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden mb-2">
                      <div className="bg-indigo-500 h-full transition-all duration-1000" style={{ width: `${(t.booked_slots/t.capacity)*100}%` }}></div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-[9px] font-black text-gray-400 uppercase">{t.booked_slots}/{t.capacity} Slots Filled</span>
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
                <div className="text-[9px] font-black text-amber-600 uppercase tracking-widest mb-2">TREK STATUS</div>
                <span className={`px-4 py-2 rounded-xl shadow-lg text-xs font-black uppercase ${
                  trekDetails.trek_status === 'approved' ? 'bg-green-100 text-green-700 shadow-green-200' :
                  trekDetails.status === 'active' ? 'bg-emerald-100 text-emerald-700 shadow-emerald-200' :
                  'bg-blue-100 text-blue-700 shadow-blue-200'
                }`}>
                  {trekDetails.trek_status || trekDetails.status || 'PENDING'}
                </span>
             </div>

             <div className="space-y-8">
                <div>
                   <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Departure Cities</div>
                   <div className="flex flex-wrap gap-2">
                      {trekDetails.cities_data?.map(city => (
                        <span key={city.id} className="px-4 py-2 bg-indigo-50 text-indigo-700 text-xs font-black rounded-2xl border border-indigo-100">
                          {city.cityName}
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
                      <div className="text-lg font-black text-gray-900 leading-tight">{trekDetails.destinationData?.name || 'Unknown Destination'}</div>
                   </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                   <div className="bg-gray-50/80 p-5 rounded-3xl border border-gray-100">
                      <div className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Capacity</div>
                      <div className="text-md font-black text-gray-900">{batch.capacity} Seats</div>
                   </div>
                   <div className="bg-gray-50/80 p-5 rounded-3xl border border-gray-100">
                      <div className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Duration</div>
                      <div className="text-md font-black text-gray-900"> {trekDetails.duration_days}D/{trekDetails.duration_nights}N </div>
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
                         <button onClick={() => { setIsEditingCaptain(false); setTempCaptain(trekDetails.captain || { name: '', phone: '', email: '' }); }} className="text-red-600 text-[10px] font-black uppercase hover:underline">
                           Cancel
                         </button>
                       </div>
                     )}
                   </div>
                   
                   <div className="p-6 bg-white rounded-3xl border border-orange-100 space-y-4 shadow-sm relative overflow-hidden">
                      <div className="absolute top-0 right-0 -mr-4 -mt-4 h-12 w-12 bg-orange-50 rounded-full"></div>
                      {!isEditingCaptain ? (
                        <>
                          <div className="text-md font-black text-gray-900 uppercase tracking-tight">{trekDetails.captain?.name || 'Not Assigned'}</div>
                          <div className="space-y-2">
                             <div className="text-xs text-gray-500 font-bold flex items-center"><i className="fas fa-phone-alt mr-3 text-indigo-400"></i> {trekDetails.captain?.phone || 'N/A'}</div>
                             <div className="text-xs text-gray-500 font-bold flex items-center"><i className="fas fa-envelope mr-3 text-indigo-400"></i> {trekDetails.captain?.email || 'N/A'}</div>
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
                     <span className="text-lg text-gray-400 line-through font-bold">₹{parseFloat(trekDetails.base_price || '0').toLocaleString()}</span>
                   </div>
                   <div className="flex items-end justify-between">
                      <div className="flex flex-col">
                        <span className="text-[9px] font-black text-emerald-700 uppercase">Discounted Fare (Per Head)</span>
                        <span className="text-4xl font-black text-emerald-900 leading-none">₹{(parseFloat(trekDetails.base_price || '0') - (trekDetails.has_discount ? parseFloat(trekDetails.discount_value || '0') : 0)).toLocaleString()}</span>
                      </div>
                      <span className="px-3 py-1.5 bg-emerald-100 text-emerald-700 text-[10px] font-black rounded-xl shadow-sm">
                        ₹{trekDetails.discount_value} OFF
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
                   <button onClick={() => { setIsEditingAccommodation(false); setTempAccommodations(tempAccommodations); }} className="text-red-600 text-[10px] font-black uppercase hover:underline">
                     Cancel
                   </button>
                 </div>
               )}
             </div>
             
             <div className="space-y-4">
                {tempAccommodations.map((acc) => (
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
                <div className="h-20 w-20 rounded-[2rem] border-4 border-white shadow-xl bg-indigo-100 flex items-center justify-center">
                  <i className="fas fa-building text-2xl text-indigo-500"></i>
                </div>
                <div>
                   <div className="text-xl font-black text-gray-900 leading-none mb-2">
                     {trekDetails.vendor?.user?.name || 'Unknown Vendor'}
                   </div>
                   <div className="flex items-center space-x-3">
                      <span className="px-3 py-1 bg-indigo-600 text-white text-[10px] font-black rounded-lg uppercase tracking-widest">
                        {trekDetails.vendor?.status || 'active'}
                      </span>
                      <span className="text-[10px] font-black text-gray-300">ID: {trekDetails.vendor?.id}</span>
                   </div>
                </div>
             </div>
             <div className="space-y-4 pt-6 border-t border-dashed">
                <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Contact Information</div>
                <div className="space-y-3">
                  <div className="flex items-center text-sm text-gray-600">
                    <i className="fas fa-envelope text-indigo-400 mr-3 w-5"></i>
                    {trekDetails.vendor?.user?.email || 'N/A'}
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <i className="fas fa-phone text-indigo-400 mr-3 w-5"></i>
                    {trekDetails.vendor?.user?.phone || 'N/A'}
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
