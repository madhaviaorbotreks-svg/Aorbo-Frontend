
import React, { useState, useMemo } from 'react';
import { Trek, TrekStatus } from  '../../../../Type/vendorManagementTypes';
import { Badge } from '../ui/Badge';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { SearchIcon, CalendarIcon, CheckCircleIcon, ClockIcon, XCircleIcon, MapPinIcon, EyeIcon } from '../icons';

const getStatusBadge = (status: TrekStatus) => {
  switch (status) {
    case TrekStatus.Ongoing: return <Badge className="bg-blue-100 text-blue-800 border border-blue-200">Ongoing</Badge>;
    case TrekStatus.Completed: return <Badge className="bg-emerald-100 text-emerald-800 border border-emerald-200">Completed</Badge>;
    case TrekStatus.Upcoming: return <Badge className="bg-yellow-100 text-yellow-800 border border-yellow-200">Upcoming</Badge>;
    case TrekStatus.Cancelled: return <Badge className="bg-rose-100 text-rose-800 border border-rose-200">Cancelled</Badge>;
    default: return <Badge>{status}</Badge>;
  }
};

export const TrekManagementSection: React.FC<{ treks: Trek[] }> = ({ treks }) => {
  const [tbrSearch, setTbrSearch] = useState('');
  const [destSearch, setDestSearch] = useState('');
  const [universalSearch, setUniversalSearch] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [filter, setFilter] = useState<TrekStatus | 'All'>('All');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  // Aggregate Stats
  const stats = useMemo(() => {
    return {
        completed: treks.filter(t => t.status === TrekStatus.Completed).length,
        ongoing: treks.filter(t => t.status === TrekStatus.Ongoing).length,
        cancelled: treks.filter(t => t.status === TrekStatus.Cancelled).length,
        upcoming: treks.filter(t => t.status === TrekStatus.Upcoming).length,
        totalBooked: treks.filter(t => t.status !== TrekStatus.Cancelled).reduce((s,t) => s + t.slots.booked, 0),
        totalCancelledSlots: treks.reduce((s,t) => s + (t.slots.cancelled || 0), 0)
    };
  }, [treks]);

  const filteredTreks = useMemo(() => {
    return treks
      .filter(trek => filter === 'All' || trek.status === filter)
      .filter(trek => {
          const matchesTbr = trek.tbrId.toLowerCase().includes(tbrSearch.toLowerCase());
          const matchesDest = trek.destination.toLowerCase().includes(destSearch.toLowerCase());
          
          const uStr = `${trek.sourceCity} ${trek.serviceName} ${trek.slots.booked}`.toLowerCase();
          const matchesUniversal = uStr.includes(universalSearch.toLowerCase());

          const trekDepDate = new Date(trek.departure).getTime();
          const start = fromDate ? new Date(fromDate).getTime() : 0;
          const end = toDate ? new Date(toDate).getTime() : Infinity;
          const matchesDate = trekDepDate >= start && trekDepDate <= end;

          return matchesTbr && matchesDest && matchesUniversal && matchesDate;
      });
  }, [treks, filter, tbrSearch, destSearch, universalSearch, fromDate, toDate]);

  const totalPages = Math.ceil(filteredTreks.length / itemsPerPage);
  const paginatedTreks = filteredTreks.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const formatDateTime = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleString('en-IN', { 
        day: '2-digit', 
        month: 'short', 
        year: 'numeric', 
        hour: '2-digit', 
        minute: '2-digit' 
    });
  };

  return (
    <div className="space-y-8">
        {/* Count Summary Boxes */}
        <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
            <Card className="bg-white"><CardContent className="p-4">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Completed</p>
                <p className="text-xl font-black text-slate-900">{stats.completed}</p>
            </CardContent></Card>
            <Card className="bg-white"><CardContent className="p-4">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Ongoing</p>
                <p className="text-xl font-black text-blue-600">{stats.ongoing}</p>
            </CardContent></Card>
            <Card className="bg-white"><CardContent className="p-4">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Cancelled</p>
                <p className="text-xl font-black text-rose-500">{stats.cancelled}</p>
            </CardContent></Card>
            <Card className="bg-white"><CardContent className="p-4">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Upcoming</p>
                <p className="text-xl font-black text-amber-500">{stats.upcoming}</p>
            </CardContent></Card>
            <Card className="bg-white"><CardContent className="p-4">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Active Bookings</p>
                <p className="text-xl font-black text-indigo-600">{stats.totalBooked}</p>
            </CardContent></Card>
            <Card className="bg-white"><CardContent className="p-4">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Slots Cancelled</p>
                <p className="text-xl font-black text-slate-400">{stats.totalCancelledSlots}</p>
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
                        {['Trek Details', 'Service Name', 'Source Cities', 'Destination', 'Duration', 'Departure (D/T)', 'Arrival (D/T)', 'Slots Fill', 'Batch Status', 'Action'].map(header => (
                        <th key={header} className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">{header}</th>
                        ))}
                    </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-slate-50">
                    {paginatedTreks.map((trek) => (
                        <tr key={trek.tbrId} className="hover:bg-slate-50/50 transition-colors group">
                        <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-xs font-black text-indigo-600 font-mono leading-tight">{trek.tbrId}</div>
                            <div className="text-[10px] text-slate-400 font-bold mt-0.5">Approved: {formatDateTime(trek.approvedAt)}</div>
                        </td>
                        <td className="px-6 py-4 text-xs font-bold text-slate-800">{trek.serviceName}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-500 font-medium">
                            <span className="flex items-center gap-1.5"><MapPinIcon className="h-3 w-3"/> {trek.sourceCity}</span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-800 font-black">{trek.destination}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-600 font-black">{trek.duration}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-500 font-medium">{formatDateTime(trek.departure)}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-500 font-medium">{formatDateTime(trek.arrival)}</td>
                        <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center gap-3">
                                <div className="flex-1 h-1.5 w-12 bg-slate-100 rounded-full overflow-hidden">
                                    <div 
                                        className={`h-full ${trek.slots.booked/trek.slots.total > 0.8 ? 'bg-emerald-500' : 'bg-indigo-500'}`} 
                                        style={{ width: `${(trek.slots.booked/trek.slots.total)*100}%` }}
                                    />
                                </div>
                                <span className="text-[10px] font-black text-slate-700">{trek.slots.booked}/{trek.slots.total}</span>
                            </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                            {getStatusBadge(trek.status)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right">
                            <button 
                                onClick={() => console.log('Ideal behavior: Redirecting to Trek Inventory Page for batch', trek.tbrId)}
                                className="p-2 text-slate-300 hover:text-indigo-600 transition-all rounded-lg hover:bg-indigo-50"
                                title="Open Inventory Detail"
                            >
                                <EyeIcon className="h-5 w-5" />
                            </button>
                        </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
                {paginatedTreks.length === 0 && (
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
                Showing {Math.min(filteredTreks.length, (currentPage - 1) * itemsPerPage + 1)} - {Math.min(currentPage * itemsPerPage, filteredTreks.length)} of {filteredTreks.length} batches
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
