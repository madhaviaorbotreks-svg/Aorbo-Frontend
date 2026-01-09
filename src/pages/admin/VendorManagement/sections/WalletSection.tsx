
import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { Wallet, Cancellation, Vendor, Trek, WithdrawalRequest, Dispute, TrekStatus, WalletBalance } from  '../../../../Type/vendorManagementTypes';
import { Card, CardContent } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { 
    SearchIcon, CalendarIcon, CheckCircleIcon, XCircleIcon, 
    ChevronRightIcon, TrendingUpIcon, TrendingDownIcon, EyeIcon 
} from '../icons';
import { ToastType } from '../ui/Toast';
import { apiVendorManagement } from '../../../../lib/vendorManaService';

interface WalletSectionProps {
  userId: string;
  wallet: Wallet;
  cancellations: Cancellation[];
  vendor: Vendor;
  onUpdate: (vendor: Vendor) => void;
  showToast: (message: string, type?: ToastType) => void;
}

export const WalletSection: React.FC<WalletSectionProps> = ({ userId, wallet, vendor, onUpdate, showToast }) => {
    // Shared filters
    const [wdrSearch, setWdrSearch] = useState('');
    const [tbrSearch, setTbrSearch] = useState('');
    const [disSearch, setDisSearch] = useState('');
    
    // Pagination states
    const [wdrPage, setWdrPage] = useState(1);
    const [tbrPage, setTbrPage] = useState(1);
    const wdrItemsPerPage = 5;
    const tbrItemsPerPage = 4;

    const [wdrStatus, setWdrStatus] = useState('All');
    const [wdrFromDate, setWdrFromDate] = useState('');
    const [wdrToDate, setWdrToDate] = useState('');

    const [tbrFromDate, setTbrFromDate] = useState('');
    const [tbrToDate, setTbrToDate] = useState('');

    const [disFromDate, setDisFromDate] = useState('');
    const [disToDate, setDisToDate] = useState('');
    const [walletBalance, setWalletBalance] = useState<WalletBalance | null>(null);
    const fetchWalletBalance = useCallback(
    async (vendorId: string) => {
        try {
        const queryParams = {
            vendorId,
        };
        const response = await apiVendorManagement.wallet_balance(queryParams);
        setWalletBalance(response?.data ?? null);
        } catch (error) {
        console.error("Failed to fetch wallet balance", error);
        setWalletBalance(null);
        }
    },
    []
    );

    useEffect(() => {
    if (userId) {
        fetchWalletBalance('1');
    }
    }, [userId, fetchWalletBalance]);


    const formatDateTime = (iso: string) => {
        const d = new Date(iso);
        if (isNaN(d.getTime())) return iso;
        return d.toLocaleString('en-IN', {
            day: '2-digit', month: 'short', year: 'numeric',
            hour: '2-digit', minute: '2-digit', hour12: true
        });
    };

    // Real-time Analytics Calculation (This Month)
    const analytics = useMemo(() => {
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        
        const monthlyTreks = vendor?.trekManagement?.filter(t => new Date(t.departure) >= startOfMonth);
        const monthlyEarnings = monthlyTreks?.filter(t => t.status === TrekStatus.Completed).reduce((s, t) => s + (t.financialBreakdown?.netAmount || 0), 0);
        const monthlyRefunds = monthlyTreks?.reduce((s, t) => s + (t.financialBreakdown?.cancellationAmount || 0), 0);
        const monthlyCancellations = monthlyTreks?.filter(t => t.status === TrekStatus.Cancelled).length;

        return {
            earnings: monthlyEarnings,
            refunds: monthlyRefunds,
            cancellations: monthlyCancellations
        };
    }, [vendor.trekManagement]);

    // Overview Card Component
    const OverviewCard = ({ label, value, subtext, colorClass }: { label: string, value: string, subtext: string, colorClass: string }) => (
        <Card className={`border-l-4 ${colorClass} h-full`}>
            <CardContent className="p-5">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">{label}</p>
                <h3 className={`text-2xl font-black ${colorClass.replace('border-l-', 'text-')}`}>{value}</h3>
                <p className="text-[10px] text-slate-400 font-medium mt-1 leading-relaxed">{subtext}</p>
            </CardContent>
        </Card>
    );

    // Analytics Insight Component
    const InsightBox = ({ label, value, icon }: { label: string, value: string, icon: React.ReactNode }) => (
        <div className="bg-white border border-slate-100 rounded-xl p-4 flex items-center justify-between shadow-sm">
            <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">{label}</p>
                <p className="text-lg font-black text-slate-800">{value}</p>
            </div>
            <div className="bg-slate-50 p-2 rounded-lg text-slate-400">
                {icon}
            </div>
        </div>
    );

    // Filtering & Pagination for Withdrawals
    const filteredWithdrawals = useMemo(() => {
        return (wallet?.withdrawals || []).filter(w => {
            const matchesSearch = w.id.toLowerCase().includes(wdrSearch.toLowerCase()) || w.details.toLowerCase().includes(wdrSearch.toLowerCase());
            const matchesStatus = wdrStatus === 'All' || w.status === wdrStatus;
            
            const wDate = new Date(w.date).getTime();
            const start = wdrFromDate ? new Date(wdrFromDate).getTime() : 0;
            const end = wdrToDate ? new Date(wdrToDate).getTime() : Infinity;
            const matchesDate = wDate >= start && wDate <= end;

            return matchesSearch && matchesStatus && matchesDate;
        }).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }, [wallet?.withdrawals, wdrSearch, wdrStatus, wdrFromDate, wdrToDate]);

    const totalWdrPages = Math.ceil(filteredWithdrawals.length / wdrItemsPerPage);
    const paginatedWithdrawals = filteredWithdrawals.slice((wdrPage - 1) * wdrItemsPerPage, wdrPage * wdrItemsPerPage);

    // Filtering & Pagination for TBR Breakdown
    const filteredTreks = useMemo(() => {
        return vendor?.trekManagement
            ?.filter(t => {
                const matchesSearch = t.tbrId.toLowerCase().includes(tbrSearch.toLowerCase()) || t.serviceName.toLowerCase().includes(tbrSearch.toLowerCase());
                const tDate = new Date(t.departure).getTime();
                const start = tbrFromDate ? new Date(tbrFromDate).getTime() : 0;
                const end = tbrToDate ? new Date(tbrToDate).getTime() : Infinity;
                return matchesSearch && tDate >= start && tDate <= end;
            })
            ?.sort((a, b) => {
                if (a.status === TrekStatus.Completed && b.status !== TrekStatus.Completed) return -1;
                if (a.status !== TrekStatus.Completed && b.status === TrekStatus.Completed) return 1;
                return new Date(b.departure).getTime() - new Date(a.departure).getTime();
            });
    }, [vendor?.trekManagement, tbrSearch, tbrFromDate, tbrToDate]);

    const totalTbrPages = Math.ceil(filteredTreks?.length / tbrItemsPerPage);
    const paginatedTreks = filteredTreks?.slice((tbrPage - 1) * tbrItemsPerPage, tbrPage * tbrItemsPerPage);

    const handleWdrAction = (id: string, action: 'Approve' | 'Reject') => {
        const updatedWithdrawals = wallet.withdrawals.map(w => 
            w.id === id ? { ...w, status: action === 'Approve' ? 'Paid' as const : 'Rejected' as const } : w
        );
        onUpdate({ ...vendor, wallet: { ...wallet, withdrawals: updatedWithdrawals } });
        showToast(`Withdrawal ${id} ${action}d successfully.`, action === 'Approve' ? 'success' : 'info');
    };

    return (
        <div className="space-y-10 pb-20">
            <div>
                <h2 className="text-xl font-black text-slate-900 tracking-tight">Wallet & Withdrawals</h2>
                <p className="text-sm text-slate-500 font-medium">Detailed financial management and batch settlements</p>
            </div>

            <div className="space-y-4">
                <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">Wallet Overview</h3>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <OverviewCard label="Available Balance" value={`₹${walletBalance?.availableBalance?.toLocaleString()}`} subtext="Funds eligible for immediate withdrawal requests" colorClass="border-l-emerald-400" />
                    <OverviewCard label="Locked Balance" value={`₹${walletBalance?.lockedBalance?.toLocaleString()}`} subtext="Earnings from ongoing treks or under verification" colorClass="border-l-amber-400" />
                    <OverviewCard label="Pending Refunds" value={`₹${walletBalance?.totalBalance?.toLocaleString()}`} subtext="Balance reserved for active cancellation claims" colorClass="border-l-rose-400" />
                    <OverviewCard label="Total Earnings" value={`₹${walletBalance?.totalEarnings?.toLocaleString()}`} subtext="Total net revenue accrued by the vendor platform" colorClass="border-l-indigo-400" />
                </div>
            </div>

            <div className="space-y-4">
                <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">Analytics (This Month)</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <InsightBox label="Earnings" value={`₹${walletBalance?.analytics?.['30days'].earnings?.toLocaleString()}`} icon={<TrendingUpIcon className="h-5 w-5" />} />
                    <InsightBox label="Refund Liability" value={`₹${walletBalance?.analytics?.['30days']?.refunds?.toLocaleString()}`} icon={<TrendingDownIcon className="h-5 w-5 text-rose-400" />} />
                    <InsightBox label="Cancellations" value={`${walletBalance?.analytics?.['30days']?.cancellations?.toLocaleString()}`} icon={<XCircleIcon className="h-5 w-5" />} />
                </div>
            </div>

            <div className="space-y-4">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">Withdrawals History</h3>
                    <div className="flex flex-wrap gap-2 items-center">
                        <div className="relative">
                            <SearchIcon className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                            <input type="text" placeholder="Search..." value={wdrSearch} onChange={e => { setWdrSearch(e.target.value); setWdrPage(1); }} className="pl-8 pr-3 py-1.5 border border-slate-200 rounded-lg text-xs outline-none" />
                        </div>
                        <input type="date" value={wdrFromDate} onChange={e => { setWdrFromDate(e.target.value); setWdrPage(1); }} className="border border-slate-200 rounded p-1 text-[10px]" />
                        <input type="date" value={wdrToDate} onChange={e => { setWdrToDate(e.target.value); setWdrPage(1); }} className="border border-slate-200 rounded p-1 text-[10px]" />
                        <select className="border border-slate-200 rounded-lg text-[10px] p-1.5 outline-none" value={wdrStatus} onChange={e => { setWdrStatus(e.target.value); setWdrPage(1); }}>
                            <option value="All">All Status</option>
                            <option value="Paid">Paid</option>
                            <option value="Pending">Pending</option>
                            <option value="Processing">Processing</option>
                        </select>
                    </div>
                </div>

                <Card className="overflow-hidden border-slate-100 shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-100">
                            <thead className="bg-slate-50/50">
                                <tr>
                                    {['Date', 'ID', 'Amount', 'Details', 'Status', 'Actions'].map(h => (
                                        <th key={h} className="px-6 py-3 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-slate-50">
                                {paginatedWithdrawals.map(w => (
                                    <tr key={w.id} className="hover:bg-slate-50/50 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-500 font-medium">{formatDateTime(w.date)}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-xs font-mono font-bold text-slate-400">{w.id}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-black text-slate-800">₹{w.amount.toLocaleString()}</td>
                                        <td className="px-6 py-4 text-xs text-slate-500">{w.details}</td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <Badge className={w.status === 'Paid' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}>{w.status}</Badge>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right">
                                            {w.status === 'Pending' && (
                                                <div className="flex gap-2">
                                                    <button onClick={() => handleWdrAction(w.id, 'Approve')} className="text-[10px] font-black text-emerald-600">Approve</button>
                                                    <button onClick={() => handleWdrAction(w.id, 'Reject')} className="text-[10px] font-black text-rose-600">Reject</button>
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>
                <div className="flex justify-between items-center px-4">
                    <span className="text-[10px] font-black text-slate-400">Page {wdrPage} of {totalWdrPages || 1}</span>
                    <div className="flex gap-1">
                        <button disabled={wdrPage === 1} onClick={() => setWdrPage(p => p - 1)} className="px-3 py-1 bg-white border border-slate-200 rounded text-xs font-black">PREV</button>
                        <button disabled={wdrPage === totalWdrPages || totalWdrPages === 0} onClick={() => setWdrPage(p => p + 1)} className="px-3 py-1 bg-white border border-slate-200 rounded text-xs font-black">NEXT</button>
                    </div>
                </div>
            </div>

            <div className="space-y-6">
                <div className="flex justify-between items-center">
                    <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">TBR-wise Batch Financials</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {paginatedTreks?.map((trek) => {
                        const f = trek.financialBreakdown;
                        if (!f) return null;
                        return (
                            <Card key={trek.tbrId} className="shadow-sm border-slate-100 group hover:border-indigo-200 transition-all">
                                <CardContent className="p-5 space-y-4">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <p className="text-[10px] font-black text-indigo-500 uppercase font-mono">{trek.tbrId}</p>
                                            <h4 className="text-sm font-black text-slate-800 truncate max-w-[200px]">{trek.serviceName}</h4>
                                            <p className="text-[10px] text-slate-400 font-bold mt-1">Dep: {formatDateTime(trek.departure)}</p>
                                            <p className="text-[10px] text-slate-400 font-bold">Arr: {formatDateTime(trek.arrival)}</p>
                                        </div>
                                        <div className="text-right">
                                            <button className="p-1.5 text-slate-300 hover:text-indigo-600 mb-2 inline-block"><EyeIcon className="h-5 w-5" /></button>
                                            <p className="text-[9px] font-bold text-slate-400 uppercase">Net Settlement</p>
                                            <p className="text-lg font-black text-slate-900">₹{f.netAmount.toLocaleString()}</p>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4 border-t border-slate-50 pt-4">
                                        <div className="flex justify-between text-[11px] font-bold"><span className="text-slate-400">Gross</span><span className="text-slate-800">₹{f.bookingsAmount.toLocaleString()}</span></div>
                                        <div className="flex justify-between text-[11px] font-bold"><span className="text-slate-400">Platform</span><span className="text-rose-400">-₹{f.platformCharges.toLocaleString()}</span></div>
                                    </div>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>
                <div className="flex justify-between items-center px-4">
                    <span className="text-[10px] font-black text-slate-400">Page {tbrPage} of {totalTbrPages || 1}</span>
                    <div className="flex gap-2">
                        <button disabled={tbrPage === 1} onClick={() => setTbrPage(p => p - 1)} className="p-1.5 hover:text-indigo-600"><ChevronRightIcon className="h-4 w-4 rotate-180" /></button>
                        <button disabled={tbrPage === totalTbrPages || totalTbrPages === 0} onClick={() => setTbrPage(p => p + 1)} className="p-1.5 hover:text-indigo-600"><ChevronRightIcon className="h-4 w-4" /></button>
                    </div>
                </div>
            </div>

            <div className="space-y-6">
                <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">Dispute-Linked Lockings</h3>
                <Card className="overflow-hidden border-slate-100 shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-100">
                            <thead className="bg-slate-50/50">
                                <tr>
                                    {['Dispute ID', 'Booking ID', 'Hold Amount', 'Current Status', 'Action Date'].map(h => (
                                        <th key={h} className="px-6 py-3 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-slate-50">
                                {vendor?.disputes?.filter(d => d.status !== 'Resolved')?.map(d => (
                                    <tr key={d.id} className="hover:bg-slate-50/50 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap text-xs font-mono font-bold text-rose-500">{d.id}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-500 font-bold">{d.bookingId}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-black text-slate-800">₹5,000</td>
                                        <td className="px-6 py-4 whitespace-nowrap"><Badge className="bg-rose-100 text-rose-700">{d.status}</Badge></td>
                                        <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-500 font-medium">{formatDateTime(d.dateTime)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {vendor?.disputes?.filter(d => d.status !== 'Resolved')?.length === 0 && (
                            <div className="py-12 text-center text-slate-300 font-bold uppercase text-[10px]">No active dispute holds</div>
                        )}
                    </div>
                </Card>
            </div>
        </div>
    );
};
