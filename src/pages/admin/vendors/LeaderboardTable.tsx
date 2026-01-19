
import React from 'react';
import type { Vendor } from '../../../Type/performanceTypes';
import { ArrowUpIcon, ArrowDownIcon, SolidStarIcon, CrownIcon, TrophyIcon, ChevronDownIcon, XMarkIcon } from './icons/Icons';

interface LeaderboardTableProps {
    vendors: Vendor[];
    onVendorClick: (vendor: Vendor) => void;
    sortBy: { key: string, order: 'asc' | 'desc' };
    onSort: (key: string) => void;
    onShowAllClick: () => void;
    onResetFilters?: () => void;
    hasActiveFilters?: boolean;
}

const rankEmoji = (rank: number) => {
    if (rank === 1) return <span className="text-lg">🥇</span>;
    if (rank === 2) return <span className="text-lg">🥈</span>;
    if (rank === 3) return <span className="text-lg">🥉</span>;
    return <span className="text-slate-400 font-bold text-xs">{rank}</span>;
};

const getSortIcon = (key: string, sortBy: LeaderboardTableProps['sortBy']) => {
    if (sortBy.key !== key) return null;
    return sortBy.order === 'asc' ? <ArrowUpIcon className="h-3 w-3 inline-block ml-1" /> : <ArrowDownIcon className="h-3 w-3 inline-block ml-1" />;
};

const getStatusClasses = (status: Vendor['status']) => {
    switch (status) {
        case 'Active': return 'bg-[#ecfdf5] text-[#059669] px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase border border-[#d1fae5]';
        case 'On Hold': return 'bg-[#fffbeb] text-[#d97706] px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase border border-[#fef3c7]';
        case 'Suspended': return 'bg-[#fff7ed] text-[#ea580c] px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase border border-[#ffedd5]';
        case 'Banned': return 'bg-[#fef2f2] text-[#dc2626] px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase border border-[#fee2e2]';
        default: return 'bg-slate-100 text-slate-800 px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase';
    }
};

const TableHeader: React.FC<{ onSort: (key: string) => void; sortBy: LeaderboardTableProps['sortBy']; label: string; sortKey: string; className?: string }> = ({ onSort, sortBy, label, sortKey, className = '' }) => (
    <th className={`px-4 py-4 text-left text-[10px] font-black text-[#1e293b] uppercase tracking-widest cursor-pointer transition-colors hover:bg-slate-100/50 ${className}`} onClick={() => onSort(sortKey)}>
        {label} {getSortIcon(sortKey, sortBy)}
    </th>
);

const VendorRow: React.FC<{ vendor: Vendor; onVendorClick: (vendor: Vendor) => void; isBottomSegment?: boolean }> = ({ vendor, onVendorClick, isBottomSegment }) => {
    const scoreColor = vendor.credibilityScore >= 4.5 ? 'text-[#059669]' : vendor.credibilityScore > 3 ? 'text-amber-600' : 'text-rose-600';
    
    const renderTierBadge = () => {
        if (vendor.vendorType === 'Platinum') {
            return (
                <span className="bg-gradient-to-r from-slate-700 to-indigo-900 text-white text-[9px] font-black px-1.5 py-0.5 rounded-md flex items-center uppercase tracking-tighter shadow-sm">
                    <CrownIcon className="h-2.5 w-2.5 mr-1" />
                    Platinum
                </span>
            );
        }
        if (vendor.vendorType === 'Gold') {
            return (
                <span className="bg-gradient-to-r from-amber-500 to-yellow-600 text-white text-[9px] font-black px-1.5 py-0.5 rounded-md flex items-center uppercase tracking-tighter shadow-sm">
                    <TrophyIcon className="h-2.5 w-2.5 mr-1" />
                    Gold
                </span>
            );
        }
        return null;
    };

    return (
        <tr 
            key={vendor.id} 
            onClick={() => onVendorClick(vendor)} 
            className={`hover:bg-[#f8fafc] cursor-pointer transition-colors border-b border-slate-100 last:border-none group ${isBottomSegment ? 'bg-slate-50/30' : ''}`}
        >
            <td className="px-4 py-5 whitespace-nowrap">{vendor.id}</td>
            {/* 
            <td className="px-4 py-5 whitespace-nowrap text-xs font-bold text-slate-400 font-mono group-hover:text-indigo-600 transition-colors">{vendor.id}</td>
            */}
            <td className="px-4 py-5 whitespace-nowrap">
                <div className="flex items-center">
                    {/* <img className="h-10 w-10 rounded-full mr-3 border border-slate-100 shadow-sm" src={vendor.logo} alt={vendor.name} /> */}
                    <div className="flex flex-col">
                        <div className="flex items-center space-x-2">
                            <span className="text-sm font-bold text-slate-800 group-hover:text-indigo-600 transition-colors">{vendor?.user?.name}</span>
                            {renderTierBadge()}
                        </div>
                        <span className="text-[10px] text-slate-400 font-medium">{vendor?.user?.email}</span>
                    </div>
                </div>
            </td>
            <td className="px-4 py-5 whitespace-nowrap text-sm font-bold text-slate-700">₹{Number(vendor.total_revenue || 0).toLocaleString('en-IN')}</td>
            <td className="px-4 py-5 whitespace-nowrap text-sm font-bold text-slate-600">{vendor.total_bookings || 0}</td>
            <td className="px-4 py-5 whitespace-nowrap text-sm font-bold text-slate-600">{vendor.total_customers || 0}</td>
            <td className="px-4 py-5 whitespace-nowrap text-sm">
                <div className="flex items-center">
                    <SolidStarIcon className="h-3.5 w-3.5 text-amber-400 mr-1" />
                    <span className="font-bold text-slate-700 text-sm">{vendor.avgRating != null ? vendor.avgRating.toFixed(1) : '0.0'}</span>
                    <span className="text-slate-400 ml-1 text-[11px] font-medium">({vendor.total_reviews || 0})</span>
                </div>
            </td>
            <td className={`px-4 py-5 whitespace-nowrap text-sm font-bold ${Number(vendor.total_cancels) > 4 ? 'text-rose-500' : 'text-slate-600'}`}>{Number(vendor.total_cancels)}</td>
            {/* 
            <td className={`px-4 py-5 whitespace-nowrap text-sm font-bold ${vendor.disputes > 0 ? 'text-slate-800' : 'text-slate-600'}`}>{vendor.disputes}</td>
            */}
            <td className={`px-4 py-5 whitespace-nowrap text-sm font-black ${scoreColor}`}>{Number(vendor.credibilityScore || 0).toFixed(1)}</td>
            <td className="px-4 py-5 whitespace-nowrap">
                <span>{vendor?.user?.status ?? 'N/A'}</span>
            </td>
        </tr>
    );
}

export const LeaderboardTable: React.FC<LeaderboardTableProps> = ({ 
    vendors = [], 
    onVendorClick, 
    sortBy, 
    onSort, 
    onShowAllClick,
    onResetFilters,
    hasActiveFilters
}) => {
    if (!Array.isArray(vendors)) return null;
    // Segmentation Logic
    const showAll = vendors.length <= 10;
    const top5 = vendors.slice(0, 5);
    const bottom5 = showAll ? vendors.slice(5) : vendors.slice(-5);
    const hiddenCount = vendors.length - top5.length - bottom5.length;

    return (
        <div className="bg-white rounded-xl border border-slate-100 overflow-hidden shadow-sm">
            <div className="px-6 py-5 border-b border-slate-50 flex justify-between items-center bg-white">
                <div>
                    <h2 className="text-lg font-bold text-slate-900">Performance Leaderboard</h2>
                    <p className="text-xs text-slate-400 font-medium">Showing top leaders and bottom performers</p>
                </div>
                <div className="flex items-center space-x-3">
                    {hasActiveFilters && onResetFilters && (
                        <button 
                            onClick={onResetFilters}
                            className="text-[10px] font-black text-rose-500 uppercase tracking-widest hover:text-rose-700 transition-colors flex items-center bg-rose-50 px-2 py-1 rounded border border-rose-100"
                        >
                            <XMarkIcon className="h-3 w-3 mr-1" />
                            Clear Filters
                        </button>
                    )}
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-50 px-2 py-1 rounded">
                        Total: {vendors.length} Vendors
                    </span>
                </div>
            </div>
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-100">
                    <thead className="bg-[#fcfdfe]">
                        <tr>
                            <TableHeader onSort={onSort} sortBy={sortBy} label="Rank" sortKey="rank" />
                            {/* <TableHeader onSort={onSort} sortBy={sortBy} label="ID" sortKey="id" /> */}
                            <TableHeader onSort={onSort} sortBy={sortBy} label="Vendor" sortKey="name" className="w-1/4"/>
                            <TableHeader onSort={onSort} sortBy={sortBy} label="Revenue" sortKey="revenue" />
                            <TableHeader onSort={onSort} sortBy={sortBy} label="Bookings" sortKey="bookings" />
                            <TableHeader onSort={onSort} sortBy={sortBy} label="Customers" sortKey="customersAttracted" />
                            <TableHeader onSort={onSort} sortBy={sortBy} label="Rating" sortKey="avgRating" />
                            <TableHeader onSort={onSort} sortBy={sortBy} label="Cancels" sortKey="cancellations" />
                            {/* <TableHeader onSort={onSort} sortBy={sortBy} label="Disputes" sortKey="disputes" /> */}
                            <TableHeader onSort={onSort} sortBy={sortBy} label="Credibility" sortKey="credibilityScore" />
                            <TableHeader onSort={onSort} sortBy={sortBy} label="Status" sortKey="status" />
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-slate-50">
                        {vendors.length > 0 ? (
                            <>
                                {/* TOP 5 SECTION */}
                                <tr className="bg-indigo-50/20">
                                    <td colSpan={11} className="px-4 py-2 text-[10px] font-black text-indigo-500 uppercase tracking-widest">
                                        Top Performers
                                    </td>
                                </tr>
                                {top5.map(vendor => (
                                    <VendorRow key={vendor.id} vendor={vendor} onVendorClick={onVendorClick} />
                                ))}

                                {/* THE SEPARATOR BRIDGE */}
                                {!showAll && hiddenCount > 0 && (
                                    <tr>
                                        <td colSpan={11} className="relative py-8 bg-slate-50/50 border-y border-slate-200">
                                            <div className="absolute inset-0 flex items-center justify-center">
                                                <div className="w-full h-px bg-slate-200"></div>
                                                <button
                                                    onClick={onShowAllClick}
                                                    className="absolute bg-white px-6 py-2.5 rounded-full border border-indigo-200 text-indigo-600 font-black uppercase tracking-widest text-[11px] shadow-sm hover:shadow-md hover:bg-indigo-50 transition-all flex items-center group"
                                                >
                                                    <ChevronDownIcon className="h-3 w-3 mr-2 group-hover:translate-y-0.5 transition-transform" />
                                                    Show full list of vendors ({hiddenCount} more)
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                )}

                                {/* BOTTOM 5 SECTION */}
                                {!showAll && (
                                    <tr className="bg-rose-50/20">
                                        <td colSpan={11} className="px-4 py-2 text-[10px] font-black text-rose-500 uppercase tracking-widest">
                                            Underperformers / Bottom List
                                        </td>
                                    </tr>
                                )}
                                {bottom5.map(vendor => (
                                   <VendorRow key={vendor.id} vendor={vendor} onVendorClick={onVendorClick} isBottomSegment={!showAll} />
                                ))}
                            </>
                        ) : (
                            <tr>
                                <td colSpan={11} className="py-24 text-center">
                                    <div className="flex flex-col items-center justify-center space-y-4">
                                        <div className="p-4 bg-slate-50 rounded-full">
                                            <XMarkIcon className="h-10 w-10 text-slate-300" />
                                        </div>
                                        <div className="max-w-xs mx-auto">
                                            <h3 className="text-lg font-bold text-slate-900">No vendors match your search</h3>
                                            <p className="text-sm text-slate-500 mt-1">Try adjusting your filters or search terms to find what you're looking for.</p>
                                        </div>
                                        {onResetFilters && (
                                            <button 
                                                onClick={onResetFilters}
                                                className="bg-indigo-600 text-white px-6 py-2 rounded-xl font-black uppercase tracking-widest text-xs shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-95"
                                            >
                                                Clear All Filters
                                            </button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};
