
import React, { useState, useMemo, useEffect } from 'react';
import { Trek, TrekStatus ,DashboardData} from  '../../../../Type/vendorManagementTypes';
import { Badge } from '../ui/Badge';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { SearchIcon, CalendarIcon, CheckCircleIcon, ClockIcon, XCircleIcon, MapPinIcon, EyeIcon } from '../icons';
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

export const TrekManagementSection: React.FC<{ vendorId:string|number }> = ({ vendorId }) => {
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
  const itemsPerPage = 20;

  useEffect(() => {
    const fetchDashboardTreks = async () => {
      try {
        const response = await apiVendorManagement.getTrekDashboard(vendorId);
        setDashboardData( response.data || response || []);
      } catch (err: any) {
        setDashboardData(null);
      } finally {
      }
    };
    fetchDashboardTreks();
  }, []);

 useEffect(() => {
    const fetchTreks = async () => {
      if (!vendorId) return;
      
      try {
        setTrekLoading(true);
        setTrekError(null);
        
        const params = {
          status: filter === 'All' ? 'all' : filter,
          dateFilter: fromDate || toDate ? 'custom' : 'all',
          page: currentPage,
          limit: itemsPerPage,
          vendorID: vendorId,           
          tbr_id: tbrSearch || '',  
          place: destSearch || universalSearch || ''  
        };

        const response = await apiVendorManagement.getTrekManagement(params);
        
        setTreks(response.data?.treks || response.data || response || []);
      } catch (err: any) {
        setTrekError(err.message || 'Failed to load treks');
        setTreks([]);
      } finally {
        setTrekLoading(false);
      }
    };

    fetchTreks();
  }, [vendorId, tbrSearch, destSearch, universalSearch, fromDate, toDate, filter, currentPage]);

  const totalPages = Math.ceil(treks.length / itemsPerPage);

  const formatDateTime = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleString('en-IN', { 
      day: '2-digit', month: 'short', year: 'numeric', 
    });
  };

  if (trekLoading) {
    return <div>Loading treks...</div>; 
  }


  return (
    <div className="space-y-8">
        {/* Count Summary Boxes */}
        <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
            <Card className="bg-white"><CardContent className="p-4">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Completed</p>
                <p className="text-xl font-black text-slate-900">{dashboardData?.completed}</p>
            </CardContent></Card>
            <Card className="bg-white"><CardContent className="p-4">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Ongoing</p>
                <p className="text-xl font-black text-blue-600">{dashboardData?.ongoing}</p>
            </CardContent></Card>
            <Card className="bg-white"><CardContent className="p-4">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Cancelled</p>
                <p className="text-xl font-black text-rose-500">{dashboardData?.cancelled}</p>
            </CardContent></Card>
            <Card className="bg-white"><CardContent className="p-4">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Upcoming</p>
                <p className="text-xl font-black text-amber-500">{dashboardData?.upcoming}</p>
            </CardContent></Card>
            <Card className="bg-white"><CardContent className="p-4">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Active Bookings</p>
                <p className="text-xl font-black text-indigo-600">{dashboardData?.activeBookings}</p>
            </CardContent></Card>
            <Card className="bg-white"><CardContent className="p-4">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Slots Cancelled</p>
                <p className="text-xl font-black text-slate-400">{dashboardData?.slotsCancelled}</p>
            </CardContent></Card>
        </div>

        {/* Filters Section */}
        <Card className="p-5 bg-white border border-slate-200 shadow-sm">
            <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4 items-end">
                    <div>
                        <label className="block text-[10px] font-black text-slate-400 uppercase mb-1 ml-1">Search TBR ID</label>
                        <div className="relative">
                            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300" />
                            <input type="text" value={tbrSearch} onChange={e => { setTbrSearch(e.target.value); setCurrentPage(1); }} placeholder="TBR-..." className="pl-9 pr-4 py-2 w-full border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-indigo-500" />
                        </div>
                    </div>
                    <div>
                        <label className="block text-[10px] font-black text-slate-400 uppercase mb-1 ml-1">Search Destination</label>
                        <input type="text" value={destSearch} onChange={e => { setDestSearch(e.target.value); setCurrentPage(1); }} placeholder="e.g. Manali..." className="px-4 py-2 w-full border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-indigo-500" />
                    </div>
                    <div>
                        <label className="block text-[10px] font-black text-slate-400 uppercase mb-1 ml-1">Universal Search</label>
                        <input type="text" value={universalSearch} onChange={e => { setUniversalSearch(e.target.value); setCurrentPage(1); }} placeholder="Source, service, slots..." className="px-4 py-2 w-full border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-indigo-500" />
                    </div>
                    <div>
                        <label className="block text-[10px] font-black text-slate-400 uppercase mb-1 ml-1">Departure From</label>
                        <input type="date" value={fromDate} onChange={e => { setFromDate(e.target.value); setCurrentPage(1); }} className="px-4 py-2 w-full border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-indigo-500" />
                    </div>
                    <div>
                        <label className="block text-[10px] font-black text-slate-400 uppercase mb-1 ml-1">Departure To</label>
                        <input type="date" value={toDate} onChange={e => { setToDate(e.target.value); setCurrentPage(1); }} className="px-4 py-2 w-full border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-indigo-500" />
                    </div>
                </div>
                <div className="flex flex-wrap gap-2 pt-2">
                    {(['All', ...Object.values(TrekStatus)] as (TrekStatus | 'All')[]).map(s => (
                        <button key={s} onClick={() => { setFilter(s); setCurrentPage(1); }} className={`px-5 py-2 rounded-xl text-[10px] font-black transition-all ${filter === s ? 'bg-indigo-600 text-white shadow-md' : 'bg-slate-100 text-slate-400 hover:bg-slate-200 border border-slate-200'}`}>{s.toUpperCase()}</button>
                    ))}
                </div>
            </div>
        </Card>

        {/* Updated Table */}
        <Card className="overflow-hidden border-slate-200 shadow-sm">
            <CardContent className="p-0">
                <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-100">
                    <thead className="bg-slate-50/50">
                    <tr>
                        {['Trek Details', 'Source Cities', 'Destination', 'Duration', 'Departure (D/T)', 'Arrival (D/T)', 'Slots Fill', 'Batch Status'].map(header => (
                        <th key={header} className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">{header}</th>
                        ))}
                    </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-slate-50">
                    {treks?.length > 0 && treks?.map((trek) => {
                        const totalSlots = trek?.totalSlots ?? 0;
                        const bookedSlots = trek?.bookedSlots ?? 0;
                        const availableSlots = Math.max(totalSlots - bookedSlots, 0);
                        const availabilityPercent =
                        totalSlots > 0 ? Math.min((availableSlots / totalSlots) * 100, 100) : 0;
                        return  (
                        <tr key={trek?.tbrId} className="hover:bg-slate-50/50 transition-colors group">
                        <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-xs font-black text-indigo-600 font-mono leading-tight">{trek?.tbrId}</div>
                            <div className="text-[10px] text-slate-400 font-bold mt-0.5">Approved: {formatDateTime(trek?.date)}</div>
                        </td>
                        {/* <td className="px-6 py-4 text-xs font-bold text-slate-800">{trek?.trekName}</td> */}
                        <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-500 font-medium">
                            <span className="flex items-center gap-1.5"><MapPinIcon className="h-3 w-3"/> {trek?.trekName}</span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-800 font-black">{trek?.destination}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-600 font-black">  {trek?.duration?.replace(/(\d+)\s*Days?\s*(\d+)\s*Nights?/i, "$1D/$2N")}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-500 font-medium">{formatDateTime(trek?.Start_date)}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-500 font-medium">{formatDateTime(trek?.end_date)}</td>
                        <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center gap-3">
                                <div className="w-12 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                    <div 
                                        className={`h-full transition-all duration-300 ${ availabilityPercent > 80 ? "bg-emerald-500" : availabilityPercent > 40 ? "bg-indigo-500" : "bg-rose-500"}`}
                                        style={{ width: `${availabilityPercent}%` }}
                                    />
                                </div>
                                <span className="text-[10px] font-semibold text-slate-700">{trek?.bookedSlots}/{trek?.totalSlots}</span>
                            </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                            {getStatusBadge(trek?.status)}
                        </td>
                        {/* 
                        <td className="px-6 py-4 whitespace-nowrap text-right">
                            <button 
                                onClick={() => console.log('Ideal behavior: Redirecting to Trek Inventory Page for batch', trek?.tbrId)}
                                className="p-2 text-slate-300 hover:text-indigo-600 transition-all rounded-lg hover:bg-indigo-50"
                                title="Open Inventory Detail"
                            >
                                <EyeIcon className="h-5 w-5" />
                            </button>
                        </td>
                        */}
                        </tr>
                    )})}
                    </tbody>
                </table>
                {treks?.length === 0 && (
                    <div className="py-20 text-center">
                        <p className="text-xs font-black text-slate-300 uppercase tracking-widest">No matching records found in batch logs</p>
                    </div>
                )}
                </div>
            </CardContent>
        </Card>

        {/* Pagination Section */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-4 pb-6">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                Showing {Math.min(treks.length, (currentPage - 1) * itemsPerPage + 1)} - {Math.min(currentPage * itemsPerPage, treks.length)} of {treks.length} batches
            </p>
            <div className="flex items-center gap-1">
                <button 
                    disabled={currentPage === 1} 
                    onClick={() => setCurrentPage(p => p - 1)}
                    className="px-3 py-1.5 text-[10px] font-black text-slate-500 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-50 transition-colors"
                >
                    PREV
                </button>
                <div className="flex gap-1 overflow-x-auto max-w-[200px] sm:max-w-md no-scrollbar">
                    {Array.from({ length: totalPages }).map((_, i) => (
                        <button 
                            key={i} 
                            onClick={() => setCurrentPage(i + 1)}
                            className={`min-w-[32px] h-8 rounded-lg text-xs font-black transition-all ${currentPage === i + 1 ? 'bg-indigo-600 text-white shadow-md' : 'bg-white border border-slate-200 text-slate-400 hover:border-indigo-300'}`}
                        >
                            {i + 1}
                        </button>
                    ))}
                </div>
                <button 
                    disabled={currentPage === totalPages || totalPages === 0} 
                    onClick={() => setCurrentPage(p => p + 1)}
                    className="px-3 py-1.5 text-[10px] font-black text-slate-500 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-50 transition-colors"
                >
                    NEXT
                </button>
            </div>
        </div>
    </div>
  );
};
