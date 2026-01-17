
import React, { useState } from 'react';
import { Search, Tag, Calendar, ChevronLeft, ChevronRight, ArrowLeft, Download } from 'lucide-react';
import { Redemption } from '../../../Type/CouponTypes';

interface RedemptionHistoryViewProps {
    redemptions: Redemption[];
    onBack: () => void;
}

const RedemptionHistoryView: React.FC<RedemptionHistoryViewProps> = ({ redemptions, onBack }) => {
    const [currentPage, setCurrentPage] = useState(1);
    const [recordsPerPage] = useState(100);
    
    // Filters
    const [searchCode, setSearchCode] = useState('');
    const [searchTrekId, setSearchTrekId] = useState('');
    const [dateRange, setDateRange] = useState({from: '', to: ''});
    const [timeFilter, setTimeFilter] = useState<'ALL' | 'TODAY' | 'WEEK' | 'MONTH'>('ALL');

    // Filter Logic
    const filteredData = redemptions.filter(item => {
        if (searchCode && !item.couponCode.toLowerCase().includes(searchCode.toLowerCase())) return false;
        if (searchTrekId && !item.trekId.toLowerCase().includes(searchTrekId.toLowerCase())) return false;
        
        const itemDate = new Date(item.date);
        const today = new Date();
        
        if (timeFilter === 'TODAY') {
            if (itemDate.toDateString() !== today.toDateString()) return false;
        } else if (timeFilter === 'WEEK') {
            const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
            if (itemDate < weekAgo) return false;
        } else if (timeFilter === 'MONTH') {
            const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
            if (itemDate < monthAgo) return false;
        }

        if (dateRange.from && itemDate < new Date(dateRange.from)) return false;
        if (dateRange.to) {
            const toDate = new Date(dateRange.to);
            toDate.setHours(23,59,59);
            if (itemDate > toDate) return false;
        }

        return true;
    });

    // Pagination Logic
    const indexOfLastRecord = currentPage * recordsPerPage;
    const indexOfFirstRecord = indexOfLastRecord - recordsPerPage;
    const currentRecords = filteredData.slice(indexOfFirstRecord, indexOfLastRecord);
    const totalPages = Math.ceil(filteredData.length / recordsPerPage);

    return (
        <div className="flex flex-col h-full space-y-4 animate-fade-in">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <button 
                        onClick={onBack}
                        className="p-2 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors text-gray-600 shadow-sm"
                    >
                        <ArrowLeft size={20} />
                    </button>
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">All Redemptions History</h2>
                        <p className="text-sm text-gray-500">Master record of all coupon usages ({filteredData.length} records).</p>
                    </div>
                </div>
                <button className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-xl text-sm font-bold hover:bg-black transition-colors shadow-sm">
                    <Download size={16}/> Export CSV
                </button>
            </div>

            {/* Content Card */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 flex flex-col flex-1 overflow-hidden">
                {/* Filters */}
                <div className="p-4 border-b border-gray-100 bg-gray-50/50 grid grid-cols-1 lg:grid-cols-5 gap-4 items-end">
                    <div className="lg:col-span-1">
                        <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Timeframe</label>
                        <div className="flex bg-white border border-gray-200 rounded-lg p-1">
                            {['ALL', 'TODAY', 'WEEK', 'MONTH'].map(tf => (
                                <button 
                                    key={tf}
                                    onClick={() => setTimeFilter(tf as any)}
                                    className={`flex-1 py-1 text-xs font-bold rounded-md transition-all ${timeFilter === tf ? 'bg-gray-100 shadow-sm text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                                >
                                    {tf}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16}/>
                        <input 
                            type="text" 
                            placeholder="Coupon Code..." 
                            className="pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-sm w-full focus:ring-2 focus:ring-blue-500"
                            value={searchCode}
                            onChange={(e) => setSearchCode(e.target.value)}
                        />
                    </div>
                     <div className="relative">
                        <Tag className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16}/>
                        <input 
                            type="text" 
                            placeholder="Trek ID (e.g. TBR...)" 
                            className="pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-sm w-full focus:ring-2 focus:ring-blue-500"
                            value={searchTrekId}
                            onChange={(e) => setSearchTrekId(e.target.value)}
                        />
                    </div>
                    <div className="lg:col-span-2 flex items-center gap-2">
                         <div className="flex-1">
                             <input type="date" className="w-full border border-gray-200 rounded-xl text-sm px-3 py-2 focus:ring-2 focus:ring-blue-500" value={dateRange.from} onChange={(e) => setDateRange({...dateRange, from: e.target.value})}/>
                         </div>
                         <span className="text-gray-400">-</span>
                         <div className="flex-1">
                             <input type="date" className="w-full border border-gray-200 rounded-xl text-sm px-3 py-2 focus:ring-2 focus:ring-blue-500" value={dateRange.to} onChange={(e) => setDateRange({...dateRange, to: e.target.value})}/>
                         </div>
                    </div>
                </div>

                {/* Table */}
                <div className="flex-1 overflow-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-gray-50 sticky top-0 z-10 border-b border-gray-200">
                            <tr>
                                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">Transaction ID</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">User</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">Coupon</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">Trek Details</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase text-right">Date & Time</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase text-right">Discount</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 bg-white">
                            {currentRecords.map(rec => (
                                <tr key={rec.id} className="hover:bg-blue-50/30 transition-colors">
                                    <td className="px-6 py-4 text-xs font-mono text-gray-500">{rec.id}</td>
                                    <td className="px-6 py-4 text-sm font-bold text-gray-900">{rec.userName}</td>
                                    <td className="px-6 py-4">
                                        <span className="bg-gray-100 px-2 py-1 rounded text-xs font-mono font-bold text-gray-700">{rec.couponCode}</span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <p className="text-sm text-gray-800 font-medium">{rec.trekName}</p>
                                        <p className="text-[10px] text-gray-400 bg-gray-50 border border-gray-100 px-1.5 rounded w-fit mt-0.5">ID: {rec.trekId}</p>
                                    </td>
                                    <td className="px-6 py-4 text-right text-xs text-gray-500 font-mono">
                                        {new Date(rec.date).toLocaleDateString()} {new Date(rec.date).toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})}
                                    </td>
                                    <td className="px-6 py-4 text-right font-bold text-emerald-600">
                                        -₹{rec.discountAmount}
                                    </td>
                                </tr>
                            ))}
                            {currentRecords.length === 0 && (
                                <tr><td colSpan={6} className="text-center py-20 text-gray-400">No records found matching filters</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Footer / Pagination */}
                <div className="p-4 border-t border-gray-200 bg-white flex justify-between items-center">
                    <p className="text-xs text-gray-500">
                        Showing {indexOfFirstRecord + 1}-{Math.min(indexOfLastRecord, filteredData.length)} of {filteredData.length} records
                    </p>
                    <div className="flex gap-2">
                        <button 
                            disabled={currentPage === 1}
                            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                            className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50 transition-colors"
                        >
                            <ChevronLeft size={16}/>
                        </button>
                        {Array.from({length: Math.min(5, totalPages)}, (_, i) => {
                            // Logic to show window around current page
                            let pNum = i + 1;
                            if (totalPages > 5 && currentPage > 3) pNum = currentPage - 2 + i;
                            if (pNum > totalPages) return null;
                            
                            return (
                                <button 
                                    key={pNum}
                                    onClick={() => setCurrentPage(pNum)}
                                    className={`w-8 h-8 rounded-lg text-xs font-bold transition-colors ${currentPage === pNum ? 'bg-gray-900 text-white shadow-md' : 'border border-gray-200 hover:bg-gray-50'}`}
                                >
                                    {pNum}
                                </button>
                            );
                        })}
                        <button 
                            disabled={currentPage === totalPages || totalPages === 0}
                            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                            className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50 transition-colors"
                        >
                            <ChevronRight size={16}/>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RedemptionHistoryView;
