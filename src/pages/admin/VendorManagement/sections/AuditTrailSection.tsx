import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { AuditLog } from '../../../../Type/vendorManagementTypes';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { XCircleIcon, SearchIcon, CalendarIcon } from '../icons';
import { Badge } from '../ui/Badge';
import { apiVendorManagement } from '../../../../lib/vendorManaService';

const DiffModal: React.FC<{ vendorId:string, details: { field: string; oldValue: string; newValue: string; }, onClose: () => void }> = ({ vendorId, details, onClose }) => {
    return (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex justify-center items-center p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-md border border-slate-200">
                 <div className="p-4 flex justify-between items-center border-b border-slate-100">
                    <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">Change Details</h3>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors"><XCircleIcon className="h-6 w-6" /></button>
                </div>
                <div className="p-6 space-y-4">
                    <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Impacted Field</p>
                        <p className="text-sm font-bold text-slate-800">{details.field}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                         <div className="bg-rose-50 p-3 rounded-lg border border-rose-100">
                            <p className="text-[10px] font-black text-rose-400 uppercase tracking-widest mb-1">Old Value</p>
                            <p className="text-xs text-rose-700 font-medium break-all">{details.oldValue}</p>
                        </div>
                        <div className="bg-emerald-50 p-3 rounded-lg border border-emerald-100">
                            <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-1">New Value</p>
                            <p className="text-xs text-emerald-700 font-medium break-all">{details.newValue}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export const AuditTrailSection: React.FC<{ vendorId: string|number }> = ({ vendorId }) => {
    const [actionFilter, setActionFilter] = useState('all');
    const [fromDate, setFromDate] = useState('');
    const [toDate, setToDate] = useState('');
    const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);
    const [auditList, setAuditList] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    useEffect(() => {
        fetchAuditList();
    }, [vendorId, actionFilter, fromDate, toDate]);

    const fetchAuditList = useCallback(async () => {
        if (!vendorId) return;
        setLoading(true);
        try {
            const queryParams: Record<string, string> = {};
            if (actionFilter && actionFilter !== 'all') { queryParams.action = actionFilter;}
            if (fromDate) { queryParams.fromDate = fromDate;}
            if (toDate) { queryParams.toDate = toDate;}
            const response = await apiVendorManagement.auditList(vendorId, queryParams);
            if(response?.success){
                setAuditList(response?.data || []);
            }
        } catch (error) {
            console.error('Error fetching audit logs:', error);
        } finally {
            setLoading(false);
        }
    }, [vendorId, actionFilter, fromDate, toDate]);

    const handleResetFilters = () => {
        setFromDate(''); setToDate(''); setActionFilter('all');
    };

    const uniqueActions = useMemo(() => {
        const actions = auditList?.map(log => log.status).filter(Boolean) || [];
        return ['all', ...Array.from(new Set(actions))];
    }, [auditList]);

    return (
        <div className="space-y-6">
            <Card className="p-4 bg-white border border-slate-200">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
                    <div>
                        <label className="block text-[10px] font-black text-slate-400 uppercase mb-1 ml-1">From Date</label>
                        <input type="date" value={fromDate} onChange={e => setFromDate(e.target.value)} className="px-4 py-2 w-full border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-indigo-500" />
                    </div>
                    <div>
                        <label className="block text-[10px] font-black text-slate-400 uppercase mb-1 ml-1">To Date</label>
                        <input type="date" value={toDate} onChange={e => setToDate(e.target.value)} className="px-4 py-2 w-full border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-indigo-500" />
                    </div>
                    <div>
                        <label className="block text-[10px] font-black text-slate-400 uppercase mb-1 ml-1">Status Type</label>
                        <select value={actionFilter} onChange={e => setActionFilter(e.target.value)} className="px-4 py-2 w-full border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-indigo-500 bg-white">
                            {uniqueActions.map(action => (<option key={action} value={action}>{action === 'all' ? 'All Statuses' : action.toUpperCase()}</option>))}
                        </select>
                    </div>
                    <div className="flex justify-end items-center space-x-3">
                        {loading && (<div className="text-xs text-slate-400">Loading...</div>)}
                        <button onClick={handleResetFilters}
                            className="text-xs font-black text-slate-400 hover:text-indigo-600 uppercase tracking-widest transition-colors"
                        >
                            Reset Filters
                        </button>
                    </div>
                </div>
            </Card>

            <Card className="overflow-hidden">
                <CardHeader>
                    <CardTitle className="text-sm font-black uppercase tracking-wider text-slate-800">Operational Log Trail</CardTitle>
                    <p className="text-xs text-slate-400 mt-1 font-bold">Historical trace of all modifications to this vendor profile</p>
                </CardHeader>
                <CardContent className="px-0 pt-0">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-100">
                            <thead className="bg-slate-50/50">
                                <tr>
                                    {['Date', 'Time', 'Action', 'Message', 'Status'].map(h => (
                                        <th key={h} className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-slate-50">
                                {auditList?.map((log) => (
                                    <tr key={log.id} className="hover:bg-slate-50/30 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-600 font-medium">{log?.created_date}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-600 font-medium">{log?.access_time}</td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <Badge className="bg-indigo-50 text-indigo-700 text-[10px] font-black uppercase">{log.vendor_id ? `Vendor ${log.vendor_id}` : 'System'}</Badge>
                                        </td>
                                        <td className="px-6 py-4 text-xs text-slate-500 max-w-xs italic leading-snug">{log.message}</td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <Badge className={`${log.status === 'success' ? 'bg-emerald-50 text-emerald-700' : log.status === 'error' ? 'bg-rose-50 text-rose-700' :
                                                'bg-amber-50 text-amber-700'} text-[10px] font-black uppercase`}
                                            >{log.status}</Badge>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {loading ? (
                            <div className="py-20 text-center text-slate-400 font-bold text-xs">Loading audit logs...</div>
                        ) : auditList?.length === 0 ? (
                             <div className="py-20 text-center text-slate-300 font-black uppercase tracking-widest text-xs">
                                No activity logs found for current filter
                            </div>
                        ) : null}
                    </div>
                </CardContent>
            </Card>
            {/* {selectedLog && (
                <DiffModal vendorId={vendorId} details={selectedLog} onClose={() => setSelectedLog(null)} />
            )} */}
        </div>
    );
};
