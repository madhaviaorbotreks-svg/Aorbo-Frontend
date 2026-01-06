
import React, { useState, useMemo } from 'react';
import { TrekRouteSummary, Trek, TrekStatus } from  '../../../../Type/vendorManagementTypes';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { SearchIcon, XCircleIcon, EyeIcon, ChevronRightIcon } from '../icons';
import { Badge } from '../ui/Badge';

interface TrekRoutesSectionProps {
  data: TrekRouteSummary;
  treks: Trek[];
}

const getStatusBadge = (status: TrekStatus) => {
  switch (status) {
    case TrekStatus.Ongoing: return <Badge className="bg-blue-100 text-blue-800">Ongoing</Badge>;
    case TrekStatus.Completed: return <Badge className="bg-green-100 text-green-800">Completed</Badge>;
    case TrekStatus.Upcoming: return <Badge className="bg-yellow-100 text-yellow-800">Upcoming</Badge>;
    case TrekStatus.Cancelled: return <Badge className="bg-red-100 text-red-800">Cancelled</Badge>;
    default: return <Badge>{status}</Badge>;
  }
};

const RouteDetailModal: React.FC<{ destination: string; treks: Trek[]; onClose: () => void }> = ({ destination, treks, onClose }) => {
  const [tbrSearch, setTbrSearch] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [statusFilter, setStatusFilter] = useState<TrekStatus | 'All'>('All');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const filteredTreks = useMemo(() => {
    return treks.filter(t => {
      const matchesTbr = t.tbrId.toLowerCase().includes(tbrSearch.toLowerCase());
      const matchesStatus = statusFilter === 'All' || t.status === statusFilter;
      const trekDate = new Date(t.departure).getTime();
      const start = fromDate ? new Date(fromDate).getTime() : 0;
      const end = toDate ? new Date(toDate).getTime() : Infinity;
      return matchesTbr && matchesStatus && trekDate >= start && trekDate <= end;
    });
  }, [treks, tbrSearch, fromDate, toDate, statusFilter]);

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
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex justify-center items-center p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-7xl max-h-[90vh] flex flex-col">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50 rounded-t-xl">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Route Historical Performance: {destination}</h2>
            <p className="text-sm text-slate-500">All registered batches across all statuses</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
            <XCircleIcon className="h-6 w-6"/>
          </button>
        </div>
        
        <div className="p-4 bg-white border-b border-slate-100 flex flex-wrap gap-4 items-end">
            <div className="relative w-64">
                <label className="block text-[10px] font-black text-slate-400 uppercase mb-1 ml-1">Search TBR ID</label>
                <div className="relative">
                    <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input 
                        type="text" 
                        placeholder="Filter batches..." 
                        value={tbrSearch} 
                        onChange={e => { setTbrSearch(e.target.value); setCurrentPage(1); }}
                        className="pl-9 pr-4 py-2 w-full border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500" 
                    />
                </div>
            </div>
            <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase mb-1 ml-1">From</label>
                <input 
                    type="date" 
                    value={fromDate} 
                    onChange={e => { setFromDate(e.target.value); setCurrentPage(1); }}
                    className="border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                />
            </div>
            <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase mb-1 ml-1">To</label>
                <input 
                    type="date" 
                    value={toDate} 
                    onChange={e => { setToDate(e.target.value); setCurrentPage(1); }}
                    className="border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                />
            </div>
            <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase mb-1 ml-1">Status Filter</label>
                <select 
                    value={statusFilter}
                    onChange={e => { setStatusFilter(e.target.value as TrekStatus | 'All'); setCurrentPage(1); }}
                    className="border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                >
                    <option value="All">All Status</option>
                    {Object.values(TrekStatus).map(s => <option key={s} value={s}>{s}</option>)}
                </select>
            </div>
            <div className="ml-auto text-xs font-bold text-slate-400 uppercase tracking-widest self-center">
                Matches: {filteredTreks.length} / {treks.length}
            </div>
        </div>

        <div className="p-6 overflow-y-auto flex-1">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                {['TBR ID', 'Service Name', 'Source City', 'Departure', 'Arrival', 'Slots', 'Revenue', 'Status', 'Action'].map(header => (
                  <th key={header} className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">{header}</th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-100">
              {paginatedTreks.map((trek) => (
                <tr key={trek.tbrId} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-mono font-bold text-indigo-600">{trek.tbrId}</td>
                  <td className="px-6 py-4 text-sm text-slate-800 font-medium">{trek.serviceName}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">{trek.sourceCity}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{formatDateTime(trek.departure)}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{formatDateTime(trek.arrival)}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <span className="font-bold text-slate-700">{trek.slots.booked}/{trek.slots.total}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-slate-900">₹{trek.revenueGenerated.toLocaleString()}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">{getStatusBadge(trek.status)}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <button 
                        onClick={() => console.log('Ideal behavior: Navigating to Inventory Panel for TBR', trek.tbrId)}
                        className="text-slate-400 hover:text-indigo-600 transition-colors"
                        title="View in Inventory Panel"
                    >
                        <EyeIcon className="h-5 w-5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredTreks.length === 0 && <p className="text-center py-10 text-slate-400 uppercase font-black text-xs">No records found matching filters</p>}
        </div>

        {/* Pagination Controls */}
        <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between rounded-b-xl">
            <span className="text-xs text-slate-500 font-bold uppercase tracking-tight">Page {currentPage} of {totalPages || 1}</span>
            <div className="flex gap-2">
                <button 
                    disabled={currentPage === 1} 
                    onClick={() => setCurrentPage(p => p - 1)}
                    className="px-4 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-black text-slate-600 disabled:opacity-50 hover:bg-slate-50 shadow-sm"
                >
                    PREVIOUS
                </button>
                <div className="flex gap-1">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).slice(Math.max(0, currentPage - 3), Math.min(totalPages, currentPage + 2)).map(p => (
                        <button 
                            key={p} 
                            onClick={() => setCurrentPage(p)}
                            className={`w-8 h-8 rounded-lg text-xs font-black transition-all ${currentPage === p ? 'bg-indigo-600 text-white shadow-md' : 'bg-white border border-slate-200 text-slate-400 hover:border-indigo-300'}`}
                        >
                            {p}
                        </button>
                    ))}
                </div>
                <button 
                    disabled={currentPage === totalPages || totalPages === 0} 
                    onClick={() => setCurrentPage(p => p + 1)}
                    className="px-4 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-black text-slate-600 disabled:opacity-50 hover:bg-slate-50 shadow-sm"
                >
                    NEXT
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};

export const TrekRoutesSection: React.FC<TrekRoutesSectionProps> = ({ data, treks }) => {
  const [selectedDestination, setSelectedDestination] = useState<string | null>(null);

  const routeAggregates = useMemo(() => {
    const dests = Array.from(new Set(treks.map(t => t.destination)));
    return dests.map(d => {
        const routeTreks = treks.filter(t => t.destination === d);
        const totalBatches = routeTreks.length;
        const totalRevenue = routeTreks.reduce((s, t) => s + t.revenueGenerated, 0);
        const totalCustomers = routeTreks.reduce((s, t) => s + t.slots.booked, 0);
        return {
            destination: d,
            totalBatches,
            totalRevenue,
            totalCustomers,
            avgRating: 4.8
        };
    });
  }, [treks]);

  return (
    <div className="space-y-6">
        <div className="grid gap-6 md:grid-cols-3">
             <Card><CardContent className="p-6">
                <p className="text-xs font-bold text-slate-400 uppercase mb-1">Total Hub Destinations</p>
                <p className="text-3xl font-extrabold text-slate-900">{routeAggregates.length}</p>
             </CardContent></Card>
             <Card><CardContent className="p-6">
                <p className="text-xs font-bold text-slate-400 uppercase mb-1">Cumulative Registered Batches</p>
                <p className="text-3xl font-extrabold text-slate-900">{treks.length}</p>
             </CardContent></Card>
             <Card><CardContent className="p-6">
                <p className="text-xs font-bold text-slate-400 uppercase mb-1">Lifetime Customers Satisfied</p>
                <p className="text-3xl font-extrabold text-indigo-600">{treks.reduce((s,t)=>s+t.slots.booked, 0).toLocaleString()}</p>
             </CardContent></Card>
        </div>

        <Card>
            <CardHeader><CardTitle>Route-wise Cumulative Analysis</CardTitle></CardHeader>
            <CardContent>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200">
                        <thead className="bg-slate-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Destination</th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Total Batches</th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Rating</th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Total Customers</th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Historical Revenue</th>
                                <th className="px-6 py-3 text-right text-xs font-bold text-slate-500 uppercase tracking-wider">Action</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-slate-100">
                            {routeAggregates.map((route, i) => (
                                <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-slate-800">{route.destination}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">{route.totalBatches} Batches</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600 font-medium">{route.avgRating.toFixed(1)} <span className="text-amber-400">★</span></td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">{route.totalCustomers.toLocaleString()}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-slate-900">₹{route.totalRevenue.toLocaleString()}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right">
                                        <button onClick={() => setSelectedDestination(route.destination)} className="text-indigo-600 hover:text-indigo-800 font-bold text-xs bg-indigo-50 px-4 py-2 rounded-lg transition-colors">DRILL DOWN</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </CardContent>
        </Card>
        {selectedDestination && (
            <RouteDetailModal
                destination={selectedDestination}
                treks={treks.filter(t => t.destination === selectedDestination)}
                onClose={() => setSelectedDestination(null)}
            />
        )}
    </div>
  );
};
