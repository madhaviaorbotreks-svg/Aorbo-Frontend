
import React, { useState, useMemo, useEffect } from 'react';
import { Notification } from  '../../../../Type/vendorManagementTypes';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { BellIcon, SearchIcon, CalendarIcon, XCircleIcon, CheckCircleIcon, ArrowRightIcon, ChevronLeftIcon, ChevronRightIcon } from '../icons';
import { apiVendorManagement } from '../../../../lib/vendorManaService';

type NotificationTypeFilter = 'All' | Notification['type'];

const formatDateTime = (iso: string) => {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return iso;
    return d.toLocaleString('en-IN', {
        day: '2-digit', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit', hour12: true
    });
};

export const NotificationSection: React.FC<{vendorId:string|number }> = ({ vendorId }) => {
    const [typeFilter, setTypeFilter] = useState<NotificationTypeFilter>('All');
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [categorySearch, setCategorySearch] = useState('');
    const [fromDate, setFromDate] = useState('');
    const [toDate, setToDate] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalItems, setTotalItems] = useState(0);
    const [loading, setLoading] = useState(false);
    const [debouncedSearch, setDebouncedSearch] = useState(categorySearch);
    const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
    const itemsPerPage = 20;

    // Debounce search term
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(categorySearch);
            setCurrentPage(1); // Reset to first page on search
        }, 400);
        return () => clearTimeout(timer);
    }, [categorySearch]);

    // Fetch notifications when filters change
    useEffect(() => {
        if (vendorId) {
            fetchNotifications();
        }
    }, [vendorId, typeFilter, debouncedSearch, fromDate, toDate, currentPage]);

    const fetchNotifications = async () => {
        setLoading(true);
        try {
            const queryParams: Record<string, any> = {
                page: currentPage,
                limit: itemsPerPage,
            };

            // Add filters only if they have values
            if (typeFilter !== 'All') {
                queryParams.type = typeFilter.toUpperCase();
            }

            if (debouncedSearch.trim()) {
                queryParams.search = debouncedSearch.trim();
            }

            if (fromDate) {
                queryParams.fromDate = fromDate;
            }

            if (toDate) {
                queryParams.toDate = toDate;
            }

            console.log('Fetching notifications with params:', queryParams);
            
            const response = await apiVendorManagement.notificationList(vendorId, queryParams);
            
            if (response?.success || response?.status) {
                setNotifications(response.data || []);
                setTotalItems(response.total || response.data?.length || 0);
                setTotalPages(response.totalPages || Math.ceil((response.total || 0) / itemsPerPage) || 1);
            }
        } catch (error) {
            console.error('Error fetching notifications:', error);
            setNotifications([]);
            setTotalPages(1);
            setTotalItems(0);
        } finally {
            setLoading(false);
        }
    };

    const handleResetFilters = () => {
        setTypeFilter('All');
        setCategorySearch('');
        setFromDate('');
        setToDate('');
        setCurrentPage(1);
    };

    const toggleRow = (id: string) => {
        const newSet = new Set(expandedRows);
        if (newSet.has(id)) newSet.delete(id);
        else newSet.add(id);
        setExpandedRows(newSet);
    };

    const handlePageChange = (newPage: number) => {
        if (newPage >= 1 && newPage <= totalPages) {
            setCurrentPage(newPage);
        }
    };

    const isFilterActive = useMemo(() => {
        return typeFilter !== 'All' || categorySearch || fromDate || toDate;
    }, [typeFilter, categorySearch, fromDate, toDate]);

    const formatDateForInput = (date: Date) => {
        return date.toISOString().split('T')[0];
    };

    const handleFromDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setFromDate(value);
        setCurrentPage(1);
    };

    const handleToDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setToDate(value);
        setCurrentPage(1);
    };

    // Set default date range (last 6 months)
    useEffect(() => {
        const today = new Date();
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
        
        setFromDate(formatDateForInput(sixMonthsAgo));
        setToDate(formatDateForInput(today));
    }, []);

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
                        <BellIcon className="h-6 w-6 text-indigo-600" />
                        Communication History
                    </h2>
                    <p className="text-xs text-slate-500 font-bold uppercase tracking-tighter">
                        {loading ? 'Loading notifications...' : `Showing ${notifications.length} of ${totalItems} notifications`}
                    </p>
                </div>
                <div className="flex gap-2">
                    {(['All', 'Push', 'SMS', 'Email'] as NotificationTypeFilter[]).map(t => (
                        <button 
                            key={t}
                            onClick={() => { setTypeFilter(t); setCurrentPage(1); }}
                            className={`px-6 py-2 rounded-xl text-xs font-black transition-all ${typeFilter === t ? 'bg-indigo-600 text-white shadow-md' : 'bg-white border border-slate-200 text-slate-400 hover:bg-slate-50'}`}
                        >
                            {t.toUpperCase()}
                        </button>
                    ))}
                </div>
            </div>

            <Card className="p-4 bg-white border border-slate-200 shadow-sm">
                <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-5 gap-4 items-end">
                    <div className="relative">
                        <label className="block text-[10px] font-black text-slate-400 uppercase mb-1 ml-1">Search Category</label>
                        <SearchIcon className="absolute left-3 bottom-3 h-4 w-4 text-slate-300" />
                        <input 
                            type="text" 
                            placeholder="e.g. Booking..." 
                            value={categorySearch} 
                            onChange={e => {setCategorySearch(e.target.value); setCurrentPage(1);}}
                            className="pl-9 pr-4 py-2 w-full border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-indigo-500" 
                        />
                    </div>
                    <div>
                        <label className="block text-[10px] font-black text-slate-400 uppercase mb-1 ml-1">From Date</label>
                        <input type="date" value={fromDate} onChange={handleFromDateChange} max={toDate || formatDateForInput(new Date())} className="px-4 py-2 w-full border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-indigo-500" />
                    </div>
                    <div>
                        <label className="block text-[10px] font-black text-slate-400 uppercase mb-1 ml-1">To Date</label>
                        <input type="date" value={toDate} onChange={handleToDateChange} min={fromDate} max={formatDateForInput(new Date())} className="px-4 py-2 w-full border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-indigo-500" />
                    </div>
                    <div className="flex items-center">
                        <span className="text-xs font-medium text-slate-500">
                            Page {currentPage} of {totalPages}
                        </span>
                    </div>
                    <div className="flex justify-end">
                        <button 
                            onClick={handleResetFilters}
                            className={`px-4 py-2 rounded-xl text-xs font-black uppercase transition-all flex items-center gap-2 ${
                                isFilterActive 
                                    ? 'bg-white border border-slate-300 text-slate-600 hover:bg-slate-50 hover:border-slate-400' 
                                    : 'bg-slate-100 border border-slate-200 text-slate-300 cursor-not-allowed'
                            }`}
                            disabled={!isFilterActive}
                        ><XCircleIcon className="h-3.5 w-3.5" />Clear Filters
                        </button>
                    </div>
                </div>
            </Card>

            <Card className="overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-100">
                        <thead className="bg-slate-50/50">
                            <tr>
                                {['Date & Time', 'Notification ID', 'Type', 'Category', 'Message', 'Status'].map(h => (
                                    <th key={h} className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-slate-50">
                            {loading ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center">
                                        <div className="flex justify-center">
                                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                                        </div>
                                        <p className="mt-2 text-xs text-slate-500 font-medium">Loading notifications...</p>
                                    </td>
                                </tr>
                            ) : notifications?.length > 0 ? (
                                notifications.map((n) => (
                                    <tr key={n.id} className="hover:bg-slate-50/30 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap text-[11px] font-medium text-slate-500">{formatDateTime(n.createdAt)}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-xs font-mono font-bold text-indigo-600">{n.id}</td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <Badge className="bg-slate-100 text-slate-700 text-[10px] uppercase font-black">{n.type}</Badge>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <Badge className="bg-indigo-50 text-indigo-700 text-[10px] font-black uppercase">{n.category}</Badge>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div 
                                                onClick={() => toggleRow(n.id)}
                                                className={`text-[11px] text-slate-600 leading-snug cursor-pointer hover:text-indigo-600 transition-colors ${expandedRows.has(n.id) ? '' : 'line-clamp-2'}`}
                                            >
                                                {n.message}
                                                {!expandedRows.has(n.id) && n.message.length > 100 && <span className="text-indigo-400 ml-1">...read more</span>}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center gap-1.5">
                                                {n.status === 'Delivered' ? <CheckCircleIcon className="h-4 w-4 text-emerald-500" /> : n.status === 'Failed' ? <XCircleIcon className="h-4 w-4 text-rose-500" /> : <ArrowRightIcon className="h-4 w-4 text-indigo-400" />}
                                                <span className={`text-[10px] font-black uppercase tracking-tight ${n.status === 'Delivered' ? 'text-emerald-600' : n.status === 'Failed' ? 'text-rose-600' : 'text-slate-500'}`}>{n.status}</span>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={6} className="px-6 py-20 text-center">
                                        <p className="text-xs font-black text-slate-300 uppercase tracking-widest">
                                            {isFilterActive ? 'No notifications match your filters' : 'No notifications found'}
                                        </p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>

            {/* Pagination */}
            {notifications.length > 0 && (
                <div className="flex flex-col sm:flex-row justify-between items-center gap-4 px-2">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                        Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, totalItems)} of {totalItems} notifications
                    </span>
                    <div className="flex items-center gap-2">
                        <button 
                            disabled={currentPage === 1 || loading} 
                            onClick={() => handlePageChange(currentPage - 1)}
                            className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-black disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-50 flex items-center gap-1"
                        >
                            <ChevronLeftIcon className="h-3 w-3" />
                            Previous
                        </button>
                        
                        <div className="flex gap-1">
                            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                let pageNum;
                                if (totalPages <= 5) {
                                    pageNum = i + 1;
                                } else if (currentPage <= 3) {
                                    pageNum = i + 1;
                                } else if (currentPage >= totalPages - 2) {
                                    pageNum = totalPages - 4 + i;
                                } else {
                                    pageNum = currentPage - 2 + i;
                                }
                                
                                return (
                                    <button
                                        key={pageNum}
                                        onClick={() => handlePageChange(pageNum)}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all ${
                                            currentPage === pageNum
                                                ? 'bg-indigo-600 text-white'
                                                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                                        }`}
                                    >
                                        {pageNum}
                                    </button>
                                );
                            })}
                        </div>
                        
                        <button 
                            disabled={currentPage === totalPages || loading || totalPages === 0} 
                            onClick={() => handlePageChange(currentPage + 1)}
                            className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-black disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-50 flex items-center gap-1"
                        >
                            Next
                            <ChevronRightIcon className="h-3 w-3" />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};