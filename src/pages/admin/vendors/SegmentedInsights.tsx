import React, { useMemo } from 'react';
import type { Vendor } from '../../../Type/performanceTypes';
import { TrendingUpIcon, TrendingDownIcon } from './icons/Icons';
import { normalizeImagePath } from '../../../lib/mappers/operatorMapper';

interface PerformanceTileProps {
    vendor: Vendor;
    metric: string;
    metricLabel: string;
    onVendorClick: (vendor: Vendor) => void;
    colorTheme: 'indigo' | 'emerald' | 'amber' | 'rose';
    value: number | string;
}

const PerformanceTile: React.FC<PerformanceTileProps> = ({ vendor, metric, metricLabel, onVendorClick, colorTheme, value }) => {
    const displayValue = useMemo(() => {
        if (typeof value === 'number') {
            if (metric === 'revenue') return `₹${(value / 100000).toFixed(1)}L`;
            if (metric === 'avgRating') return value.toFixed(1);
            return value.toLocaleString();
        }
        return String(value ?? '');
    }, [vendor, metric]);

    const bgClasses = {
        indigo: 'bg-indigo-50/50 hover:bg-indigo-100 border-indigo-100 text-indigo-900',
        emerald: 'bg-emerald-50/50 hover:bg-emerald-100 border-emerald-100 text-emerald-900',
        amber: 'bg-amber-50/50 hover:bg-amber-100 border-amber-100 text-amber-900',
        rose: 'bg-rose-50/50 hover:bg-rose-100 border-rose-100 text-rose-900'
    };

    return (
        <div 
            className={`p-3 rounded-xl flex items-center space-x-3 cursor-pointer transition-all border shadow-sm hover:shadow-md ${bgClasses[colorTheme]}`}
            onClick={() => onVendorClick(vendor)}
        >
            <img src={normalizeImagePath(vendor?.business_logo || 'NA')} alt={vendor?.business_name || "NA" } className="h-10 w-10 rounded-full shadow-sm ring-2 ring-white border border-slate-100" />
            <div className="flex-1 min-w-0">
                <p className="font-bold text-sm truncate">{vendor?.business_name || "NA"}</p>
                <p className="opacity-70 text-[11px] font-bold uppercase tracking-tight">{metricLabel}: {displayValue}</p>
            </div>
        </div>
    );
};


export const SegmentedInsights: React.FC<{ 
    topPerformances:any,
    attentionList:any
    onVendorClick: (vendor: Vendor) => void;
}> = ({ topPerformances, attentionList, onVendorClick }) => {
    return (
        <div className="bg-white rounded-xl border border-indigo-100 p-6 shadow-sm">
            <div className="space-y-12">
                <div>
                    <h3 className="text-xl font-bold text-slate-900 mb-6">Top Performers</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div>
                            <h4 className="text-[10px] font-black uppercase tracking-widest text-emerald-600 mb-3 flex items-center">
                                <span className="w-1 h-3 bg-emerald-600 rounded-full mr-2"></span>Revenue Leaders
                            </h4>
                            <div className="space-y-2">
                                {topPerformances?.revenueLeaders.map(v => <PerformanceTile key={v.id} vendor={v} metric="revenue" metricLabel="Revenue" onVendorClick={onVendorClick} colorTheme="emerald" value={v.total_revenue} />)}
                            </div>
                        </div>
                        <div>
                            <h4 className="text-[10px] font-black uppercase tracking-widest text-indigo-600 mb-3 flex items-center">
                                <span className="w-1 h-3 bg-indigo-600 rounded-full mr-2"></span>Booking Volume
                            </h4>
                            <div className="space-y-2">
                                {topPerformances?.bookingVolume.map(v => <PerformanceTile key={v.id} vendor={v} metric="bookings" metricLabel="Bookings" onVendorClick={onVendorClick} colorTheme="indigo" value={v.total_bookings}/>)}
                            </div>
                        </div>
                        <div>
                            <h4 className="text-[10px] font-black uppercase tracking-widest text-amber-600 mb-3 flex items-center">
                                <span className="w-1 h-3 bg-amber-600 rounded-full mr-2"></span>Highest Rated
                            </h4>
                            <div className="space-y-2">
                                {topPerformances?.highestRated.map(v => <PerformanceTile key={v.id} vendor={v} metric="avgRating" metricLabel="Rating" onVendorClick={onVendorClick} colorTheme="amber" value={v.average_rating}/>)}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="pt-8 border-t border-slate-50">
                    <h3 className="text-xl font-bold text-slate-900 mb-6">Attention Required</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div>
                            <h4 className="text-[10px] font-black uppercase tracking-widest text-rose-600 mb-3 flex items-center">
                                <span className="w-1 h-3 bg-rose-600 rounded-full mr-2"></span>High Disputes
                            </h4>
                            <div className="space-y-2">
                                {/* {attentionList?.highDisputes.length > 0 ? attentionList?.highDisputes.map(v => <PerformanceTile key={v.id} vendor={v} metric="disputes" metricLabel="Disputes" onVendorClick={onVendorClick} colorTheme="rose" value={v.total_revenue} />) : <div className="text-xs text-slate-400 font-medium italic p-4 bg-slate-50 rounded-xl border border-dashed border-slate-200">No disputes found.</div>} */}
                            </div>
                        </div>
                        <div>
                            <h4 className="text-[10px] font-black uppercase tracking-widest text-rose-600 mb-3 flex items-center">
                                <span className="w-1 h-3 bg-rose-600 rounded-full mr-2"></span>Frequent Cancels
                            </h4>
                            <div className="space-y-2">
                                {/* {attentionList?.frequentCancels.length > 0 ? attentionList?.frequentCancels.map(v => <PerformanceTile key={v.id} vendor={v} metric="cancellations" metricLabel="Cancels" onVendorClick={onVendorClick} colorTheme="rose" value={v.total_revenue} />) : <div className="text-xs text-slate-400 font-medium italic p-4 bg-slate-50 rounded-xl border border-dashed border-slate-200">No cancellations found.</div>} */}
                            </div>
                        </div>
                        <div>
                            <h4 className="text-[10px] font-black uppercase tracking-widest text-rose-600 mb-3 flex items-center">
                                <span className="w-1 h-3 bg-rose-600 rounded-full mr-2"></span>Critical Ratings
                            </h4>
                            <div className="space-y-2">
                                {attentionList?.criticalRatings.map(v => <PerformanceTile key={v.id} vendor={v} metric="avgRating" metricLabel="Rating" onVendorClick={onVendorClick} colorTheme="rose" value={v.average_rating} />)}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};