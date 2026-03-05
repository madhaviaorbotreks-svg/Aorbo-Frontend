import React, { useState, useMemo, useEffect } from 'react';
import { Trek, TrekStatus, DashboardData } from '../../../../Type/vendorManagementTypes';
import { Badge } from '../ui/Badge';
import { Card, CardContent } from '../ui/Card';
import { SearchIcon, MapPinIcon } from '../icons';
import { apiVendorManagement } from '../../../../lib/vendorManaService';

const getStatusBadge = (status: TrekStatus) => {
  switch (status) {
    case TrekStatus.Ongoing: return <Badge className="bg-blue-100 text-blue-800 border border-blue-200">Ongoing</Badge>;
    case TrekStatus.Completed: return <Badge className="bg-emerald-100 text-emerald-800 border border-emerald-200">Completed</Badge>;
    case TrekStatus.Upcoming: return <Badge className="bg-yellow-100 text-yellow-800 border border-yellow-200">Upcoming</Badge>;
    case TrekStatus.Cancelled: return <Badge className="bg-rose-100 text-rose-800 border border-rose-200">Cancelled</Badge>;
    default: return <Badge>{status}</Badge>;
  }
};

// Debounce utility
function useDebounce(value: any, delay = 500) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debounced;
}

export const TrekManagementSection: React.FC<{ vendorId: string | number }> = ({ vendorId }) => {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [treks, setTreks] = useState<Trek[]>([]);
  const [trekLoading, setTrekLoading] = useState(true);
  const [trekError, setTrekError] = useState<string | null>(null);
  const [tbrSearch, setTbrSearch] = useState('');
  const [destSearch, setDestSearch] = useState('');
  const [universalSearch, setUniversalSearch] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [filter, setFilter] = useState<TrekStatus | 'All'>('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const itemsPerPage = 20;
  const [apiTreks, setApiTreks] = useState<Trek[]>([]);
  // Debounced search inputs
  const debouncedTbr = useDebounce(tbrSearch);
  const debouncedDest = useDebounce(destSearch);
  const debouncedUniversal = useDebounce(universalSearch);
  const debouncedFromDate = useDebounce(fromDate);
  const debouncedToDate = useDebounce(toDate);

  // Fetch dashboard data (initial load)
  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await apiVendorManagement.getTrekDashboard(vendorId);
        setDashboardData(response?.data || null);
      } catch {
        setDashboardData(null);
      }
    };
    fetchDashboard();
  }, [vendorId]);

  const fetchTreks = async () => {
    if (!vendorId) return;
    try {
      setTrekLoading(true);
      setTrekError(null);
      const params = {
        status: filter === 'All' ? 'all' : filter,
        vendorID: vendorId,
        page: currentPage,
        limit: itemsPerPage
      };
      const response = await apiVendorManagement.getTrekManagement(params);
      if (response?.success) {
        setApiTreks(response.data || []);
        setTotalItems(response.pagination?.totalItems || 0);
        setTotalPages(response.pagination?.totalPages || 0);
      } else {
        setApiTreks([]);
      }
    } catch (err: any) {
      setApiTreks([]);
      setTrekError(err.message || 'Failed to load treks');
    } finally {
      setTrekLoading(false);
    }
  };
  useEffect(() => {
    fetchTreks();
  }, [ vendorId, filter, currentPage]);
  const filteredTreks = useMemo(() => {
    let data = [...apiTreks];
    // TBR Search
    if (debouncedTbr) {
      data = data.filter(t =>
        t.tbrId?.toLowerCase().includes(debouncedTbr.toLowerCase())
      );
    }
    // Destination
    if (debouncedDest) {
      data = data.filter(t =>
        t.destination?.toLowerCase().includes(debouncedDest.toLowerCase())
      );
    }
    // Universal
    if (debouncedUniversal) {
      data = data.filter(t =>
        Object.values(t).some(val =>
          String(val).toLowerCase().includes(debouncedUniversal.toLowerCase())
        )
      );
    }
    // From Date
    if (debouncedFromDate) {
      data = data.filter(t =>
        new Date(t.Start_date) >= new Date(debouncedFromDate)
      );
    }
    // To Date
    if (debouncedToDate) {
      data = data.filter(t =>
        new Date(t.Start_date) <= new Date(debouncedToDate)
      );
    }
    return data;
  }, [
    apiTreks,
    debouncedTbr,
    debouncedDest,
    debouncedUniversal,
    debouncedFromDate,
    debouncedToDate
  ]);
  // Reset page when filters change
  useEffect(() => setCurrentPage(1), [filter, debouncedTbr, debouncedDest, debouncedUniversal, debouncedFromDate, debouncedToDate]);
  const formatDateTime = (iso: string) => new Date(iso).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

  if (trekLoading) return <div>Loading treks...</div>;
  const dashboardCards = [
    { label: 'Completed', value: dashboardData?.completed, color: 'slate-900' },
    { label: 'Ongoing', value: dashboardData?.ongoing, color: 'blue-600' },
    { label: 'Cancelled', value: dashboardData?.cancelled, color: 'rose-500' },
    { label: 'Upcoming', value: dashboardData?.upcoming, color: 'amber-500' },
    { label: 'Active Bookings', value: dashboardData?.activeBookings, color: 'indigo-600' },
    { label: 'Slots Cancelled', value: dashboardData?.slotsCancelled, color: 'slate-400' },
  ];
  const handleClear=()=>{
    setTbrSearch('');
    setDestSearch('');
    setUniversalSearch('');
    setFromDate('');
    setToDate('');
    setFilter('All');
    setCurrentPage(1);
  };

  return (
    <div className="space-y-8">
      {/* Dashboard */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
        {dashboardCards.map((card) => (
            <Card key={card.label} className="bg-white">
            <CardContent className="p-4">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{card.label}</p>
                <p className={`text-xl font-black text-${card.color}`}>{card.value ?? 0}</p>
            </CardContent>
            </Card>
        ))}
        </div>

      {/* Filters */}
      <Card className="p-5 bg-white border border-slate-200 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4 items-end">
          {/* TBR Search */}
          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase mb-1 ml-1">Search TBR ID</label>
            <div className="relative">
              <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300"/>
              <input type="text" value={tbrSearch} onChange={e => setTbrSearch(e.target.value)} placeholder="TBR-..." className="pl-9 pr-4 py-2 w-full border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-indigo-500"/>
            </div>
          </div>
          {/* Destination */}
          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase mb-1 ml-1">Search Destination</label>
            <input type="text" value={destSearch} onChange={e => setDestSearch(e.target.value)} placeholder="e.g. Manali..." className="px-4 py-2 w-full border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-indigo-500"/>
          </div>
          {/* Universal Search */}
          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase mb-1 ml-1">Universal Search</label>
            <input type="text" value={universalSearch} onChange={e => setUniversalSearch(e.target.value)} placeholder="Source, service, slots..." className="px-4 py-2 w-full border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-indigo-500"/>
          </div>
          {/* From Date */}
          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase mb-1 ml-1">Departure From</label>
            <input type="date" value={fromDate} onChange={e => setFromDate(e.target.value)} className="px-4 py-2 w-full border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-indigo-500"/>
          </div>
          {/* To Date */}
          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase mb-1 ml-1">Departure To</label>
            <input type="date" value={toDate} onChange={e => setToDate(e.target.value)} className="px-4 py-2 w-full border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-indigo-500"/>
          </div>
        </div>
        {/* Status Filter */}
        <div className="flex flex-wrap gap-2 pt-2 items-center">
            <button onClick={() => { handleClear() }} className="px-5 py-2 rounded-xl text-[10px] font-black bg-rose-500 text-white hover:bg-rose-600 shadow-md">Reset All Filters</button>
          {(['All', ...Object.values(TrekStatus)] as (TrekStatus | 'All')[]).map(s => (
            <button key={s} onClick={() => setFilter(s)} className={`px-5 py-2 rounded-xl text-[10px] font-black transition-all ${filter === s ? 'bg-indigo-600 text-white shadow-md' : 'bg-slate-100 text-slate-400 hover:bg-slate-200 border border-slate-200'}`}>{s.toUpperCase()}</button>
          ))}
        </div>
      </Card>

      {/* Table */}
      <Card className="overflow-hidden border-slate-200 shadow-sm">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100">
              <thead className="bg-slate-50/50">
                <tr>
                  {['Trek Details','Source Cities','Destination','Duration','Departure (D/T)','Arrival (D/T)','Slots Fill','Batch Status'].map(h => (
                    <th key={h} className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-50">
                {filteredTreks.length === 0 ? (
                  <tr><td colSpan={8} className="py-20 text-center text-xs font-black text-slate-300 uppercase tracking-widest">No matching records found</td></tr>
                ) : filteredTreks?.map(trek => {
                  const totalSlots = trek?.totalSlots ?? 0;
                  const bookedSlots = trek?.bookedSlots ?? 0;
                  const availableSlots = Math.max(totalSlots - bookedSlots, 0);
                  const availabilityPercent = totalSlots > 0 ? Math.min((availableSlots / totalSlots) * 100, 100) : 0;
                  return (
                    <tr key={trek.tbrId} className="hover:bg-slate-50/50 transition-colors group">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-xs font-black text-indigo-600 font-mono leading-tight">{trek.tbrId}</div>
                        <div className="text-[10px] text-slate-400 font-bold mt-0.5">Approved: {formatDateTime(trek.date)}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-500 font-medium">
                        <span className="flex items-center gap-1.5"><MapPinIcon className="h-3 w-3"/>{trek.trekName}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-800 font-black">{trek.destination}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-600 font-black">{trek.duration?.replace(/(\d+)\s*Days?\s*(\d+)\s*Nights?/i,"$1D/$2N")}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-500 font-medium">{formatDateTime(trek.Start_date)}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-500 font-medium">{formatDateTime(trek.end_date)}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div className={`h-full transition-all duration-300 ${availabilityPercent > 80 ? "bg-emerald-500" : availabilityPercent > 40 ? "bg-indigo-500" : "bg-rose-500"}`} style={{ width: `${availabilityPercent}%` }} />
                          </div>
                          <span className="text-[10px] font-semibold text-slate-700">{bookedSlots}/{totalSlots}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">{getStatusBadge(trek.status)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Pagination */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-4 pb-6">
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
          Showing {totalItems === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1} - {Math.min(currentPage * itemsPerPage, totalItems)} of {totalItems} batches
        </p>
        <div className="flex items-center gap-1">
          <button disabled={currentPage===1} onClick={()=>setCurrentPage(p=>p-1)} className="px-3 py-1.5 text-[10px] font-black text-slate-500 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-50 transition-colors">PREV</button>
          <div className="flex gap-1 overflow-x-auto max-w-[200px] sm:max-w-md no-scrollbar">
            {Array.from({length: totalPages}).map((_, i)=>(
              <button key={i} onClick={()=>setCurrentPage(i+1)} className={`min-w-[32px] h-8 rounded-lg text-xs font-black transition-all ${currentPage===i+1 ? 'bg-indigo-600 text-white shadow-md' : 'bg-white border border-slate-200 text-slate-400 hover:border-indigo-300'}`}>{i+1}</button>
            ))}
          </div>
          <button disabled={currentPage===totalPages || totalPages===0} onClick={()=>setCurrentPage(p=>p+1)} className="px-3 py-1.5 text-[10px] font-black text-slate-500 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-50 transition-colors">NEXT</button>
        </div>
      </div>
    </div>
  );
};