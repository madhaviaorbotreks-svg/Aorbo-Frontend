import React, { useState, useMemo, useCallback, useEffect } from "react";
import { KpiCard } from "./vendors/KpiCard";
import { LeaderboardTable } from "./vendors/LeaderboardTable";
import { SegmentedInsights } from "./vendors/SegmentedInsights";
import { CredibilityBreakdown } from "./vendors/CredibilityBreakdown";
import { VendorDetailModal } from "./vendors/VendorDetailModal";
import { AllVendorsModal } from "./vendors/AllVendorsModal";
import { FilterSidebar } from "./vendors/FilterSidebar";
import { PlatformHealth } from "./vendors/PlatformHealth";
import { TierDistribution } from "./vendors/TierDistribution";
import { PremiumComparison } from "./vendors/PremiumComparison";
import { DatePickerModal } from "./vendors/DatePickerModal";
import { ReferenceManualModal } from "./vendors/ReferenceManualModal";

// data & logic
// import { DEMO_VENDORS_DATA } from 
import { DEMO_VENDORS_DATA } from "./data/performanceData";
import { calculateDashboardStats, calculatePerformanceComparison } from "./vendors/domain-logic";
// types
import { Vendor, FilterOptions, DateRange, DashboardApiResponse } from '../../Type/performanceTypes';

// icons
import { UsersIcon, StarIcon, CurrencyDollarIcon, ShoppingCartIcon, ExclamationTriangleIcon, XCircleIcon, UserGroupIcon, SearchIcon, FilterIcon, ChatBubbleOvalLeftEllipsisIcon, UserPlusIcon, NoSymbolIcon, XMarkIcon } from "./vendors/icons/Icons";
import { apiVendorPerformance } from "../../lib/vendorPerformanceService";

type AppDateRange = DateRange | 'All';

// Mocked Auth context - In production, this comes from a JWT or Session Provider
const CURRENT_USER = {
role: 'SUPER_ADMIN',
permissions: ['VND_READ', 'VND_UPDATE', 'VND_BAN']
};

/**
* Robust Date Range Comparison Utility
* Ensures comparisons ignore time components for precision in daily analytics.
*/
const isDateWithinRange = (dateStr: string, range: AppDateRange, custom: { start: Date | null, end: Date | null }): boolean => {
if (range === 'All') return true;
if (!dateStr) return false;

// Normalize vendor date to start of day
const vendorDate = new Date(dateStr);
vendorDate.setHours(0, 0, 0, 0);

const today = new Date();
today.setHours(0, 0, 0, 0);

if (range === 'Today') {
    return vendorDate.getTime() === today.getTime();
}

if (range === 'This Week') {
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay());
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    return vendorDate >= startOfWeek && vendorDate <= endOfWeek;
}

if (range === 'This Month') {
    return vendorDate.getMonth() === today.getMonth() && vendorDate.getFullYear() === today.getFullYear();
}

if (range === 'Custom' && custom.start) {
    const start = new Date(custom.start);
    start.setHours(0, 0, 0, 0);
    const end = custom.end ? new Date(custom.end) : new Date(start);
    end.setHours(23, 59, 59, 999);
    return vendorDate >= start && vendorDate <= end;
}

return true;
};

const INITIAL_FILTERS: FilterOptions = {
vendorType: 'All', status: 'All', minCredibility: 0, destination: 'All'
};

// Helper function to format date for API
const formatDateForAPI = (date: Date | null): string | undefined => {
  if (!date) return undefined;
  return date.toISOString().split('T')[0]; // Returns YYYY-MM-DD
};

// Helper function to build query params
const buildQueryParams = (
  searchTerm: string,
  dateRange: AppDateRange,
  customDates: { start: Date | null, end: Date | null },
  filters: FilterOptions,
  sortBy: { key: string; order: 'asc' | 'desc' }
) => {
  const params: Record<string, any> = {};
  // Search parameter
  if (searchTerm.trim()) {
    params.search = searchTerm.trim();
  }
  // Date range parameters
  if (dateRange !== 'All') {
    if (dateRange === 'Custom') {
      if (customDates.start) {
        params.start_date = formatDateForAPI(customDates.start);
      }
      if (customDates.end) {
        params.end_date = formatDateForAPI(customDates.end);
      }
    } else {
      params.date_filter = dateRange.toLowerCase().replace(' ', '_');
    }
  }
  // Filter parameters
  if (filters.vendorType !== 'All') {
    params.vendor_type = filters.vendorType;
  }
  if (filters.status !== 'All') {
    params.user_status = filters.status;
  }
  if (filters.minCredibility > 0) {
    params.min_credibility = filters.minCredibility;
  }
  if (filters.destination !== 'All') {
    params.destination = filters.destination;
  }
  // Sorting parameters
  if (sortBy.key) {
    params.sort_by = sortBy.key;
    params.sort_order = sortBy.order;
  }
  // Pagination parameters (if needed)
  params.page = 1;
  params.limit = 100; // Adjust based on your API requirements
  return params;
};

const AdminVendorPerformance = () => {
    const [vendors, setVendors] = useState<Vendor[]>(DEMO_VENDORS_DATA);
    const [topPerformances, setTopPerformances] = useState();
    const [underPerformance, setUnderPerformance] = useState();
    const [attentionList, setAttentionList] = useState();

    const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null);
    const [modals, setModals] = useState({ detail: false, allVendors: false, filter: false, date: false, manual: false });
    
    const [searchTerm, setSearchTerm] = useState('');
    const [dateRange, setDateRange] = useState<AppDateRange>('All');
    const [customDates, setCustomDates] = useState<{ start: Date | null, end: Date | null }>({ start: null, end: null });

    const [filters, setFilters] = useState<FilterOptions>(INITIAL_FILTERS);
    const [sortBy, setSortBy] = useState<{ key: string; order: 'asc' | 'desc' }>({ key: 'rank', order: 'asc' });
    const [isLoading, setIsLoading] = useState(false);
    const toggleModal = (key: keyof typeof modals, val: boolean) => setModals(prev => ({ ...prev, [key]: val }));
    const [dashboard, setDashboard] = useState<DashboardApiResponse | null>(null);
    
    const handleUpdateVendor = useCallback((updated: Vendor) => {
        // Authorization Gate: Pre-flight check
        if (!CURRENT_USER.permissions.includes('VND_UPDATE')) {
            console.error('[SECURITY] Unauthorized state update attempted');
            return;
        }
        setVendors(prev => prev.map(v => v.id === updated.id ? updated : v));
        if (selectedVendor?.id === updated.id) setSelectedVendor(updated);
    }, [selectedVendor]);
    
    useEffect(()=>{
        fetchPerformanceList();
        fetchAttentionList();
        fetchTopPerformanceList();
        fetchUnderPerformanceList();
    }, [searchTerm, dateRange, customDates, filters, sortBy]);
    
    useEffect(() => {
        fetchDashboard();
    }, []);
    
    const fetchPerformanceList= async()=>{
        setIsLoading(true);
        try {
            const queryParams = buildQueryParams(searchTerm, dateRange, customDates, filters, sortBy);
            const response = await apiVendorPerformance.vendorPerformanceList(queryParams);
            if (response?.data) {
                setVendors(response.data);
            }
        } catch (error) {
            console.error('Error fetching vendor performance list:', error);
            setVendors(DEMO_VENDORS_DATA);
        } finally {
            setIsLoading(false);
        }
    };

    const fetchTopPerformanceList= async()=>{
        setIsLoading(true);
        try {
            const queryParams = buildQueryParams(searchTerm, dateRange, customDates, filters, sortBy);
            const response = await apiVendorPerformance.topPerformersList(queryParams);
            if (response?.data) {
                setTopPerformances(response.data);
            }
        } catch (error) {
            console.error('Error fetching vendor performance list:', error);
            setVendors(DEMO_VENDORS_DATA);
        } finally {
            setIsLoading(false);
        }
    };


    const fetchUnderPerformanceList= async()=>{
        setIsLoading(true);
        try {
            const queryParams = buildQueryParams(searchTerm, dateRange, customDates, filters, sortBy);
            const response = await apiVendorPerformance.underPerformersList(queryParams);
            if (response?.data) {
                setUnderPerformance(response.data);
            }
        } catch (error) {
            console.error('Error fetching vendor performance list:', error);
            setVendors(DEMO_VENDORS_DATA);
        } finally {
            setIsLoading(false);
        }
    };
 
    const fetchAttentionList= async()=>{
        setIsLoading(true);
        try {
            const queryParams = buildQueryParams(searchTerm, dateRange, customDates, filters, sortBy);
            const response = await apiVendorPerformance.getAttentionList(queryParams);
            if (response?.data) {
                setAttentionList(response.data);
            }
        } catch (error) {
            console.error('Error fetching vendor performance list:', error);
            setVendors(DEMO_VENDORS_DATA);
        } finally {
            setIsLoading(false);
        }
    };
    // getAttentionList

    const fetchDashboard= async()=>{
        try {
            const queryParams = buildQueryParams(searchTerm, dateRange, customDates, filters, sortBy);
            const response = await apiVendorPerformance.vendorPerformanceDashboard(queryParams);
            setDashboard(response?.data ?? null);
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        }
    };
    const dashboardData = dashboard ? [
      { title: 'TOTAL VENDORS', value: dashboard?.total_vendor?.toString(), description: 'Matching filters', type: 'neutral', Icon: UsersIcon },
      { title: 'AVG CREDIBILITY SCORE', value: dashboard?.credibility, description: 'Average score', type: 'positive', Icon: StarIcon },
      { title: 'TOTAL REVENUE', value: `₹${dashboard?.total_revenue?.toLocaleString('en-IN')}`, description: 'Matching filters', type: 'positive', Icon: CurrencyDollarIcon },
      { title: 'TOTAL REVIEWS', value: dashboard?.rating, description: 'Matching filters', type: 'positive', Icon: ChatBubbleOvalLeftEllipsisIcon},
      { title: 'TOTAL BOOKINGS', value: dashboard?.total_bookings?.toString(), description: 'Matching filters', type: 'positive', Icon: ShoppingCartIcon },
      { title: 'CUSTOMERS ATTRACTED', value: dashboard?.total_customers?.toString(), description: 'Matching filters', type: 'positive', Icon: UserGroupIcon },
      { title: 'USERS VIA COUPONS', value: dashboard?.usersViaCoupons, description: 'Matching filters', type: 'positive', Icon: UserPlusIcon},
      { title: 'TOTAL DISPUTES', value: dashboard?.total_disputes?.toString(), description: 'Matching filters', type: 'negative', Icon: ExclamationTriangleIcon },
      { title: 'CANCELLATIONS', value: dashboard?.total_cancelled?.toString(), description: 'Matching filters', type: 'negative', Icon: XCircleIcon },
      { title: 'VENDOR TREK CANCELLATIONS', value: dashboard?.vendorTrekCancellations, description: 'Matching filters', type: 'negative', Icon: NoSymbolIcon },
    ] : [];

    const handleResetFilters = useCallback(() => {
        setSearchTerm('');
        setDateRange('All');
        setCustomDates({ start: null, end: null });
        setFilters(INITIAL_FILTERS);
    }, []);

    const handleDateRangeClick = (range: AppDateRange) => {
        if (range === 'Custom') {
            toggleModal('date', true);
        } else {
            setDateRange(range);
        }
    };

    const hasActiveFilters = useMemo(() => {
        return searchTerm !== '' || 
               dateRange !== 'All' || 
               filters.vendorType !== 'All' || 
               filters.status !== 'All' || 
               filters.destination !== 'All' || 
               filters.minCredibility !== 0;
    }, [searchTerm, dateRange, filters]);

    const availableDestinations = useMemo(() => {
        const dests = new Set<string>();
        vendors.forEach(v => v.destinations?.forEach(d => dests.add(d)));
        return Array.from(dests).sort();
    }, [vendors]);

    // const filteredVendors = useMemo(() => {
    //     if (!Array.isArray(vendors)) return [];
    //     return vendors.filter(v => {
    //         // const matchSearch = v.name.toLowerCase().includes(searchTerm.toLowerCase()) || v.id.toLowerCase().includes(searchTerm.toLowerCase());
    //         const matchType = filters.vendorType === 'All' || v.vendorType === filters.vendorType;
    //         const matchStatus = filters.status === 'All' || v.status === filters.status;
    //         const matchCred = v.credibilityScore >= (filters.minCredibility || 0);
    //         const matchDate = isDateWithinRange(v.joinDate, dateRange, customDates);
    //         const matchDestination = filters.destination === 'All' || (v.destinations && v.destinations.includes(filters.destination));
    //         // return matchSearch && matchType && matchStatus && matchCred && matchDate && matchDestination;
    //         return matchType && matchStatus && matchCred && matchDate && matchDestination;
    //     }).sort((a, b) => {
    //         const aVal = a[sortBy.key as keyof Vendor];
    //         const bVal = b[sortBy.key as keyof Vendor];
    //         if (typeof aVal === 'number' && typeof bVal === 'number') {
    //             return sortBy.order === 'asc' ? aVal - bVal : bVal - aVal;
    //         }
    //         if (typeof aVal === 'string' && typeof bVal === 'string') {
    //             return sortBy.order === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
    //         }
    //         return 0;
    //     });
    // }, [vendors, searchTerm, filters, sortBy, dateRange, customDates]);

    // const kpiData = useMemo(() => {
    //     const suffix = dateRange === 'All' ? 'of all time' : 'in selected period';
    //     return calculateDashboardStats(filteredVendors, suffix);
    // }, [filteredVendors, dateRange]);

    // const performanceComparisonData = useMemo(() => calculatePerformanceComparison(filteredVendors), [filteredVendors]);

    const handleExport = () => {
        const sanitizeForCSV = (str: any) => {
            let val = String(str);
            if (['=', '+', '-', '@'].includes(val.charAt(0))) {
                val = "'" + val;
            }
            return `"${val.replace(/"/g, '""')}"`;
        };

        const headers = ['ID', 'Name', 'Type', 'Revenue', 'Bookings', 'Rating', 'Status'];
        // const rows = filteredVendors.map(v => [
        //     v.id, v.name, v.vendorType, v.revenue, v.bookings, v.avgRating, v.status
        // ].map(sanitizeForCSV).join(','));

        // const csv = [headers.join(','), ...rows].join('\n');
        // const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        // const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        // link.href = url;
        link.setAttribute('download', `vendors_export_${new Date().toISOString()}.csv`);
        link.click();
        // URL.revokeObjectURL(url);
    };

    // Handle filter application
    const handleApplyFilters = useCallback((newFilters: FilterOptions) => {
        setFilters(newFilters);
        toggleModal('filter', false);
    }, []);

    const kpiIcons = [UsersIcon, StarIcon, CurrencyDollarIcon, ChatBubbleOvalLeftEllipsisIcon, ShoppingCartIcon, UserGroupIcon, UserPlusIcon, ExclamationTriangleIcon, XCircleIcon, NoSymbolIcon];

    return (
        <div className="min-h-screen bg-[#f8fafc] text-slate-800 p-4 sm:p-6 lg:p-8 font-sans selection:bg-indigo-100 selection:text-indigo-900">
            {isLoading && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white p-6 rounded-xl shadow-xl">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
                        <p className="mt-4 text-slate-600 font-medium">Loading vendor data...</p>
                    </div>
                </div>
            )}
            <div className="max-w-screen-2xl mx-auto space-y-8">
                
                <section aria-label="Key Performance Indicators" className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                        {dashboardData.slice(0, 5).map((item) => (<KpiCard key={item.title} title={item.title} value={item.value} description={item.description} type={item.type} Icon={item.Icon} />))}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                        {dashboardData.slice(5, 10).map((item) => ( <KpiCard key={item.title} title={item.title} value={item.value} description={item.description} type={item.type} Icon={item.Icon} />))}
                    </div>
                </section>

                <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center bg-slate-100/50 rounded-xl p-1 w-full sm:w-auto overflow-x-auto no-scrollbar">
                        {['Today', 'This Week', 'This Month', 'Custom', 'All'].map(r => (
                            <button 
                                key={r} 
                                onClick={() => handleDateRangeClick(r as AppDateRange)} 
                                className={`px-5 py-2 text-xs font-black transition-all rounded-lg whitespace-nowrap uppercase tracking-widest ${
                                    dateRange === r ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                                }`}
                            >
                                {r}
                            </button>
                        ))}
                    </div>
                    <div className="flex items-center space-x-3 w-full sm:w-auto">
                        <div className="relative flex-grow min-w-[300px]">
                            <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                            <input 
                                type="text" 
                                placeholder="Search by name, email or ID..." 
                                value={searchTerm} 
                                onChange={e => setSearchTerm(e.target.value)} 
                                className="w-full bg-[#f1f5f9]/50 border border-slate-200 rounded-xl py-2.5 pl-11 text-sm focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-400 outline-none transition-all font-medium" 
                            />
                        </div>
                        <button 
                            onClick={() => toggleModal('filter', true)} 
                            className={`p-3 rounded-xl shadow-sm transition-all relative ${
                                hasActiveFilters ? 'bg-indigo-600 text-white' : 'bg-white border border-slate-200 text-indigo-600 hover:bg-slate-50'
                            }`}
                        >
                            <FilterIcon className="h-5 w-5" />
                            {hasActiveFilters && <span className="absolute -top-1 -right-1 h-3 w-3 bg-rose-500 border-2 border-white rounded-full"></span>}
                        </button>
                        {hasActiveFilters && (
                            <button 
                                onClick={handleResetFilters}
                                className="p-3 bg-white border border-slate-200 rounded-xl text-rose-500 shadow-sm hover:bg-rose-50 transition-colors flex items-center group"
                            >
                                <XMarkIcon className="h-5 w-5" />
                                <span className="max-w-0 overflow-hidden group-hover:max-w-[100px] transition-all duration-300 text-[10px] font-black uppercase tracking-widest ml-0 group-hover:ml-2">Clear</span>
                            </button>
                        )}
                    </div>
                </div>

                <main className="space-y-12">
                    <LeaderboardTable 
                        vendors={vendors} 
                        sortBy={sortBy} 
                        onSort={key => setSortBy(p => ({ key, order: p.key === key && p.order === 'desc' ? 'asc' : 'desc' }))} 
                        onVendorClick={v => { setSelectedVendor(v); toggleModal('detail', true); }} 
                        onShowAllClick={() => toggleModal('allVendors', true)} 
                        onResetFilters={handleResetFilters}
                        hasActiveFilters={hasActiveFilters}
                    />
                    
                    <SegmentedInsights 
                        topPerformances={topPerformances}
                        attentionList={attentionList}
                        onVendorClick={v => { setSelectedVendor(v); toggleModal('detail', true); }} 
                    />

                    {/* Chart Row Section */}
                    <div className="space-y-8">
                        {/* <PremiumComparison data={performanceComparisonData} /> */}
                        
                        <div className="space-y-8">
                            {/* Top row: Platform Health and Tier Distribution */}
                            {/* 
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <PlatformHealth vendors={filteredVendors}/>
                                <TierDistribution vendors={vendors}/>
                            </div>
                            */}
                            
                            {/* Bottom row: Credibility Breakdown spanning full width */}
                            {/* 
                            <div className="w-full">
                                 <CredibilityBreakdown />
                            </div>
                            */}
                        </div>
                    </div>
                </main>
                
                <footer className="border-t border-slate-200 pt-10 pb-6 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-400 gap-6">
                    <div className="flex items-center space-x-2">
                        <div className="h-2 w-2 bg-emerald-500 rounded-full animate-pulse"></div>
                        <p className="font-semibold uppercase tracking-widest">Platform Status: Healthy</p>
                    </div>
                    <p className="font-medium">&copy; {new Date().getFullYear()} Vendor Performance Ecosystem &bull; Secure Admin Portal</p>
                    <div className="flex space-x-8 font-black uppercase tracking-widest">
                        <button onClick={handleExport} className="hover:text-indigo-600 transition-colors">Export CSV</button>
                        <button onClick={() => toggleModal('manual', true)} className="text-indigo-600 hover:text-indigo-800 transition-colors">Reference Manual</button>
                    </div>
                </footer>
            </div>

            {selectedVendor && (
                <VendorDetailModal 
                    vendor={selectedVendor} 
                    isOpen={modals.detail} 
                    onClose={() => toggleModal('detail', false)} 
                    onUpdateVendor={handleUpdateVendor} 
                    currentUserRole={CURRENT_USER.role}
                />
            )}
            {modals.allVendors && (
                <AllVendorsModal 
                    isOpen={modals.allVendors} 
                    onClose={() => toggleModal('allVendors', false)} 
                    vendors={vendors} 
                    onVendorClick={v => { setSelectedVendor(v); toggleModal('detail', true); }} 
                    sortBy={sortBy} 
                    onSort={key => setSortBy(p => ({ key, order: p.key === key && p.order === 'desc' ? 'asc' : 'desc' }))} 
                    searchTerm={searchTerm}
                    onSearchChange={setSearchTerm}
                    hasActiveFilters={hasActiveFilters}
                    onOpenFilters={() => toggleModal('filter', true)}
                    onResetFilters={handleResetFilters}
                />
            )}
            <FilterSidebar 
                isOpen={modals.filter} 
                onClose={() => toggleModal('filter', false)} 
                filters={filters} 
                onApply={handleApplyFilters}
                availableDestinations={availableDestinations} 
            />
            <DatePickerModal isOpen={modals.date} onClose={() => toggleModal('date', false)} onApply={({startDate, endDate}) => { setCustomDates({start: startDate, end: endDate}); setDateRange('Custom'); toggleModal('date', false); }} />
            <ReferenceManualModal isOpen={modals.manual} onClose={() => toggleModal('manual', false)} />
        </div>
    );
};

export default AdminVendorPerformance;
