import React, { useState, useEffect, useRef } from 'react';
import { 
  X, Calendar, MapPin, Clock, Edit2, CheckCircle2, AlertTriangle, Save, Trash2, Plus, 
  BedDouble, List, Check, XCircle, Info, Tent, UserCog, Phone, Mail, Image as ImageIcon, 
  ChevronLeft, ChevronRight, History as HistoryIcon, ArrowLeft, Crown, Star, Users, 
  FileClock, ShieldCheck, Eye
} from 'lucide-react';
import { Trek, TrekStage as TrekStageAPI, RecurringBatch as RecurringBatchAPI } from '../../../../types';
import { RejectReasonModal } from './RejectReasonModal';
import { normalizeImagePath } from '../../../lib/mappers/operatorMapper';
import { ImageViewerModal } from '../../../components/ImageViewerModal';

// Internal types for the component (with camelCase properties)
interface TrekStage {
  id: string;
  type: 'boarding' | 'trek_point' | 'return';
  location: string;
  time: string;
  dayOffset: number;
  meansOfTransport?: string;
  city?: string;
}

interface RecurringBatch {
  id: string;
  startDate: string;
  endDate: string;
  status: 'open' | 'full' | 'closed';
  capacity: number;
  bookedSlots: number;
  availableSlots: number;
  stages: TrekStage[];
}

interface ActivityCategory {
  category: string;
  items: string[];
}

interface TrekDetailModalProps {
  trek: Trek | null;
  onClose: () => void;
  onApprove: (id: string, updatedData?: Partial<Trek>) => void;
  onReject: (id: string, reason: string) => void;
}

// Type helper to identify keys in Trek that are specifically string arrays
type StringArrayKeys = { 
  [K in keyof Trek]: Trek[K] extends string[] | undefined ? K : never 
}[keyof Trek];

export const TrekDetailModal: React.FC<TrekDetailModalProps> = ({ trek, onClose, onApprove, onReject }) => {
  console.log('🎬 TrekDetailModal render called with trek:', trek ? { id: (trek as any).id, title: (trek as any).title, hasData: true } : null);
  
  const [isEditing, setIsEditing] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  // BUGFIX [AV-16]: Added isSubmitting state to prevent double-submit.
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showVideoPlayer, setShowVideoPlayer] = useState(false);
  const [formData, setFormData] = useState<Trek | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [imageViewer, setImageViewer] = useState<{ isOpen: boolean; url: string | null; title: string }>({
    isOpen: false,
    url: null,
    title: ''
  });
  const galleryRef = useRef<HTMLDivElement>(null);

  const parseDateTimeString = (dt: string): string => {
    if (!dt || dt.includes('T')) return dt || new Date().toISOString();
    try {
        const [datePart, timePart, meridiem] = dt.trim().split(' ');
        let [hours, minutes] = timePart.split(':').map(Number);
        if (meridiem?.toUpperCase() === 'PM' && hours !== 12) hours += 12;
        if (meridiem?.toUpperCase() === 'AM' && hours === 12) hours = 0;
        return new Date(`${datePart}T${String(hours).padStart(2,'0')}:${String(minutes).padStart(2,'0')}:00`).toISOString();
    } catch { return new Date().toISOString(); }
  };
  // Helper to map API response to Trek type
  const mapApiToTrek = (apiData: any): Trek => {
    try {
      console.log('🔍 mapApiToTrek called with:', {
        id: apiData.id,
        mtr_id: apiData.mtr_id,
        title: apiData.title,
        trek_stages_count: apiData.trek_stages?.length || 0,
        itinerary_items_count: apiData.itinerary_items?.length || 0,
        accommodations_count: apiData.accommodations?.length || 0,
        captain: !!apiData.captain,
        vendor_phone: apiData.vendor?.phone,
        batches_count: apiData.batches?.length || 0
      });
      
      // Group trek stages by batch_id
      const stagesByBatch: Record<number, TrekStage[]> = {};
      
      if (apiData.trek_stages) {
        console.log('📍 Processing trek stages...');
        apiData.trek_stages.forEach((stage: any) => {
          const batchId = stage.batch_id;
          if (!stagesByBatch[batchId]) {
            stagesByBatch[batchId] = [];
          }
          
          stagesByBatch[batchId].push({
            id: stage.id.toString(),
            type: stage.stage_name === 'boarding' ? 'boarding' : 
                  stage.stage_name === 'return' ? 'return' : 'trek_point',
            location: stage.destination,
            time: parseDateTimeString(stage.date_time),
            dayOffset: 0,
            meansOfTransport: stage.means_of_transport,
            city: stage.city?.cityName
          });
        });
        console.log('✅ Trek stages processed:', Object.keys(stagesByBatch).length, 'batches');
      }
      
      console.log('📊 Stages by batch:', Object.keys(stagesByBatch).length, 'batches');

      // Create recurring batches from batches and their stages
      console.log('🎫 Creating recurring batches...');
      const recurringBatches: RecurringBatch[] = (apiData.batches || []).map((batch: any) => ({
        id: batch.tbr_id || `batch-${batch.id}`,
        startDate: batch.start_date,
        endDate: batch.end_date,
        status: batch.available_slots > 0 ? 'open' : 'full',
        capacity: batch.capacity,
        bookedSlots: batch.booked_slots || 0,
        availableSlots: batch.available_slots || batch.capacity,
        stages: stagesByBatch[batch.id] || []
      }));
      
      console.log('✅ Recurring batches created:', recurringBatches.length, recurringBatches.map(b => ({
        id: b.id,
        booked: b.bookedSlots,
        capacity: b.capacity,
        stages: b.stages.length
      })));

      // Map accommodations
      console.log('🏨 Processing accommodations...');
      const seen = new Set<string>();
      const accommodations: string[] = [];
      (apiData.accommodations ?? []).forEach((acc: any) => {
          const key = `${acc.details?.night}-${acc.details?.location}-${acc.type}`;
          if (!seen.has(key)) {
              seen.add(key);
              accommodations.push(`${acc.type} (Night ${acc.details?.night}, ${acc.details?.location})`);
          }
      });
      
      console.log('✅ Accommodations:', accommodations.length, accommodations);

      // Parse vendor company info
      console.log('👤 Processing vendor info...');
      let vendorInfo = {
        companyName: '',
        contactPerson: '',
        phone: '',
        email: '',
        address: ''
      };
      
      try {
        if (apiData.vendor?.company_info && typeof apiData.vendor.company_info === 'string') {
          try { vendorInfo = JSON.parse(apiData.vendor.company_info); } catch {}
        }
      } catch (e) {
        console.error('Error parsing company info:', e);
      }
      
      console.log('✅ Vendor info:', {
        business_name: apiData.vendor?.business_name,
        vendor_phone: apiData.vendor?.phone,
        user_phone: apiData.vendor?.user?.phone,
        parsed_phone: vendorInfo.phone
      });

      console.log('🏗️ Building Trek object...');
      const trekObject: Trek = {
        id: apiData.id.toString(),
        mtr_id: apiData.mtr_id || apiData.id.toString(),
        serviceName: apiData.title,
        description: apiData.description,
        destination: apiData.destinationData?.name || '',
        destinationId: apiData.destination_id,
        duration: apiData.duration,
        durationDays: apiData.duration_days,
        durationNights: apiData.duration_nights,
        price: {
          original: parseFloat(apiData.base_price) || 0,
          discounted: apiData.has_discount 
            ? (apiData.discount_type === 'percentage' 
              ? parseFloat(apiData.base_price) * (1 - (parseFloat(apiData.discount_value) || 0) / 100)
              : parseFloat(apiData.base_price) - (parseFloat(apiData.discount_value) || 0)
            ) : parseFloat(apiData.base_price) || 0,
          discountType: apiData.discount_type || 'fixed',
          discountValue: parseFloat(apiData.discount_value) || 0
        },
        slots: {
          total: apiData.max_participants || 0,
          booked: 0,
          available: apiData.max_participants || 0
        },
        status: apiData.trek_status === 'active' ? 'approved' : 
                apiData.trek_status === 'pending' ? 'pending' : 'rejected',
        submittedAt: apiData.createdAt,
        bookingType: apiData.cancellation_policy?.title,
        isRecurring: true,
        
        // Vendor info from new structure
        vendor: {
          id: apiData.vendor?.user?.id?.toString() || 'VEND-001',
          name: apiData.vendor?.user?.name || vendorInfo.companyName || 'Unknown Vendor',
          vin_id: apiData.vendor?.vin_id?.toString() || 'VEND-001',
          business_logo: normalizeImagePath(apiData.vendor?.business_logo || ''),
          business_name: apiData.vendor?.business_name || 'Unknown Vendor',
          avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + (apiData.vendor?.user?.name || 'vendor'),
          tier: 'Standard' as const,
          isNew: false,
          credibilityScore: 4.5,
          contactEmail: apiData.vendor?.user?.email || vendorInfo.email,
          contactPhone: (() => {
            // Try multiple sources in order of preference
            const phone = apiData.vendor?.phone ||           // Direct vendor phone
                          apiData.vendor?.user?.phone ||      // User phone
                          vendorInfo.phone ||                 // Parsed company_info phone
                          '';
            
            // Validate: reject placeholder values
            if (!phone || phone === '00000000000' || phone === '0000000000' || phone.match(/^0+$/)) {
              return undefined; // Return undefined for invalid phones
            }
            
            return phone;
          })()
        },
        
        // Captain info
        trekCaptain: apiData.captain ? {
          name: apiData.captain.name,
          phone: apiData.captain.phone,
          email: apiData.captain.email
        } : undefined,
        
        // Log captain info
        ...(console.log('👨‍✈️ Trek Captain:', apiData.captain ? {
          name: apiData.captain.name,
          phone: apiData.captain.phone,
          email: apiData.captain.email
        } : 'Not provided'), {}),
        
        // Media
        imageUrl: normalizeImagePath(apiData.images?.find((img: any) => img.is_cover)?.url || 
                  apiData.images?.[0]?.url) || 
                  'https://picsum.photos/800/400?random=trek',
        images: (() => {
          console.log('🖼️ Processing images:', {
            raw_images: apiData.images,
            count: apiData.images?.length || 0
          });
          
          const processedImages = (apiData.images || [])
            .map((img: any) => {
              const normalized = normalizeImagePath(img.url);
              console.log('  - Image:', img.url, '→', normalized);
              return normalized;
            })
            .filter(Boolean);
          
          console.log('✅ Final images array:', processedImages.length, 'images');
          return processedImages;
        })(),
        videoUrl: undefined, // Not in response
        
        // Stages - use the first batch's stages or empty array
        stages: recurringBatches[0]?.stages || [],
        recurringBatches,
        
        // Arrays from API — use the actual Trek model fields
        inclusions: Array.isArray(apiData.inclusions) && apiData.inclusions.length > 0
          ? apiData.inclusions.map((inc: any) => typeof inc === 'string' ? inc : String(inc))
          : [],
        inclusions_data: Array.isArray(apiData.inclusions_data) && apiData.inclusions_data.length > 0
          ? apiData.inclusions_data.map((inc: any) => ({ 
              id: inc.id || 0, 
              name: inc.name || String(inc) 
            }))
          : [],
        exclusions: Array.isArray(apiData.exclusions) && apiData.exclusions.length > 0
          ? apiData.exclusions.map((exc: any) => typeof exc === 'string' ? exc : String(exc))
          : [],

        // activities_data comes from backend resolution of activity IDs
        activities_data: Array.isArray(apiData.activities_data) && apiData.activities_data.length > 0
          ? apiData.activities_data.map((act: any) => ({
              id: act.id || 0,
              name: act.name || String(act),
              category: act.category || act.category_name || 'General'
            }))
          : [],

        
        accommodations,
        
        policies: [
          apiData.trekking_rules || 'Follow company rules',
          apiData.emergency_protocols || 'Emergency protocols to be followed',
          apiData.organizer_notes // || 'Additional notes from organizer'
        ].filter(Boolean),
        
        detailedItinerary: (apiData.itinerary_items ?? []).map((item: any, i: number) => ({
          day: item.day || i + 1,
          title: item.title || `Day ${item.day || i + 1}`,
          description: Array.isArray(item.activities)
              ? item.activities.map((a: string) => a.trim()).filter(Boolean)
              : [],
          })),
        
        // Log itinerary
        ...(console.log('📅 Itinerary items:', apiData.itinerary_items?.length || 0), {}),
        
        // History/audit log
        history: [{
          modifiedAt: apiData.updatedAt,
          modifiedBy: {
            id: 'ADMIN-001',
            name: 'System Admin'
          },
          action: 'Initial Submission',
          changes: ['Trek created and submitted for approval']
        }],
        
        // Rating info
        rating: apiData.rating || 0,
        ratingCount: apiData.ratingCount || 0,
        categoryRatings: apiData.categoryRatings || {}
      };
      
      console.log('✅ Trek object built successfully:', {
        id: trekObject.id,
        serviceName: trekObject.serviceName,
        batches: trekObject.recurringBatches?.length,
        stages: trekObject.stages?.length,
        accommodations: trekObject.accommodations?.length
      });
      
      return trekObject;
    } catch (error) {
      console.error('❌ Error in mapApiToTrek:', error);
      console.error('Error stack:', (error as Error).stack);
      console.error('API data that caused error:', apiData);
      throw error; // Re-throw to be caught by useEffect
    }
  };

  useEffect(() => {
    console.log('🔄 TrekDetailModal useEffect triggered', { hasTrek: !!trek, trekId: trek?.id });
    
    if (trek) {
      try {
        console.log('📋 Trek data received:', {
          id: trek.id,
          title: trek.title,
          has_mtr_id: 'mtr_id' in trek,
          mtr_id: (trek as any).mtr_id,
          trek_stages: (trek as any).trek_stages?.length,
          batches: (trek as any).batches?.length,
          images: (trek as any).images?.length,
          itinerary_items: (trek as any).itinerary_items?.length
        });
        
        // If trek is already in the correct format, use it
        // Otherwise, map from API response
        const needsMapping = 'mtr_id' in trek;
        console.log('🔍 Needs mapping:', needsMapping);
        
        let dataToUse;
        if (needsMapping) {
          console.log('🗺️ Calling mapApiToTrek...');
          dataToUse = mapApiToTrek(trek);
          console.log('✅ mapApiToTrek completed successfully');
          console.log('📊 Mapped data:', {
            images: dataToUse.images?.length,
            detailedItinerary: dataToUse.detailedItinerary?.length,
            recurringBatches: dataToUse.recurringBatches?.length
          });
        } else {
          console.log('✅ Using trek data as-is');
          dataToUse = trek;
        }
        
        console.log('💾 Setting formData...');
        try {
          setFormData(structuredClone(dataToUse));
          console.log('✅ formData set with structuredClone');
        } catch (e) {
          console.warn('⚠️ structuredClone failed, using JSON fallback:', e);
          setFormData(JSON.parse(JSON.stringify(dataToUse)));
          console.log('✅ formData set with JSON.parse/stringify');
        }
        
        setIsEditing(false);
        setShowHistory(false);
        setShowVideoPlayer(false);
        setError(null);
        
        console.log('✅ TrekDetailModal state initialized successfully');
      } catch (error) {
        console.error('❌ Error in TrekDetailModal useEffect:', error);
        console.error('Error stack:', (error as Error).stack);
        setError('Failed to load trek details: ' + (error as Error).message);
        setFormData(null);
      }
    } else {
      console.log('🚫 No trek provided, clearing formData');
      setFormData(null);
    }
  }, [trek]);

  if (!trek) {
    console.log('🚫 TrekDetailModal: No trek provided');
    return null;
  }

  if (!formData) {
    console.log('⏳ TrekDetailModal: Trek provided but formData not ready yet, showing loading...');
    // Show loading modal while formData is being prepared
    return (
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
          <div className="flex flex-col items-center justify-center space-y-4">
            <div className="animate-spin w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full"></div>
            <p className="text-lg font-semibold text-slate-700">Loading trek details...</p>
            <p className="text-sm text-slate-500">Please wait while we prepare the information</p>
          </div>
        </div>
      </div>
    );
  }

  console.log('✅ TrekDetailModal: Rendering modal for trek:', trek.id, trek.title || (trek as any).title);

  // --- Type-Safe Helpers ---

  const handlePriceChange = (field: 'original' | 'discounted' | 'discountValue', value: string) => {
    if (!formData) return;
    const numVal = Number(value);
    
    if (numVal < 0) return;

    if (field === 'original' || field === 'discounted' || field === 'discountValue') {
      setFormData({
        ...formData,
        price: {
          ...formData.price,
          [field]: numVal
        }
      });
    }
  };

  const handleDiscountTypeChange = (type: 'percentage' | 'fixed') => {
    if (!formData) return;
    setFormData({
      ...formData,
      price: {
        ...formData.price,
        discountType: type
      }
    });
  };

  const handleImageRemove = (index: number) => {
    if (!formData || !formData.images) return;
    const newImages = formData.images.filter((_, i) => i !== index);
    setFormData({ ...formData, images: newImages });
  };

  const handleImageAdd = () => {
     if (!formData) return;
     const newImages = [...(formData.images || []), 'https://picsum.photos/800/400?random=' + Math.random()];
     setFormData({ ...formData, images: newImages });
  };

  // Strictly typed array updater
  const updateStringArray = (field: StringArrayKeys, index: number, value: string) => {
      if (!formData) return;
      const arr = formData[field] || [];
      const newArr = [...arr];
      newArr[index] = value;
      setFormData({ ...formData, [field]: newArr });
  };

  const removeStringArrayItem = (field: StringArrayKeys, index: number) => {
      if (!formData) return;
      const arr = formData[field] || [];
      const newArr = arr.filter((_, i) => i !== index);
      setFormData({ ...formData, [field]: newArr });
  };

  const addStringArrayItem = (field: StringArrayKeys, defaultValue: string = "New Item") => {
      if (!formData) return;
      const arr = formData[field] || [];
      setFormData({ ...formData, [field]: [...arr, defaultValue] });
  };

  // Itinerary Specific Handlers
  const updateItineraryTitle = (dayIdx: number, val: string) => {
      if(!formData.detailedItinerary) return;
      const newItin = [...formData.detailedItinerary];
      newItin[dayIdx] = { ...newItin[dayIdx], title: val };
      setFormData({ ...formData, detailedItinerary: newItin });
  };

  const updateItineraryDesc = (dayIdx: number, descIdx: number, val: string) => {
      if(!formData.detailedItinerary) return;
      const newItin = [...formData.detailedItinerary];
      const newDesc = [...newItin[dayIdx].description];
      newDesc[descIdx] = val;
      newItin[dayIdx] = { ...newItin[dayIdx], description: newDesc };
      setFormData({ ...formData, detailedItinerary: newItin });
  };

  const removeItineraryDesc = (dayIdx: number, descIdx: number) => {
      if(!formData.detailedItinerary) return;
      const newItin = [...formData.detailedItinerary];
      const newDesc = newItin[dayIdx].description.filter((_, i) => i !== descIdx);
      newItin[dayIdx] = { ...newItin[dayIdx], description: newDesc };
      setFormData({ ...formData, detailedItinerary: newItin });
  };

  const addItineraryDesc = (dayIdx: number) => {
      if(!formData.detailedItinerary) return;
      const newItin = [...formData.detailedItinerary];
      const newDesc = [...newItin[dayIdx].description, "New Activity"];
      newItin[dayIdx] = { ...newItin[dayIdx], description: newDesc };
      setFormData({ ...formData, detailedItinerary: newItin });
  };

  // Activity Specific Handlers
  const updateActivityCat = (actIdx: number, val: string) => {
      if(!formData.activities_data) return;
      const newActs = [...formData.activities_data];
      newActs[actIdx] = { ...newActs[actIdx], category: val };
      setFormData({ ...formData, activities_data: newActs });
  };

  const addActivityItem = (actIdx: number) => {
      if(!formData.activities_data) return;
      const newActs = [...formData.activities_data];
      const newItems = [...newActs[actIdx].items, "New Item"];
      newActs[actIdx] = { ...newActs[actIdx], items: newItems };
      setFormData({ ...formData, activities_data: newActs });
  };

  const updateActivityItem = (actIdx: number, itemIdx: number, val: string) => {
       if(!formData.activities_data) return;
       const newActs = [...formData.activities_data];
       const newItems = [...newActs[actIdx].items];
       newItems[itemIdx] = val;
       newActs[actIdx] = { ...newActs[actIdx], items: newItems };
       setFormData({ ...formData, activities_data: newActs });
  };

  const removeActivityItem = (actIdx: number, itemIdx: number) => {
       if(!formData.activities_data) return;
       const newActs = [...formData.activities_data];
       const newItems = newActs[actIdx].items.filter((_, i) => i !== itemIdx);
       newActs[actIdx] = { ...newActs[actIdx], items: newItems };
       setFormData({ ...formData, activities_data: newActs });
  };

  // Stage Management
  const updateStage = (batchIndex: number | null, stageIndex: number, field: keyof TrekStage, value: string) => {
      if (!formData) return;
      
      const updateStageInList = (stages: TrekStage[]): TrekStage[] => {
          const newStages = [...stages];
          newStages[stageIndex] = { ...newStages[stageIndex], [field]: value };
          return newStages;
      };

      if (batchIndex !== null) {
          if (!formData.recurringBatches) return;
          const newBatches = [...formData.recurringBatches];
          const currentStages = newBatches[batchIndex].stages;
          if (!currentStages) return;
          
          newBatches[batchIndex] = {
              ...newBatches[batchIndex],
              stages: updateStageInList(currentStages)
          };
          setFormData({ ...formData, recurringBatches: newBatches });
      } else {
          setFormData({ ...formData, stages: updateStageInList(formData.stages) });
      }
  };

  const removeStage = (batchIndex: number | null, stageIndex: number) => {
      if (!formData) return;
      
      const filterStages = (stages: TrekStage[]) => stages.filter((_, i) => i !== stageIndex);

      if (batchIndex !== null) {
          if (!formData.recurringBatches) return;
          const newBatches = [...formData.recurringBatches];
          const currentStages = newBatches[batchIndex].stages;
          if (!currentStages) return;

          newBatches[batchIndex] = { ...newBatches[batchIndex], stages: filterStages(currentStages) };
          setFormData({ ...formData, recurringBatches: newBatches });
      } else {
          setFormData({ ...formData, stages: filterStages(formData.stages) });
      }
  };

  const addStage = (batchIndex: number | null) => {
      if (!formData) return;
      const newStage: TrekStage = {
          id: `s-new-${Date.now()}`,
          type: 'trek_point',
          location: 'New Location',
          time: new Date().toISOString().slice(0, 16),
          dayOffset: 0,
          meansOfTransport: 'bus'
      };

      if (batchIndex !== null) {
          if (!formData.recurringBatches) return;
          const newBatches = [...formData.recurringBatches];
          const currentStages = newBatches[batchIndex].stages || [];
          newBatches[batchIndex] = { ...newBatches[batchIndex], stages: [...currentStages, newStage] };
          setFormData({ ...formData, recurringBatches: newBatches });
      } else {
          setFormData({ ...formData, stages: [...formData.stages, newStage] });
      }
  };

  const updateBatchField = (index: number, field: keyof RecurringBatch, value: string | number) => {
      if (!formData || !formData.recurringBatches) return;
      const newBatches = [...formData.recurringBatches];
      newBatches[index] = { ...newBatches[index], [field]: value };
      setFormData({ ...formData, recurringBatches: newBatches });
  };

  const removeBatch = (index: number) => {
      if (!formData || !formData.recurringBatches) return;
      const newBatches = formData.recurringBatches.filter((_, i) => i !== index);
      setFormData({ ...formData, recurringBatches: newBatches });
  };

  const addBatch = () => {
    if (!formData) return;
    const newBatch: RecurringBatch = {
        id: `${formData.id}-${(formData.recurringBatches?.length || 0) + 1}`,
        startDate: new Date().toISOString().split('T')[0],
        endDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        status: 'open',
        stages: [],
        capacity: formData.slots.total,
        bookedSlots: 0,
        availableSlots: formData.slots.total
    };
    setFormData({
        ...formData,
        recurringBatches: [...(formData.recurringBatches || []), newBatch]
    });
  };

  const saveChanges = async () => {
      if (!formData?.serviceName.trim()) {
          setError("Service name is required");
          return;
      }

      setIsEditing(false);
      
      const newHistory = [...(formData.history || [])];
      newHistory.unshift({
          modifiedAt: new Date().toISOString(),
          modifiedBy: { id: "CU-01", name: "Current Agent" },
          action: "Manual Edit",
          changes: ["Edited listing details"]
      });
      
      const updatedTrek = {...formData, history: newHistory};
      setFormData(updatedTrek);
      
      // In a real implementation, we would call onApprove/Update here to persist to backend
      // But since the parent component handles 'Approve' separately, we keep local state synced.
  };

  const formatDateTime = (isoString: string) => {
    if (!isoString) return 'N/A';
    try {
      return new Date(isoString).toLocaleDateString('en-IN', {
          day: 'numeric', month: 'short', year: 'numeric',
          hour: '2-digit', minute: '2-digit', hour12: true
      });
    } catch (e) {
      return isoString;
    }
  };
  
  const formatForInput = (isoString: string) => {
      try {
          return new Date(isoString).toISOString().slice(0, 16);
      } catch (e) {
          return '';
      }
  };

  const calculateDuration = (stages: TrekStage[]) => {
    if (!stages || stages.length < 2) return 'N/A';
    const start = new Date(stages[0].time);
    const end = new Date(stages[stages.length - 1].time);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return `${diffDays}D ${Math.max(0, diffDays - 1)}N`;
  };

  const scrollGallery = (direction: 'left' | 'right') => {
    if (galleryRef.current) {
        const { current } = galleryRef;
        const scrollAmount = direction === 'left' ? -300 : 300;
        current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  const discountAmount = formData.price.discounted ? formData.price.original - formData.price.discounted : 0;
  const showDiscount = discountAmount > 0;
  const discountLabel = formData.price.discountType === 'percentage' 
    ? `${Math.round((discountAmount / formData.price.original) * 100)}% OFF` 
    : `FLAT ₹${discountAmount} OFF`;

  const renderStageList = (stages: TrekStage[], batchIndex: number | null = null) => (
    <div className="space-y-4">
        {stages.map((stage, idx) => (
            <div key={stage.id || idx} className="relative flex items-start group">
                <div className={`mt-1 w-2.5 h-2.5 rounded-full border-2 border-white shadow-sm z-10 mr-4 flex-shrink-0 ${
                    stage.type === 'boarding' ? 'bg-emerald-500 ring-2 ring-emerald-100' :
                    stage.type === 'return' ? 'bg-rose-500 ring-2 ring-rose-100' : 'bg-indigo-500 ring-2 ring-indigo-100'
                }`}></div>
                
                <div className="flex-1 pb-4 border-b border-slate-100 last:border-0">
                    <div className="flex justify-between items-start">
                        <div className="flex-1 mr-4">
                            {isEditing ? (
                                <div className="space-y-2">
                                     <div className="flex items-center space-x-2">
                                        <select 
                                            value={stage.type}
                                            onChange={(e) => updateStage(batchIndex, idx, 'type', e.target.value as any)}
                                            className="text-[10px] font-bold uppercase bg-white border border-slate-300 rounded px-1 py-0.5"
                                        >
                                            <option value="boarding">Boarding</option>
                                            <option value="trek_point">Trek Point</option>
                                            <option value="return">Return</option>
                                        </select>
                                        {stage.meansOfTransport && (
                                            <span className="text-[10px] text-slate-500 px-2 py-0.5 bg-slate-100 rounded">
                                                {stage.meansOfTransport}
                                            </span>
                                        )}
                                     </div>
                                     <input 
                                        type="text"
                                        value={stage.location}
                                        onChange={(e) => updateStage(batchIndex, idx, 'location', e.target.value)}
                                        className="w-full text-sm border border-slate-300 rounded px-2 py-1 bg-white"
                                        placeholder="Location"
                                     />
                                     {stage.city && (
                                        <div className="text-xs text-slate-500 mt-1">
                                            City: {stage.city}
                                        </div>
                                     )}
                                </div>
                            ) : (
                                <>
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="text-[10px] uppercase text-slate-400 font-bold">
                                            {stage.type.replace('_', ' ')}
                                        </span>
                                        {stage.meansOfTransport && (
                                            <span className="text-[10px] text-slate-500 px-1.5 py-0.5 bg-slate-100 rounded">
                                                {stage.meansOfTransport}
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-sm font-bold text-slate-800">
                                        {/* BUG FIX: Replace "Home Location" on return stage with boarding city */}
                                        {stage.type === 'return' && (!stage.location || stage.location === 'Home Location' || stage.location === 'Return Location')
                                            ? (() => {
                                                // Find boarding stage from the current stages array
                                                const boardingStage = stages.find((s: any) => s.type === 'boarding');
                                                return boardingStage?.city || boardingStage?.location || stage.location || 'Return';
                                              })()
                                            : stage.location}
                                    </p>
                                    {stage.city && (
                                        <p className="text-xs text-slate-500 mt-0.5">City: {stage.city}</p>
                                    )}
                                </>
                            )}
                        </div>
                        
                        {isEditing ? (
                             <div className="flex flex-col items-end space-y-1">
                                 <input 
                                    type="datetime-local"
                                    value={formatForInput(stage.time)}
                                    onChange={(e) => updateStage(batchIndex, idx, 'time', e.target.value)}
                                    className="text-xs border border-slate-300 rounded px-2 py-1 bg-white"
                                 />
                                 <button onClick={() => removeStage(batchIndex, idx)} className="text-rose-500 text-[10px] hover:underline">Remove</button>
                             </div>
                        ) : (
                            <p className="text-xs font-mono text-slate-500 bg-slate-100 px-2 py-1 rounded whitespace-nowrap">
                                {formatDateTime(stage.time)}
                            </p>
                        )}
                    </div>
                </div>
            </div>
        ))}
        {isEditing && (
            <button 
                onClick={() => addStage(batchIndex)} 
                className="w-full py-2 border-2 border-dashed border-slate-200 text-slate-500 rounded-lg text-xs font-bold hover:bg-slate-50 flex items-center justify-center"
            >
                <Plus size={14} className="mr-1" /> Add Stage Point
            </button>
        )}
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm">
      
      <div className="relative bg-white w-full h-full flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header - Vibrant */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-indigo-100 bg-gradient-to-r from-indigo-50/50 to-white z-10 shrink-0 shadow-sm">
          <div>
            <div className="flex items-center space-x-3">
               <button onClick={onClose} className="p-2 -ml-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-full transition-colors">
                   <ArrowLeft size={22} />
               </button>
              <span className={`px-2.5 py-0.5 rounded text-[10px] font-black uppercase tracking-wide border ${
                formData.status === 'pending' ? 'bg-indigo-100 text-indigo-700 border-indigo-200' :
                formData.status === 'approved' ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 'bg-rose-100 text-rose-700 border-rose-200'
              }`}>
                {formData.status}
              </span>
              <span className="text-slate-400 text-xs font-mono">{formData.mtr_id || formData.id}</span>
            </div>
            {isEditing ? (
                 <input 
                    type="text" 
                    value={formData.serviceName}
                    onChange={(e) => setFormData({...formData, serviceName: e.target.value})}
                    className="mt-1 text-2xl font-black text-slate-900 border border-slate-300 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white w-full shadow-sm"
                 />
            ) : (
                <div className="mt-1">
                    <h2 className="text-2xl font-black text-slate-900 tracking-tight">{formData.serviceName}</h2>
                    <p className="text-sm text-slate-500 mt-1">{formData.description}</p>
                </div>
            )}
          </div>
          
          <div className="flex items-center space-x-3">
             <button 
                onClick={() => setShowHistory(!showHistory)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                    showHistory 
                    ? 'bg-slate-800 text-white shadow-lg' 
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
             >
                 <HistoryIcon size={16} />
                 <span>Logs</span>
             </button>
             <div className="h-8 w-px bg-slate-200 mx-1"></div>
             <button 
                onClick={() => setIsEditing(!isEditing)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-sm font-bold transition-all shadow-sm ${
                    isEditing 
                    ? 'bg-indigo-100 text-indigo-700 border border-indigo-200' 
                    : 'bg-white border border-slate-200 text-slate-600 hover:text-indigo-600 hover:border-indigo-200'
                }`}
             >
                {isEditing ? <><Save size={16} /><span>Done</span></> : <><Edit2 size={16} /><span>Edit</span></>}
             </button>
          </div>
        </div>

        {/* Error Banner */}
        {error && (
            <div className="bg-rose-50 border-b border-rose-100 px-6 py-2 flex items-center space-x-2 animate-in fade-in slide-in-from-top-2">
                <AlertTriangle size={16} className="text-rose-500" />
                <span className="text-rose-700 text-sm font-medium">{error}</span>
                <button onClick={() => setError(null)} className="ml-auto text-rose-400 hover:text-rose-600"><X size={14}/></button>
            </div>
        )}

        {/* Scrollable Content */}
        <div className="flex-1 overflow-hidden relative flex">
            
            {/* Main Content Area */}
            <div className="flex-1 overflow-y-auto bg-slate-50">
                 <div className="grid grid-cols-12 gap-0 min-h-full">
                    
                    {/* Left Panel: Details */}
                    <div className="col-span-8 p-8 space-y-8 max-w-5xl mx-auto w-full">
                        
                        {/* Gallery Section */}
                        <div className="mb-8">
                            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center">
                                <ImageIcon size={14} className="mr-2 text-indigo-500" /> Gallery & Media
                            </h3>
                            <div className="relative group">
                                <button onClick={() => scrollGallery('left')} className="absolute left-0 top-1/2 -translate-y-1/2 -ml-4 z-10 bg-white p-2 rounded-full shadow-lg border border-slate-100 text-slate-600 hover:text-indigo-600 transition-all opacity-0 group-hover:opacity-100">
                                    <ChevronLeft size={20} />
                                </button>
                                <div ref={galleryRef} className="flex overflow-x-auto space-x-4 pb-4 snap-x scrollbar-hide px-1" style={{ scrollBehavior: 'smooth' }}>
                                    {(() => {
                                      const imagesToShow = (formData.images && formData.images.length > 0) ? formData.images : (formData.imageUrl ? [formData.imageUrl] : []);
                                      console.log('🖼️ Gallery rendering:', {
                                        'formData.images': formData.images,
                                        'formData.images.length': formData.images?.length,
                                        'formData.imageUrl': formData.imageUrl,
                                        'imagesToShow': imagesToShow,
                                        'imagesToShow.length': imagesToShow.length
                                      });
                                      return imagesToShow.map((img, idx) => (
                                        <div key={idx} className="relative flex-shrink-0 snap-center group/img">
                                            <img 
                                              src={img} 
                                              alt={`Gallery ${idx}`} 
                                              className="h-48 w-72 object-cover rounded-xl shadow-md border-2 border-white ring-1 ring-slate-100 cursor-pointer transition-transform hover:scale-105" 
                                              onClick={() => setImageViewer({ isOpen: true, url: img, title: `${formData.serviceName} - Image ${idx + 1}` })}
                                            />
                                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center rounded-xl">
                                              <button
                                                onClick={() => setImageViewer({ isOpen: true, url: img, title: `${formData.serviceName} - Image ${idx + 1}` })}
                                                className="bg-white text-gray-900 text-xs px-4 py-2 rounded-full font-bold shadow-lg flex items-center hover:bg-gray-50"
                                              >
                                                <Eye className="w-3 h-3 mr-2" />
                                                View Full
                                              </button>
                                            </div>
                                            {isEditing && (
                                                <button onClick={() => handleImageRemove(idx)} className="absolute top-2 right-2 bg-rose-500 text-white p-1 rounded-full shadow-md hover:bg-rose-600 transition-colors">
                                                    <X size={14} />
                                                </button>
                                            )}
                                        </div>
                                    ))})()}
                                    {isEditing && (
                                        <div onClick={handleImageAdd} className="h-48 w-72 flex-shrink-0 rounded-xl border-2 border-dashed border-slate-300 flex flex-col items-center justify-center text-slate-400 bg-white hover:bg-slate-50 cursor-pointer transition-colors snap-center shadow-sm">
                                            <Plus size={24} className="mb-2" />
                                            <span className="text-xs font-bold uppercase">Add Photo</span>
                                        </div>
                                    )}
                                </div>
                                <button onClick={() => scrollGallery('right')} className="absolute right-0 top-1/2 -translate-y-1/2 -mr-4 z-10 bg-white p-2 rounded-full shadow-lg border border-slate-100 text-slate-600 hover:text-indigo-600 transition-all opacity-0 group-hover:opacity-100">
                                    <ChevronRight size={20} />
                                </button>
                            </div>
                        </div>

                        {/* Itinerary Stages */}
                        <div>
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center">
                                    <MapPin size={14} className="mr-2 text-indigo-500" /> 
                                    {formData.isRecurring ? 'Batch Management & Stages' : 'Trek Stages'}
                                </h3>
                            </div>
                            
                            {formData.isRecurring && formData.recurringBatches ? (
                                <div className="relative group">
                                    <div className="flex overflow-x-auto space-x-4 pb-4 px-1 snap-x" style={{ scrollbarWidth: 'thin' }}>
                                        {formData.recurringBatches
                                            .filter(batch => batch.stages && batch.stages.length > 0) // Only show batches with stages
                                            .map((batch, idx) => (
                                            <div key={batch.id} className="min-w-[340px] max-w-[340px] bg-white border border-slate-200 rounded-2xl p-5 shadow-sm snap-center flex flex-col relative shrink-0">
                                                <div className="flex justify-between items-start mb-3 border-b border-slate-100 pb-2">
                                                    <div>
                                                        <span className="font-bold text-slate-700 text-sm">{batch.id}</span>
                                                        <div className="flex items-center gap-2 mt-1">
                                                            <span className={`text-[10px] px-2 py-0.5 rounded-full ${
                                                                batch.status === 'open' ? 'bg-emerald-100 text-emerald-700' :
                                                                batch.status === 'full' ? 'bg-rose-100 text-rose-700' :
                                                                'bg-slate-100 text-slate-700'
                                                            }`}>
                                                                {batch.status}
                                                            </span>
                                                            <span className="text-[10px] text-slate-500">
                                                                Slots: {batch.bookedSlots || 0}/{batch.capacity || 0}
                                                            </span>
                                                        </div>
                                                    </div>
                                                    {isEditing && <button onClick={() => removeBatch(idx)} className="text-slate-400 hover:text-rose-500"><Trash2 size={16} /></button>}
                                                </div>
                                                <div className="grid grid-cols-2 gap-3 mb-4">
                                                    <div>
                                                        <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Departure</label>
                                                        {isEditing ? (
                                                            <input type="date" value={batch.startDate} onChange={(e) => updateBatchField(idx, 'startDate', e.target.value)} className="w-full text-xs border border-slate-300 rounded px-2 py-1.5 bg-white" />
                                                        ) : (
                                                            <div className="text-xs font-medium text-slate-800 bg-slate-50 border border-slate-200 rounded px-2 py-1.5 flex items-center"><Calendar size={12} className="mr-1.5 text-slate-400"/>{batch.startDate}</div>
                                                        )}
                                                    </div>
                                                    <div>
                                                        <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Arrival</label>
                                                        {isEditing ? (
                                                            <input type="date" value={batch.endDate} onChange={(e) => updateBatchField(idx, 'endDate', e.target.value)} className="w-full text-xs border border-slate-300 rounded px-2 py-1.5 bg-white" />
                                                        ) : (
                                                            <div className="text-xs font-medium text-slate-800 bg-slate-50 border border-slate-200 rounded px-2 py-1.5 flex items-center"><Calendar size={12} className="mr-1.5 text-slate-400"/>{batch.endDate}</div>
                                                        )}
                                                    </div>
                                                </div>
                                                <div className="flex-1 bg-slate-50 border border-slate-100 rounded-xl p-3">
                                                    <h4 className="text-[10px] font-bold text-slate-500 uppercase mb-3 flex items-center"><Clock size={10} className="mr-1"/> Itinerary Stages</h4>
                                                    <div className="max-h-64 overflow-y-auto pr-1">{renderStageList(batch.stages, idx)}</div>
                                                </div>
                                            </div>
                                        ))}
                                        {isEditing && (
                                            <button onClick={addBatch} className="min-w-[100px] bg-white border-2 border-dashed border-slate-300 rounded-2xl flex flex-col items-center justify-center text-slate-400 hover:text-indigo-600 hover:border-indigo-400 hover:bg-indigo-50 transition-all snap-center shrink-0">
                                                <Plus size={24} className="mb-2" />
                                                <span className="text-xs font-bold">Add Batch</span>
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ) : renderStageList(formData?.stages, null)}
                        </div>

                        {/* Detailed Itinerary */}
                        {formData.detailedItinerary && (() => {
                            console.log('📅 Detailed Itinerary rendering:', {
                                'formData.detailedItinerary': formData.detailedItinerary,
                                'length': formData.detailedItinerary.length
                            });
                            return (
                            <div>
                                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center mb-6">
                                    <List size={14} className="mr-2 text-indigo-500" /> Itinerary
                                </h3>
                                <div className="relative border-l-2 border-indigo-100 ml-3 space-y-8">
                                    {formData.detailedItinerary.map((item, dayIdx) => (
                                        <div key={dayIdx} className="relative pl-8">
                                            <span className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-white border-4 border-indigo-500 shadow-sm"></span>
                                            <div>
                                                {/* <span className="text-xs font-black text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded uppercase mb-1 inline-block">Day {item.day}</span> */}
                                                {isEditing ? (
                                                    <input value={item.title} onChange={(e) => updateItineraryTitle(dayIdx, e.target.value)} className="block w-full text-sm font-bold text-slate-900 mb-2 border border-slate-300 rounded px-2 py-1 bg-white" />
                                                ) : (
                                                    <h4 className="text-sm font-bold text-slate-900 mb-2">{item.title}</h4>
                                                )}
                                                <ul className="list-disc list-outside ml-4 text-xs text-slate-600 space-y-1">
                                                    {item.description.map((desc, descIdx) => (
                                                        <li key={descIdx} className="pl-1">
                                                            {isEditing ? (
                                                                <div className="flex items-center space-x-2">
                                                                    <input value={desc} onChange={(e) => updateItineraryDesc(dayIdx, descIdx, e.target.value)} className="flex-1 border border-slate-300 rounded px-2 py-1 bg-white" />
                                                                    <button onClick={() => removeItineraryDesc(dayIdx, descIdx)} className="text-rose-500 p-1"><X size={12}/></button>
                                                                </div>
                                                            ) : <span>{desc}</span>}
                                                        </li>
                                                    ))}
                                                    {isEditing && <li><button onClick={() => addItineraryDesc(dayIdx)} className="text-indigo-600 hover:underline flex items-center mt-1"><Plus size={12} className="mr-1"/> Add Point</button></li>}
                                                </ul>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        );})()}

                        {/* Accommodation */}
                        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center mb-4">
                                <BedDouble size={14} className="mr-2 text-indigo-500" /> Accommodation
                            </h3>
                            {formData.accommodations && formData.accommodations.length > 0 ? (
                                <ul className="space-y-3">
                                    {formData.accommodations.map((acc, i) => (
                                        <li key={i} className="text-sm text-slate-700 flex items-center">
                                            <span className="w-2 h-2 rounded-full bg-indigo-400 mr-3 flex-shrink-0"></span>
                                            {isEditing ? (
                                                <div className="flex-1 flex items-center space-x-2">
                                                    <input value={acc} onChange={(e) => updateStringArray('accommodations', i, e.target.value)} className="flex-1 border border-slate-300 rounded px-2 py-1 bg-white" />
                                                    <button onClick={() => removeStringArrayItem('accommodations', i)} className="text-rose-500"><X size={14}/></button>
                                                </div>
                                            ) : <span>{acc}</span>}
                                        </li>
                                    ))}
                                    {isEditing && <li><button onClick={() => addStringArrayItem('accommodations')} className="text-xs text-indigo-600 font-bold flex items-center"><Plus size={14} className="mr-1" /> Add Accommodation</button></li>}
                                </ul>
                            ) : (
                                <p className="text-sm text-slate-400 italic">No accommodation details provided</p>
                            )}
                        </div>

                        {/* Inclusions & Exclusions */}
                        <div className="grid grid-cols-2 gap-6">
                            {formData.inclusions_data && (
                                <div className="border border-emerald-100 bg-emerald-50/50 rounded-2xl p-6">
                                    <h3 className="text-xs font-black text-emerald-700 uppercase tracking-widest mb-4 flex items-center">
                                        <CheckCircle2 size={14} className="mr-2" /> Inclusions
                                    </h3>
                                    <ul className="space-y-2">
                                        {formData.inclusions_data.map((item, i) => (
                                            <li key={i} className="text-sm text-emerald-900 flex items-start">
                                                <Check size={14} className="mt-1 mr-2 text-emerald-600 flex-shrink-0" />
                                                {isEditing ? (
                                                    <div className="flex-1 flex items-center space-x-2">
                                                        <input value={item.name} onChange={(e) => updateStringArray('inclusions', i, e.target.value)} className="flex-1 border border-emerald-200 rounded px-2 py-1 bg-white" />
                                                        <button onClick={() => removeStringArrayItem('inclusions', i)} className="text-rose-500"><X size={14}/></button>
                                                    </div>
                                                ) : <span>{item?.name}</span>}
                                            </li>
                                        ))}
                                        {isEditing && <li><button onClick={() => addStringArrayItem('inclusions')} className="text-xs text-emerald-700 font-bold flex items-center"><Plus size={14} className="mr-1" /> Add Inclusion</button></li>}
                                    </ul>
                                </div>
                            )}
                            {formData.exclusions && (
                                <div className="border border-rose-100 bg-rose-50/50 rounded-2xl p-6">
                                    <h3 className="text-xs font-black text-rose-700 uppercase tracking-widest mb-4 flex items-center">
                                        <XCircle size={14} className="mr-2" /> Exclusions
                                    </h3>
                                    <ul className="space-y-2">
                                        {formData.exclusions.map((item, i) => (
                                            <li key={i} className="text-sm text-rose-900 flex items-start">
                                                <X size={14} className="mt-1 mr-2 text-rose-600 flex-shrink-0" />
                                                {isEditing ? (
                                                    <div className="flex-1 flex items-center space-x-2">
                                                        <input value={item} onChange={(e) => updateStringArray('exclusions', i, e.target.value)} className="flex-1 border border-rose-200 rounded px-2 py-1 bg-white" />
                                                        <button onClick={() => removeStringArrayItem('exclusions', i)} className="text-rose-500"><X size={14}/></button>
                                                    </div>
                                                ) : <span>{item}</span>}
                                            </li>
                                        ))}
                                        {isEditing && <li><button onClick={() => addStringArrayItem('exclusions')} className="text-xs text-rose-700 font-bold flex items-center"><Plus size={14} className="mr-1" /> Add Exclusion</button></li>}
                                    </ul>
                                </div>
                            )}
                        </div>

                        {/* Activities */}
                        {formData.activities_data && formData.activities_data.length > 0 && (
                            <div>
                                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center mb-4">
                                    <Tent size={14} className="mr-2 text-indigo-500" /> Activities
                                </h3>
                                <div className="flex flex-wrap gap-2">
                                    {formData.activities_data.map((act, actIdx) => (
                                        <div key={actIdx} className="bg-white border border-slate-200 px-4 py-2 rounded-xl shadow-sm">
                                            <div className="flex items-center gap-2">
                                                <span className="text-xs font-bold text-indigo-600">{act.name}</span>
                                                {act.category && (
                                                    <span className="text-[10px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                                                        {act.category}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Policies */}
                        {formData.policies && (
                            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center mb-4">
                                    <Info size={14} className="mr-2 text-indigo-500" /> Other Policies
                                </h3>
                                <ul className="space-y-3">
                                    {formData.policies.map((policy, i) => (
                                        <li key={i} className="text-sm text-slate-700 flex items-start">
                                            <div className="w-1.5 h-1.5 rounded-full bg-slate-400 mt-1.5 mr-3 flex-shrink-0"></div>
                                            {isEditing ? (
                                                <div className="flex-1 flex items-center space-x-2">
                                                    <input 
                                                        value={policy} 
                                                        onChange={(e) => updateStringArray('policies', i, e.target.value)} 
                                                        className="flex-1 border border-slate-300 rounded px-2 py-1 bg-white" 
                                                    />
                                                    <button onClick={() => removeStringArrayItem('policies', i)} className="text-rose-500">
                                                        <X size={14}/>
                                                    </button>
                                                </div>
                                            ) : (
                                                <span className="leading-relaxed">{policy}</span>
                                            )}
                                        </li>
                                    ))}
                                    {isEditing && (
                                        <li>
                                            <button 
                                                onClick={() => addStringArrayItem('policies', 'New Policy')} 
                                                className="text-xs text-indigo-600 font-bold flex items-center hover:bg-indigo-50 px-2 py-1 rounded"
                                            >
                                                <Plus size={14} className="mr-1" /> Add Policy
                                            </button>
                                        </li>
                                    )}
                                </ul>
                            </div>
                        )}
                    </div>

                    {/* Right Panel: Actions & Vendor Info */}
                    <div className="col-span-4 bg-white border-l border-slate-200 p-6 flex flex-col h-full sticky top-0 overflow-y-auto">
                        
                        {/* Price Card */}
                        <div className="p-6 bg-gradient-to-br from-slate-50 to-white rounded-2xl border border-slate-200 mb-6 shadow-sm">
                            <label className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3 block">Pricing</label>
                            {isEditing ? (
                                <div className="space-y-3">
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-slate-600">Original</span>
                                        <input type="number" min="0" value={formData.price.original} onChange={(e) => handlePriceChange('original', e.target.value)} className="w-24 text-right border border-slate-300 rounded px-1 text-sm bg-white" />
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-slate-800 font-bold">Discounted</span>
                                        <input type="number" min="0" value={formData.price.discounted} onChange={(e) => handlePriceChange('discounted', e.target.value)} className="w-24 text-right border border-emerald-300 rounded px-1 text-sm font-bold text-emerald-700 bg-white" />
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-slate-600">Discount</span>
                                        <div className="flex items-center gap-2">
                                            <input type="number" min="0" value={formData.price.discountValue} onChange={(e) => handlePriceChange('discountValue', e.target.value)} className="w-16 text-right border border-slate-300 rounded px-1 text-sm bg-white" />
                                            <select 
                                                value={formData.price.discountType} 
                                                onChange={(e) => handleDiscountTypeChange(e.target.value as 'percentage' | 'fixed')}
                                                className="text-xs border border-slate-300 rounded px-1 bg-white"
                                            >
                                                <option value="percentage">%</option>
                                                <option value="fixed">₹</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex flex-col items-start">
                                    {showDiscount && <span className="text-[10px] font-bold text-white bg-emerald-500 px-2 py-0.5 rounded-full mb-1">{discountLabel}</span>}
                                    <span className="text-4xl font-black text-slate-900 tracking-tight">₹{(formData.price.discounted || formData.price.original).toLocaleString()}</span>
                                    {showDiscount && <span className="text-sm text-slate-400 line-through mt-0.5">₹{formData.price.original.toLocaleString()}</span>}
                                    {formData.price.discountValue > 0 && (
                                        <div className="text-xs text-slate-500 mt-1">
                                            {formData.price.discountType === 'percentage' 
                                                ? `${formData.price.discountValue}% discount applied`
                                                : `₹${formData.price.discountValue} off`}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Listing Overview Card */}
                        <div className="mb-6 p-6 bg-white border border-slate-200 rounded-2xl shadow-sm">
                            <label className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4 block">Overview</label>
                            <div className="space-y-5">
                                <div>
                                    <span className="text-[10px] text-slate-400 font-bold uppercase block mb-1.5">Destination</span>
                                    {isEditing ? (
                                        <input type="text" value={formData.destination} onChange={e => setFormData({...formData, destination: e.target.value})} className="w-full text-sm border border-slate-300 rounded px-2 py-1.5 bg-white" />
                                    ) : (
                                        <div className="flex items-center text-sm font-bold text-slate-800 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                                            <MapPin size={16} className="mr-2 text-indigo-500 shrink-0"/>
                                            {formData.destination}
                                        </div>
                                    )}
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <span className="text-[10px] text-slate-400 font-bold uppercase block mb-1.5">Capacity</span>
                                        <div className="flex items-center">
                                            {isEditing ? (
                                                <div className="flex items-center w-full"><input type="number" min="0" value={formData.slots.total} onChange={e => setFormData({...formData, slots: {...formData.slots, total: Number(e.target.value)}})} className="w-full text-sm border border-slate-300 rounded px-2 py-1.5 mr-2 bg-white" /><span className="text-xs text-slate-500">Seats</span></div>
                                            ) : (
                                                <div className="flex items-center"><div className="bg-indigo-50 p-1.5 rounded-md mr-2.5 text-indigo-600"><Users size={16} /></div><span className="text-sm font-bold text-slate-800">{formData.slots.total} Seats</span></div>
                                            )}
                                        </div>
                                    </div>
                                    <div>
                                        <span className="text-[10px] text-slate-400 font-bold uppercase block mb-1.5">Duration</span>
                                        <div className="flex items-center">
                                            <div className="bg-indigo-50 p-1.5 rounded-md mr-2.5 text-indigo-600">
                                                <Clock size={16} />
                                            </div>
                                            <div>
                                                <span className="text-sm font-bold text-slate-800">{formData.duration}</span>
                                                <div className="text-xs text-slate-500">
                                                    ({formData.durationDays}D/{formData.durationNights}N)
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4 pt-1">
                                    <div>
                                         <span className="text-[10px] text-slate-400 font-bold uppercase block mb-1.5">Booking Policy</span>
                                         {isEditing ? (
                                             <select value={formData.bookingType} onChange={(e) => setFormData({...formData, bookingType: e.target.value as 'standard' | 'flexible'})} className="w-full text-sm border border-slate-300 rounded px-2 py-1.5 bg-white">
                                                <option value="standard">Standard</option>
                                                <option value="flexible">Flexible</option>
                                             </select>
                                         ) : (
                                             <div className={`flex items-center px-3 py-1.5 rounded-lg border w-fit transition-colors ${formData.bookingType === 'flexible' ? 'bg-blue-50 border-blue-100 text-blue-700' : 'bg-slate-50 border-slate-200 text-slate-600'}`}>
                                                 <ShieldCheck size={14} className="mr-1.5" />
                                                 <span className="text-xs font-bold capitalize">{formData.bookingType}</span>
                                             </div>
                                         )}
                                    </div>
                                    <div>
                                        <span className="text-[10px] text-slate-400 font-bold uppercase block mb-1.5">Submitted On</span>
                                        <div className="flex items-center text-xs font-medium text-slate-600 mt-1"><Calendar size={14} className="mr-1.5 text-slate-400"/>{formatDateTime(formData.submittedAt)}</div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Vendor Profile */}
                        <div className="mb-6">
                            <label className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3 block">Vendor Profile</label>
                            <div className="flex items-center space-x-3 mb-4 bg-slate-50 p-3 rounded-xl border border-slate-100">
                                <img src={ formData.vendor.business_logo || formData.vendor.avatarUrl} className="w-12 h-12 rounded-full border border-slate-200" alt="Vendor" />
                                <div>
                                    <div className="flex items-center gap-1">
                                        <p className="font-bold text-sm text-slate-900">{formData.vendor.name}</p>
                                        <span className="text-[10px] text-slate-600 font-mono ml-1">({formData.vendor.vin_id})</span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <p className="font-bold text-sm text-slate-900">{formData.vendor.business_name}</p>
                                        <span className="text-[10px] text-slate-400 font-mono ml-1">(Business Name)</span>
                                    </div>
                                    <div className="flex items-center mt-1 gap-3">
                                        <p className="flex items-center px-3 py-1.5 rounded-lg border w-fit transition-colors text-xs text-slate-500">{formData.vendor.tier} Partner</p>
                                        <>
                                        <Star size={10} className={formData.vendor.credibilityScore >= 4 ? "text-emerald-500" : "text-amber-500"} fill="currentColor" />
                                        <span className="text-xs font-bold text-slate-700 ml-1">{formData.vendor.credibilityScore}</span>
                                        </>
                                    </div>
                                </div>
                            </div>
                            <div className="space-y-2 bg-white p-3 rounded-xl border border-slate-200">
                                {formData.vendor.contactEmail && <div className="flex items-center text-xs text-slate-600"><Mail size={12} className="mr-2 text-slate-400" />{formData.vendor.contactEmail}</div>}
                                {formData.vendor.contactPhone ? (
                                  <div className="flex items-center text-xs text-slate-600"><Phone size={12} className="mr-2 text-slate-400" />{formData.vendor.contactPhone}</div>
                                ) : (
                                  <div className="flex items-center text-xs text-slate-400 italic"><Phone size={12} className="mr-2" />Not provided</div>
                                )}
                            </div>
                        </div>

                        {/* Trek Captain Details */}
                        <div className="mb-6 p-4 bg-white border border-slate-200 rounded-2xl shadow-sm">
                            <label className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                            <UserCog size={14} className="text-indigo-500" /> Trek Captain
                            </label>
                            {formData.trekCaptain ? (
                                isEditing ? (
                                    <div className="space-y-3">
                                        <div><label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Name</label><input type="text" value={formData.trekCaptain.name} onChange={(e) => setFormData({...formData, trekCaptain: { ...formData.trekCaptain!, name: e.target.value }})} className="w-full text-sm border border-slate-300 rounded px-2 py-1.5 bg-white" /></div>
                                        <div><label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Phone</label><input type="text" value={formData.trekCaptain.phone} onChange={(e) => setFormData({...formData, trekCaptain: { ...formData.trekCaptain!, phone: e.target.value }})} className="w-full text-sm border border-slate-300 rounded px-2 py-1.5 bg-white" /></div>
                                        <div><label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Email</label><input type="email" value={formData.trekCaptain.email || ''} onChange={(e) => setFormData({...formData, trekCaptain: { ...formData.trekCaptain!, email: e.target.value }})} className="w-full text-sm border border-slate-300 rounded px-2 py-1.5 bg-white" /></div>
                                    </div>
                                ) : (
                                    <div className="space-y-2">
                                        <div className="flex items-center space-x-3">
                                            <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 border border-indigo-100">
                                                <UserCog size={18} />
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold text-slate-800">{formData.trekCaptain.name}</p>
                                                <p className="text-xs text-slate-500 flex items-center mt-0.5">
                                                    <Phone size={10} className="mr-1" /> {formData.trekCaptain.phone}
                                                </p>
                                                {formData.trekCaptain.email && (
                                                    <p className="text-xs text-slate-500 flex items-center mt-0.5">
                                                        <Mail size={10} className="mr-1" /> {formData.trekCaptain.email}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                )
                            ) : (
                                <p className="text-xs text-slate-400 italic flex items-center">
                                    <Info size={12} className="mr-1.5" /> No captain details provided
                                </p>
                            )}
                        </div>

                        <div className="flex-1"></div>

                        {/* Action Buttons */}
                        <div className="space-y-3 pt-6 border-t border-slate-100">
                            {isEditing && (
                                <button onClick={saveChanges} className="w-full flex items-center justify-center space-x-2 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold transition-colors shadow-lg shadow-indigo-200">
                                    <Save size={18} /><span>Save Changes</span>
                                </button>
                            )}
                            {!isEditing && (
                                <>
                                    <button
                                        onClick={async () => {
                                          // BUGFIX [AV-16]: Added isSubmitting state to prevent double-submit.
                                          if (isSubmitting) return;
                                          setIsSubmitting(true);
                                          try {
                                            await onApprove(trek.id, formData);
                                          } finally {
                                            setIsSubmitting(false);
                                          }
                                        }}
                                        disabled={isSubmitting}
                                        className="w-full flex items-center justify-center space-x-2 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-lg shadow-emerald-200 transition-all hover:-translate-y-0.5 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0"
                                    >
                                        <CheckCircle2 size={18} /><span>{isSubmitting ? 'Approving...' : 'Approve Listing'}</span>
                                    </button>
                                    <button
                                        onClick={() => { if (!isSubmitting) setShowRejectModal(true); }}
                                        disabled={isSubmitting}
                                        className="w-full flex items-center justify-center space-x-2 py-3 bg-white border-2 border-rose-100 hover:bg-rose-50 text-rose-600 rounded-xl font-bold transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                                    >
                                        <AlertTriangle size={18} /><span>Reject Listing</span>
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                 </div>
            </div>

            {/* Separate Audit Log Panel */}
            {showHistory && (
                <div className="w-96 bg-slate-50 border-l border-slate-200 shadow-2xl z-20 flex flex-col animate-in slide-in-from-right duration-300 absolute right-0 top-0 bottom-0 h-full">
                    <div className="p-4 border-b border-slate-200 bg-white flex justify-between items-center shrink-0">
                        <div className="flex items-center space-x-2">
                            <div className="bg-indigo-100 p-2 rounded-lg text-indigo-600"><FileClock size={18} /></div>
                            <div>
                                <h3 className="font-bold text-slate-800 text-sm">Audit Logs</h3>
                                <p className="text-[10px] text-slate-500">Track all changes & actions</p>
                            </div>
                        </div>
                        <button onClick={() => setShowHistory(false)} className="text-slate-400 hover:text-slate-600 p-1 hover:bg-slate-100 rounded"><X size={18} /></button>
                    </div>
                    <div className="flex-1 overflow-y-auto p-4 space-y-6">
                        {formData.history && formData.history.length > 0 ? (
                            formData.history.map((record, idx) => (
                                <div key={idx} className="relative pl-6 border-l-2 border-slate-200 pb-4 last:pb-0">
                                    <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-indigo-50 border-2 border-indigo-500 flex items-center justify-center"><div className="w-1.5 h-1.5 bg-indigo-500 rounded-full"></div></div>
                                    <div className="mb-1">
                                        <p className="text-xs font-bold text-slate-800">{record.action}</p>
                                        <p className="text-[10px] text-slate-500 font-mono mt-0.5">{formatDateTime(record.modifiedAt)}</p>
                                    </div>
                                    <div className="flex items-center mt-1 mb-2">
                                        <div className="w-4 h-4 rounded-full bg-slate-200 flex items-center justify-center text-[8px] font-bold text-slate-600 mr-1.5">{record.modifiedBy.name.charAt(0)}</div>
                                        <p className="text-xs text-slate-600">
                                            <span className="font-medium">{record.modifiedBy.name}</span> 
                                            <span className="text-slate-400 text-[10px] ml-1">({record.modifiedBy.id})</span>
                                        </p>
                                    </div>
                                    <div className="bg-white p-2.5 rounded-lg border border-slate-200 shadow-sm">
                                        <ul className="list-disc list-inside space-y-1">
                                            {record.changes.map((change, i) => (
                                                <li key={i} className="text-[10px] text-slate-600 leading-tight">{change}</li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="flex flex-col items-center justify-center h-48 text-slate-400">
                                <FileClock size={32} className="mb-2 opacity-20" />
                                <p className="text-xs italic">No audit logs available.</p>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>

        {/* Reject Modal */}
        <RejectReasonModal 
            isOpen={showRejectModal} 
            onClose={() => setShowRejectModal(false)} 
            onConfirm={(reason) => { onReject(String(trek.id), reason); setShowRejectModal(false); onClose(); }} 
            vendorName={formData.vendor.name} 
            vendorId={formData.vendor.id}
            vendorEmail={formData.vendor.contactEmail}
            trekTitle={formData.serviceName} 
        />
        
        {/* Image Viewer Modal */}
        <ImageViewerModal
          isOpen={imageViewer.isOpen}
          imageUrl={imageViewer.url}
          title={imageViewer.title}
          onClose={() => setImageViewer({ isOpen: false, url: null, title: '' })}
        />
      </div>
    </div>
  );
};