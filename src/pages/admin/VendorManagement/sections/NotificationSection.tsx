
import React, { useState, useMemo } from 'react';
import { Notification } from  '../../../../Type/vendorManagementTypes';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { BellIcon, SearchIcon, CalendarIcon, XCircleIcon, CheckCircleIcon, ArrowRightIcon } from '../icons';

type NotificationTypeFilter = 'All' | Notification['type'];

const formatDateTime = (iso: string) => {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return iso;
    return d.toLocaleString('en-IN', {
        day: '2-digit', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit', hour12: true
    });
};

export const NotificationSection: React.FC<{ notifications: Notification[] }> = ({ notifications }) => {
    const [typeFilter, setTypeFilter] = useState<NotificationTypeFilter>('All');
    const [categorySearch, setCategorySearch] = useState('');
    const [fromDate, setFromDate] = useState('');
    const [toDate, setToDate] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
    const itemsPerPage = 20;

    const toggleRow = (id: string) => {
        const newSet = new Set(expandedRows);
        if (newSet.has(id)) newSet.delete(id);
        else newSet.add(id);
        setExpandedRows(newSet);
    };

    const filteredNotifications = useMemo(() => {
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

        return notifications?.filter(n => {
            const matchesType = typeFilter === 'All' || n.type === typeFilter;
            const matchesCategory = n.category.toLowerCase().includes(categorySearch.toLowerCase());
            
            const nDate = new Date(n.timestamp).getTime();
            const start = fromDate ? new Date(fromDate).getTime() : sixMonthsAgo.getTime();
            const end = toDate ? new Date(toDate).getTime() : Infinity;
            
            return matchesType && matchesCategory && nDate >= start && nDate <= end;
        }).sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    }, [notifications, typeFilter, categorySearch, fromDate, toDate]);

    const paginatedNotifs = filteredNotifications?.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
    const totalPages = Math.ceil(filteredNotifications?.length / itemsPerPage);

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
                        <BellIcon className="h-6 w-6 text-indigo-600" />
                        Communication History
                    </h2>
                    <p className="text-xs text-slate-500 font-bold uppercase tracking-tighter">Monitoring last 6 months of push, sms, and email logs</p>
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
                <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-4 gap-4 items-end">
                    <div className="relative">
                        <label className="block text-[10px] font-black text-slate-400 uppercase mb-1 ml-1">Search Category</label>
                        <SearchIcon className="absolute left-3 bottom-3 h-4 w-4 text-slate-300" />
                        <input 
                            type="text" 
                            placeholder="e.g. Booking..." 
                            value={categorySearch} 
                            onChange={e => setCategorySearch(e.target.value)}
                            className="pl-9 pr-4 py-2 w-full border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-indigo-500" 
                        />
                    </div>
                    <div>
                        <label className="block text-[10px] font-black text-slate-400 uppercase mb-1 ml-1">From Date</label>
                        <input type="date" value={fromDate} onChange={e => setFromDate(e.target.value)} className="px-4 py-2 w-full border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-indigo-500" />
                    </div>
                    <div>
                        <label className="block text-[10px] font-black text-slate-400 uppercase mb-1 ml-1">To Date</label>
                        <input type="date" value={toDate} onChange={e => setToDate(e.target.value)} className="px-4 py-2 w-full border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-indigo-500" />
                    </div>
                    <div className="flex justify-end">
                        <button 
                            onClick={() => { setFromDate(''); setToDate(''); setCategorySearch(''); setTypeFilter('All'); }}
                            className="text-xs font-black text-slate-400 hover:text-indigo-600 uppercase transition-colors"
                        >
                            Reset Filters
                        </button>
                    </div>
                </div>
            </Card>

            <Card className="overflow-hidden">
                <table className="min-w-full divide-y divide-slate-100">
                    <thead className="bg-slate-50/50">
                        <tr>
                            {['Date & Time', 'Notification ID', 'Type', 'Category', 'Message', 'Status'].map(h => (
                                <th key={h} className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">{h}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-slate-50">
                        {paginatedNotifs?.map((n) => (
                            <tr key={n.id} className="hover:bg-slate-50/30 transition-colors">
                                <td className="px-6 py-4 whitespace-nowrap text-[11px] font-medium text-slate-500">{formatDateTime(n.timestamp)}</td>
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
                        ))}
                    </tbody>
                </table>
                {paginatedNotifs?.length === 0 && (
                    <div className="py-20 text-center text-slate-300 font-black uppercase tracking-widest text-xs">
                        No notifications found in history
                    </div>
                )}
            </Card>

            {/* Pagination */}
            <div className="flex justify-between items-center px-4">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Page {currentPage} of {totalPages || 1}</span>
                <div className="flex gap-1">
                    <button 
                        disabled={currentPage === 1} 
                        onClick={() => setCurrentPage(p => p - 1)}
                        className="px-3 py-1 bg-white border border-slate-200 rounded text-xs font-black disabled:opacity-50 hover:bg-slate-50"
                    >
                        PREV
                    </button>
                    <button 
                        disabled={currentPage === totalPages || totalPages === 0} 
                        onClick={() => setCurrentPage(p => p + 1)}
                        className="px-3 py-1 bg-white border border-slate-200 rounded text-xs font-black disabled:opacity-50 hover:bg-slate-50"
                    >
                        NEXT
                    </button>
                </div>
            </div>
        </div>
    );
};
