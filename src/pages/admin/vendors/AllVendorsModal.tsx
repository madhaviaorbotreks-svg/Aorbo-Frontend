
import type React from 'react';

import type { Vendor } from '../../../Type/performanceTypes';
import { ArrowUpIcon, ArrowDownIcon, SolidStarIcon, XMarkIcon, SearchIcon, CrownIcon, TrophyIcon, FilterIcon } from './icons/Icons';

interface AllVendorsModalProps {
    isOpen: boolean;
    onClose: () => void;
    vendors: Vendor[];
    onVendorClick: (vendor: Vendor) => void;
    sortBy: { key: string, order: 'asc' | 'desc' };
    onSort: (key: string) => void;
    searchTerm: string;
    onSearchChange: (val: string) => void;
    hasActiveFilters?: boolean;
    onOpenFilters?: () => void;
    onResetFilters?: () => void;
}

const rankEmoji = (rank: number) => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return rank;
};

const getSortIcon = (key: string, sortBy: AllVendorsModalProps['sortBy']) => {
    if (sortBy.key !== key) return null;
    return sortBy.order === 'asc' ? <ArrowUpIcon className="h-3 w-3 inline-block ml-1" /> : <ArrowDownIcon className="h-3 w-3 inline-block ml-1" />;
};

const getStatusClasses = (status: Vendor['status']) => {
    switch (status) {
        case 'Active': return 'bg-emerald-100 text-emerald-800 border border-emerald-200';
        case 'On Hold': return 'bg-amber-100 text-amber-800 border border-amber-200';
        case 'Suspended': return 'bg-orange-100 text-orange-800 border border-orange-200';
        case 'Banned': return 'bg-rose-100 text-rose-800 border border-rose-200';
        default: return 'bg-slate-100 text-slate-800';
    }
};

const getRiskScoreClasses = (score: number = 0) => {
    if (score > 3) return 'text-rose-600';
    if (score > 1.5) return 'text-amber-600';
    return 'text-emerald-600';
};

const TableHeader: React.FC<{ onSort: (key: string) => void; sortBy: AllVendorsModalProps['sortBy']; label: string; sortKey: string; className?: string }> = ({ onSort, sortBy, label, sortKey, className = '' }) => (
    <th className={`sticky top-0 bg-indigo-50 z-10 px-4 py-4 text-left text-[10px] font-black text-indigo-900 uppercase tracking-widest cursor-pointer hover:bg-indigo-100 transition-colors shadow-sm ${className}`} onClick={() => onSort(sortKey)}>
        {label} {getSortIcon(sortKey, sortBy)}
    </th>
);

const VendorRow: React.FC<{ vendor: Vendor; onVendorClick: (vendor: Vendor) => void }> = ({ vendor, onVendorClick }) => {
    const scoreColor = vendor.credibilityScore > 4 ? 'text-emerald-600' : vendor.credibilityScore > 3 ? 'text-amber-600' : 'text-rose-600';
    const riskColor = getRiskScoreClasses(vendor.riskScore);

    const renderTierBadge = () => {
        if (vendor.vendorType === 'Platinum') {
            return (
                <span className="ml-2 bg-gradient-to-r from-slate-700 to-indigo-900 text-white text-[9px] font-black px-1.5 py-0.5 rounded-md flex items-center uppercase tracking-tighter shadow-sm">
                    <CrownIcon className="h-2.5 w-2.5 mr-1" />
                    Platinum
                </span>
            );
        }
        if (vendor.vendorType === 'Gold') {
            return (
                <span className="ml-2 bg-gradient-to-r from-amber-500 to-yellow-600 text-white text-[9px] font-black px-1.5 py-0.5 rounded-md flex items-center uppercase tracking-tighter shadow-sm">
                    <TrophyIcon className="h-2.5 w-2.5 mr-1" />
                    Gold
                </span>
            );
        }
        return null;
    };

    return (
        <tr key={vendor.id} onClick={() => onVendorClick(vendor)} className="hover:bg-indigo-50/30 cursor-pointer transition-colors duration-200 border-b border-slate-50 last:border-none">
            {/* <td className="px-4 py-4 whitespace-nowrap text-sm font-medium">{rankEmoji(vendor.rank)}</td> */}
            <td className="px-4 py-4 whitespace-nowrap text-sm font-mono text-slate-500">{vendor.id}</td>
            <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-slate-900">
                <div className="flex items-center">
                    {/* <img className="h-9 w-9 rounded-full mr-3 ring-2 ring-white shadow-sm" src={vendor.logo} alt={vendor.name} /> */}
                    <div className="flex flex-col">
                        <div className="flex items-center">
                            <span className="font-bold text-slate-800">{vendor?.user?.name}</span>
                            {renderTierBadge()}
                        </div>
                        <span className="text-[10px] text-slate-400 font-medium">{vendor?.user?.email}</span>
                    </div>
                </div>
            </td>
            <td className="px-4 py-4 whitespace-nowrap text-sm font-bold text-slate-700">₹{Number(vendor?.total_revenue || 0).toLocaleString('en-IN')}</td>
            <td className="px-4 py-4 whitespace-nowrap text-sm font-bold text-slate-600">{vendor?.total_bookings || 0}</td>
            <td className="px-4 py-4 whitespace-nowrap text-sm font-bold text-slate-600">{vendor?.total_customers || 0}</td>
            <td className="px-4 py-4 whitespace-nowrap text-sm">
                 <div className="flex items-center">
                    <SolidStarIcon className="h-4 w-4 text-amber-400 mr-1" />
                    <span className="font-bold text-slate-700">{vendor?.avgRating != null ? vendor.avgRating.toFixed(1) : '0.0'}</span>
                    <span className="text-slate-400 ml-1 text-xs">({vendor?.total_reviews || 0})</span>
                </div>
            </td>
            <td className={`px-4 py-4 whitespace-nowrap text-sm font-bold ${Number(vendor?.total_cancels) > 4 ? 'text-rose-500' : 'text-slate-600'}`}>{Number(vendor?.total_cancels)}</td>
            {/* <td className={`px-4 py-4 whitespace-nowrap text-sm font-bold ${vendor.disputes > 1 ? 'text-rose-500' : 'text-slate-600'}`}>{vendor.disputes}</td> */}
            <td className={`px-4 py-4 whitespace-nowrap text-sm font-black ${scoreColor}`}>{Number(vendor?.credibilityScore || 0).toFixed(1)}</td>
            {/* <td className={`px-4 py-4 whitespace-nowrap text-sm font-black ${riskColor}`}>{(vendor.riskScore || 0).toFixed(1)}</td> */}
            <td className="px-4 py-4 whitespace-nowrap text-sm">
                <span className={`px-2.5 py-1 text-[10px] font-black uppercase rounded-md ${getStatusClasses(vendor?.user?.status)}`}>
                    {vendor?.user?.status}
                </span>
            </td>
        </tr>
    );
};

export const AllVendorsModal: React.FC<AllVendorsModalProps> = ({ 
    isOpen, 
    onClose, 
    vendors, 
    onVendorClick, 
    sortBy, 
    onSort,
    searchTerm,
    onSearchChange,
    hasActiveFilters,
    onOpenFilters,
    onResetFilters
}) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-indigo-900/30 backdrop-blur-sm z-50" onClick={onClose}>
            <div className="bg-white w-full h-full flex flex-col" onClick={e => e.stopPropagation()}>
                <header className="flex items-center justify-between p-4 border-b border-indigo-100 bg-gradient-to-r from-indigo-50 to-white shrink-0 gap-4">
                    <div className="flex items-center space-x-4">
                        <h2 className="text-2xl font-black text-indigo-900 whitespace-nowrap">All Vendors ({vendors.length})</h2>
                    </div>
                    
                    <div className="flex items-center space-x-3 w-full max-w-2xl">
                        <div className="relative flex-grow">
                            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-indigo-400" />
                            <input
                                type="text"
                                placeholder="Search by name or ID..."
                                value={searchTerm}
                                onChange={(e) => onSearchChange(e.target.value)}
                                className="w-full bg-white border border-indigo-200 rounded-xl py-2.5 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 shadow-sm font-medium"
                            />
                        </div>
                        <button 
                            onClick={onOpenFilters}
                            className={`p-3 rounded-xl shadow-sm transition-all relative shrink-0 ${
                                hasActiveFilters ? 'bg-indigo-600 text-white' : 'bg-white border border-indigo-200 text-indigo-600 hover:bg-indigo-50'
                            }`}
                            title="Open Filters"
                        >
                            <FilterIcon className="h-5 w-5" />
                            {hasActiveFilters && (
                                <span className="absolute -top-1 -right-1 h-3 w-3 bg-rose-500 border-2 border-white rounded-full"></span>
                            )}
                        </button>
                        {hasActiveFilters && onResetFilters && (
                            <button 
                                onClick={onResetFilters}
                                className="p-3 bg-white border border-indigo-200 rounded-xl text-rose-500 shadow-sm hover:bg-rose-50 transition-colors flex items-center shrink-0 group"
                                title="Clear All Filters"
                            >
                                <XMarkIcon className="h-5 w-5" />
                                <span className="max-w-0 overflow-hidden group-hover:max-w-[100px] transition-all duration-300 text-[10px] font-black uppercase tracking-widest ml-0 group-hover:ml-2">Clear</span>
                            </button>
                        )}
                    </div>

                    <button 
                        onClick={onClose} 
                        className="p-2 bg-white border border-indigo-100 rounded-full text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors shadow-sm shrink-0"
                    >
                        <XMarkIcon className="h-6 w-6" />
                    </button>
                </header>
                
                <main className="overflow-y-auto flex-grow">
                    <table className="min-w-full divide-y divide-slate-100">
                        <thead className="bg-indigo-50/80">
                            <tr>
                                <TableHeader onSort={onSort} sortBy={sortBy} label="Rank" sortKey="rank" />
                                {/* <TableHeader onSort={onSort} sortBy={sortBy} label="Vendor ID" sortKey="id" /> */}
                                <TableHeader onSort={onSort} sortBy={sortBy} label="Vendor" sortKey="name" className="w-1/3" />
                                <TableHeader onSort={onSort} sortBy={sortBy} label="Revenue" sortKey="revenue" />
                                <TableHeader onSort={onSort} sortBy={sortBy} label="Bookings" sortKey="bookings" />
                                <TableHeader onSort={onSort} sortBy={sortBy} label="Customers" sortKey="customersAttracted" />
                                <TableHeader onSort={onSort} sortBy={sortBy} label="Rating" sortKey="avgRating" />
                                <TableHeader onSort={onSort} sortBy={sortBy} label="Cancels" sortKey="cancellations" />
                                {/* <TableHeader onSort={onSort} sortBy={sortBy} label="Disputes" sortKey="disputes" /> */}
                                <TableHeader onSort={onSort} sortBy={sortBy} label="Credibility" sortKey="credibilityScore" />
                                {/* <TableHeader onSort={onSort} sortBy={sortBy} label="Risk" sortKey="riskScore" /> */}
                                <TableHeader onSort={onSort} sortBy={sortBy} label="Status" sortKey="status" />
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-slate-100">
                            {vendors.length > 0 ? vendors.map(vendor => (
                                <VendorRow key={vendor.id} vendor={vendor} onVendorClick={onVendorClick} />
                            )) : (
                                <tr>
                                    <td colSpan={12} className="py-20 text-center">
                                        <div className="flex flex-col items-center justify-center space-y-4">
                                            <div className="p-4 bg-slate-50 rounded-full">
                                                <XMarkIcon className="h-10 w-10 text-slate-300" />
                                            </div>
                                            <div className="max-w-xs mx-auto">
                                                <h3 className="text-lg font-bold text-slate-900">No results found</h3>
                                                <p className="text-sm text-slate-500 mt-1">Try changing your search terms or filters.</p>
                                            </div>
                                            {onResetFilters && hasActiveFilters && (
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
                </main>
            </div>
        </div>
    );
};
