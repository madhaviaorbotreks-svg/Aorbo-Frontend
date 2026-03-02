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
  const [selectedTrek, setSelectedTrek] = useState<Trek | null>(null);
  const [pending, setPending] = useState<ExampleResponse | null>(null);
  const [rejected, setRejected] = useState<ExampleResponse | null>(null);
  const [loading, setLoading] = useState<{ pending: boolean; rejected: boolean }>({ pending: true, rejected: true,});
  const [currentPage, setCurrentPage] = useState(1);

const fetchTrekByStatus = async (status: 'pending' | 'rejected', page: number = 1) => {
  setLoading(prev => ({ ...prev, [status]: true }));
  try {
    const res = await fetchVendors({
      trek_status: status,
      name: searchQuery || undefined,
      page,
      limit: PAGE_SIZE,
    });
    if (status === 'rejected') {
      setRejected(res);
    } else {
      setPending(res);
    }
    setCurrentPage(page);
  } catch (e) {
    console.error(`Failed to fetch ${status} vendors:`, e);
  } finally {
    setLoading(prev => ({ ...prev, [status]: false }));
  }
};

// Reset to page 1 when tab or search changes
useEffect(() => {
  setCurrentPage(1);
}, [searchQuery, activeTab]);

// Fetch whenever page, tab or search changes
useEffect(() => {
  const timer = setTimeout(() => {
    fetchTrekByStatus(activeTab, currentPage);
  }, searchQuery ? 400 : 0);
  return () => clearTimeout(timer);
}, [activeTab, currentPage, searchQuery]);

  const treksToRender = activeTab === 'pending' ? pending?.data ?? [] : rejected?.data ?? [];
  const isCurrentTabLoading = loading[activeTab];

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
              onClick={() => { fetchTrekByStatus('pending'); fetchTrekByStatus('rejected'); }}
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
                     {/* {destinations.map(dest => (
                         <option key={dest} value={dest}>{dest}</option>
                     ))} */}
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
      <div className="grid grid-cols-12 gap-4 px-8 py-4 bg-indigo-50/50 border-y border-indigo-100 text-[11px] font-black text-indigo-400 uppercase tracking-widest rounded-t-2xl mt-2">
        {activeTab === 'pending' ? (
          <>
            <div className="col-span-2">Vendor</div>
            <div className="col-span-2">Service Details</div>
            <div className="col-span-1">TBR ID</div>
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
            <div className="col-span-1">TBR ID</div>
            <div className="col-span-1">Destination</div>
            <div className="col-span-2">Schedule</div>
            <div className="col-span-1">Price</div>
            <div className="col-span-2">Rejection Reason</div>
            <div className="col-span-1 text-right">Rejected By</div>
          </>
        )}
      </div>

      {/* List Content - Enhanced Visibility */}
      <div className="flex-1 overflow-y-auto pb-20 bg-white border-x border-b border-slate-200 rounded-b-2xl shadow-sm">
        {isCurrentTabLoading && (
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
                <TrekListItem key={trek.id} trek={trek} onClick={setSelectedTrek} />
              ) : (
                <RejectedTrekListItem key={trek.id} trek={trek} onClick={setSelectedTrek} />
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
        disabled={currentPage === 1}
        className="w-8 h-8 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-indigo-50"
      >
        ‹
      </button>

      {Array.from({ length: totalPages }, (_, i) => i + 1)
        .slice(Math.max(0, currentPage - 3), currentPage + 2)
        .map(page => (
          <button
            key={page}
            onClick={() => setCurrentPage(page)}
            className={`w-8 h-8 rounded-lg text-xs font-bold border ${
              currentPage === page
                ? 'bg-indigo-600 text-white border-indigo-600'
                : 'bg-white border-slate-200 text-slate-600 hover:bg-indigo-50'
            }`}
          >
            {page}
          </button>
        ))}

      <button
        onClick={() =>
          setCurrentPage(p => Math.min(totalPages, p + 1))
        }
        disabled={currentPage === totalPages}
        className="w-8 h-8 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-indigo-50"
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