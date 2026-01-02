import React, { useMemo } from 'react';
import type { Vendor } from '../../../Type/performanceTypes';
import { TrendingUpIcon, TrendingDownIcon } from './icons/Icons';

interface PerformanceTileProps {
    vendor: Vendor;
    metric: keyof Vendor;
    metricLabel: string;
    onVendorClick: (vendor: Vendor) => void;
    colorTheme: 'indigo' | 'emerald' | 'amber' | 'rose';
}

const PerformanceTile: React.FC<PerformanceTileProps> = ({ vendor, metric, metricLabel, onVendorClick, colorTheme }) => {
    // Mock delta for visual flair - in production this would be historical comparison
    const mockDelta = useMemo(() => {
        const hash = vendor.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
        return (hash % 20) - 5;
    }, [vendor.id]);
    
    const isPositive = mockDelta >= 0;

    const displayValue = useMemo(() => {
        const value = vendor[metric];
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
            <img src={vendor.logo} alt="" className="h-10 w-10 rounded-full shadow-sm ring-2 ring-white border border-slate-100" />
            <div className="flex-1 min-w-0">
                <p className="font-bold text-sm truncate">{vendor.name}</p>
                <p className="opacity-70 text-[11px] font-bold uppercase tracking-tight">{metricLabel}: {displayValue}</p>
            </div>
            <div className={`flex items-center text-[11px] font-black ${isPositive ? 'text-emerald-600' : 'text-rose-600'}`}>
                {isPositive ? <TrendingUpIcon className="h-3 w-3" /> : <TrendingDownIcon className="h-3 w-3" />}
                <span className="ml-1">{Math.abs(mockDelta)}%</span>
            </div>
        </div>
    );
};


export const SegmentedInsights: React.FC<{ 
    vendors: Vendor[], 
    onVendorClick: (vendor: Vendor) => void;
}> = ({ vendors = [], onVendorClick }) => {
    
    const insights = useMemo(() => {
        if (!Array.isArray(vendors) || vendors.length === 0) return null;

        return {
            topRevenue: [...vendors].sort((a, b) => b.revenue - a.revenue).slice(0, 3),
            topBookings: [...vendors].sort((a, b) => b.bookings - a.bookings).slice(0, 3),
            topRating: [...vendors].sort((a, b) => b.avgRating - a.avgRating).slice(0, 3),
            mostDisputes: [...vendors].sort((a, b) => b.disputes - a.disputes).filter(v => v.disputes > 0).slice(0, 3),
            mostCancels: [...vendors].sort((a, b) => b.cancellations - a.cancellations).filter(v => v.cancellations > 0).slice(0, 3),
            lowRating: [...vendors].sort((a, b) => a.avgRating - b.avgRating).slice(0, 3),
        };
    }, [vendors]);

    if (!insights) return null;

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
                                {insights.topRevenue.map(v => <PerformanceTile key={v.id} vendor={v} metric="revenue" metricLabel="Revenue" onVendorClick={onVendorClick} colorTheme="emerald" />)}
                            </div>
                        </div>
                        <div>
                            <h4 className="text-[10px] font-black uppercase tracking-widest text-indigo-600 mb-3 flex items-center">
                                <span className="w-1 h-3 bg-indigo-600 rounded-full mr-2"></span>Booking Volume
                            </h4>
                            <div className="space-y-2">
                                {insights.topBookings.map(v => <PerformanceTile key={v.id} vendor={v} metric="bookings" metricLabel="Bookings" onVendorClick={onVendorClick} colorTheme="indigo" />)}
                            </div>
                        </div>
                        <div>
                            <h4 className="text-[10px] font-black uppercase tracking-widest text-amber-600 mb-3 flex items-center">
                                <span className="w-1 h-3 bg-amber-600 rounded-full mr-2"></span>Highest Rated
                            </h4>
                            <div className="space-y-2">
                                {insights.topRating.map(v => <PerformanceTile key={v.id} vendor={v} metric="avgRating" metricLabel="Rating" onVendorClick={onVendorClick} colorTheme="amber" />)}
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
                                {insights.mostDisputes.length > 0 ? insights.mostDisputes.map(v => <PerformanceTile key={v.id} vendor={v} metric="disputes" metricLabel="Disputes" onVendorClick={onVendorClick} colorTheme="rose" />) : <div className="text-xs text-slate-400 font-medium italic p-4 bg-slate-50 rounded-xl border border-dashed border-slate-200">No disputes found.</div>}
                            </div>
                        </div>
                        <div>
                            <h4 className="text-[10px] font-black uppercase tracking-widest text-rose-600 mb-3 flex items-center">
                                <span className="w-1 h-3 bg-rose-600 rounded-full mr-2"></span>Frequent Cancels
                            </h4>
                            <div className="space-y-2">
                                {insights.mostCancels.length > 0 ? insights.mostCancels.map(v => <PerformanceTile key={v.id} vendor={v} metric="cancellations" metricLabel="Cancels" onVendorClick={onVendorClick} colorTheme="rose" />) : <div className="text-xs text-slate-400 font-medium italic p-4 bg-slate-50 rounded-xl border border-dashed border-slate-200">No cancellations found.</div>}
                            </div>
                        </div>
                        <div>
                            <h4 className="text-[10px] font-black uppercase tracking-widest text-rose-600 mb-3 flex items-center">
                                <span className="w-1 h-3 bg-rose-600 rounded-full mr-2"></span>Critical Ratings
                            </h4>
                            <div className="space-y-2">
                                {insights.lowRating.map(v => <PerformanceTile key={v.id} vendor={v} metric="avgRating" metricLabel="Rating" onVendorClick={onVendorClick} colorTheme="rose" />)}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};