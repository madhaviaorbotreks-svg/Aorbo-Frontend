
import React, { useState, useEffect, useRef } from 'react';
import {
  TBR,
  CancellationPolicy,
  TrekStage,
  Batch,
  LogEntry
} from '../../../Type/inventoryTypes';
import { normalizeImagePath } from '../../../lib/mappers/operatorMapper';

import {
  X, History, Edit3, Play, MapPin, Calendar, CheckCircle2,
  XCircle, Mail, Phone, TrendingUp, Tag, Plus, Trash2, Save,
  Volume2, VolumeX, Info, Train, Bus, Car, Compass, BedDouble,
  Shield, User, CheckCircle, Star, ShieldCheck, Send,
  RefreshCw, ChevronRight, Lock, Plane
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
  walking: <Compass size={12} />,
  flight: <Plane size={12} />,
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

const formatStageDateTime = (dateTimeStr: string) => {
  if (!dateTimeStr) return '';
  
  // Handle format like "2026-09-13 06:00 AM"
  try {
    // Try parsing the date string directly
    const date = new Date(dateTimeStr);
    if (!isNaN(date.getTime())) {
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const month = months[date.getMonth()];
      const day = date.getDate().toString().padStart(2, '0');
      const time = date.toLocaleString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
      return `${month} ${day}, ${time}`;
    }
    
    // If direct parsing fails, try to extract parts manually
    const parts = dateTimeStr.match(/(\d{4})-(\d{2})-(\d{2})\s+(\d{1,2}):(\d{2})\s+(AM|PM)/i);
    if (parts) {
      const [, year, month, day, hour, minute, ampm] = parts;
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const monthName = monthNames[parseInt(month) - 1];
      return `${monthName} ${parseInt(day)}, ${hour}:${minute} ${ampm}`;
    }
    
    return dateTimeStr; // Return original if parsing fails
  } catch (error) {
    return dateTimeStr; // Return original if parsing fails
  }
};

const StageItem = ({ 
  stg, 
  sIdx, 
  isLast, 
  isReturnPoint,
  isEditing = false, 
  isEditDisabled = false, 
  onStageUpdate, 
  onStageDelete,
  boardingDestination
}: { 
  stg: TrekStage, 
  sIdx: number, 
  isLast: boolean,
  isReturnPoint?: boolean,
  isEditing?: boolean,
  isEditDisabled?: boolean,
  onStageUpdate?: (index: number, field: string, value: any) => void,
  onStageDelete?: (index: number) => void,
  boardingDestination?: string,
  key?: any 
}) => {
  const transportOptions = [
    { value: 'none', label: 'None' },
    { value: 'train', label: 'Train' },
    { value: 'bus', label: 'Bus' },
    { value: 'mini bus', label: 'Mini Bus' },
    { value: 'car', label: 'Car' },
    { value: 'trekking', label: 'Trekking' },
    { value: 'walking', label: 'Walking' },
    { value: 'flight', label: 'Flight' }
  ];

  const inputClass = (editable: boolean) =>
    `w-full rounded px-2 py-1 text-slate-800 transition-all text-xs ${editable && isEditing
      ? "bg-amber-50 border border-amber-300 focus:ring-1 focus:ring-amber-500 shadow-sm"
      : "bg-slate-50 border border-slate-200 outline-none"
    }`;
  
  // Get city name from various possible sources
  const cityName = (stg as any).city?.cityName || stg.cityName;
  const isBoardingPoint = (stg as any).is_boarding_point || stg.isBoardingPoint;
  const isReturn = isReturnPoint || isLast;
  
  return (
  <div className="flex flex-col">
    <div className={`relative group flex items-start space-x-4 animate-in fade-in slide-in-from-left-2 duration-300 ${isEditing && !isEditDisabled ? 'bg-white/5 p-3 rounded-lg border border-amber-300/30' : ''}`}>
      <div className={`mt-2 w-2.5 h-2.5 rounded-full shrink-0 ${isBoardingPoint ? 'bg-green-400 shadow-[0_0_8px_rgba(74,222,128,0.5)]' :
        isReturn ? 'bg-red-400 shadow-[0_0_8px_rgba(248,113,113,0.5)]' :
          'bg-blue-400 shadow-[0_0_8px_rgba(96,165,250,0.5)]'
        }`}></div>
      <div className="flex-1">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">
              {isBoardingPoint ? 'Boarding' : isReturn ? 'Return' : 'Trek Point'}
            </p>

            {isEditing && !isEditDisabled ? (
              <select
                value={stg.transport || 'none'}
                onChange={(e) => onStageUpdate?.(sIdx, 'transport', e.target.value)}
                className="bg-amber-50 border border-amber-300 text-slate-800 text-[8px] font-bold rounded px-1 py-0.5 focus:ring-1 focus:ring-amber-500"
              >
                {transportOptions.map(option => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            ) : (
              stg.transport && stg.transport !== 'none' && (
                <div className="flex items-center space-x-1 bg-white/5 px-1.5 py-0.5 rounded text-[8px] font-bold text-slate-400 uppercase">
                  {TRANSPORT_ICONS[stg.transport as string]}
                  <span>{stg.transport}</span>
                </div>
              )
            )}
          </div>
          {isEditing && !isEditDisabled && (
            <button
              onClick={() => onStageDelete?.(sIdx)}
              className="opacity-0 group-hover:opacity-100 p-1 text-red-400 hover:text-red-600 hover:bg-red-50/10 rounded transition"
            >
              <Trash2 size={12} />
            </button>
          )}
        </div>
        <div className="mt-1 space-y-1">
          {isEditing && !isEditDisabled ? (
            <>
              <input
                value={stg.destination || ''}
                onChange={(e) => onStageUpdate?.(sIdx, 'destination', e.target.value)}
                className={inputClass(true)}
                placeholder="Enter destination..."
              />
              {cityName !== undefined && (
                <input
                  value={cityName || ''}
                  onChange={(e) => onStageUpdate?.(sIdx, 'cityName', e.target.value)}
                  className={inputClass(true)}
                  placeholder="Enter city name..."
                />
              )}
              <input
                value={stg.dateTime || ''}
                onChange={(e) => onStageUpdate?.(sIdx, 'dateTime', e.target.value)}
                className={inputClass(true)}
                placeholder="Enter date/time (e.g., 2026-09-13 06:00 AM)..."
              />
            </>
          ) : (
            <>
              <p className="text-sm font-bold text-white leading-tight">
                {/* BUG FIX: Replace "Home Location" on return stage with boarding city name */}
                {(isReturn && (!stg.destination || stg.destination === 'Home Location' || stg.destination === 'Return Location'))
                  ? (boardingDestination || cityName || 'Return to Boarding Point')
                  : stg.destination}
                {cityName && !isReturn && <span className="text-slate-400 font-medium">, {cityName}</span>}
                {isReturn && boardingDestination && <span className="text-slate-400 font-medium">, {boardingDestination}</span>}
              </p>
              <p className="text-[11px] text-slate-400 font-medium mt-0.5">{stg.dateTime ? formatStageDateTime(stg.dateTime) : (stg.stageName || '')}</p>
            </>
          )}
        </div>
      </div>
    </div>
    {!isReturn && <div className="h-10 border-l border-dashed border-white/20 ml-1.25 my-2"></div>}
  </div>
  );
};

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
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [logs, setLogs] = useState<any[]>([]);
  const [loadingLogs, setLoadingLogs] = useState(false);
  const [lastLogRefresh, setLastLogRefresh] = useState<Date | null>(null);
  const [selectedBatchId, setSelectedBatchId] = useState<string | null>(null);

  const [editData, setEditData] = useState<any>(() => JSON.parse(JSON.stringify(tbr)));

  // Function to refresh logs
  const refreshLogs = async () => {
    if (!showLogsModal) return; // Only refresh if modal is open
    
    setLoadingLogs(true);
    try {
      const { tbrService } = await import('../../../lib/inventaryServices/tbrService');
      const response = await tbrService.getTbrLogs(editData.tbrId || editData.tbr_id);
      setLogs(response.logs || []);
      setLastLogRefresh(new Date());
    } catch (error) {
      console.error('Failed to refresh logs:', error);
    } finally {
      setLoadingLogs(false);
    }
  };

  // Determine trek status to disable edit for ongoing/completed treks
  const deriveTrekStatus = () => {
    if (!tbr.departureTime || !tbr.arrivalTime) return 'UPCOMING';
    const now = new Date();
    const departure = new Date(tbr.departureTime);
    const arrival = new Date(tbr.arrivalTime);
    if (now < departure) return 'UPCOMING';
    if (now >= departure && now <= arrival) return 'ONGOING';
    return 'COMPLETED';
  };

  const trekStatus = deriveTrekStatus();
  const isEditDisabled = trekStatus === 'ONGOING' || trekStatus === 'COMPLETED' || tbr.isCancelled;

  // Sync state with prop updates (e.g., when full details are fetched)
  useEffect(() => {
    setEditData(JSON.parse(JSON.stringify(tbr)));
  }, [tbr]);

  // Auto-refresh logs when modal is open
  useEffect(() => {
    if (!showLogsModal) return;

    // Set up periodic refresh every 10 seconds when logs modal is open
    const interval = setInterval(() => {
      refreshLogs();
    }, 10000);

    return () => clearInterval(interval);
  }, [showLogsModal, editData.tbrId]);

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

  const handleShowLogs = async () => {
    setShowLogsModal(true);
    setLoadingLogs(true);
    try {
      const { tbrService } = await import('../../../lib/inventaryServices/tbrService');
      const response = await tbrService.getTbrLogs(editData.tbrId || editData.tbr_id);
      setLogs(response.logs || []);
      setLastLogRefresh(new Date());
    } catch (error) {
      console.error('Failed to fetch logs:', error);
      setLogs([]);
    } finally {
      setLoadingLogs(false);
    }
  };

  const handleStageUpdate = (stageIdx: number, field: string, value: any) => {
    const newStages = [...(editData.trekStages || [])];
    if (newStages[stageIdx]) {
      newStages[stageIdx] = { ...newStages[stageIdx], [field]: value };
      setEditData({ ...editData, trekStages: newStages });
    }
  };

  const handleStageDelete = (stageIdx: number) => {
    const newStages = (editData.trekStages || []).filter((_: any, idx: number) => idx !== stageIdx);
    setEditData({ ...editData, trekStages: newStages });
  };

  const handleAddStage = () => {
    const newStage = {
      id: `temp_${Date.now()}`,
      stageName: '',
      destination: '',
      transport: 'none',
      dateTime: '',
      cityName: '',
      isBoardingPoint: false
    };
    setEditData({ 
      ...editData, 
      trekStages: [...(editData.trekStages || []), newStage] 
    });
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

  // Enhanced image URL construction with error handling
  const getImageUrl = (url: string) => {
    if (!url) return '/placeholder.svg'; // Fallback for missing images
    
    // If it's already a full URL, return as is
    if (url.startsWith('http')) {
      return url;
    }
    
    // Construct full URL with error handling
    try {
      const baseUrl = ((import.meta as any).env.VITE_IMAGE_URL || 'http://localhost:3001').replace(/\/+$/, '');
      // Normalize backslashes to forward slashes
      let cleanUrl = url.replace(/\\/g, '/');
      // Strip leading slash to avoid double-slash after baseUrl
      cleanUrl = cleanUrl.replace(/^\/+/, '');
      // If the path already contains 'trek-images/', don't prepend it again
      if (cleanUrl.startsWith('trek-images/')) {
        return `${baseUrl}/${cleanUrl}`;
      }
      return `${baseUrl}/trek-images/${cleanUrl}`;
    } catch (error) {
      console.warn('Error constructing image URL:', error);
      return '/placeholder.svg';
    }
  };

  const hasVideo = !!editData.videoUrl;
  const galleryDisplayItems = (editData.images || []).length > 0
    ? editData.images.map((img: any, idx: number) => {
        const url = typeof img === 'string' ? img : (img.url || img);
        return getImageUrl(url);
      })
    : [
        'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&q=80',
        'https://images.unsplash.com/photo-1454496522488-7a8e488e8606?w=400&q=80',
        'https://images.unsplash.com/photo-1483728642347-6a581437a720?w=400&q=80',
        'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=400&q=80',
        'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=400&q=80'
      ];

  const vendorName = editData.operator?.name || 'Unknown Operator';
  const emailBodyPreview = `Dear ${vendorName},\n\nWe have reviewed your submission (${editData.id}) and it has been rejected for the following reason(s):\n\n${rejectionReason || '[Your reason]'}\n\nRegards,\nTrek Quality Team`;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-white overflow-y-auto">
      <header className="sticky top-0 bg-white border-b border-slate-200 px-8 py-4 flex items-center justify-between z-10 shadow-sm">
        <div className="flex items-center space-x-6">
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors"><X size={24} className="text-slate-600" /></button>
          <div className="flex-1">
            <div className="flex items-center space-x-3 mb-1">
              {/* Bug #12 (INV-10) Fix: Display tbrId instead of internal id */}
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">#{editData.tbrId || editData.tbr_id}</span>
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
          {!readOnly && !isEditDisabled && (
            isEditing ? (
              <button onClick={handleEditSave} className="flex items-center space-x-2 px-6 py-2 bg-green-600 text-white rounded-lg font-bold hover:bg-green-700 shadow-md">
                <Save size={18} /><span>Save Changes</span>
              </button>
            ) : (
              <div className="flex items-center space-x-3">
                <button onClick={() => setIsEditing(true)} className="flex items-center space-x-2 px-4 py-2 border border-blue-200 text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg font-bold">
                  <Edit3 size={18} /><span>Edit Details</span>
                </button>
                <button onClick={handleShowLogs} className="flex items-center space-x-2 px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium border border-slate-200">
                  <History size={18} /><span>Logs</span>
                </button>
              </div>
            )
          )}
          {!readOnly && isEditDisabled && (
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-2 px-4 py-2 bg-slate-100 text-slate-400 rounded-lg font-bold cursor-not-allowed">
                <Lock size={18} /><span>Edit Disabled ({trekStatus})</span>
              </div>
              <button onClick={handleShowLogs} className="flex items-center space-x-2 px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium border border-slate-200">
                <History size={18} /><span>Logs</span>
              </button>
            </div>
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
                  <img 
                    src={galleryDisplayItems[0]} 
                    className="w-full h-full object-cover cursor-pointer hover:scale-105 transition-transform" 
                    alt="Feature" 
                    onClick={() => setSelectedImage(galleryDisplayItems[0])}
                    onError={(e) => {
                      console.warn('Feature image failed to load:', galleryDisplayItems[0]);
                      (e.target as HTMLImageElement).src = '/placeholder.svg';
                    }}
                    onLoad={() => {
                      // Image loaded successfully
                    }}
                  />
                )}
              </div>
              {galleryDisplayItems.slice(1).map((img: string, idx: number) => (
                <div key={idx} className="relative rounded-2xl overflow-hidden bg-slate-100 shadow-inner">
                  <img 
                    src={img} 
                    className="w-full h-full object-cover cursor-pointer hover:scale-105 transition-transform" 
                    alt={`Gallery ${idx + 1}`}
                    onClick={() => setSelectedImage(img)}
                    onError={(e) => {
                      console.warn('Gallery image failed to load:', img);
                      (e.target as HTMLImageElement).src = '/placeholder.svg';
                    }}
                    onLoad={() => {
                      // Image loaded successfully
                    }}
                  />
                </div>
              ))}
            </div>
          </section>

          {/* 2. ROUTE MAP */}
          <section className="bg-[#111827] rounded-3xl p-8 text-white shadow-2xl border border-white/5">
            <div className="flex items-center justify-between mb-8 border-b border-white/10 pb-4">
              <h2 className="text-lg font-bold flex items-center space-x-3 text-blue-400 uppercase tracking-tight">
                <TrendingUp size={22} />
                <span>Route Map</span>
              </h2>
              {isEditing && !isEditDisabled && (
                <button 
                  onClick={handleAddStage}
                  className="flex items-center space-x-2 px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-bold hover:bg-blue-700 border border-blue-500"
                >
                  <Plus size={14} /><span>Add Stage</span>
                </button>
              )}
            </div>
            <div className="w-full max-w-xl bg-white/5 border border-white/10 rounded-[2rem] p-8">
              {(() => {
                // Get stages from the first batch only (to avoid cross-batch duplicates)
                // Trek stages are stored per-batch, so we need to show stages from one batch
                let batchStages: any[] = [];
                
                if (editData.trekStages && editData.trekStages.length > 0) {
                  // Get the first batch's ID
                  const firstBatchId = editData.trekStages[0].batch_id || editData.trekStages[0].batchId;
                  
                  // Filter stages for the first batch
                  batchStages = editData.trekStages.filter((stage: any) => 
                    (stage.batch_id || stage.batchId) === firstBatchId
                  );
                  
                  // Remove exact duplicates based on stage_id (should not happen, but safety check)
                  const uniqueStageIds = new Set<number>();
                  batchStages = batchStages.filter((stage: any) => {
                    const stageId = stage.id;
                    if (uniqueStageIds.has(stageId)) {
                      return false;
                    }
                    uniqueStageIds.add(stageId);
                    return true;
                  });
                }
                
                // Sort stages: boarding first, then trek/meeting points in order, then return last
                batchStages.sort((a, b) => {
                  const aIsBoarding = a.is_boarding_point || a.isBoardingPoint || a.stageName === 'boarding' || a.stage_name === 'boarding';
                  const bIsBoarding = b.is_boarding_point || b.isBoardingPoint || b.stageName === 'boarding' || b.stage_name === 'boarding';
                  const aIsReturn = a.stage_name === 'return' || a.stageName === 'return';
                  const bIsReturn = b.stage_name === 'return' || b.stageName === 'return';
                  
                  if (aIsBoarding && !bIsBoarding) return -1;
                  if (!aIsBoarding && bIsBoarding) return 1;
                  if (aIsReturn && !bIsReturn) return 1;
                  if (!aIsReturn && bIsReturn) return -1;
                  // For trek/meeting points, maintain original order (by id)
                  return (a.id || 0) - (b.id || 0);
                });
                
                // Find boarding stage to use for return destination
                const boardingStage = batchStages.find((s: any) => s.is_boarding_point || s.isBoardingPoint || s.stageName === 'boarding' || s.stage_name === 'boarding');
                const boardingDest = boardingStage?.city?.cityName || boardingStage?.city?.city_name || boardingStage?.cityName || boardingStage?.destination;
                
                return batchStages.map((stg: any, sIdx: number) => {
                  const isReturnPoint = stg.stage_name === 'return' || stg.stageName === 'return' || sIdx === batchStages.length - 1;
                  return (
                    <StageItem
                    key={stg.id || sIdx}
                    stg={stg}
                    sIdx={sIdx}
                    isLast={sIdx === batchStages.length - 1}
                    isReturnPoint={isReturnPoint}
                    isEditing={isEditing}
                    isEditDisabled={isEditDisabled}
                    onStageUpdate={handleStageUpdate}
                    onStageDelete={handleStageDelete}
                    boardingDestination={boardingDest}
                  />
                  );
                });
              })()}
              {(!editData.trekStages || editData.trekStages.length === 0) && (
                <div className="text-center py-8">
                  <p className="text-slate-500 text-xs font-bold italic mb-4">No route stages defined</p>
                  {isEditing && !isEditDisabled && (
                    <button 
                      onClick={handleAddStage}
                      className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold hover:bg-blue-700 mx-auto"
                    >
                      <Plus size={16} /><span>Add First Stage</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </section>

          {/* 3. ITINERARY */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-800 flex items-center space-x-2">
                <MapPin size={20} className="text-blue-500" /><span>Day-wise Itinerary</span>
              </h2>
              {isEditing && !isEditDisabled && (
                <button 
                  onClick={() => {
                    const newDay = {
                      day: (editData.itinerary || []).length + 1,
                      dayLabel: `Activity Day ${(editData.itinerary || []).length + 1}`,
                      title: '',
                      activities: []
                    };
                    setEditData({ ...editData, itinerary: [...(editData.itinerary || []), newDay] });
                  }}
                  className="flex items-center space-x-2 px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg text-xs font-bold hover:bg-blue-100 border border-blue-200"
                >
                  <Plus size={14} /><span>Add Day</span>
                </button>
              )}
            </div>
            <div className="space-y-4">
              {(editData.itinerary || []).map((item: any, idx: number) => (
                <div key={idx} className={`bg-white border rounded-[1.5rem] overflow-hidden shadow-sm transition-all ${isEditing ? 'border-amber-300' : 'border-slate-200'}`}>
                  <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex justify-between items-center">
                    <div className="flex-1">
                      {/* Day label is always static/read-only */}
                      <span className="bg-blue-600 text-white text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-wider mb-1 inline-block">
                        {item.dayLabel || `Activity Day ${item.day}`}
                      </span>
                      {isEditing && !isEditDisabled ? (
                        <input 
                          value={item.title} 
                          onChange={e => handleItineraryUpdate(idx, 'title', e.target.value)} 
                          className={inputClass(true)} 
                          placeholder="Enter day title..."
                        />
                      ) : (
                        <h3 className="font-bold text-slate-800 text-base">{item.title}</h3>
                      )}
                    </div>
                    {isEditing && !isEditDisabled && (
                      <button 
                        onClick={() => {
                          const newItinerary = editData.itinerary.filter((_: any, i: number) => i !== idx);
                          setEditData({ ...editData, itinerary: newItinerary });
                        }}
                        className="ml-3 p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                  <div className="p-6">
                    {isEditing && !isEditDisabled ? (
                      <textarea 
                        value={(item.activities || []).join(', ')} 
                        onChange={e => handleItineraryUpdate(idx, 'activities', e.target.value)} 
                        className={inputClass(true) + " h-20 text-xs"} 
                        placeholder="Separate activities with commas" 
                      />
                    ) : (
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
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-black text-[10px] text-emerald-600 uppercase flex items-center"><CheckCircle2 size={16} className="mr-2" />Inclusions</h3>
                {isEditing && !isEditDisabled && (
                  <button 
                    onClick={() => handleListAction('inclusions', 'add')}
                    className="p-1 bg-emerald-100 text-emerald-600 rounded-lg hover:bg-emerald-200"
                  >
                    <Plus size={14} />
                  </button>
                )}
              </div>
              <ul className="space-y-3">
                {(editData.inclusions || []).map((item: string, i: number) => (
                  <li key={i} className="group flex items-center space-x-2">
                    {isEditing && !isEditDisabled ? (
                      <>
                        <input 
                          value={item} 
                          onChange={e => handleListAction('inclusions', 'edit', i, e.target.value)} 
                          className={inputClass(true)} 
                          placeholder="Enter inclusion..."
                        />
                        <button 
                          onClick={() => handleListAction('inclusions', 'delete', i)}
                          className="text-red-400 p-1.5 opacity-0 group-hover:opacity-100"
                        >
                          <Trash2 size={14} />
                        </button>
                      </>
                    ) : (
                      <div className="text-sm font-semibold text-slate-700">{item}</div>
                    )}
                  </li>
                ))}
                {(!editData.inclusions || editData.inclusions.length === 0) && (
                  <p className="text-slate-400 text-xs italic">No inclusions specified</p>
                )}
              </ul>
            </section>
            <section className="bg-rose-50/40 rounded-3xl p-6 border border-rose-100">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-black text-[10px] text-rose-600 uppercase flex items-center"><XCircle size={16} className="mr-2" />Exclusions</h3>
                {isEditing && !isEditDisabled && (
                  <button 
                    onClick={() => handleListAction('exclusions', 'add')}
                    className="p-1 bg-rose-100 text-rose-600 rounded-lg hover:bg-rose-200"
                  >
                    <Plus size={14} />
                  </button>
                )}
              </div>
              <ul className="space-y-3">
                {(editData.exclusions || []).map((item: string, i: number) => (
                  <li key={i} className="group flex items-center space-x-2">
                    {isEditing && !isEditDisabled ? (
                      <>
                        <input 
                          value={item} 
                          onChange={e => handleListAction('exclusions', 'edit', i, e.target.value)} 
                          className={inputClass(true)} 
                          placeholder="Enter exclusion..."
                        />
                        <button 
                          onClick={() => handleListAction('exclusions', 'delete', i)}
                          className="text-red-400 p-1.5 opacity-0 group-hover:opacity-100"
                        >
                          <Trash2 size={14} />
                        </button>
                      </>
                    ) : (
                      <div className="text-sm font-semibold text-slate-700">{item}</div>
                    )}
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
                {isEditing && !isEditDisabled && (
                  <div className="flex items-center space-x-2">
                    {(editData.accommodations || []).length >= (editData.durationNights || editData.duration_nights || 0) && (
                      <span className="text-[9px] text-amber-600 font-bold">Max {editData.durationNights || editData.duration_nights} nights</span>
                    )}
                    <button 
                      onClick={() => {
                        const maxNights = editData.durationNights || editData.duration_nights || 0;
                        const currentCount = (editData.accommodations || []).length;
                        if (currentCount >= maxNights) {
                          alert(`Cannot add more accommodations. Trek has only ${maxNights} nights.`);
                          return;
                        }
                        handleListAction('accommodations', 'add');
                      }} 
                      className={`p-1 rounded-lg ${
                        (editData.accommodations || []).length >= (editData.durationNights || editData.duration_nights || 0)
                          ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                          : 'bg-blue-100 text-blue-600 hover:bg-blue-200'
                      }`}
                      disabled={(editData.accommodations || []).length >= (editData.durationNights || editData.duration_nights || 0)}
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                )}
              </div>
              <ul className="space-y-3">
                {(editData.accommodations || []).map((item: string, i: number) => (
                  <li key={i} className="flex items-start space-x-3 bg-white px-4 py-3 rounded-2xl border border-slate-100 shadow-sm group">
                    <CheckCircle2 size={14} className="text-blue-500 mt-0.5 shrink-0" />
                    {isEditing && !isEditDisabled ? (
                      <div className="flex-1 flex items-center space-x-2">
                        <input value={item} onChange={e => handleListAction('accommodations', 'edit', i, e.target.value)} className="bg-transparent text-xs font-bold outline-none w-full" placeholder="Enter accommodation details..." />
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
              {(() => {
                // Parse activities properly - handle various data formats
                let activitiesData = editData.activities;
                
                // If activities is a string, try to parse it
                if (typeof activitiesData === 'string') {
                  try {
                    activitiesData = JSON.parse(activitiesData);
                  } catch {
                    // If parsing fails, treat as comma-separated string
                    activitiesData = { 'Highlights': activitiesData.split(',').map((s: string) => s.trim()).filter(Boolean) };
                  }
                }
                
                // If activities is an array, wrap it in an object
                if (Array.isArray(activitiesData)) {
                  // Filter out numeric values and only keep strings
                  const validActivities = activitiesData.filter((item: any) => typeof item === 'string' && isNaN(Number(item)));
                  activitiesData = { 'Highlights': validActivities };
                }
                
                // If activities is not an object at this point, default to empty
                if (!activitiesData || typeof activitiesData !== 'object') {
                  activitiesData = { 'Highlights': [] };
                }
                
                return Object.entries(activitiesData).map(([key, items]: [string, any]) => {
                  // Ensure items is an array and filter out numbers
                  const itemsArray = Array.isArray(items) ? items.filter((item: any) => typeof item === 'string' && isNaN(Number(item))) : [];
                  
                  if (itemsArray.length === 0) return null;
                  
                  return (
                    <div key={key} className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
                      <div className="flex justify-between items-center mb-2">
                        <p className="text-[9px] font-black text-blue-400 uppercase tracking-widest">{key}</p>
                        {isEditing && <button onClick={() => { const v = prompt(`Add ${key}:`); if (v) setEditData({ ...editData, activities: { ...editData.activities, [key]: [...(items as string[]), v] } }) }} className="text-[9px] font-black text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-100">+ Add</button>}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {itemsArray.map((it: string, idx: number) => (
                          <div key={idx} className="flex items-center space-x-2 bg-slate-100 text-slate-600 text-[9px] font-bold px-2 py-1 rounded-lg border border-slate-200 group">
                            <span>{it}</span>
                            {isEditing && <button onClick={() => { const cp = [...itemsArray]; cp.splice(idx, 1); setEditData({ ...editData, activities: { ...editData.activities, [key]: cp } }); }} className="text-red-400 opacity-0 group-hover:opacity-100"><X size={10} /></button>}
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                }).filter(Boolean);
              })()}
              {(!editData.activities || (Array.isArray(editData.activities) && editData.activities.length === 0)) && (
                <div className="text-slate-400 text-sm font-bold bg-slate-50 p-8 rounded-3xl border border-dashed text-center">No activities data available</div>
              )}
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

                {/* BUG FIX #28: Add Slots Display Section */}
                <div className="pt-6 border-t border-slate-100">
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-3">Slots</label>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between bg-slate-50 px-3 py-2 rounded-lg">
                      <span className="text-xs font-bold text-slate-600">Total Capacity:</span>
                      <span className="text-sm font-black text-slate-800">{editData.capacity || editData.totalSlots || editData.max_capacity || editData.maxCapacity || 0}</span>
                    </div>
                    <div className="flex items-center justify-between bg-slate-50 px-3 py-2 rounded-lg">
                      <span className="text-xs font-bold text-slate-600">Booked Slots:</span>
                      <span className="text-sm font-black text-slate-800">{editData.booked_slots || editData.bookedSlots || 0}</span>
                    </div>
                    <div className="flex items-center justify-between bg-emerald-50 px-3 py-2 rounded-lg border border-emerald-100">
                      <span className="text-xs font-bold text-emerald-700">Available Slots:</span>
                      <span className="text-sm font-black text-emerald-600">
                        {Math.max(0, (editData.capacity || editData.totalSlots || editData.max_capacity || editData.maxCapacity || 0) - (editData.booked_slots || editData.bookedSlots || 0))}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-slate-100 space-y-4">
                <div className="flex items-center space-x-2 text-amber-500 font-black text-[10px] uppercase tracking-widest"><User size={16} /><span>Trek Captain</span></div>
                <div className="pl-1 space-y-2">
                  <p className="text-sm font-black text-slate-800">{editData.operator?.captainName || 'John Doe'}</p>
                  {editData.operator?.captainPhone && (
                    <p className="text-[11px] text-slate-600 font-bold flex items-center gap-1">
                      <Phone size={12} className="text-slate-400" />
                      {editData.operator.captainPhone}
                    </p>
                  )}
                  {editData.operator?.captainEmail && (
                    <p className="text-[11px] text-slate-600 font-bold flex items-center gap-1">
                      <Mail size={12} className="text-slate-400" />
                      {editData.operator.captainEmail}
                    </p>
                  )}
                </div>
              </div>
              <div className="pt-6 border-t border-slate-100">
                <div className="bg-slate-50/50 rounded-3xl p-6 border border-slate-100 shadow-inner">
                  <p className="text-[10px] font-black text-emerald-600 uppercase mb-4">Pricing</p>
                  <div className="space-y-2">
                    <p className="text-3xl font-black text-slate-900 leading-none">₹{Math.round(editData.discountedPrice || editData.basePrice || editData.base_price || 0).toLocaleString()}</p>
                    {editData.hasDiscount && editData.basePrice && editData.basePrice !== editData.discountedPrice && (
                      <p className="text-sm font-bold text-slate-400 line-through">₹{Math.round(editData.basePrice || editData.base_price || 0).toLocaleString()}</p>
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
                {/* Approve and Reject buttons removed as per requirement */}
              </div>
            )}
          </div>

          <div className="bg-white border border-slate-100 rounded-[2rem] p-8 shadow-sm">
            <h3 className="font-black text-[11px] text-slate-800 uppercase tracking-widest mb-8">Operator Profile</h3>
            <div className="flex items-center space-x-4 mb-6">
              {editData.operator?.logo ? (
                <img 
                  src={normalizeImagePath(editData.operator.logo) || ''}
                  className="w-14 h-14 rounded-2xl object-cover border shadow-sm" 
                  alt="Logo" 
                  onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                />
              ) : (
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-100 to-purple-100 border shadow-sm flex items-center justify-center">
                  <span className="text-xl font-black text-indigo-600">
                    {((editData.operator?.businessName || editData.operator?.name || editData.vendorName || 'V').charAt(0)).toUpperCase()}
                  </span>
                </div>
              )}
              <div>
                <h4 className="font-black text-base text-slate-800 leading-tight">{(editData.operator && (editData.operator.businessName || editData.operator.name)) || editData.vendorName || 'N/A'}</h4>
                <div className="flex items-center gap-1 text-amber-500 mt-1"><Star size={12} fill="currentColor" /><span className="text-xs font-black">{(editData.operator && editData.operator.credibilityScore) || 0} Score</span></div>
              </div>
            </div>
            <div className="space-y-4 pt-4 border-t border-slate-100">
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Contact Information</p>
              <div className="space-y-3">
                <div className="flex items-center space-x-3 text-[11px] text-slate-500 font-bold"><Mail size={14} className="text-slate-300" /><span>{editData.operator?.email || 'contact@example.com'}</span></div>
                <div className="flex items-center space-x-3 text-[11px] font-bold">
                  <Phone size={14} className="text-slate-300" />
                  {(() => {
                    const phone = editData.operator?.phone;
                    // Validate: reject placeholder values
                    if (!phone || phone === '00000000000' || phone === '0000000000' || phone.match(/^0+$/)) {
                      return <span className="text-slate-400 italic">Not provided</span>;
                    }
                    return <span className="text-slate-500">{phone}</span>;
                  })()}
                </div>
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

      {showLogsModal && (
        <div className="fixed inset-0 z-[70] bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-6">
          <div className="bg-white rounded-[2.5rem] w-full max-w-3xl max-h-[80vh] overflow-hidden shadow-2xl flex flex-col">
            <div className="bg-slate-50 px-8 py-6 flex justify-between items-center border-b border-slate-100">
              <div>
                <h3 className="text-sm font-black text-slate-700 uppercase tracking-widest flex items-center">
                  <History size={18} className="mr-3 text-indigo-500" />
                  Activity Logs - {editData.tbrId || editData.tbr_id}
                </h3>
                {lastLogRefresh && (
                  <p className="text-xs text-slate-500 mt-1">
                    Last updated: {lastLogRefresh.toLocaleTimeString('en-IN', { 
                      hour: '2-digit', 
                      minute: '2-digit', 
                      second: '2-digit' 
                    })}
                  </p>
                )}
              </div>
              <div className="flex items-center space-x-2">
                <button 
                  onClick={refreshLogs} 
                  disabled={loadingLogs}
                  className="p-2 hover:bg-slate-200 rounded-full transition flex items-center space-x-1 text-slate-600 hover:text-slate-800"
                  title="Refresh logs"
                >
                  <RefreshCw size={16} className={loadingLogs ? 'animate-spin' : ''} />
                  <span className="text-xs font-bold">Refresh</span>
                </button>
                <button onClick={() => setShowLogsModal(false)} className="p-2 hover:bg-slate-200 rounded-full transition">
                  <X size={20} />
                </button>
              </div>
            </div>
            
            <div className="flex-1 overflow-y-auto p-8">
              {loadingLogs ? (
                <div className="flex items-center justify-center py-12">
                  <RefreshCw size={24} className="animate-spin text-indigo-500" />
                  <span className="ml-3 text-slate-600 font-bold">Loading logs...</span>
                </div>
              ) : logs.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <History size={24} className="text-slate-400" />
                  </div>
                  <p className="text-slate-500 font-bold">No activity logs found</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {logs.map((log, index) => (
                    <div key={log.id || index} className="bg-slate-50 rounded-2xl p-6 border border-slate-100 hover:border-indigo-200 transition">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center space-x-3">
                          <div className={`w-2 h-2 rounded-full ${
                            log.type === 'BOOKING_CREATED' ? 'bg-emerald-500' :
                            log.type === 'BOOKING_CANCELLED' ? 'bg-rose-500' :
                            log.type === 'BATCH_CANCELLED' ? 'bg-red-600' :
                            'bg-blue-500'
                          }`}></div>
                          <span className={`text-xs font-black uppercase px-2 py-0.5 rounded ${
                            log.type === 'BOOKING_CREATED' ? 'bg-emerald-100 text-emerald-700' :
                            log.type === 'BOOKING_CANCELLED' ? 'bg-rose-100 text-rose-700' :
                            log.type === 'BATCH_CANCELLED' ? 'bg-red-100 text-red-700' :
                            'bg-blue-100 text-blue-700'
                          }`}>
                            {log.type.replace(/_/g, ' ')}
                          </span>
                        </div>
                        <span className="text-xs text-slate-400 font-bold">
                          {(() => {
                            try {
                              // Handle null, undefined, or empty timestamps
                              if (!log.timestamp) {
                                return 'No timestamp';
                              }
                              
                              const date = new Date(log.timestamp);
                              if (isNaN(date.getTime())) {
                                // Try alternative parsing
                                const altDate = new Date(log.timestamp.toString());
                                if (isNaN(altDate.getTime())) {
                                  return 'Invalid timestamp';
                                }
                                return altDate.toLocaleString('en-IN', {
                                  day: '2-digit',
                                  month: '2-digit',
                                  year: '2-digit',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                  hour12: true
                                });
                              }
                              return date.toLocaleString('en-IN', {
                                day: '2-digit',
                                month: '2-digit',
                                year: '2-digit',
                                hour: '2-digit',
                                minute: '2-digit',
                                hour12: true
                              });
                            } catch (e: any) {
                              console.warn('Timestamp formatting error:', e.message, 'for log:', log.id);
                              return 'Format error';
                            }
                          })()}
                        </span>
                      </div>
                      <p className="text-sm text-slate-700 font-medium">{log.description}</p>
                      {log.status && (
                        <div className="mt-2">
                          <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                            log.status === 'approved' || log.status === 'confirmed' ? 'bg-emerald-50 text-emerald-600' :
                            log.status === 'rejected' || log.status === 'cancelled' ? 'bg-rose-50 text-rose-600' :
                            'bg-slate-100 text-slate-600'
                          }`}>
                            {log.status}
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Image Modal */}
      {selectedImage && (
        <div className="fixed inset-0 z-[80] bg-black/90 backdrop-blur-sm flex items-center justify-center p-6" onClick={() => setSelectedImage(null)}>
          <div className="relative max-w-4xl max-h-[90vh] w-full h-full flex items-center justify-center">
            <img 
              src={selectedImage} 
              className="max-w-full max-h-full object-contain rounded-lg shadow-2xl"
              alt="Full size view"
              onClick={(e) => e.stopPropagation()}
              onError={(e) => {
                console.warn('Modal image failed to load:', selectedImage);
                (e.target as HTMLImageElement).src = '/placeholder.svg';
              }}
            />
            <button 
              onClick={() => setSelectedImage(null)}
              className="absolute top-4 right-4 p-2 bg-black/50 text-white rounded-full hover:bg-black/70 transition-colors"
            >
              <X size={24} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

