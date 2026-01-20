
import React, { useState, useMemo, useEffect } from 'react';
import type { Vendor, BookingLogItem, CancellationLogItem, PendingDisputeItem } from '../../../Type/performanceTypes';
import { 
    XMarkIcon, SolidStarIcon, CalendarDaysIcon, TagIcon, 
    ChevronDownIcon, CurrencyDollarIcon, ShoppingCartIcon, 
    UserGroupIcon, ExclamationTriangleIcon, ChatBubbleOvalLeftEllipsisIcon,
    ClockIcon, CheckCircleIcon, NoSymbolIcon, ShieldExclamationIcon,
    UserCircleIcon, BookOpenIcon, PencilIcon, XCircleIcon, CheckBadgeIcon,
    InformationCircleIcon
} from './icons/Icons';
import { 
    ResponsiveContainer, XAxis, YAxis, Tooltip, 
    CartesianGrid, AreaChart, Area
} from 'recharts';
import { getCredibilityBreakdown } from './domain-logic';
import { apiVendorPerformance } from '../../../lib/vendorPerformanceService';

interface VendorDetailModalProps {
    vendor: Vendor;
    isOpen: boolean;
    onClose: () => void;
    onUpdateVendor: (vendor: Vendor) => void;
    currentUserRole?: string; // RBAC Context
}
interface VendorDetailResponse {
    vendor: {
        id: number;
        user_id: number;
        user: {
            id: number;
            name: string;
            email: string;
            status: string;
        };
    };
    financial_performance: {
        total_bookings: number;
        total_revenue: string;
        total_customers: number;
        avg_rating: string;
    };
    operational_metrics: {
        total_treks: number;
        active_treks: string;
        cancellations: string;
        support_tickets: number;
    };
    booking_logs: Array<{
        id: number;
        trek_id: number;
        total_amount: string;
        status: string;
        created_at: string;
        travelers: Array<{
            id: number;
            booking_id: number;
            traveler_id: number;
            is_primary: boolean;
            special_requirements: string | null;
            accommodation_preference: string;
            meal_preference: string;
            status: string;
            createdAt: string;
            updatedAt: string;
        }>;
    }>;
    customer_reviews: Array<{
        rating_value: string;
        created_at: string;
        customer: {
            id: number;
            name: string;
        };
    }>;
    administration: {
        current_status: string;
        allowed_actions: string[];
    };
}

/**
 * URL Sanitizer: Whitelists only safe protocols for dynamic image sources.
 */
const sanitizeUrl = (url: string) => {
    if (!url) return '';
    const safeProtocols = ['http:', 'https:', 'data:'];
    try {
        const parsed = new URL(url);
        return safeProtocols.includes(parsed.protocol) ? url : '';
    } catch (e) {
        // Handle relative paths or invalid URLs
        return url.startsWith('/') ? url : '';
    }
};

const StatCard: React.FC<{ label: string; value: string | number; icon: React.ElementType; color: string }> = ({ label, value, icon: Icon, color }) => (
    <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex items-center space-x-4">
        <div className={`p-3 rounded-lg ${color} bg-opacity-10 text-opacity-100`}>
            <Icon className="h-6 w-6" />
        </div>
        <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">{label}</p>
            <p className="text-xl font-bold text-slate-800">{value}</p>
        </div>
    </div>
);

const TabButton: React.FC<{ active: boolean; onClick: () => void; label: string }> = ({ active, onClick, label }) => (
    <button
        onClick={onClick}
        className={`px-8 py-5 text-[11px] font-black uppercase tracking-[0.1em] transition-all flex-1 text-center whitespace-nowrap relative ${
            active 
                ? 'text-indigo-600' 
                : 'text-slate-400 hover:text-slate-600'
        }`}
    >
        {label}
        {active && (
            <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-indigo-600 mx-auto w-4/5 rounded-t-full shadow-[0_-2px_8px_rgba(79,70,229,0.3)]"></div>
        )}
    </button>
);

export const VendorDetailModal: React.FC<VendorDetailModalProps> = ({ vendor, isOpen, onClose, onUpdateVendor, currentUserRole }) => {
    const [activeTab, setActiveTab] = useState('FINANCIAL PERFORMANCE');
    const [isSuspending, setIsSuspending] = useState(false);
    const [suspendDays, setSuspendDays] = useState(7);
    const [suspendReason, setSuspendReason] = useState('');
    const [showCalculationDetails, setShowCalculationDetails] = useState(false);

    const calculation = useMemo(() => getCredibilityBreakdown(vendor), [vendor]);
    const [userDetail, setUserDetail] = useState();
    const [vendorDetail, setVendorDetail] = useState<VendorDetailResponse | null>(null);
    const [loading, setLoading] = useState(false);
    useEffect(() => {
        if (isOpen && vendor?.id) {
            fetchDetail();
        }
    }, [isOpen, vendor?.id]);

    const fetchDetail = async () => {
        try {
            setLoading(true);
            const response = await apiVendorPerformance.getOverview(vendor?.id);
console.log(response?.vendor);

            if (response?.data) {
                setVendorDetail(response.data);
                setUserDetail(response?.vendor);
            }
        } catch (error) {
            console.error('Error fetching vendor details:', error);
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    // Administrative Gatekeeper: RBAC enforcement for status changes
    const handleStatusChange = (newStatus: Vendor['status']) => {
        const canManage = ['SUPER_ADMIN', 'ADMIN_MODERATOR'].includes(currentUserRole || '');
        if (!canManage) {
            alert('Security Alert: You do not have sufficient permissions to modify vendor status.');
            console.warn(`[SECURITY] Unauthorized status change attempt by role: ${currentUserRole}`);
            return;
        }

        const historyItem = {
            date: new Date().toLocaleString(),
            duration: newStatus === 'Suspended' ? suspendDays : 0,
            reason: suspendReason || `${newStatus} by Admin`,
            by: 'Current Admin'
        };

        onUpdateVendor({
            ...vendor,
            status: newStatus,
            suspensionHistory: [historyItem, ...(vendor.suspensionHistory || [])]
        });
        setIsSuspending(false);
        setSuspendReason('');
    };

    const confirmSuspension = () => {
        if (!suspendReason.trim() || suspendDays <= 0) return;
        handleStatusChange('Suspended');
    };

    const renderOverview = () => {
        const ratingScore = parseFloat(calculation.ratingScore);
        const disputeScore = parseFloat(calculation.disputeScore);
        const cancelScore = parseFloat(calculation.cancellationScore);
        
        const weightedRating = (ratingScore * 0.60).toFixed(2);
        const weightedDispute = (disputeScore * 0.25).toFixed(2);
        const weightedCancel = (cancelScore * 0.15).toFixed(2);

        const getRatingMapping = (rating: number) => {
            if (rating >= 4.6) return "4.6 - 5.0 ★ → 5.0 pts";
            if (rating >= 4.1) return "4.1 - 4.5 ★ → 4.0 pts";
            if (rating >= 3.6) return "3.6 - 4.0 ★ → 3.0 pts";
            if (rating >= 3.0) return "3.0 - 3.5 ★ → 2.0 pts";
            return "< 3.0 ★ → 1.0 pts";
        };

        const num = (v: any, d = 0) => {
            const n = Number(v);
            return isNaN(n) ? d : n;
        };

        const fixed = (v: any, digits = 1) => num(v).toFixed(digits);

        return (
            <div className="space-y-6 animate-fadeIn">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <StatCard label="Revenue"   value={`₹${(num(vendorDetail?.financial_performance?.total_revenue) / 100000).toFixed(2)}L`} icon={CurrencyDollarIcon} color="text-emerald-600 bg-emerald-600" />
                    <StatCard label="Bookings"   value={num(vendorDetail?.financial_performance?.total_bookings)} icon={ShoppingCartIcon} color="text-indigo-600 bg-indigo-600" />
                    <StatCard label="Rating"   value={fixed(vendorDetail?.financial_performance?.avg_rating, 1)} icon={SolidStarIcon} color="text-amber-500 bg-amber-500" />
                    <StatCard label="Customers" value={num(vendorDetail?.financial_performance?.total_customers)} icon={UserGroupIcon} color="text-violet-600 bg-violet-600" />
                </div>

                {/* <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
                        <h3 className="text-sm font-black uppercase tracking-widest text-slate-400 mb-6">Performance Trend</h3>
                        <div className="h-64 min-h-[256px] w-full">
                            <ResponsiveContainer width="100%" aspect={2}>


                                <AreaChart data={vendor.performanceHistory}>
                                    <defs>
                                        <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#6366f1" stopOpacity={0.1}/>
                                            <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                    <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }} />
                                    <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                                    <Area type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    <div className={`bg-indigo-900 rounded-3xl p-8 text-white shadow-xl flex flex-col relative overflow-hidden transition-all duration-500 ${showCalculationDetails ? 'lg:scale-105 z-10' : ''}`}>
                        <div className="absolute top-0 right-0 p-4">
                             <button 
                                onClick={() => setShowCalculationDetails(!showCalculationDetails)}
                                className="p-3 bg-white/10 hover:bg-white/20 rounded-2xl transition-all group backdrop-blur-md"
                                title="Show Detailed Math"
                             >
                                <InformationCircleIcon className={`h-6 w-6 transition-colors ${showCalculationDetails ? 'text-white' : 'text-indigo-300 group-hover:text-white'}`} />
                             </button>
                        </div>

                        <div className="mb-8">
                            <h3 className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-2">Algorithm V3.1</h3>
                            <div className="flex items-end space-x-2">
                                <span className="text-6xl font-black leading-none">{vendor.credibilityScore.toFixed(2)}</span>
                                <span className="text-xl font-bold opacity-30 mb-1">/ 5.00</span>
                            </div>
                        </div>
                        
                        <div className="space-y-6 flex-grow">
                            <div className="space-y-3">
                                <div className="flex justify-between items-center">
                                    <span className="text-[10px] font-black uppercase tracking-widest text-indigo-300">Customer Quality (60%)</span>
                                    <span className="text-sm font-black text-emerald-400">+{weightedRating}</span>
                                </div>
                                <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden shadow-inner">
                                    <div className="bg-emerald-400 h-full rounded-full transition-all duration-1000 ease-out" style={{ width: `${(ratingScore / 5) * 100}%` }}></div>
                                </div>
                                {showCalculationDetails && (
                                    <div className="bg-white/5 p-4 rounded-2xl border border-white/10 animate-fadeIn space-y-2">
                                        <p className="text-[11px] font-mono opacity-80">
                                            <span className="text-emerald-400 font-bold">Step 1:</span> Mapping Rating <span className="text-white font-bold">{vendor.avgRating.toFixed(1)} ★</span>
                                        </p>
                                        <p className="text-[10px] font-mono opacity-60">Logic: {getRatingMapping(vendor.avgRating)}</p>
                                        <p className="text-[11px] font-mono opacity-80">
                                            <span className="text-emerald-400 font-bold">Step 2:</span> Apply Weighting
                                        </p>
                                        <p className="text-[12px] text-white font-black font-mono bg-black/20 p-2 rounded-lg text-center">
                                            {ratingScore.toFixed(1)} Base pts × 0.60 = {weightedRating}
                                        </p>
                                    </div>
                                )}
                            </div>
                            
                            <div className="space-y-3">
                                <div className="flex justify-between items-center">
                                    <span className="text-[10px] font-black uppercase tracking-widest text-indigo-300">Resilience Index (25%)</span>
                                    <span className="text-sm font-black text-amber-400">+{weightedDispute}</span>
                                </div>
                                <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden shadow-inner">
                                    <div className="bg-amber-400 h-full rounded-full transition-all duration-1000 ease-out" style={{ width: `${(disputeScore / 5) * 100}%` }}></div>
                                </div>
                                {showCalculationDetails && (
                                    <div className="bg-white/5 p-4 rounded-2xl border border-white/10 animate-fadeIn space-y-2">
                                        <p className="text-[11px] font-mono opacity-80">
                                            <span className="text-amber-400 font-bold">Step 1:</span> Operational Velocity
                                        </p>
                                        <p className="text-[10px] font-mono opacity-60">Formula: 5.0 - (Avg Days × 0.35)</p>
                                        <p className="text-[10px] font-mono opacity-60">Inputs: 5.0 - ({vendor.avgResolutionTimeInDays || 7} × 0.35) = {disputeScore} pts</p>
                                        <p className="text-[11px] font-mono opacity-80">
                                            <span className="text-amber-400 font-bold">Step 2:</span> Apply Weighting
                                        </p>
                                        <p className="text-[12px] text-white font-black font-mono bg-black/20 p-2 rounded-lg text-center">
                                            {disputeScore} Base pts × 0.25 = {weightedDispute}
                                        </p>
                                    </div>
                                )}
                            </div>

                            <div className="space-y-3">
                                <div className="flex justify-between items-center">
                                    <span className="text-[10px] font-black uppercase tracking-widest text-indigo-300">Logistics Stability (15%)</span>
                                    <span className="text-sm font-black text-rose-400">+{weightedCancel}</span>
                                </div>
                                <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden shadow-inner">
                                    <div className="bg-rose-400 h-full rounded-full transition-all duration-1000 ease-out" style={{ width: `${(cancelScore / 5) * 100}%` }}></div>
                                </div>
                                {showCalculationDetails && (
                                    <div className="bg-white/5 p-4 rounded-2xl border border-white/10 animate-fadeIn space-y-2">
                                        <p className="text-[11px] font-mono opacity-80">
                                            <span className="text-rose-400 font-bold">Step 1:</span> Reliability Penalty
                                        </p>
                                        <p className="text-[10px] font-mono opacity-60">Formula: 5.0 - (Cancel Count × 0.50)</p>
                                        <p className="text-[10px] font-mono opacity-60">Inputs: 5.0 - ({vendor.cancellations} × 0.50) = {cancelScore} pts</p>
                                        <p className="text-[11px] font-mono opacity-80">
                                            <span className="text-rose-400 font-bold">Step 2:</span> Apply Weighting
                                        </p>
                                        <p className="text-[12px] text-white font-black font-mono bg-black/20 p-2 rounded-lg text-center">
                                            {cancelScore} Base pts × 0.15 = {weightedCancel}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {showCalculationDetails && (
                            <div className="mt-8 pt-6 border-t border-white/10 animate-slideUp">
                                <div className="bg-indigo-600/30 p-5 rounded-[2rem] border border-white/10 shadow-lg">
                                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-200 mb-4 text-center">Aggregation Summary</p>
                                    <div className="flex flex-col items-center space-y-2">
                                        <p className="text-xs font-mono opacity-60 italic text-center">Σ(Wᵢ × Sᵢ) = Final Score</p>
                                        <p className="text-lg font-mono font-black tracking-tighter text-center">
                                            ({weightedRating}) + ({weightedDispute}) + ({weightedCancel})
                                        </p>
                                        <div className="h-px w-12 bg-white/20 my-2"></div>
                                        <p className="text-2xl font-black text-indigo-100">
                                            = <span className="text-emerald-400">{vendor.credibilityScore.toFixed(2)}</span>
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
                        <h3 className="text-sm font-black uppercase tracking-widest text-slate-400 mb-4">Operational Snapshot</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 text-center">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Response Time</p>
                                <p className="text-xl font-bold text-slate-800">{vendor.avgResponseTime}h</p>
                            </div>
                            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 text-center">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">On-Time %</p>
                                <p className="text-xl font-bold text-slate-800">{vendor.onTimePercentage}%</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
                        <h3 className="text-sm font-black uppercase tracking-widest text-slate-400 mb-4">Offered Trek Destinations</h3>
                        <div className="flex flex-wrap gap-2">
                            {vendor.destinations?.map(dest => (
                                <span key={dest} className="px-3 py-1 bg-indigo-50 text-indigo-700 text-xs font-black uppercase rounded-lg border border-indigo-100">
                                    {dest}
                                </span>
                            )) || <span className="text-slate-400 italic text-sm">No destinations listed</span>}
                        </div>
                    </div>
                </div> */}
            </div>
        );
    };

    const renderOperations = () => (
        <div className="space-y-8 animate-fadeIn">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center space-x-5">
                    <div className="p-4 bg-indigo-50 text-indigo-600 rounded-2xl">
                        <BookOpenIcon className="h-7 w-7" />
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Treks</p>
                        <p className="text-2xl font-black text-slate-800">{vendor.totalTreks}</p>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center space-x-5">
                    <div className="p-4 bg-emerald-50 text-emerald-600 rounded-2xl">
                        <CheckCircleIcon className="h-7 w-7" />
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Active Treks</p>
                        <p className="text-2xl font-black text-slate-800">{vendor.activeTreks}</p>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center space-x-5">
                    <div className="p-4 bg-rose-50 text-rose-600 rounded-2xl">
                        <XCircleIcon className="h-7 w-7" />
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Cancellations</p>
                        <p className="text-2xl font-black text-slate-800">{vendor.cancellations}</p>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center space-x-5">
                    <div className="p-4 bg-amber-50 text-amber-600 rounded-2xl">
                        <ExclamationTriangleIcon className="h-7 w-7" />
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Support Tickets</p>
                        <p className="text-2xl font-black text-slate-800">{vendor.disputes}</p>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-3xl border border-slate-100 overflow-hidden shadow-sm">
                <div className="px-8 py-6 border-b border-slate-50 bg-white">
                    <h3 className="text-sm font-black uppercase tracking-[0.15em] text-rose-600">Cancellation Log</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead>
                            <tr className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-50">
                                <th className="px-8 py-4">ID</th>
                                <th className="px-8 py-4">TBR ID</th>
                                <th className="px-8 py-4">Cancelled By</th>
                                <th className="px-8 py-4">Reason</th>
                                <th className="px-8 py-4">Timestamp</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {vendor.cancellationLog?.length ? vendor.cancellationLog.map(cl => (
                                <tr key={cl.id} className="hover:bg-slate-50/50 transition-colors">
                                    <td className="px-8 py-5 font-bold text-indigo-600">{cl.id}</td>
                                    <td className="px-8 py-5 font-bold text-slate-400">{cl.tbrId}</td>
                                    <td className="px-8 py-5">
                                        <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider ${
                                            cl.cancelledBy === 'Admin' ? 'bg-indigo-100 text-indigo-700 font-bold' : 'bg-amber-100 text-amber-700 font-bold'
                                        }`}>
                                            {cl.cancelledBy}
                                        </span>
                                    </td>
                                    <td className="px-8 py-5 text-slate-700 font-semibold">{cl.reason}</td>
                                    <td className="px-8 py-5 text-slate-500 font-bold">{cl.dateTime}</td>
                                </tr>
                            )) : <tr><td colSpan={5} className="px-8 py-10 text-center text-slate-400 font-medium italic">No cancellation log available.</td></tr>}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="bg-white rounded-3xl border border-slate-100 overflow-hidden shadow-sm">
                <div className="px-8 py-6 border-b border-slate-50 bg-white">
                    <h3 className="text-sm font-black uppercase tracking-[0.15em] text-amber-600">Support Tickets</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead>
                            <tr className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-50">
                                <th className="px-8 py-4">Ticket ID</th>
                                <th className="px-8 py-4">Keyword</th>
                                <th className="px-8 py-4">Date & Time</th>
                                <th className="px-8 py-4">Age</th>
                                <th className="px-8 py-4">Last Updated By</th>
                                <th className="px-8 py-4">SLA</th>
                                <th className="px-8 py-4 text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            <tr className="hover:bg-slate-50/50 transition-colors">
                                <td className="px-8 py-5 font-bold text-indigo-600">ST001</td>
                                <td className="px-8 py-5 font-bold text-slate-800">Payment Gateway Issue</td>
                                <td className="px-8 py-5 font-bold text-slate-500">2024-07-21 12:00</td>
                                <td className="px-8 py-5 font-bold text-slate-500">515 day(s)</td>
                                <td className="px-8 py-5 font-bold text-slate-700">Priya Sharma (AGENTPS)</td>
                                <td className="px-8 py-5 font-bold text-slate-500">12 hours</td>
                                <td className="px-8 py-5">
                                    <span className="bg-rose-50 text-rose-600 px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider">High</span>
                                </td>
                                <td className="px-8 py-5 text-center">
                                    <button className="text-indigo-600 font-black text-[10px] uppercase tracking-widest hover:underline hover:text-indigo-800 transition-colors">View</button>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );

    const renderLogs = () => {
        const filteredLogs = vendor.bookingLog?.filter(log => log.status === 'Completed' || log.status === 'Cancelled') || [];

        return (
            <div className="space-y-6 animate-fadeIn">
                <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-sm">
                    <div className="px-6 py-4 border-b border-slate-50 bg-slate-50/50 flex justify-between items-center">
                        <h3 className="text-sm font-black uppercase tracking-widest text-slate-600">Booking History (Completed/Cancelled)</h3>
                        <span className="text-[10px] font-black bg-indigo-600 text-white px-2 py-0.5 rounded-full uppercase tracking-widest">Audit Record</span>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="bg-white text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-50">
                                    <th className="px-6 py-3">Booking ID</th>
                                    <th className="px-6 py-3">TBR ID</th>
                                    <th className="px-6 py-3">Customer</th>
                                    <th className="px-6 py-3">Amount</th>
                                    <th className="px-6 py-3">Timestamp</th>
                                    <th className="px-6 py-3">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50 text-sm">
                                {filteredLogs.length ? filteredLogs.map(log => (
                                    <tr key={log.bookingId} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-6 py-4 font-mono font-bold text-indigo-600">{log.bookingId}</td>
                                        <td className="px-6 py-4 font-mono text-slate-400 font-bold">{log.tbrId}</td>
                                        <td className="px-6 py-4 font-bold text-slate-700">{log.customerName}</td>
                                        <td className="px-6 py-4 font-bold text-slate-800">₹{log.bookingAmount.toLocaleString()}</td>
                                        <td className="px-6 py-4 text-slate-500 font-bold">{log.bookingDate}</td>
                                        <td className="px-6 py-4">
                                            <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded ${
                                                log.status === 'Completed' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
                                            }`}>
                                                {log.status}
                                            </span>
                                        </td>
                                    </tr>
                                )) : <tr><td colSpan={6} className="px-6 py-10 text-center text-slate-400 italic font-medium">No completed or cancelled records found.</td></tr>}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        );
    };

    const renderReviews = () => {
        // Sort reviews by date descending (latest first)
        const reviews = [...(vendor.reviews || [])].sort((a, b) => 
            new Date(b.date.replace(' ', 'T')).getTime() - new Date(a.date.replace(' ', 'T')).getTime()
        );
        
        // Group reviews by Destination (trekId)
        const destinationStats = reviews.reduce((acc: Record<string, number>, rev) => {
            acc[rev.trekId] = (acc[rev.trekId] || 0) + 1;
            return acc;
        }, {});

        // Map booking IDs to TBR IDs for reference in the list
        const bookingToTbrMap = (vendor.bookingLog || []).reduce((acc: Record<string, string>, b) => {
            acc[b.bookingId] = b.tbrId;
            return acc;
        }, {});

        return (
            <div className="space-y-8 animate-fadeIn">
                <div className="max-w-3xl">
                    {/* Destination Summary */}
                    <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm">
                        <h3 className="text-sm font-black uppercase tracking-widest text-emerald-600 mb-4 flex items-center">
                            <UserGroupIcon className="h-4 w-4 mr-2" />
                            Reviews by Destination
                        </h3>
                        <div className="max-h-48 overflow-y-auto custom-scrollbar pr-2">
                            <table className="w-full text-left text-sm">
                                <thead>
                                    <tr className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-50">
                                        <th className="py-2">Destination Name</th>
                                        <th className="py-2 text-right">Count</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50">
                                    {Object.entries(destinationStats).map(([dest, count]) => (
                                        <tr key={dest}>
                                            <td className="py-2 font-bold text-slate-700">{dest}</td>
                                            <td className="py-2 text-right font-black text-emerald-600">{count}</td>
                                        </tr>
                                    ))}
                                    {Object.keys(destinationStats).length === 0 && (
                                        <tr><td colSpan={2} className="py-4 text-center text-slate-400 italic">No destination data.</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                {/* Individual Reviews List */}
                <div className="bg-white rounded-3xl border border-slate-100 overflow-hidden shadow-sm">
                    <div className="px-8 py-6 border-b border-slate-50 flex justify-between items-center">
                        <h3 className="text-sm font-black uppercase tracking-[0.15em] text-slate-800">Latest Customer Feedback</h3>
                        <div className="flex items-center space-x-2">
                            <div className="h-2 w-2 bg-emerald-500 rounded-full animate-pulse"></div>
                            <span className="text-[10px] font-black text-emerald-600 uppercase">Recent and latest</span>
                        </div>
                    </div>
                    <div className="divide-y divide-slate-50">
                        {reviews.length ? reviews.map(rev => (
                            <div key={rev.id} className="p-8 hover:bg-slate-50/50 transition-colors group">
                                <div className="flex justify-between items-start mb-4">
                                    <div className="flex items-center space-x-4">
                                        <div className="h-10 w-10 rounded-xl bg-indigo-100 flex items-center justify-center text-indigo-600 font-black">
                                            {rev.user.charAt(0)}
                                        </div>
                                        <div>
                                            <div className="flex items-center space-x-2">
                                                <p className="font-bold text-slate-800">{rev.user}</p>
                                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">({rev.userId})</span>
                                            </div>
                                            <p className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">{rev.trekId} Trek</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="flex items-center justify-end mb-1">
                                            {[...Array(5)].map((_, i) => (
                                                <SolidStarIcon key={i} className={`h-4 w-4 ${i < rev.rating ? 'text-amber-400' : 'text-slate-200'}`} />
                                            ))}
                                        </div>
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{rev.date}</p>
                                    </div>
                                </div>
                                <div className="pl-14">
                                    <p className="text-slate-600 leading-relaxed italic mb-4 font-medium">"{rev.comment}"</p>
                                    <div className="flex items-center space-x-6">
                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-100 px-2 py-0.5 rounded">Booking: {rev.bookingId}</span>
                                        <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">TBR: {bookingToTbrMap[rev.bookingId] || 'N/A'}</span>
                                    </div>
                                </div>
                            </div>
                        )) : (
                            <div className="p-20 text-center text-slate-400 font-medium italic">No customer reviews found.</div>
                        )}
                    </div>
                </div>
            </div>
        );
    };

    const renderAdmin = () => {
        const status = userDetail?.user?.status;
        const canManage = ['SUPER_ADMIN', 'ADMIN_MODERATOR'].includes(currentUserRole || '');

        return (
            <div className="space-y-6 animate-fadeIn">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                    <div className="bg-white rounded-3xl border border-slate-100 p-8 shadow-sm">
                        <div className="flex items-center justify-between mb-8">
                            <h3 className="text-xl font-bold text-slate-800 flex items-center">
                                <div className="p-2 bg-rose-50 rounded-lg mr-3">
                                    <ShieldExclamationIcon className="h-6 w-6 text-rose-500" />
                                </div>
                                Administrative Action Panel
                            </h3>
                            <div className="flex space-x-2">
                                <span className="text-[10px] font-black uppercase text-indigo-600 bg-indigo-50 px-2 py-1 rounded border border-indigo-100">ban</span>
                                <span className="text-[10px] font-black uppercase text-amber-600 bg-amber-50 px-2 py-1 rounded border border-amber-100">suspend</span>
                            </div>
                        </div>
                        
                        {!isSuspending ? (
                            <div className="space-y-6">
                                <div className="p-6 bg-[#f8fafc] rounded-2xl border border-slate-100 flex flex-col">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">ACCOUNT HEALTH</p>
                                    <div className="flex items-center justify-between">
                                        <p className="text-2xl font-black text-slate-800">{status}</p>
                                        <div className={`h-3 w-3 rounded-full animate-pulse shadow-sm ${
                                            status === 'Active' ? 'bg-emerald-500' : status === 'Banned' ? 'bg-rose-500' : 'bg-amber-500'
                                        }`}></div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    {status === 'Active' && (
                                        <>
                                            <button 
                                                onClick={() => setIsSuspending(true)}
                                                disabled={!canManage}
                                                className="flex items-center justify-center p-4 bg-amber-50 text-amber-700 rounded-2xl border border-amber-100 font-black text-xs uppercase tracking-widest hover:bg-amber-100 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm group"
                                            >
                                                <ClockIcon className="h-5 w-5 mr-3 group-hover:rotate-12 transition-transform" />
                                                Suspend
                                            </button>
                                            <button 
                                                onClick={() => handleStatusChange('Banned')}
                                                disabled={!canManage}
                                                className="flex items-center justify-center p-4 bg-rose-50 text-rose-700 rounded-2xl border border-rose-100 font-black text-xs uppercase tracking-widest hover:bg-rose-100 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm group"
                                            >
                                                <NoSymbolIcon className="h-5 w-5 mr-3 group-hover:scale-110 transition-transform" />
                                                Ban
                                            </button>
                                        </>
                                    )}

                                    {status === 'Suspended' && (
                                        <>
                                            <button 
                                                onClick={() => handleStatusChange('Active')}
                                                disabled={!canManage}
                                                className="flex items-center justify-center p-4 bg-emerald-50 text-emerald-700 rounded-2xl border border-emerald-100 font-black text-xs uppercase tracking-widest hover:bg-emerald-100 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm group"
                                            >
                                                <CheckCircleIcon className="h-5 w-5 mr-3 group-hover:scale-110 transition-transform" />
                                                Activate
                                            </button>
                                            <button 
                                                onClick={() => handleStatusChange('Banned')}
                                                disabled={!canManage}
                                                className="flex items-center justify-center p-4 bg-rose-50 text-rose-700 rounded-2xl border border-rose-100 font-black text-xs uppercase tracking-widest hover:bg-rose-100 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm group"
                                            >
                                                <NoSymbolIcon className="h-5 w-5 mr-3 group-hover:scale-110 transition-transform" />
                                                Ban
                                            </button>
                                        </>
                                    )}

                                    {status === 'Banned' && (
                                        <button 
                                            onClick={() => handleStatusChange('Active')}
                                            disabled={!canManage}
                                            className="flex items-center justify-center p-4 bg-emerald-50 text-emerald-700 rounded-2xl border border-emerald-100 font-black text-xs uppercase tracking-widest hover:bg-emerald-100 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm group col-span-2"
                                        >
                                            <CheckCircleIcon className="h-5 w-5 mr-3 group-hover:scale-110 transition-transform" />
                                            Activate
                                        </button>
                                    )}
                                </div>
                                {!canManage && (
                                    <p className="text-[10px] text-rose-500 font-black uppercase text-center mt-4">Elevated privileges required for administrative actions.</p>
                                )}
                            </div>
                        ) : (
                            <div className="space-y-4 animate-fadeIn">
                                <div className="space-y-4 p-6 bg-indigo-50/50 rounded-3xl border border-indigo-100 shadow-sm">
                                    <div className="flex justify-between items-center">
                                        <h4 className="text-xs font-black uppercase tracking-widest text-indigo-900">Configure Suspension</h4>
                                        <button onClick={() => setIsSuspending(false)} className="text-slate-400 hover:text-slate-600 p-2 rounded-full hover:bg-white/50 transition-colors">
                                            <XMarkIcon className="h-5 w-5" />
                                        </button>
                                    </div>
                                    
                                    <div className="space-y-4">
                                        <div>
                                            <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-2 block">Duration (Number of Days)</label>
                                            <input 
                                                type="number"
                                                value={suspendDays} 
                                                onChange={(e) => setSuspendDays(parseInt(e.target.value) || 0)}
                                                className="w-full bg-white border border-indigo-200 rounded-2xl px-5 py-4 text-sm font-bold focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-400 outline-none transition-all shadow-sm"
                                                min="1"
                                                placeholder="e.g. 7"
                                            />
                                        </div>
                                        
                                        <div>
                                            <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-2 block">Reason for Action</label>
                                            <textarea 
                                                value={suspendReason}
                                                onChange={(e) => setSuspendReason(e.target.value)}
                                                placeholder="Detail the violations..."
                                                className="w-full bg-white border border-indigo-200 rounded-2xl px-5 py-4 text-sm h-32 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none resize-none transition-all shadow-sm"
                                            />
                                        </div>

                                        <button 
                                            onClick={confirmSuspension}
                                            disabled={!suspendReason.trim() || suspendDays <= 0 || !canManage}
                                            className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-indigo-700 disabled:bg-indigo-300 transition-all shadow-xl shadow-indigo-100 active:scale-95"
                                        >
                                            Authorize Disciplinary Action
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="bg-white rounded-3xl border border-slate-100 p-8 shadow-sm">
                        <h3 className="text-xl font-bold text-slate-800 mb-8 flex items-center">
                            <div className="p-2 bg-indigo-50 rounded-lg mr-3">
                                <ClockIcon className="h-6 w-6 text-indigo-600" />
                            </div>
                            History of Compliance
                        </h3>
                        <div className="min-h-[300px] flex flex-col items-center justify-start">
                            {vendor.suspensionHistory?.length ? (
                                <div className="space-y-4 w-full">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Recent Disciplinary Actions</p>
                                    {vendor.suspensionHistory.map((h, i) => (
                                        <div key={i} className="bg-slate-50 border border-slate-100 p-5 rounded-2xl flex items-start gap-4 hover:shadow-md transition-all group">
                                            <div className={`p-3 rounded-xl shrink-0 shadow-sm ${h.duration === 0 ? 'bg-rose-100 text-rose-600' : 'bg-amber-100 text-amber-600'}`}>
                                                {h.duration === 0 ? <NoSymbolIcon className="h-6 w-6" /> : <ClockIcon className="h-6 w-6" />}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex justify-between items-start mb-1">
                                                    <p className="text-sm font-black text-slate-800 uppercase tracking-tight">
                                                        {h.duration === 0 ? 'Permanent Account Ban' : `Suspension (${h.duration} Days)`}
                                                    </p>
                                                    <span className="text-[10px] font-black text-indigo-500 bg-indigo-50 px-2 py-0.5 rounded uppercase tracking-wider">{h.date}</span>
                                                </div>
                                                <p className="text-xs text-slate-600 font-medium leading-relaxed mb-3 pr-4">"{h.reason}"</p>
                                                <div className="flex items-center text-[10px] font-black text-slate-400 uppercase tracking-widest group-hover:text-indigo-600 transition-colors">
                                                    <div className="h-1.5 w-1.5 bg-indigo-400 rounded-full mr-2"></div>
                                                    Authorized by {h.by}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center animate-fadeIn py-12 w-full flex flex-col items-center justify-center h-full">
                                    <div className="bg-emerald-50 h-24 w-24 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm border border-emerald-100">
                                        <CheckCircleIcon className="h-12 w-12 text-emerald-500" />
                                    </div>
                                    <h4 className="text-lg font-black text-slate-800 uppercase tracking-tight mb-2">Impeccable Standing</h4>
                                    <p className="text-sm text-slate-400 font-medium">This vendor has zero historical violations.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    // FIX: Added the main return statement for the VendorDetailModal component to correctly render the modal UI and resolve the syntax error.
    return (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 transition-opacity" onClick={onClose}>
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-6xl h-[90vh] flex flex-col overflow-hidden" onClick={e => e.stopPropagation()}>
                {/* Header */}
                <header className="p-8 border-b border-slate-100 flex items-center justify-between shrink-0">
                    <div className="flex items-center space-x-6">
                        <img src={sanitizeUrl(userDetail?.user?.logo)} alt={userDetail?.user?.name} className="h-16 w-16 rounded-2xl shadow-md border border-slate-100" />
                        <div>
                            <div className="flex items-center space-x-3 mb-1">
                                <h2 className="text-3xl font-black text-slate-800 tracking-tight">{userDetail?.user?.name}</h2>
                                <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${
                                    userDetail?.user?.status === 'active' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
                                }`}>
                                    {userDetail?.user?.status}
                                </span>
                            </div>
                            <p className="text-sm text-slate-400 font-bold uppercase tracking-widest">{userDetail?.id} &bull; {userDetail?.user?.email}</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-3 bg-slate-50 text-slate-400 hover:text-rose-500 rounded-2xl transition-all">
                        <XMarkIcon className="h-7 w-7" />
                    </button>
                </header>

                {/* Tabs */}
                <nav className="flex bg-slate-50/50 border-b border-slate-100 shrink-0">
                    {['FINANCIAL PERFORMANCE', 'OPERATIONAL METRICS', 'BOOKING LOGS', 'CUSTOMER REVIEWS', 'ADMINISTRATION'].map(tab => (
                        <TabButton key={tab} active={activeTab === tab} onClick={() => setActiveTab(tab)} label={tab} />
                    ))}
                </nav>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
                    {activeTab === 'FINANCIAL PERFORMANCE' && renderOverview()}
                    {activeTab === 'OPERATIONAL METRICS' && renderOperations()}
                    {activeTab === 'BOOKING LOGS' && renderLogs()}
                    {activeTab === 'CUSTOMER REVIEWS' && renderReviews()}
                    {activeTab === 'ADMINISTRATION' && renderAdmin()}
                </div>
            </div>
        </div>
    );
};
