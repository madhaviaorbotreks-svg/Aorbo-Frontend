
import React from 'react';
import { TrekRecord } from '../../../Type/FinanceTypes';
import { ExternalLink, Shield } from 'lucide-react';

interface TrekCardProps {
    trek: TrekRecord;
}

const TrekCard: React.FC<TrekCardProps> = ({ trek }) => {
    const statusConfig = {
        Upcoming: { color: 'text-blue-700', bg: 'bg-blue-50', border: 'border-blue-100', dot: 'bg-blue-500' },
        Ongoing: { color: 'text-amber-700', bg: 'bg-amber-50', border: 'border-amber-100', dot: 'bg-amber-500' },
        Completed: { color: 'text-emerald-700', bg: 'bg-emerald-50', border: 'border-emerald-100', dot: 'bg-emerald-500' },
        Cancelled: { color: 'text-rose-700', bg: 'bg-rose-50', border: 'border-rose-100', dot: 'bg-rose-500' },
    };

    const isNewVendor = () => {
        const joined = new Date(trek.vendor.joinedDate);
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
        return joined > sixMonthsAgo;
    };

    const config = statusConfig[trek.status] || statusConfig.Upcoming;

    return (
        <div className="group relative bg-white rounded-3xl border border-slate-200/60 shadow-sm hover:shadow-xl hover:shadow-blue-900/5 hover:border-blue-500/20 transition-all duration-300 overflow-hidden">
            <div className="flex flex-col xl:flex-row divide-y xl:divide-y-0 xl:divide-x divide-slate-100">

                {/* Section 1: Identity & Status - Enlarged */}
                <div className="xl:w-[320px] p-6 flex flex-col justify-between bg-gradient-to-b from-slate-50/50 to-white">
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wide border ${config.bg} ${config.color} ${config.border}`}>
                                <span className={`w-2 h-2 rounded-full ${config.dot} animate-pulse`} />
                                {trek.status}
                            </span>
                            <span className="text-xs font-mono text-slate-400 font-medium">{trek.id}</span>
                        </div>

                        <div>
                            <h4 className="text-lg font-black text-slate-900 leading-tight group-hover:text-blue-600 transition-colors">
                                {trek.serviceName}
                            </h4>
                            <div className="mt-3 flex flex-wrap gap-2">
                                <span className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wide border ${trek.policy === 'Flexible' ? 'bg-emerald-50/50 text-emerald-700 border-emerald-100' : 'bg-slate-100 text-slate-600 border-slate-200'}`}>
                                    {trek.policy} Policy
                                </span>
                                {trek.promoBadge && (
                                    <span className="px-3 py-1 rounded-lg bg-indigo-50 text-indigo-600 text-[10px] font-bold border border-indigo-100 uppercase">
                                        {trek.promoBadge}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Section 2: Route & Timing */}
                <div className="xl:w-[320px] p-6 space-y-5">
                    <div className="space-y-2">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Route Details</span>
                        <div className="flex items-center gap-4">
                            <div className="w-1.5 h-10 rounded-full bg-slate-200 relative">
                                <div className="absolute top-0 w-1.5 h-1.5 bg-slate-900 rounded-full" />
                                <div className="absolute bottom-0 w-1.5 h-1.5 bg-slate-400 rounded-full" />
                            </div>
                            <div className="space-y-3 flex-1">
                                <div className="flex justify-between items-baseline">
                                    <span className="text-sm font-bold text-slate-900">{trek.destination}</span>
                                    <span className="text-xs font-medium text-slate-500">{trek.departure}</span>
                                </div>
                                <div className="flex justify-between items-baseline">
                                    <span className="text-xs text-slate-500 truncate max-w-[140px]" title={trek.sourceCities?.join(', ') || 'N/A'}>{trek.sourceCities?.join(', ') || 'N/A'}</span>
                                    <span className="text-xs font-medium text-slate-400">{trek.arrival}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="pt-4 border-t border-slate-50 flex items-center justify-between text-xs">
                        <span className="text-slate-400 font-semibold uppercase">Duration</span>
                        <span className="font-bold text-slate-900 bg-slate-100 px-3 py-1 rounded-lg">{trek.duration}</span>
                    </div>
                </div>

                {/* Section 3: Vendor */}
                <div className="xl:w-[350px] p-6">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4 block">Vendor Info</span>
                    <div className="flex items-start gap-4">
                        <div className="relative shrink-0">
                            <img 
                                src={trek.vendor.logo || undefined} 
                                className="w-12 h-12 rounded-2xl border border-slate-200 bg-slate-50 p-0.5" 
                                alt="Vendor" 
                            />
                            {isNewVendor() && (
                                <span className="absolute -top-1.5 -right-2 bg-emerald-500 text-white text-[9px] font-bold px-2 py-0.5 rounded-full border-2 border-white shadow-sm">NEW</span>
                            )}
                        </div>
                        <div className="flex-1 min-w-0 space-y-1.5">
                            <div className="flex items-center gap-2">
                                <h5 className="text-sm font-black text-slate-900 truncate">{trek.vendor.name}</h5>
                                {trek.vendor.premium !== 'None' && (
                                    <Shield size={12} className={trek.vendor.premium === 'Platinum' ? 'text-slate-800' : 'text-amber-500'} fill="currentColor" />
                                )}
                            </div>
                            <div className="flex items-center gap-3 text-xs text-slate-500">
                                <span className="truncate max-w-[140px]">{trek.vendor.email}</span>
                                <span className="w-1 h-1 rounded-full bg-slate-300" />
                                <span>{trek.vendor.contact}</span>
                                <span className="w-1 h-1 rounded-full bg-slate-300" />
                                <span>{trek.vendor.credibilityScore}/5.0</span>
                            </div>
                        </div>
                    </div>

                    <div className="mt-5 pt-5 border-t border-slate-50">
                        <div className="flex justify-between items-end mb-2">
                            <span className="text-[10px] font-bold text-slate-400 uppercase">Occupancy</span>
                            <span className="text-xs font-bold text-slate-900">{trek.slotsBooked}/{trek.totalSlots} Slots</span>
                        </div>
                        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                            <div
                                className={`h-full rounded-full transition-all duration-500 ${trek.slotsBooked >= trek.totalSlots ? 'bg-emerald-500' : 'bg-blue-600'}`}
                                style={{ width: `${(trek.slotsBooked / trek.totalSlots) * 100}%` }}
                            />
                        </div>
                    </div>
                </div>

                {/* Section 4: Financials */}
                <div className="flex-1 p-6 bg-gradient-to-br from-slate-50/30 to-blue-50/10">
                    <div className="h-full flex flex-col justify-between">
                        <div className="space-y-4">
                            <div className="flex justify-between items-center pb-3 border-b border-dashed border-slate-200">
                                <span className="text-[10px] font-bold text-slate-400 uppercase">Platform Fees</span>
                                <span className="text-xs font-bold text-slate-600">₹{trek.financials.totalPlatformFee.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                            </div>
                            <div className="flex justify-between items-center pb-3 border-b border-dashed border-slate-200">
                                <span className="text-[10px] font-bold text-slate-400 uppercase">Commission</span>
                                <span className="text-xs font-bold text-slate-600">₹{trek.financials.totalCommission.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                            </div>
                        </div>

                        <div className="pt-4">
                            <div className="flex justify-between items-end mb-3">
                                <div className="flex flex-col">
                                    <span className="text-[10px] font-bold text-blue-600 uppercase tracking-widest mb-1">Total Share</span>
                                    <span className="text-2xl font-black text-slate-900 tracking-tight">₹{trek.financials.totalPlatformShare.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                                </div>
                                <button
                                    onClick={() => {
                                        const tbrId = trek.tbrId || trek.id;
                                        window.open(`/?tbrId=${tbrId}`, '_blank');
                                    }}
                                    className="group/btn flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold uppercase hover:bg-blue-600 transition-all shadow-lg shadow-slate-200"
                                >
                                    Details <ExternalLink size={12} className="group-hover/btn:translate-x-0.5 transition-transform" />
                                </button>
                            </div>

                            <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">Approved by {trek.approval?.agentName || 'N/A'}</span>
                            </div>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default TrekCard;
