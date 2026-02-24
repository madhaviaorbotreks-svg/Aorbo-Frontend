import type { Vendor, Pagination } from '../../../Type/vendorManagementTypes';
import { useState, useMemo, useEffect } from 'react';
import { VendorTable } from './VendorTable';
import { Card, CardContent } from './ui/Card';
import {
  UsersIcon,
  CheckCircleIcon,
  PauseIcon,
  BanIcon,
  SearchIcon,
  AlertTriangleIcon,
  StarIcon,
  WalletIcon,
  MountainIcon,
} from './icons';
import { apiVendorManagement } from '../../../lib/vendorManaService';

interface VendorsDashboardProps {
  vendors: Vendor[];
  pagination: Pagination;
  onPageChange: (page: number) => void;
  onSelectVendor: (vendor: Vendor) => void;
  onSuspend: (vendorIds: string[], reason: string, days: number) => void;
  onBan: (vendorIds: string[]) => void;
  onActivate: (vendorIds: string[]) => void;
}

const StatCard: React.FC<{ 
    title: string; 
    value: string | number; 
    subtext?: string;
    icon: React.ReactNode; 
    colorClass: string; 
    bgClass: string;
}> = ({ title, value, subtext, icon, colorClass, bgClass }) => (
    <Card className="hover:-translate-y-1 transition-transform duration-200 border-slate-200 overflow-hidden relative">
        <CardContent className="p-5 flex items-start justify-between relative z-10">
            <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">{title}</p>
                <h4 className="text-2xl font-extrabold text-slate-800">{value}</h4>
                {subtext && <p className="text-xs text-slate-400 mt-1 font-medium">{subtext}</p>}
            </div>
            <div className={`p-3 rounded-xl ${bgClass} ${colorClass} shadow-sm`}>
                {icon}
            </div>
        </CardContent>
        <div className={`absolute -bottom-6 -right-6 w-24 h-24 rounded-full opacity-10 ${colorClass.replace('text-', 'bg-')}`} />
    </Card>
);

export const VendorsDashboard: React.FC<VendorsDashboardProps> = ({ 
  vendors, 
  pagination,
  onPageChange,
  onSelectVendor, 
  onSuspend, 
  onBan, 
  onActivate 
}) => {
  // Search & Main Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedVendorIds, setSelectedVendorIds] = useState<Set<string>>(new Set());
  const [statusFilter, setStatusFilter] = useState<string | 'All'>('All');

  // Detailed Filter State
  const [businessEntityFilter, setBusinessEntityFilter] = useState<string>('All');
  const [ratingFilter, setRatingFilter] = useState<string>('All');
  const [locationFilter, setLocationFilter] = useState<string>('All');
  const [businessTypeFilter, setBusinessTypeFilter] = useState<string>('All');
  const [sortOption, setSortOption] = useState<string>('');
  
  // Modal State
  const [isSuspendModalOpen, setIsSuspendModalOpen] = useState(false);
  const [suspensionReason, setSuspensionReason] = useState('');
  const [suspensionDays, setSuspensionDays] = useState('');
  const [dashBoard, setDashboard] = useState({
        total_revenue: 0, total_treks: 0, quality_score: 0, total_vendors: 0,
        active_vendors: 0, suspended_vendors: 0, banned_vendors: 0, disputes: 0
    });
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await apiVendorManagement.getVendorDashboard();
        setDashboard(res.data);
      } catch (error) {
        setDashboard({
          total_revenue: 0, total_treks: 0, quality_score: 0, total_vendors: 0,
          active_vendors: 0, suspended_vendors: 0, banned_vendors: 0, disputes: 0
        });
        console.log("Error", error);
      }
    };

    fetchData();
  }, []);

  // Advanced Dashboard Analytics
  const insights = useMemo(() => {
   const totalRev = vendors.reduce((sum, v) => sum + (v?.wallet?.totalEarnings ?? 0), 0);
   const avgScore = vendors.length ? (vendors.reduce((sum, v) => sum + (v.credibilityScore ?? 0), 0) / vendors.length) : 0;
   const activeCount = vendors.filter(v => v.status === 'active').length;
   const inactiveCount = vendors.filter(v => v.status === 'inactive').length;
   const totalTreks = vendors.reduce((sum, v) => sum + (v.trekManagement?.length ?? 0), 0);
    const totalVendors = vendors.length;
    const approvedCount = vendors.filter(v => v.application_status === 'APPROVED').length;
    const reverifyCount = vendors.filter(v => v.application_status === 'REVERIFY').length;
    const rejectedCount = vendors.filter(v => v.application_status === 'REJECTED').length;

    return { 
        totalRev, 
        avgScore, 
        activeCount, 
        inactiveCount,
        totalTreks, 
        totalVendors,
        approvedCount,
        reverifyCount,
        rejectedCount,
    };
  }, [vendors]);

  // Extract unique business entities for the dropdown
  const uniqueBusinessEntities = useMemo(() => {
      const entities = new Set(vendors.map(v => v.business_entity).filter(Boolean));
      return Array.from(entities).sort();
  }, [vendors]);

  // Extract unique locations for the dropdown
  const uniqueLocations = useMemo(() => {
      const locs = new Set(vendors.map(v => v.city).filter(Boolean));
      return Array.from(locs).sort();
  }, [vendors]);

  // Extract unique business types
  const uniqueBusinessTypes = useMemo(() => {
      const types = new Set(vendors.map(v => v.business_type).filter(Boolean));
      return Array.from(types).sort();
  }, [vendors]);
  
  const filteredVendors = useMemo(() => {
    let result = vendors.filter(vendor => {
        // 1. Status Filter
        if (statusFilter !== 'All') {
            const vendorStatus = vendor.status === 'active' ? 'Active' : 'Inactive';
            if (vendorStatus !== statusFilter) return false;
        }

        // 2. Search Filter
        if (searchTerm.trim()) {
            const lowercasedFilter = searchTerm.toLowerCase();
            const businessName = vendor.business_name?.toLowerCase() || '';
            const id = vendor.id?.toString().toLowerCase() || '';
            const operatorName = vendor.OperatorDetails?.operatorName?.toLowerCase() || '';
            
            const matchesSearch = 
                businessName.includes(lowercasedFilter) ||
                id.includes(lowercasedFilter) ||
                operatorName.includes(lowercasedFilter);
            if (!matchesSearch) return false;
        }

        // 3. Business Entity Filter
        if (businessEntityFilter !== 'All' && vendor.business_entity !== businessEntityFilter) return false;

        // 4. Location Filter
        if (locationFilter !== 'All' && vendor.city !== locationFilter) return false;

        // 5. Business Type Filter
        if (businessTypeFilter !== 'All' && vendor.business_type !== businessTypeFilter) return false;

        // 6. Credibility Score Filter
        if (ratingFilter !== 'All') {
            if (ratingFilter === 'Excellent' && vendor.credibilityScore < 4.0) return false;
            if (ratingFilter === 'Medium' && (vendor.credibilityScore < 2.5 || vendor.credibilityScore >= 4.0)) return false;
            if (ratingFilter === 'Low' && vendor.credibilityScore >= 2.5) return false;
        }

        return true;
    });

    // 7. Sorting
    if (sortOption) {
        result = result.sort((a, b) => {
            switch (sortOption) {
                case 'score_asc': return (a.credibilityScore ?? 0) - (b.credibilityScore ?? 0);
                case 'score_desc': return (b.credibilityScore ?? 0) - (a.credibilityScore ?? 0);
                case 'name_asc': return (a.business_name || '').localeCompare(b.business_name || '');
                case 'name_desc': return (b.business_name || '').localeCompare(a.business_name || '');
                default: return 0;
            }
        });
    }

    return result;
  }, [vendors, searchTerm, statusFilter, businessEntityFilter, locationFilter, businessTypeFilter, ratingFilter, sortOption]);

  const handleSelectOne = (vendorId: string) => {
    const newSelection = new Set(selectedVendorIds);
    if (newSelection.has(vendorId)) {
      newSelection.delete(vendorId);
    } else {
      newSelection.add(vendorId);
    }
    setSelectedVendorIds(newSelection);
  };

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      const allVendorIds = new Set(filteredVendors.map(v => v.id));
      setSelectedVendorIds(allVendorIds);
    } else {
      setSelectedVendorIds(new Set());
    }
  };

  const handleOpenSuspendModal = () => {
    if (selectedVendorIds.size > 0) {
      setIsSuspendModalOpen(true);
    }
  };

  const handleConfirmSuspend = () => {
    const days = parseInt(suspensionDays, 10);
    if (suspensionReason && !isNaN(days) && days > 0) {
      onSuspend(Array.from(selectedVendorIds), suspensionReason, days);
      setIsSuspendModalOpen(false);
      setSuspensionReason('');
      setSuspensionDays('');
      setSelectedVendorIds(new Set());
    } else {
      alert('Please provide a valid reason and number of days.');
    }
  };

  const handleBan = () => {
    if (selectedVendorIds.size > 0) {
      if (window.confirm(`Are you sure you want to permanently ban ${selectedVendorIds.size} vendor(s)? This action cannot be undone.`)) {
        onBan(Array.from(selectedVendorIds));
        setSelectedVendorIds(new Set());
      }
    }
  };

  const handleReactivate = () => {
    if (selectedVendorIds.size > 0) {
      if (window.confirm(`Are you sure you want to reactivate ${selectedVendorIds.size} vendor(s)? Their status will be set to 'Active'.`)) {
        onActivate(Array.from(selectedVendorIds));
        setSelectedVendorIds(new Set());
      }
    }
  };
  
  const handleStatusFilterChange = (filter: string | 'All') => {
    setStatusFilter(filter);
    setSelectedVendorIds(new Set());
  };

  const clearAllFilters = () => {
      setSearchTerm('');
      setStatusFilter('All');
      setBusinessEntityFilter('All');
      setLocationFilter('All');
      setBusinessTypeFilter('All');
      setRatingFilter('All');
      setSortOption('');
  };

  const selectedVendorsStatus = useMemo(() => {
    if (selectedVendorIds.size === 0) return null;
    const selected = vendors.filter(v => selectedVendorIds.has(v.id.toString()));
    if (selected.length === 0) return null;
    const firstStatus = selected[0]?.status;
    if (selected.every(v => v.status === firstStatus)) {
        return firstStatus;
    }
    return 'mixed';
  }, [selectedVendorIds, vendors]);

  const renderActionButtons = () => {
    switch (selectedVendorsStatus) {
        case 'active':
            return (
                <div className="space-x-2">
                    <button onClick={handleOpenSuspendModal} className="px-4 py-2 text-sm font-medium text-white bg-amber-500 rounded-lg hover:bg-amber-600 shadow-sm transition-all">Suspend</button>
                    <button onClick={handleBan} className="px-4 py-2 text-sm font-medium text-white bg-rose-600 rounded-lg hover:bg-rose-700 shadow-sm transition-all">Ban</button>
                </div>
            );
        case 'inactive':
             return (
                <div className="space-x-2">
                    <button onClick={handleReactivate} className="px-4 py-2 text-sm font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 shadow-sm transition-all">Reactivate</button>
                    <button onClick={handleBan} className="px-4 py-2 text-sm font-medium text-white bg-rose-600 rounded-lg hover:bg-rose-700 shadow-sm transition-all">Ban</button>
                </div>
            );
        case 'mixed':
            return <p className="text-sm text-slate-500">Actions disabled for mixed statuses.</p>;
        default:
            return null;
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Vendors Overview</h1>
            <p className="text-slate-500 mt-1 font-medium">Manage and monitor all your trekking partners and platform health.</p>
        </div>
        <div className="text-right hidden sm:block">
            <p className="text-sm text-slate-400">Last updated: {new Date().toLocaleDateString()}</p>
        </div>
      </div>

      {/* Primary Stats Row - Financial & Operational High Level */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
            title="Total Revenue" 
            value={`₹${(dashBoard?.total_revenue / 100000).toFixed(1)}L`}
            subtext="Lifetime platform earnings"
            icon={<WalletIcon className="h-6 w-6" />} 
            colorClass="text-indigo-600" 
            bgClass="bg-indigo-50"
        />
        <StatCard 
            title="Treks Managed" 
            value={dashBoard?.total_treks}
            subtext="Total active & past treks"
            icon={<MountainIcon className="h-6 w-6" />} 
            colorClass="text-teal-600" 
            bgClass="bg-teal-50"
        />
        <StatCard 
            title="Avg. Quality Score" 
            value={`${(dashBoard?.quality_score||0).toFixed(2)} / 5.0`}
            subtext="Based on credibility metrics"
            icon={<StarIcon className="h-6 w-6" />} 
            colorClass="text-amber-500" 
            bgClass="bg-amber-50"
        />
         <StatCard 
            title="Total Vendors" 
            value={dashBoard?.total_vendors || 0}
            subtext={`${dashBoard?.total_vendors} Active Now`}
            icon={<UsersIcon className="h-6 w-6" />} 
            colorClass="text-slate-600" 
            bgClass="bg-slate-100"
        />
      </div>

      {/* Secondary Stats Row - Vendor Health Breakdown */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
           <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center space-x-4">
                <div className="p-2 bg-emerald-100 rounded-lg text-emerald-600"><CheckCircleIcon className="h-5 w-5" /></div>
                <div>
                    <p className="text-xs text-slate-500 font-bold uppercase">Active</p>
                    <p className="text-lg font-bold text-slate-800">{dashBoard?.active_vendors || 0}</p>
                </div>
           </div>
           <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center space-x-4">
                <div className="p-2 bg-slate-100 rounded-lg text-slate-600"><PauseIcon className="h-5 w-5" /></div>
                <div>
                    <p className="text-xs text-slate-500 font-bold uppercase">Suspended</p>
                    <p className="text-lg font-bold text-slate-800">{dashBoard?.suspended_vendors || 0}</p>
                </div>
           </div>
           <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center space-x-4">
                <div className="p-2 bg-blue-100 rounded-lg text-blue-600"><CheckCircleIcon className="h-5 w-5" /></div>
                <div>
                    <p className="text-xs text-slate-500 font-bold uppercase">Banned</p>
                    <p className="text-lg font-bold text-slate-800">{dashBoard?.banned_vendors || 0}</p>
                </div>
           </div>
           <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center space-x-4">
                <div className="p-2 bg-orange-100 rounded-lg text-orange-600"><AlertTriangleIcon className="h-5 w-5" /></div>
                <div>
                    <p className="text-xs text-slate-500 font-bold uppercase">Open Disputes</p>
                    <p className="text-lg font-bold text-slate-800">{dashBoard?.disputes || 0}</p>
                </div>
           </div>
      </div>
      
      {/* Filter Container */}
      <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 space-y-5">
          {/* Top Row: Search & Tabs */}
          <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-5">
              <div className="flex flex-col md:flex-row items-start md:items-center gap-4 w-full xl:w-auto flex-1">
                {/* Search Bar */}
                <div className="relative w-full md:w-80 group">
                    <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                    <input
                    type="text"
                    placeholder="Search by name, ID, or owner..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 pr-4 py-2.5 w-full border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white text-slate-900 placeholder-slate-400 shadow-sm transition-all text-sm"
                    />
                </div>

                {/* Status Filter Bar */}
                <div className="flex items-center space-x-1 bg-slate-50 p-1.5 rounded-xl border border-slate-200 w-full md:w-fit overflow-x-auto scrollbar-hide">
                    {['All', 'Active', 'Inactive', 'Banned'].map((filterValue) => (
                    <button
                        key={filterValue}
                        onClick={() => handleStatusFilterChange(filterValue)}
                        className={`px-4 py-1.5 text-sm font-medium rounded-lg transition-all duration-200 whitespace-nowrap ${
                        statusFilter === filterValue
                            ? 'bg-white text-indigo-600 shadow-sm ring-1 ring-slate-200'
                            : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
                        }`}
                    >
                        {"Inactive"== filterValue ? "Suspended" : filterValue}
                    </button>
                    ))}
                </div>
              </div>

              {/* Bulk Actions */}
              {selectedVendorIds.size > 0 && (
                <div className="bg-indigo-50 border border-indigo-100 p-2 pl-4 rounded-xl flex items-center space-x-4 shadow-sm w-full xl:w-auto justify-between xl:justify-start">
                  <p className="text-sm font-semibold text-indigo-900 whitespace-nowrap">{selectedVendorIds.size} selected</p>
                  {renderActionButtons()}
                </div>
              )}
          </div>
          
          {/* Bottom Row: Detailed Filters */}
          <div className="pt-5 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-5 items-end">
              <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 ml-0.5">City</label>
                  <select 
                    value={locationFilter} 
                    onChange={(e) => setLocationFilter(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg text-sm py-2.5 px-3 bg-slate-50 hover:bg-white focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors cursor-pointer"
                  >
                      <option value="All">All Cities</option>
                      {uniqueLocations.map(loc => (
                          <option key={loc} value={loc}>{loc}</option>
                      ))}
                  </select>
              </div>

              <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 ml-0.5">Business Type</label>
                  <select 
                    value={businessTypeFilter} 
                    onChange={(e) => setBusinessTypeFilter(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg text-sm py-2.5 px-3 bg-slate-50 hover:bg-white focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors cursor-pointer"
                  >
                      <option value="All">All Types</option>
                      {uniqueBusinessTypes.map(type => (
                          <option key={type} value={type}>{type}</option>
                      ))}
                  </select>
              </div>

              <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 ml-0.5">Business Entity</label>
                  <select 
                    value={businessEntityFilter} 
                    onChange={(e) => setBusinessEntityFilter(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg text-sm py-2.5 px-3 bg-slate-50 hover:bg-white focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors cursor-pointer"
                  >
                      <option value="All">All Entities</option>
                      {uniqueBusinessEntities.map(entity => (
                          <option key={entity} value={entity}>{entity}</option>
                      ))}
                  </select>
              </div>
              
              <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 ml-0.5">Credibility Score</label>
                  <select 
                    value={ratingFilter} 
                    onChange={(e) => setRatingFilter(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg text-sm py-2.5 px-3 bg-slate-50 hover:bg-white focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors cursor-pointer"
                  >
                      <option value="All">All Scores</option>
                      <option value="Excellent">Excellent (4.0+)</option>
                      <option value="Medium">Medium (2.5-3.9)</option>
                      <option value="Low">Low (&lt; 2.5)</option>
                  </select>
              </div>

              <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 ml-0.5">Sort By</label>
                  <select 
                    value={sortOption} 
                    onChange={(e) => setSortOption(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg text-sm py-2.5 px-3 bg-slate-50 hover:bg-white focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors cursor-pointer"
                  >
                      <option value="">Default</option>
                      <option value="name_asc">Name: A to Z</option>
                      <option value="name_desc">Name: Z to A</option>
                      <option value="score_desc">Score: High to Low</option>
                      <option value="score_asc">Score: Low to High</option>
                  </select>
              </div>

              {/* <div className="flex items-center h-full pb-3">
                   <label className="inline-flex items-center cursor-pointer group select-none">
                        <div className="relative">
                             <input 
                                type="checkbox" 
                                className="sr-only peer" 
                                checked={premiumFilter}
                                onChange={(e) => setPremiumFilter(e.target.checked)}
                             />
                             <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600 transition-colors"></div>
                        </div>
                        <span className="ml-3 text-xs font-bold text-slate-500 uppercase tracking-wider group-hover:text-indigo-600 transition-colors flex items-center">
                            Premium Only <StarIcon className="h-3.5 w-3.5 ml-1.5 text-amber-400 fill-current" />
                        </span>
                    </label>
              </div> */}

              <div className="flex justify-end pb-1 xl:col-span-5">
                   <button 
                    onClick={clearAllFilters}
                    className="text-sm text-slate-500 hover:text-indigo-600 font-semibold underline decoration-slate-300 hover:decoration-indigo-600 underline-offset-4 transition-all"
                   >
                       Reset All Filters
                   </button>
              </div>
          </div>
      </div>

      <VendorTable 
        vendors={filteredVendors} 
        pagination={pagination}
        onPageChange={onPageChange}
        onSelectVendor={onSelectVendor} 
        selectedVendorIds={selectedVendorIds}
        onSelectOne={handleSelectOne}
        onSelectAll={handleSelectAll}
      />
      
      {filteredVendors.length === 0 && (
          <div className="text-center py-10 bg-white rounded-xl border border-slate-200 border-dashed">
              <p className="text-slate-500 font-medium">No vendors found matching your filters.</p>
              <button onClick={clearAllFilters} className="mt-2 text-indigo-600 hover:underline text-sm">Clear all filters</button>
          </div>
      )}

      {isSuspendModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex justify-center items-center p-4">
          <div className="bg-white rounded-xl shadow-2xl p-8 w-full max-w-md border border-slate-100">
            <h3 className="text-xl font-bold text-slate-900 mb-2">Suspend Vendor(s)</h3>
            <p className="text-slate-500 text-sm mb-6">This action will temporarily disable access for the selected vendors.</p>
            <div className="space-y-5">
              <div>
                <label htmlFor="reason" className="block text-sm font-semibold text-slate-700 mb-1">Reason for Suspension</label>
                <input type="text" id="reason" value={suspensionReason} onChange={e => setSuspensionReason(e.target.value)} className="w-full border border-slate-300 rounded-lg shadow-sm py-2.5 px-3 bg-white focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-shadow" placeholder="e.g., Policy Violation" />
              </div>
              <div>
                <label htmlFor="days" className="block text-sm font-semibold text-slate-700 mb-1">Duration (Days)</label>
                <input type="number" id="days" value={suspensionDays} onChange={e => setSuspensionDays(e.target.value)} className="w-full border border-slate-300 rounded-lg shadow-sm py-2.5 px-3 bg-white focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-shadow" placeholder="30" />
              </div>
            </div>
            <div className="mt-8 flex justify-end space-x-3">
              <button onClick={() => setIsSuspendModalOpen(false)} className="px-5 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors">Cancel</button>
              <button onClick={handleConfirmSuspend} className="px-5 py-2.5 text-sm font-medium text-white bg-amber-500 rounded-lg hover:bg-amber-600 shadow-lg shadow-amber-500/30 transition-all">Confirm Suspension</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};