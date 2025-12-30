import React, { useState, useMemo, useEffect } from 'react';
import { Search, Filter, RefreshCcw, LayoutGrid, List, MapPin } from 'lucide-react';
import { Trek, TrekStatus, Vendor, ExampleResponse } from '../../../../types';
import { TrekListItem } from './TrekListItem';
import { RejectedTrekListItem } from './RejectedTrekListItem';
import { TrekDetailModal } from './TrekDetailModal';
import { fetchVendors } from '../../../lib/approval';

interface ApprovalsProps {
  treks: Trek[];
  onUpdateTrek: (id: string, updates: Partial<Trek>) => void;
}

export const Approvals = ({setIsLoading}:any ) => {
  const [activeTab, setActiveTab] = useState<'pending' | 'rejected'>('pending');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDestination, setSelectedDestination] = useState<string>('all');
  const [selectedTrek, setSelectedTrek] = useState<Trek | null>(null);
const [pending, setPending] = useState<ExampleResponse | null>(null);
const [rejected, setRejected] = useState<ExampleResponse | null>(null);

const fetchTrekByStatus = async (status: 'pending' | 'rejected') => {
  try {
    const res = await fetchVendors({
      trek_status: status,
      name: searchQuery || undefined,
    });
    if (status === 'rejected') {
      setRejected(res);
    } else {
      setPending(res);
    }
  } catch (e) {
    console.error(`Failed to fetch ${status} vendors:`, e);
  }
};

useEffect(() => {
  fetchTrekByStatus('pending');
  fetchTrekByStatus('rejected');
}, []);

useEffect(() => {
  const timer = setTimeout(() => {
    fetchTrekByStatus(activeTab);
  }, 400);
  return () => clearTimeout(timer);
}, [searchQuery, activeTab]);


  const treksToRender = activeTab === 'pending' ? pending?.data ?? [] : rejected?.data ?? [];

  // Extract unique destinations for the dropdown
  // const destinations = useMemo(() => {
  //   const allDestinations = treksToRender.map(t => t.destinationData);
  //   return Array.from(new Set(allDestinations)).sort();
  // }, [treksToRender]);

  // const filteredTreks = treks.filter(t => {
  //   // 1. Filter by Tab Status
  //   if (t.status !== activeTab) return false;

  //   // 2. Filter by Destination
  //   if (selectedDestination !== 'all' && t.destination !== selectedDestination) return false;

  //   // 3. Filter by Search Query
  //   const query = searchQuery.toLowerCase();
  //   const matchesId = t.id.toLowerCase().includes(query);
  //   const matchesVendor = t.vendor.name.toLowerCase().includes(query);
  //   const matchesService = t.serviceName.toLowerCase().includes(query);
  //   const matchesDest = t.destination.toLowerCase().includes(query);

  //   return matchesId || matchesVendor || matchesService || matchesDest;
  // });

  // const handleApprove = (id: string, updatedData?: Partial<Trek>) => {
  //     onUpdateTrek(id, { ...updatedData, status: 'approved' });
  //     setSelectedTrek(null);
  // };

  // const handleReject = (id: string, reason: string) => {
  //     onUpdateTrek(id, { 
  //       status: 'rejected', 
  //       rejectionReason: reason,
  //       rejectedBy: { id: 'AD001', name: 'Admin User' }, // Mocking current user
  //       rejectedAt: new Date().toISOString()
  //     });
  // };

  const handleApprove=()=>{};
  const handleReject=()=>{};
  return (
    <div className="p-8 h-full flex flex-col bg-gray-50/50">
      <header className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight">Approvals Queue</h2>
          <p className="text-slate-500 mt-2 font-medium">Review and manage vendor submissions.</p>
        </div>
        <div className="flex space-x-3">
            <button className="flex items-center space-x-2 px-4 py-2 bg-white border border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-50 transition-colors shadow-sm">
                <RefreshCcw size={18} />
                <span>Sync</span>
            </button>
        </div>
      </header>

      {/* Toolbar */}
      <div className="flex items-center justify-between mb-6 bg-white p-2 rounded-2xl border border-slate-200 shadow-lg shadow-slate-200/50">
        
        {/* Tabs - High Contrast */}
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
             <span className={`ml-2 px-2 py-0.5 rounded-full text-[10px] ${
                 activeTab === 'pending' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-600'
             }`}>
                 {/* {treksToRender.filter(t => t.status === 'pending').length} */}
             </span>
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

        {/* Search & Filters */}
        <div className="flex items-center space-x-3 px-3">
            
            {/* Destination Filter */}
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

            <div className="h-8 w-px bg-slate-200 mx-1"></div>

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
            
            <button className="p-2.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-colors" title="Grid View">
                <LayoutGrid size={20} />
            </button>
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
          {treksToRender.length > 0 ? (
              <div className="divide-y divide-slate-100">
                {treksToRender.map((trek) => (
                    activeTab === 'pending' ? (
                        <TrekListItem 
                        key={trek.id} 
                        trek={trek} 
                        onClick={setSelectedTrek} 
                        />
                    ) : (
                        <RejectedTrekListItem
                        key={trek.id}
                        trek={trek}
                        onClick={setSelectedTrek}
                        />
                    )
                ))}
              </div>
          ) : (
              <div className="flex flex-col items-center justify-center h-80 text-slate-400">
                  <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-4 border border-slate-100">
                      <Search size={32} className="text-slate-300" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-700">No listings found</h3>
                  <p className="text-sm">Try adjusting your filters</p>
              </div>
          )}
      </div>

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