import React, { useState, useMemo, useEffect } from 'react';
import { Search, Filter, RefreshCcw, LayoutGrid, MapPin } from 'lucide-react';
import { Trek, TrekStatus, Vendor, ExampleResponse } from '../../../../types';
import { TrekListItem } from './TrekListItem';
import { RejectedTrekListItem } from './RejectedTrekListItem';
import { TrekDetailModal } from './TrekDetailModal';
import { fetchVendors, updateTrekStatus } from '../../../lib/approval';
interface ApprovalsProps {
  treks: Trek[];
  onUpdateTrek: (id: string, updates: Partial<Trek>) => void;
}
const PAGE_SIZE = 10;

export const Approvals = ({setIsLoading}:any ) => {
  const [activeTab, setActiveTab] = useState<'pending' | 'rejected'>('pending');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDestination, setSelectedDestination] = useState<string>('all');
  // BUGFIX [TL-4]: Added destinations list state for destination filter dropdown.
  const [destinations, setDestinations] = useState<{id: number; name: string}[]>([]);
  const [selectedTrek, setSelectedTrek] = useState<Trek | null>(null);
  
  // Debug: Log whenever selectedTrek changes
  useEffect(() => {
    console.log('🔄 selectedTrek state changed:', selectedTrek ? { id: selectedTrek.id, title: (selectedTrek as any).title } : null);
  }, [selectedTrek]);
  
  const [pending, setPending] = useState<ExampleResponse | null>(null);
  const [rejected, setRejected] = useState<ExampleResponse | null>(null);
  const [loading, setLoading] = useState<{ pending: boolean; rejected: boolean }>({ pending: true, rejected: true,});
  const [currentPage, setCurrentPage] = useState(1);

const fetchTrekByStatus = async (status: 'pending' | 'rejected', page: number = 1, destOverride?: string, queryOverride?: string) => {
  setLoading(prev => ({ ...prev, [status]: true }));
  // Use overrides if provided (to avoid stale closure), otherwise use current state
  const dest = destOverride !== undefined ? destOverride : selectedDestination;
  const query = queryOverride !== undefined ? queryOverride : searchQuery;
  
  try {
    // Add timeout and better error handling
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000); // 15 second timeout
    
    const res = await fetchVendors({
      trek_status: status,
      name: query || undefined,
      destination_id: dest !== 'all' ? dest : undefined,
      page,
      limit: PAGE_SIZE,
    }, { signal: controller.signal });
    
    clearTimeout(timeoutId);
    
    if (status === 'rejected') {
      setRejected(res);
    } else {
      setPending(res);
    }
    setCurrentPage(page);
  } catch (e: any) {
    if (e.name === 'AbortError') {
      console.error('Request timed out');
      // Show user-friendly timeout message
    } else {
      console.error(`Failed to fetch ${status} vendors:`, e);
    }
  } finally {
    setLoading(prev => ({ ...prev, [status]: false }));
  }
};

// Reset to page 1 when tab or search changes
useEffect(() => {
  setCurrentPage(1);
// BUGFIX [TL-4]: Reset page when destination filter changes.
}, [searchQuery, activeTab, selectedDestination]);

// BUGFIX [TL-4]: Fetch destinations list on mount.
// BUG FIX #22: Fetch only destinations that have pending treks
useEffect(() => {
  const fetchDestinations = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/admin/treks/pending-destinations`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('aorboToken')}` }
      });
      const data = await res.json();
      if (data.success && data.data) {
        setDestinations(data.data);
      }
    } catch (e) {
      // Fallback to all destinations if endpoint doesn't exist
      try {
        const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/admin/locations/destinations`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('aorboToken')}` }
        });
        const data = await res.json();
        if (data.success && data.data) {
          setDestinations(data.data);
        }
      } catch (e2) {
        console.error('Failed to fetch destinations:', e2);
      }
    }
  };
  fetchDestinations();
}, []);

// Fetch whenever page, tab, search or destination changes
// BUG FIX #22: Added selectedDestination to dependency array — was missing, causing filter to not trigger refetch
useEffect(() => {
  // Debounce search queries, immediate for other changes
  const delay = searchQuery ? 600 : 0;
  const timer = setTimeout(() => {
    // Pass current filter values directly to avoid stale closure issues
    fetchTrekByStatus(activeTab, currentPage, selectedDestination, searchQuery);
  }, delay);
  return () => clearTimeout(timer);
}, [activeTab, currentPage, searchQuery, selectedDestination]);

  const treksToRender = activeTab === 'pending' ? pending?.data ?? [] : rejected?.data ?? [];
  const isCurrentTabLoading = loading[activeTab];

  // Fetch full trek details when a trek is selected
  const fetchTrekDetails = async (trekId: string | number) => {
    try {
      setIsLoading(true);
      console.log('🔄 Fetching trek details for ID:', trekId);
      
      // Use the numeric ID directly in search param — getAllTreks supports numeric ID search
      const numericId = typeof trekId === 'string' ? parseInt(trekId, 10) : trekId;
      const url = `${import.meta.env.VITE_API_BASE_URL}/api/admin/treks?search=${numericId}`;
      console.log('📡 API URL:', url);
      
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${localStorage.getItem('aorboToken')}` }
      });
      
      const data = await res.json();
      console.log('✅ API Response:', {
        success: data.success,
        dataCount: data.data?.length,
        firstTrek: data.data?.[0] ? {
          id: data.data[0].id,
          title: data.data[0].title,
          trek_stages: data.data[0].trek_stages?.length,
          itinerary_items: data.data[0].itinerary_items?.length,
          accommodations: data.data[0].accommodations?.length,
          captain: !!data.data[0].captain,
          batches: data.data[0].batches?.length
        } : null
      });
      
      if (data.success && data.data && data.data.length > 0) {
        console.log('🎯 Setting selected trek...');
        console.log('📦 Trek data:', data.data[0]);
        const trekData = data.data[0];
        console.log('🔍 Trek data type:', typeof trekData, 'is object:', trekData !== null && typeof trekData === 'object');
        console.log('🔍 Trek data keys:', Object.keys(trekData).slice(0, 10));
        setSelectedTrek(trekData);
        console.log('✅ setSelectedTrek called with:', { id: trekData.id, title: trekData.title });
        
        // Force a small delay to ensure state update
        setTimeout(() => {
          console.log('⏰ After timeout - checking if modal should be visible');
        }, 100);
      } else {
        console.warn('⚠️ No trek data found');
      }
    } catch (e) {
      console.error('❌ Failed to fetch trek details:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTrekClick = (trek: Trek) => {
    // Fetch full details instead of using the minimal list data
    fetchTrekDetails(trek.id);
  };

  const handleApprove = async (id: string, updatedData?: Partial<Trek>) => {
    try {
      const trekId = parseInt(id, 10);
      if (isNaN(trekId)) {
        throw new Error('Invalid trek ID');
      }
      const response = await updateTrekStatus({
        id: trekId,
        status: 'approved'
      });
      if (response.success) {
        setSelectedTrek(null);
        alert('Trek approved successfully!');
        // BUGFIX [AV-15]: Refresh trek list after approve/reject action.
        fetchTrekByStatus(activeTab, 1, selectedDestination, searchQuery);
        return response;
      } else {
        throw new Error(response.message || 'Failed to approve trek');
      }
    } catch (error:any) {
      alert(`Failed to approve trek: ${error.message}`);
      throw error;
    }
  };

  const handleReject = async (id: string, reason: string) => {
    try {
      const trekId = parseInt(id, 10);
      if (isNaN(trekId)) {
        throw new Error('Invalid trek ID');
      }
      if (!reason?.trim()) {
        throw new Error('Rejection reason is required');
      }
      const response = await updateTrekStatus({
        id: trekId,
        status: 'rejected',
        reject_reason: reason
      });
      if (response.success) {
        setSelectedTrek(null);
        alert('Trek rejected successfully!');
        // BUGFIX [AV-15]: Refresh trek list after approve/reject action.
        fetchTrekByStatus(activeTab, 1, selectedDestination, searchQuery);
        return response;
      } else {
        throw new Error(response.message || 'Failed to reject trek');
      }
    } catch (error:any) {
      alert(`Failed to reject trek: ${error.message}`);
      throw error;
    }
  };

  const pagination =
    activeTab === 'pending'
      ? pending?.pagination
      : rejected?.pagination;
  const totalPages = pagination?.total_pages ?? 1;
  const totalRecords = pagination?.total ?? 0;

  return (
    <div className="p-8 h-full flex flex-col bg-gray-50/50">
      <header className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight">Approvals Queue</h2>
          <p className="text-slate-500 mt-2 font-medium">Review and manage vendor submissions.</p>
        </div>
        <div className="flex space-x-3">
            <button className="flex items-center space-x-2 px-4 py-2 bg-white border border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-50 transition-colors shadow-sm"
              onClick={() => { fetchTrekByStatus('pending', 1, selectedDestination, searchQuery); fetchTrekByStatus('rejected', 1, selectedDestination, searchQuery); }}
            >
                <RefreshCcw size={18} />
                <span>Sync</span>
            </button>
        </div>
      </header>

      {/* Toolbar */}
      <div className="flex items-center justify-between mb-6 bg-white p-2 rounded-2xl border border-slate-200 shadow-lg shadow-slate-200/50">
        <div className="flex space-x-2 bg-slate-100 p-1.5 rounded-xl">
           <button 
             onClick={() => setActiveTab('pending')}
             className={`px-6 py-2.5 rounded-lg text-sm font-bold transition-all flex items-center ${
                 activeTab === 'pending' 
                 ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200' 
                 : 'text-slate-500 hover:text-slate-700 hover:bg-white/50'
             }`}
           >
             Pending Review 
           </button>
           <button 
             onClick={() => setActiveTab('rejected')}
             className={`px-6 py-2.5 rounded-lg text-sm font-bold transition-all ${
                 activeTab === 'rejected' 
                 ? 'bg-rose-600 text-white shadow-md shadow-rose-200' 
                 : 'text-slate-500 hover:text-slate-700 hover:bg-white/50'
             }`}
           >
             Rejected TBRs
           </button>
        </div>

        <div className="flex items-center space-x-3 px-3">
            <div className="relative group">
                 <MapPin size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                 <select
                    value={selectedDestination}
                    onChange={(e) => setSelectedDestination(e.target.value)}
                    className="pl-9 pr-8 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white appearance-none cursor-pointer transition-all hover:bg-slate-100"
                    style={{ minWidth: '160px' }}
                 >
                     <option value="all">All Destinations</option>
                     {/* BUGFIX [TL-4]: Uncommented destination options and wired to API. */}
                     {destinations.map(dest => (
                         <option key={dest.id} value={dest.id}>{dest.name}</option>
                     ))}
                 </select>
                 <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                     <Filter size={12} className="text-slate-400" />
                 </div>
            </div>

            <div className="h-8 w-px bg-slate-200 mx-1" />

            <div className="relative group">
                <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                <input 
                    type="text" 
                    placeholder="Search ID, Vendor..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white w-64 transition-all placeholder:text-slate-400"
                />
            </div>
        </div>
      </div>

      {/* Table Headers */}
      <div className="grid grid-cols-12 gap-4 px-8 py-4 bg-indigo-50/50 border-y border-indigo-100 text-xs font-extrabold text-indigo-600 uppercase tracking-wide rounded-t-2xl mt-2">
        {activeTab === 'pending' ? (
          <>
            <div className="col-span-2">Vendor</div>
            <div className="col-span-2">Service Details</div>
            <div className="col-span-1">Policy</div>
            <div className="col-span-1">Destination</div>
            <div className="col-span-1">Duration</div>
            <div className="col-span-2">Schedule</div>
            <div className="col-span-1">Price</div>
            <div className="col-span-1">Slots</div>
            <div className="col-span-1 text-right">Submitted</div>
          </>
        ) : (
          <>
            <div className="col-span-2">Vendor</div>
            <div className="col-span-2">Service Details</div>
            <div className="col-span-1">Policy</div>
            <div className="col-span-1">Destination</div>
            <div className="col-span-2">Schedule</div>
            <div className="col-span-1">Price</div>
            <div className="col-span-2">Rejection Reason</div>
            <div className="col-span-1 text-right">Rejected By</div>
          </>
        )}
      </div>

      {/* List Content - Enhanced Visibility */}
      <div className="flex-1 overflow-y-auto pb-20 bg-white border-x border-b border-slate-200 rounded-b-2xl shadow-sm relative">
        {/* Loading overlay for pagination */}
        {isCurrentTabLoading && treksToRender.length > 0 && (
          <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-10 flex items-center justify-center">
            <div className="flex items-center space-x-3 bg-white px-6 py-3 rounded-xl shadow-lg border border-slate-200">
              <div className="animate-spin w-5 h-5 border-2 border-indigo-600 border-t-transparent rounded-full"></div>
              <span className="text-sm font-medium text-slate-600">Loading page {currentPage}...</span>
            </div>
          </div>
        )}
        
        {isCurrentTabLoading && treksToRender.length === 0 && (
          <div className="divide-y divide-slate-100">
            {Array.from({ length: 6 }).map((_, i) => (
              <SkeletonRow key={i} />
            ))}
          </div>
        )}

        {!isCurrentTabLoading && treksToRender.length > 0 && (
          <div className="divide-y divide-slate-100">
            {treksToRender.map((trek) =>
              activeTab === 'pending' ? (
                <TrekListItem key={trek.id} trek={trek} onClick={handleTrekClick} />
              ) : (
                <RejectedTrekListItem key={trek.id} trek={trek} onClick={handleTrekClick} />
              )
            )}
          </div>
        )}

        {!isCurrentTabLoading && treksToRender.length === 0 && (
              <div className="flex flex-col items-center justify-center h-80 text-slate-400">
                  <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-4 border border-slate-100">
                      <Search size={32} className="text-slate-300" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-700">No listings found</h3>
                  <p className="text-sm">Try adjusting your filters</p>
              </div>
          )}
      </div>

      {/* Footer Pagination */}
{totalPages > 1 && (
  <div className="px-6 py-3 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
    
    <span className="text-[11px] text-slate-500 font-medium">
      Page {currentPage} of {totalPages} • {totalRecords} records
    </span>

    <div className="flex items-center gap-1">
      <button
        onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
        disabled={currentPage === 1 || isCurrentTabLoading}
        className="w-8 h-8 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-indigo-50 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        ‹
      </button>

      {Array.from({ length: totalPages }, (_, i) => i + 1)
        .slice(Math.max(0, currentPage - 3), currentPage + 2)
        .map(page => (
          <button
            key={page}
            onClick={() => setCurrentPage(page)}
            disabled={isCurrentTabLoading}
            className={`w-8 h-8 rounded-lg text-xs font-bold border transition-all ${
              currentPage === page
                ? 'bg-indigo-600 text-white border-indigo-600'
                : 'bg-white border-slate-200 text-slate-600 hover:bg-indigo-50 disabled:opacity-50 disabled:cursor-not-allowed'
            }`}
          >
            {isCurrentTabLoading && currentPage === page ? '...' : page}
          </button>
        ))}

      <button
        onClick={() =>
          setCurrentPage(p => Math.min(totalPages, p + 1))
        }
        disabled={currentPage === totalPages || isCurrentTabLoading}
        className="w-8 h-8 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-indigo-50 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        ›
      </button>
    </div>
  </div>
)}

      {/* Detail Modal */}
      <TrekDetailModal 
        trek={selectedTrek} 
        onClose={() => setSelectedTrek(null)} 
        onApprove={handleApprove}
        onReject={handleReject}
      />
    </div>
  );
};

const SkeletonRow = () => (
  <div className="grid grid-cols-12 gap-4 px-8 py-5 items-center animate-pulse">
    {/* Vendor col */}
    <div className="col-span-2 flex items-center gap-3">
      <div className="w-9 h-9 rounded-full bg-slate-200 flex-shrink-0" />
      <div className="space-y-1.5 flex-1">
        <div className="h-3 bg-slate-200 rounded w-3/4" />
        <div className="h-2.5 bg-slate-100 rounded w-1/2" />
      </div>
    </div>
    {/* Service Details */}
    <div className="col-span-2 space-y-1.5">
      <div className="h-3 bg-slate-200 rounded w-full" />
      <div className="h-2.5 bg-slate-100 rounded w-2/3" />
    </div>
    {/* TBR ID */}
    <div className="col-span-1">
      <div className="h-3 bg-slate-200 rounded w-4/5" />
    </div>
    {/* Destination */}
    <div className="col-span-1">
      <div className="h-3 bg-slate-200 rounded w-3/4" />
    </div>
    {/* Duration */}
    <div className="col-span-1">
      <div className="h-3 bg-slate-200 rounded w-2/3" />
    </div>
    {/* Schedule */}
    <div className="col-span-2 space-y-1.5">
      <div className="h-3 bg-slate-200 rounded w-full" />
      <div className="h-2.5 bg-slate-100 rounded w-1/2" />
    </div>
    {/* Price */}
    <div className="col-span-1">
      <div className="h-3 bg-slate-200 rounded w-3/5" />
    </div>
    {/* Slots */}
    <div className="col-span-1">
      <div className="h-6 bg-slate-200 rounded-full w-12" />
    </div>
    {/* Submitted */}
    <div className="col-span-1 flex justify-end">
      <div className="h-3 bg-slate-200 rounded w-4/5" />
    </div>
  </div>
);