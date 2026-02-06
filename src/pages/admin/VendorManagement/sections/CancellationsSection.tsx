
import React, { useState, useMemo, useEffect } from 'react';
import { Analytics, Cancellation, Trek } from  '../../../../Type/vendorManagementTypes';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { SearchIcon, EyeIcon, CalendarIcon } from '../icons';
import { apiVendorManagement } from '../../../../lib/vendorManaService';

interface CancellationsSectionProps {
    cancellations: Cancellation[];
    treks: Trek[];
    onViewTrek: (tbrId: string) => void;
    vendorId:string|number
}

const formatDateTime = (iso: string) => {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return iso;
    return d.toLocaleString('en-IN', {
        day: '2-digit', month: 'short', year: 'numeric',
    });
};

export const CancellationsSection: React.FC<CancellationsSectionProps> = ({  treks, onViewTrek,vendorId }) => {
  const [cancellations, setCancellations] = useState<Cancellation[]>([]);
  const [analytics,setAnalytics]=useState<Analytics | null>(null)
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
    const [tbrSearch, setTbrSearch] = useState('');

  useEffect(() => {
    const fetchCancellations = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const params = {
          VendorId: vendorId,
          search: tbrSearch || undefined
        };

        const response = await apiVendorManagement.getCancelTrek(params);
        console.log('Cancellations Response:', response);
        setAnalytics(response?.analytics)
        setCancellations(response.data?.cancellations || response.data || response || []);
      } catch (err: any) {
        setError(err.message || 'Failed to load cancellations');
        setCancellations([]);
      } finally {
        setLoading(false);
      }
    };

    if (vendorId) {
      fetchCancellations();
    }
  }, [vendorId, tbrSearch]);

  const filteredCancellations = useMemo(() => {
    return cancellations
      .filter(c => c.tbrId.toLowerCase().includes(tbrSearch.toLowerCase()))
      .sort((a, b) => new Date(b.dateTime).getTime() - new Date(a.dateTime).getTime());
  }, [cancellations, tbrSearch]);

  const totalRefunded = useMemo(() => 
    filteredCancellations.reduce((s, c) => s + (c.refundAmount ?? 0), 0), 
  [filteredCancellations]);

  const platformLoss = useMemo(() => 
    filteredCancellations.reduce((s, c) => s + (c.platformShare ?? 0), 0), 
  [filteredCancellations]);



    return (
        <div className="space-y-6">
            {/* Cancellations Statistics */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card className="bg-white border-l-4 border-l-rose-500 shadow-sm transition-transform hover:scale-[1.02]">
                    <CardContent className="p-4">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Cancelled Batches</p>
                        <p className="text-2xl font-black text-rose-600">{analytics?.totalCancelledBatches}</p>
                    </CardContent>
                </Card>
                <Card className="bg-white border-l-4 border-l-slate-800 shadow-sm transition-transform hover:scale-[1.02]">
                    <CardContent className="p-4">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Refunded Value</p>
                        <p className="text-2xl font-black text-slate-900">₹{analytics?.totalRefundAmount?.toLocaleString()}</p>
                    </CardContent>
                </Card>
                <Card className="bg-white border-l-4 border-l-rose-300 shadow-sm transition-transform hover:scale-[1.02]">
                    <CardContent className="p-4">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Platform Revenue Loss</p>
                        <p className="text-2xl font-black text-rose-400">₹{analytics?.platformRevenueLoss?.toLocaleString()}</p>
                    </CardContent>
                </Card>
                <Card className="bg-white border-l-4 border-l-emerald-500 shadow-sm transition-transform hover:scale-[1.02]">
                    <CardContent className="p-4">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Avg. Settlement TAT</p>
                        <p className="text-2xl font-black text-emerald-600">~24h</p>
                    </CardContent>
                </Card>
            </div>

            <Card className="overflow-hidden shadow-sm border-slate-200">
                <CardHeader className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-50/50">
                    <div>
                        <CardTitle className="text-sm font-black uppercase tracking-wider text-slate-800 flex items-center gap-2">
                             <CalendarIcon className="h-4 w-4 text-rose-500" />
                             Incident Cancellation History
                        </CardTitle>
                        <p className="text-[11px] text-slate-400 mt-1 font-bold">Comprehensive logs of all platform-initiated or vendor-requested batch cancellations</p>
                    </div>
                    <div className="relative w-full md:w-64 group">
                        <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300 group-focus-within:text-rose-500 transition-colors" />
                        <input 
                            type="text" 
                            placeholder="Search by TBR ID (e.g. TBR-VEN001-009)..." 
                            value={tbrSearch} 
                            onChange={e => setTbrSearch(e.target.value)} 
                            className="pl-9 pr-3 py-2 w-full border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-rose-500/20 bg-white transition-all shadow-sm" 
                        />
                    </div>
                </CardHeader>
                <CardContent className="p-0">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-100">
                            <thead className="bg-slate-50/30">
                                <tr>
                                    {['Batch Reference', 'Cancellation Date', 'Participants', 'Incident Reason', 'Entity', 'Refund Status', 'Value'].map(header => (
                                        <th key={header} className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">{header}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-slate-50">
                                {filteredCancellations?.length > 0 && filteredCancellations?.map((c, i) => {
                                    const trek = treks?.find(t => t.tbrId === c.tbrId);
                                    return (
                                        <tr key={i} className="hover:bg-slate-50/50 transition-colors group">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-xs font-mono font-black text-rose-600 group-hover:scale-105 transition-transform origin-left">{c.tbrId}</div>
                                                <div className="text-[10px] text-slate-400 font-bold mt-1 truncate max-w-[140px] uppercase">{trek?.serviceName}</div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-[11px] text-slate-600 font-medium">
                                                {formatDateTime(c?.trekDate)}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-xs font-black text-slate-700">
                                                {/* {trek?.slots?.booked} <span className="text-slate-300 font-normal">/ {trek?.slots?.total}</span> */}
                                                {c?.totalTravelers}
                                            </td>
                                            <td className="px-6 py-4">
                                                <p className="text-[11px] text-slate-500 font-medium max-w-xs leading-relaxed italic border-l-2 border-slate-100 pl-3">
                                                    {c?.cancelReason}
                                                </p>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <Badge className={c.type === 'Admin' ? 'bg-indigo-50 text-indigo-700 border-indigo-100' : 'bg-slate-100 text-slate-600 border-slate-200'}>
                                                    {c?.cancelBy}
                                                </Badge>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center gap-1.5">
                                                    <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                                                    <span className="text-[10px] font-black uppercase tracking-tight text-emerald-600">{c?.status}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-black text-slate-900">
                                                ₹{c?.amount?.toLocaleString()}
                                            </td>
                                            {/* <td className="px-6 py-4 whitespace-nowrap text-right">
                                                <button 
                                                    onClick={() => onViewTrek(c?.tbrId)}
                                                    className="p-2 text-slate-300 hover:text-indigo-600 transition-all rounded-xl hover:bg-indigo-50" 
                                                    title="View in Trek Inventory"
                                                >
                                                    <EyeIcon className="h-5 w-5" />
                                                </button>
                                            </td> */}
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                        {filteredCancellations?.length === 0 && (
                            <div className="py-24 text-center">
                                <p className="text-xs font-black text-slate-300 uppercase tracking-widest mb-2">No Cancellation Records Identified</p>
                                <p className="text-[10px] text-slate-400 italic">Try searching with a different TBR ID or batch code</p>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};
