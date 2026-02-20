
import React, { useState, useEffect, useRef } from 'react';
import {
  TBR,
  CancellationPolicy,
  TrekStage,
  Batch,
  LogEntry
} from '../../../Type/inventoryTypes';

import {
  X, History, Edit3, Play, MapPin, Calendar, CheckCircle2,
  XCircle, Mail, Phone, TrendingUp, Tag, Plus, Trash2, Save,
  Volume2, VolumeX, Info, Train, Bus, Car, Compass, BedDouble,
  Shield, User, CheckCircle, Star, ShieldCheck, Send,
  RefreshCw, ChevronRight
} from 'lucide-react';

interface LinkedTrek {
  id: string;
  departureDate: string;
  status: string;
  slots: { booked: number; total: number };
}

interface TrekDetailWindowProps {
  tbr: TBR;
  onClose: () => void;
  onApprove: (id: string) => void;
  onReject: (id: string, reason: string) => void;
  onEdit: (updatedData: TBR, log: LogEntry) => void;
  readOnly?: boolean;
  linkedTreks?: LinkedTrek[];
  onOpenTrek?: (id: string) => void;
}

const TRANSPORT_ICONS: Record<string, React.ReactNode> = {
  train: <Train size={12} />,
  bus: <Bus size={12} />,
  'mini bus': <Bus size={12} />,
  car: <Car size={12} />,
  trekking: <Compass size={12} />,
  none: null
};

const formatAuditDate = (dateStr: string) => {
  const date = new Date(dateStr);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const month = months[date.getMonth()];
  const day = date.getDate().toString().padStart(2, '0');
  const year = date.getFullYear();
  const time = date.toLocaleString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  return `${month} ${day} ${year}, ${time}`;
};

const StageItem = ({ stg, sIdx, isLast }: { stg: TrekStage, sIdx: number, isLast: boolean, key?: any }) => (
  <div className="flex flex-col">
    <div className="relative group flex items-start space-x-4 animate-in fade-in slide-in-from-left-2 duration-300">
      <div className={`mt-2 w-2.5 h-2.5 rounded-full shrink-0 ${stg.isBoardingPoint ? 'bg-green-400 shadow-[0_0_8px_rgba(74,222,128,0.5)]' :
        isLast ? 'bg-red-400 shadow-[0_0_8px_rgba(248,113,113,0.5)]' :
          'bg-blue-400 shadow-[0_0_8px_rgba(96,165,250,0.5)]'
        }`}></div>
      <div className="flex-1">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">
              {stg.isBoardingPoint ? 'Boarding' : isLast ? 'Return' : 'Trek Point'}
            </p>

            {stg.transport && stg.transport !== 'none' && (
              <div className="flex items-center space-x-1 bg-white/5 px-1.5 py-0.5 rounded text-[8px] font-bold text-slate-400 uppercase">
                {TRANSPORT_ICONS[stg.transport as string]}
                <span>{stg.transport}</span>
              </div>
            )}
          </div>
        </div>
        <div className="mt-1">
          <p className="text-sm font-bold text-white leading-tight">
            {stg.destination}{stg.cityName && <span className="text-slate-400 font-medium">, {stg.cityName}</span>}
          </p>
          <p className="text-[11px] text-slate-400 font-medium mt-0.5">{stg.dateTime ? formatAuditDate(stg.dateTime) : (stg.stageName || '')}</p>
        </div>
      </div>
    </div>
    {!isLast && <div className="h-10 border-l border-dashed border-white/20 ml-1.25 my-2"></div>}
  </div>
);

export default function TrekDetailWindow({
  tbr,
  onClose,
  onApprove,
  onReject,
  onEdit,
  readOnly = false,
  linkedTreks = [],
  onOpenTrek
}: TrekDetailWindowProps) {

  const [showRejectionModal, setShowRejectionModal] = useState(false);
  const [showLogsModal, setShowLogsModal] = useState(false);
  const [showConfirmApprove, setShowConfirmApprove] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [isVideoMuted, setIsVideoMuted] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [editData, setEditData] = useState<any>(() => JSON.parse(JSON.stringify(tbr)));

  // Sync state with prop updates (e.g., when full details are fetched)
  useEffect(() => {
    console.log('🔄 TrekDetailsPage: tbr prop changed');
    console.log('📋 TrekDetailsPage: tbr.bookings:', tbr?.bookings);
    console.log('📋 TrekDetailsPage: bookings length:', tbr?.bookings?.length);
    console.log('📋 TrekDetailsPage: bookings type:', typeof tbr?.bookings, Array.isArray(tbr?.bookings));
    setEditData(JSON.parse(JSON.stringify(tbr)));
  }, [tbr]);

  const handleFinalReject = () => {
    onReject(editData.id, rejectionReason);
    setShowRejectionModal(false);
    setShowSuccessModal(true);
  };

  const handleEditSave = () => {
    const log: LogEntry = {
      agentName: 'Admin User',
      agentId: 'ADM-001',
      timestamp: new Date().toLocaleString(),
      changes: "Bulk Update via Admin Panel",
      trekId: editData.id,
      trekName: editData.trekName,
      type: 'EDIT'
    };
    onEdit(editData, log);
    setIsEditing(false);
  };

  const handleListAction = (key: string, action: 'edit' | 'add' | 'delete', idx?: number, val?: string) => {
    const currentList = editData[key] || [];
    const newList = [...currentList];
    if (action === 'edit' && idx !== undefined && val !== undefined) newList[idx] = val;
    else if (action === 'add') newList.push('');
    else if (action === 'delete' && idx !== undefined) newList.splice(idx, 1);
    setEditData({ ...editData, [key]: newList });
  };

  const handleItineraryUpdate = (dayIdx: number, field: 'title' | 'activities', val: any) => {
    const newItinerary = [...(editData.itinerary || [])];
    if (field === 'title') newItinerary[dayIdx].title = val;
    else newItinerary[dayIdx].activities = typeof val === 'string' ? val.split(',').map((s: string) => s.trim()).filter(Boolean) : val;
    setEditData({ ...editData, itinerary: newItinerary });
  };

  const inputClass = (editable: boolean) =>
    `w-full rounded px-2 py-1 text-slate-800 transition-all ${editable && isEditing
      ? "bg-amber-50 border border-amber-300 focus:ring-1 focus:ring-amber-500 shadow-sm"
      : "bg-slate-50 border border-slate-200 outline-none"
    }`;

  const hasVideo = !!editData.videoUrl;
  const galleryDisplayItems = (editData.gallery || [
    'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&q=80',
    'https://images.unsplash.com/photo-1454496522488-7a8e488e8606?w=400&q=80',
    'https://images.unsplash.com/photo-1483728642347-6a581437a720?w=400&q=80',
    'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=400&q=80',
    'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=400&q=80'
  ]).slice(0, 5);

  const vendorName = editData.operator?.name || 'Unknown Operator';
  const emailBodyPreview = `Dear ${vendorName},\n\nWe have reviewed your submission (${editData.id}) and it has been rejected for the following reason(s):\n\n${rejectionReason || '[Your reason]'}\n\nRegards,\nTrek Quality Team`;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-white overflow-y-auto">
      <header className="sticky top-0 bg-white border-b border-slate-200 px-8 py-4 flex items-center justify-between z-10 shadow-sm">
        <div className="flex items-center space-x-6">
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors"><X size={24} className="text-slate-600" /></button>
          <div className="flex-1">
            <div className="flex items-center space-x-3 mb-1">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">#{editData.id}</span>
              <span className={`px-2 py-0.5 bg-blue-50 text-blue-600 text-[10px] font-bold rounded uppercase`}>
                {tbr.cancellationPolicy}
              </span>
            </div>
            {isEditing ? (
              <input value={editData.trekName} onChange={e => setEditData({ ...editData, trekName: e.target.value })} className={`${inputClass(true)} text-xl font-bold py-1 max-w-xl`} />
            ) : (
              <h1 className="text-2xl font-bold text-slate-800">{editData.trekName}</h1>
            )}
          </div>
        </div>

        <div className="flex items-center space-x-3">
          {!readOnly && (
            isEditing ? (
              <button onClick={handleEditSave} className="flex items-center space-x-2 px-6 py-2 bg-green-600 text-white rounded-lg font-bold hover:bg-green-700 shadow-md">
                <Save size={18} /><span>Save Changes</span>
              </button>
            ) : (
              <div className="flex items-center space-x-3">
                <button onClick={() => setIsEditing(true)} className="flex items-center space-x-2 px-4 py-2 border border-blue-200 text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg font-bold">
                  <Edit3 size={18} /><span>Edit Details</span>
                </button>
                <button onClick={() => setShowLogsModal(true)} className="flex items-center space-x-2 px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium border border-slate-200">
                  <History size={18} /><span>Logs</span>
                </button>
              </div>
            )
          )}
        </div>
      </header>

      <div className="flex-1 max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-3 gap-8 p-8">
        <div className="lg:col-span-2 space-y-10">

          {/* 1. GALLERY */}
          <section>
            <h2 className="text-lg font-bold text-slate-800 flex items-center space-x-2 mb-4"><Play size={20} className="text-blue-500" /><span>Gallery & Media</span></h2>
            <div className="grid grid-cols-4 gap-4 auto-rows-[120px]">
              <div className="relative group rounded-3xl overflow-hidden bg-slate-100 shadow-inner col-span-2 row-span-2">
                {hasVideo ? (
                  <div className="w-full h-full relative bg-slate-900">
                    <video ref={videoRef} src={editData.videoUrl} className="w-full h-full object-cover" autoPlay loop muted={isVideoMuted} />
                    <button onClick={() => setIsVideoMuted(!isVideoMuted)} className="absolute top-4 right-4 p-2 bg-black/40 text-white rounded-full">
                      {isVideoMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                    </button>
                  </div>
                ) : (
                  <img src={galleryDisplayItems[0]} className="w-full h-full object-cover" alt="Feature" />
                )}
              </div>
              {galleryDisplayItems.slice(1).map((img, idx) => (
                <div key={idx} className="relative rounded-2xl overflow-hidden bg-slate-100 shadow-inner"><img src={img} className="w-full h-full object-cover" alt={`Gallery ${idx}`} /></div>
              ))}
            </div>
          </section>

          {/* 2. ROUTE MAP */}
          <section className="bg-[#111827] rounded-3xl p-8 text-white shadow-2xl border border-white/5">
            <h2 className="text-lg font-bold flex items-center space-x-3 text-blue-400 uppercase tracking-tight mb-8 border-b border-white/10 pb-4"><TrendingUp size={22} /><span>Route Map</span></h2>
            <div className="w-full max-w-xl bg-white/5 border border-white/10 rounded-[2rem] p-8">
              {(editData.trekStages || []).map((stg: any, sIdx: number) => (
                <StageItem
                  key={sIdx}
                  stg={stg}
                  sIdx={sIdx}
                  isLast={sIdx === (editData.trekStages?.length || 0) - 1}
                />
              ))}
              {(!editData.trekStages || editData.trekStages.length === 0) && (
                <p className="text-slate-500 text-xs font-bold italic">No route stages defined</p>
              )}
            </div>
          </section>

          {/* 3. ITINERARY */}
          <section>
            <div className="flex items-center justify-between mb-4"><h2 className="text-lg font-bold text-slate-800 flex items-center space-x-2"><MapPin size={20} className="text-blue-500" /><span>Itinerary</span></h2></div>
            <div className="space-y-4">
              {(editData.itinerary || []).map((item: any, idx: number) => (
                <div key={idx} className={`bg-white border rounded-[1.5rem] overflow-hidden shadow-sm transition-all ${isEditing ? 'border-amber-300' : 'border-slate-200'}`}>
                  <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex justify-between items-center">
                    <div className="flex-1">
                      <span className="bg-blue-600 text-white text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-wider mb-1 inline-block">{item.dayLabel || `Day ${item.day}`}</span>
                      {isEditing ? <input value={item.title} onChange={e => handleItineraryUpdate(idx, 'title', e.target.value)} className={inputClass(true)} /> : <h3 className="font-bold text-slate-800 text-base">{item.title}</h3>}
                    </div>
                  </div>
                  <div className="p-6">
                    {isEditing ? <textarea value={(item.activities || []).join(', ')} onChange={e => handleItineraryUpdate(idx, 'activities', e.target.value)} className={inputClass(true) + " h-20 text-xs"} placeholder="Separate activities with commas" /> : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {(() => {
                          let activities = item.activities || [];
                          if (typeof activities === 'string') {
                            try {
                              activities = JSON.parse(activities);
                            } catch {
                              activities = activities.split(',').map((s: string) => s.trim()).filter(Boolean);
                            }
                          }
                          return (Array.isArray(activities) ? activities : []).map((act: string, aIdx: number) => (
                            <div key={aIdx} className="flex items-start space-x-3 text-sm text-slate-600 font-medium">
                              <CheckCircle2 size={16} className="text-emerald-500 mt-0.5" />
                              <span>{act}</span>
                            </div>
                          ));
                        })()}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {(!editData.itinerary || editData.itinerary.length === 0) && (
                <div className="text-slate-400 text-sm font-bold bg-slate-50 p-8 rounded-3xl border border-dashed text-center">No itinerary data available</div>
              )}
            </div>
          </section>

          {/* 4. INCLUSIONS/EXCLUSIONS */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <section className="bg-emerald-50/40 rounded-3xl p-6 border border-emerald-100">
              <h3 className="font-black text-[10px] text-emerald-600 uppercase flex items-center mb-4"><CheckCircle2 size={16} className="mr-2" />Inclusions</h3>
              <ul className="space-y-3">
                {(editData.inclusions || []).map((item: string, i: number) => (
                  <li key={i} className="group flex items-center space-x-2">
                    {isEditing ? <input value={item} onChange={e => handleListAction('inclusions', 'edit', i, e.target.value)} className={inputClass(true)} /> : <div className="text-sm font-semibold text-slate-700">{item}</div>}
                  </li>
                ))}
                {(!editData.inclusions || editData.inclusions.length === 0) && (
                  <p className="text-slate-400 text-xs italic">No inclusions specified</p>
                )}
              </ul>
            </section>
            <section className="bg-rose-50/40 rounded-3xl p-6 border border-rose-100">
              <h3 className="font-black text-[10px] text-rose-600 uppercase flex items-center mb-4"><XCircle size={16} className="mr-2" />Exclusions</h3>
              <ul className="space-y-3">
                {(editData.exclusions || []).map((item: string, i: number) => (
                  <li key={i} className="group flex items-center space-x-2">
                    {isEditing ? <input value={item} onChange={e => handleListAction('exclusions', 'edit', i, e.target.value)} className={inputClass(true)} /> : <div className="text-sm font-semibold text-slate-700">{item}</div>}
                  </li>
                ))}
                {(!editData.exclusions || editData.exclusions.length === 0) && (
                  <p className="text-slate-400 text-xs italic">No exclusions specified</p>
                )}
              </ul>
            </section>
          </div>

          {/* 5. ACCOMMODATION & 6. OTHER POLICIES */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <section className={`bg-slate-50/50 rounded-3xl p-6 border border-slate-200 transition-all ${isEditing ? 'border-amber-300 shadow-md' : ''}`}>
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-black text-[10px] text-slate-600 uppercase flex items-center"><BedDouble size={16} className="mr-2 text-blue-500" />Accommodations</h3>
                {isEditing && <button onClick={() => handleListAction('accommodations', 'add')} className="p-1 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200"><Plus size={14} /></button>}
              </div>
              <ul className="space-y-3">
                {(editData.accommodations || []).map((item: string, i: number) => (
                  <li key={i} className="flex items-start space-x-3 bg-white px-4 py-3 rounded-2xl border border-slate-100 shadow-sm group">
                    <CheckCircle2 size={14} className="text-blue-500 mt-0.5 shrink-0" />
                    {isEditing ? (
                      <div className="flex-1 flex items-center space-x-2">
                        <input value={item} onChange={e => handleListAction('accommodations', 'edit', i, e.target.value)} className="bg-transparent text-xs font-bold outline-none w-full" />
                        <button onClick={() => handleListAction('accommodations', 'delete', i)} className="text-red-400 p-1.5 opacity-0 group-hover:opacity-100"><Trash2 size={14} /></button>
                      </div>
                    ) : (<span className="text-xs text-slate-700 font-bold">{item}</span>)}
                  </li>
                ))}
                {(!editData.accommodations || editData.accommodations.length === 0) && (
                  <p className="text-slate-400 text-xs italic">No accommodation details</p>
                )}
              </ul>
            </section>
            <section className={`bg-slate-50/50 rounded-3xl p-6 border border-slate-200 transition-all ${isEditing ? 'border-amber-300 shadow-md' : ''}`}>
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-black text-[10px] text-slate-600 uppercase flex items-center"><Shield size={16} className="mr-2 text-blue-500" />Other Policies</h3>
                {isEditing && <button onClick={() => handleListAction('otherPolicies', 'add')} className="p-1 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200"><Plus size={14} /></button>}
              </div>
              <ul className="space-y-3">
                {(editData.otherPolicies || []).map((item: string, i: number) => (
                  <li key={i} className="flex items-start space-x-3 bg-white px-4 py-3 rounded-2xl border border-slate-100 shadow-sm group">
                    <Info size={14} className="text-slate-400 mt-0.5 shrink-0" />
                    {isEditing ? (
                      <div className="flex-1 flex items-center space-x-2">
                        <input value={item} onChange={e => handleListAction('otherPolicies', 'edit', i, e.target.value)} className="bg-transparent text-xs font-bold outline-none w-full" />
                        <button onClick={() => handleListAction('otherPolicies', 'delete', i)} className="text-red-400 p-1.5 opacity-0 group-hover:opacity-100"><Trash2 size={14} /></button>
                      </div>
                    ) : (<span className="text-xs text-slate-600 font-medium leading-relaxed">{item}</span>)}
                  </li>
                ))}
                {(!editData.otherPolicies || editData.otherPolicies.length === 0) && (
                  <p className="text-slate-400 text-xs italic">No other policies</p>
                )}
              </ul>
            </section>
          </div>

          {/* 7. ACTIVITIES */}
          <section className={`bg-slate-50/50 rounded-3xl p-6 border border-slate-200 transition-all ${isEditing ? 'border-amber-300 shadow-md' : ''}`}>
            <h3 className="font-black text-[10px] text-slate-600 uppercase flex items-center mb-6"><Compass size={16} className="mr-2 text-blue-500" />Activities</h3>
            <div className="space-y-4">
              {Object.entries(
                (editData.activities && !Array.isArray(editData.activities) && typeof editData.activities === 'object')
                  ? editData.activities
                  : { 'Highlights': Array.isArray(editData.activities) ? editData.activities : [] }
              ).map(([key, items]: [string, any]) => (
                <div key={key} className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
                  <div className="flex justify-between items-center mb-2">
                    <p className="text-[9px] font-black text-blue-400 uppercase tracking-widest">{key}</p>
                    {isEditing && <button onClick={() => { const v = prompt(`Add ${key}:`); if (v) setEditData({ ...editData, activities: { ...editData.activities, [key]: [...(items as string[]), v] } }) }} className="text-[9px] font-black text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-100">+ Add</button>}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {(items || []).map((it: string, idx: number) => (
                      <div key={idx} className="flex items-center space-x-2 bg-slate-100 text-slate-600 text-[9px] font-bold px-2 py-1 rounded-lg border border-slate-200 group">
                        <span>{it}</span>
                        {isEditing && <button onClick={() => { const cp = [...(items as string[])]; cp.splice(idx, 1); setEditData({ ...editData, activities: { ...editData.activities, [key]: cp } }); }} className="text-red-400 opacity-0 group-hover:opacity-100"><X size={10} /></button>}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 8. LINKED TREKS */}
          <section className="pt-12 border-t border-slate-100 space-y-8">
            <h3 className="text-slate-900 text-xl font-black flex items-center"><RefreshCw size={20} className="mr-3 text-blue-500" />Bookings for this Trek</h3>
            {editData.bookings && editData.bookings.length > 0 ? (
              <div className="grid grid-cols-1 gap-4">
                {editData.bookings.map((booking: any) => (
                  <div key={booking.id} className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm hover:border-blue-300 transition-all">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="text-[10px] font-black text-slate-400 uppercase tracking-tighter mb-1">Booking #{booking.bookingId || booking.booking_id || booking.id}</div>
                        <div className="text-sm font-black text-slate-800">{booking.customerName || booking.customer_name || 'Customer'}</div>
                        <div className="text-xs text-slate-500 mt-1">{booking.customerEmail || booking.customer_email || ''}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-black text-emerald-600">₹{(booking.finalAmount || booking.final_amount || 0).toLocaleString()}</div>
                        <div className={`text-[9px] font-black uppercase px-2 py-0.5 rounded mt-1 inline-block ${
                          booking.status === 'confirmed' ? 'bg-emerald-50 text-emerald-600' : 
                          booking.status === 'cancelled' ? 'bg-rose-50 text-rose-600' : 
                          'bg-slate-50 text-slate-600'
                        }`}>
                          {booking.status}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-slate-400 text-sm font-bold bg-slate-50 p-8 rounded-3xl border border-dashed text-center">No bookings yet</div>
            )}
          </section>

          {/* 9. OTHER RECURRING BATCHES */}
          <section className="pt-12 border-t border-slate-100 space-y-8">
            <h3 className="text-slate-900 text-xl font-black flex items-center"><RefreshCw size={20} className="mr-3 text-blue-500" />Other Recurring Batches</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {[
                { id: 'BCH-101', date: '20 Apr 2026', slots: '5/15' },
                { id: 'BCH-102', date: '27 Apr 2026', slots: '10/15' }
              ].map(b => (
                <div key={b.id} className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm hover:border-blue-300 transition-all cursor-pointer">
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">{b.id}</div>
                  <div className="text-sm font-black text-slate-800 mt-1">{b.date}</div>
                  <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden mt-4 mb-2">
                    <div className="bg-blue-500 h-full" style={{ width: '60%' }}></div>
                  </div>
                  <div className="flex justify-between items-center text-[9px] font-black text-slate-400 uppercase">
                    <span>{b.slots} Slots Filled</span>
                    <ChevronRight size={14} />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="space-y-6">
          <div className="bg-white border border-slate-100 rounded-[2rem] p-8 shadow-sm">
            <h3 className="font-black text-[11px] text-slate-800 uppercase tracking-widest mb-8 flex items-center space-x-2"><Tag size={16} className="text-blue-500" /><span>Overview</span></h3>
            <div className="space-y-8">
              <div>
                <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-2">Destination</label>
                <div className="flex items-center gap-2 text-slate-800">
                  <MapPin size={14} className="text-indigo-500" />
                  <p className="text-sm font-black">{editData.destination}</p>
                </div>
              </div>

              {editData.sourceCities && editData.sourceCities.length > 0 && (
                <div className="pt-6 border-t border-slate-100">
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-2">Source Cities</label>
                  <div className="flex flex-wrap gap-2 text-slate-800">
                    {editData.sourceCities.map((city: string, idx: number) => (
                      <div key={idx} className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 border border-slate-100 rounded-xl">
                        <MapPin size={12} className="text-slate-400" />
                        <span className="text-xs font-bold">{city}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-6 border-t border-slate-100 space-y-6">
                <div>
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-2">Departure</label>
                  <div className="flex items-center gap-2 text-slate-800">
                    <Calendar size={14} className="text-indigo-500" />
                    <p className="text-sm font-black">{editData.departureTime ? formatAuditDate(editData.departureTime) : '—'}</p>
                  </div>
                </div>
                <div>
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-2">Arrival</label>
                  <div className="flex items-center gap-2 text-slate-800">
                    <Calendar size={14} className="text-indigo-500" />
                    <p className="text-sm font-black">{editData.arrivalTime ? formatAuditDate(editData.arrivalTime) : '—'}</p>
                  </div>
                </div>
                <div>
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-2">Duration</label>
                  <div className="flex items-center gap-2 text-slate-800">
                    <p className="text-sm font-black">{editData.durationDays || editData.duration_days || 0}D / {editData.durationNights || editData.duration_nights || 0}N</p>
                  </div>
                </div>
                <div>
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-2">Cancellation Policy</label>
                  <div className="flex items-center gap-2">
                    <Shield size={14} className="text-indigo-500" />
                    <p className="text-sm font-black text-indigo-600 uppercase">{editData.cancellationPolicy || editData.cancellation_policy_type || 'STANDARD'}</p>
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-slate-100 space-y-4">
                <div className="flex items-center space-x-2 text-amber-500 font-black text-[10px] uppercase tracking-widest"><User size={16} /><span>Trek Captain</span></div>
                <div className="pl-1">
                  <p className="text-sm font-black text-slate-800">{editData.operator?.captainName || 'John Doe'}</p>
                  <p className="text-[11px] text-slate-600 font-bold mt-1">{editData.operator?.captainPhone || '+91 99887 76655'}</p>
                </div>
              </div>
              <div className="pt-6 border-t border-slate-100">
                <div className="bg-slate-50/50 rounded-3xl p-6 border border-slate-100 shadow-inner">
                  <p className="text-[10px] font-black text-emerald-600 uppercase mb-4">Pricing</p>
                  <div className="space-y-2">
                    <p className="text-3xl font-black text-slate-900 leading-none">₹{(editData.discountedPrice || editData.basePrice || editData.base_price || 0).toLocaleString()}</p>
                    {editData.hasDiscount && editData.basePrice && editData.basePrice !== editData.discountedPrice && (
                      <p className="text-sm font-bold text-slate-400 line-through">₹{(editData.basePrice || editData.base_price || 0).toLocaleString()}</p>
                    )}
                    {editData.hasDiscount && editData.discountValue && (
                      <p className="text-xs font-black text-emerald-600 uppercase">
                        {editData.discountType === 'percentage' ? `${editData.discountValue}% OFF` : `₹${editData.discountValue} OFF`}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
            {!readOnly && !isEditing && (
              <div className="space-y-3 pt-8">
                <button onClick={() => setShowConfirmApprove(true)} className="w-full py-5 bg-blue-600 text-white font-black text-sm rounded-2xl shadow-xl uppercase tracking-widest flex items-center justify-center space-x-3"><CheckCircle size={20} /><span>Approve</span></button>
                <button onClick={() => setShowRejectionModal(true)} className="w-full py-5 bg-white border border-red-100 text-red-600 font-black text-sm rounded-2xl uppercase tracking-widest flex items-center justify-center space-x-3"><XCircle size={20} /><span>Reject</span></button>
              </div>
            )}
          </div>

          <div className="bg-white border border-slate-100 rounded-[2rem] p-8 shadow-sm">
            <h3 className="font-black text-[11px] text-slate-800 uppercase tracking-widest mb-8">Operator Profile</h3>
            <div className="flex items-center space-x-4 mb-6">
              <img src={(editData.operator && editData.operator.logo) || '/placeholder-logo.png'} className="w-14 h-14 rounded-2xl object-cover border shadow-sm" alt="Logo" onError={(e) => { (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=100&h=100&fit=crop'; }} />
              <div>
                <h4 className="font-black text-base text-slate-800 leading-tight">{(editData.operator && editData.operator.name) || editData.vendorName || 'N/A'}</h4>
                <div className="flex items-center gap-1 text-amber-500 mt-1"><Star size={12} fill="currentColor" /><span className="text-xs font-black">{(editData.operator && editData.operator.credibilityScore) || 0} Score</span></div>
              </div>
            </div>
            <div className="space-y-4 pt-4 border-t border-slate-100">
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Contact Information</p>
              <div className="space-y-3">
                <div className="flex items-center space-x-3 text-[11px] text-slate-500 font-bold"><Mail size={14} className="text-slate-300" /><span>contact@himalayan.co</span></div>
                <div className="flex items-center space-x-3 text-[11px] text-slate-500 font-bold"><Phone size={14} className="text-slate-300" /><span>+91 88776 65544</span></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showRejectionModal && (
        <div className="fixed inset-0 z-[60] bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-6">
          <div className="bg-white rounded-[2.5rem] w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col">
            <div className="bg-slate-50 px-8 py-6 flex items-center justify-between border-b border-slate-100">
              <h3 className="text-sm font-black text-slate-700 uppercase tracking-widest flex items-center"><Send size={18} className="mr-3 text-red-500" />Audit & Denial Panel</h3>
              <button onClick={() => setShowRejectionModal(false)}><X size={24} /></button>
            </div>
            <div className="p-8 space-y-6">
              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Email Content Preview</label>
                <div className="bg-white border-2 border-slate-100 rounded-3xl p-6 text-[11px] font-mono whitespace-pre-wrap text-slate-500 shadow-inner max-h-48 overflow-y-auto leading-relaxed">
                  {emailBodyPreview}
                </div>
              </div>
              <div className="space-y-3">
                <label className="text-[10px] font-black text-red-500 uppercase tracking-widest px-1">Rejection Reason</label>
                <textarea className="w-full h-32 border-2 border-red-50 rounded-3xl p-5 text-sm outline-none focus:ring-4 focus:ring-red-500/10 font-bold bg-red-50/20" placeholder="Detail the violations..." value={rejectionReason} onChange={(e) => setRejectionReason(e.target.value)} />
              </div>
              <div className="flex justify-end space-x-4">
                <button onClick={() => setShowRejectionModal(false)} className="px-8 py-3 font-black text-slate-400 uppercase text-xs">Cancel</button>
                <button disabled={!rejectionReason.trim()} onClick={handleFinalReject} className="px-10 py-4 bg-red-600 text-white font-black rounded-2xl disabled:opacity-30 uppercase text-xs">Send & Reject</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showConfirmApprove && (
        <div className="fixed inset-0 z-[70] bg-slate-900/80 backdrop-blur-lg flex items-center justify-center p-6 text-center">
          <div className="bg-white rounded-[3rem] w-full max-w-md p-10 shadow-2xl">
            <div className="w-20 h-20 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-8"><CheckCircle size={40} /></div>
            <h3 className="text-2xl font-black text-slate-800 mb-4 tracking-tight">Approve Listing?</h3>
            <div className="flex space-x-4 mt-10">
              <button onClick={() => { onApprove(editData.id); setShowConfirmApprove(false); setShowSuccessModal(true); }} className="flex-1 py-4 bg-blue-600 text-white font-black rounded-2xl uppercase text-xs">Confirm Approval</button>
            </div>
          </div>
        </div>
      )}

      {showSuccessModal && (
        <div className="fixed inset-0 z-[70] bg-slate-900/90 backdrop-blur-xl flex items-center justify-center p-6 text-center">
          <div className="bg-white rounded-[3rem] w-full max-w-sm p-10 shadow-2xl">
            <div className="w-20 h-20 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-8"><CheckCircle size={40} /></div>
            <h3 className="text-2xl font-black text-slate-800 mb-4">Success</h3>
            <button onClick={() => { setShowSuccessModal(false); onClose(); }} className="w-full py-4 bg-slate-900 text-white font-black rounded-2xl uppercase tracking-widest text-xs">Return to Panel</button>
          </div>
        </div>
      )}
    </div>
  );
}

