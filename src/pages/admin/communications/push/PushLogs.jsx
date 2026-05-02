import { useState, useEffect, useMemo } from 'react';
import {
    Search, Download, CheckCircle2, XCircle, Clock, Eye, User, Store,
    Smartphone, MessageSquare, Mail, Zap, AlertTriangle
} from 'lucide-react';
import { logsApi } from '../../../../lib/pushApi';

const ChannelBadge = ({ type }) => {
    const icons = { PUSH: <Smartphone size={10} />, SMS: <MessageSquare size={10} />, MAIL: <Mail size={10} /> };
    const styles = {
        PUSH: 'bg-blue-50 text-blue-700 border-blue-200',
        SMS: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        MAIL: 'bg-amber-50 text-amber-700 border-amber-200',
    };
    return (
        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium border ${styles[type] || ''}`}>
            {icons[type]} {type}
        </span>
    );
};

const StatusBadge = ({ status }) => {
    switch (status) {
        case 'OPENED': return <span className="text-indigo-600 flex items-center gap-1 text-xs font-medium"><Eye size={12} /> OPENED</span>;
        case 'DELIVERED': return <span className="text-emerald-600 flex items-center gap-1 text-xs font-medium"><CheckCircle2 size={12} /> DELIVERED</span>;
        case 'SENT': return <span className="text-slate-500 flex items-center gap-1 text-xs font-medium"><Clock size={12} /> SENT</span>;
        case 'FAILED': return <span className="text-rose-600 flex items-center gap-1 text-xs font-medium"><XCircle size={12} /> FAILED</span>;
        default: return null;
    }
};

const PushLogs = () => {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [pagination, setPagination] = useState({ current_page: 1, total_pages: 1, total_items: 0 });
    const [page, setPage] = useState(1);
    const [targetFilter, setTargetFilter] = useState('ALL');
    const [channelFilter, setChannelFilter] = useState('ALL');
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [triggerFilter, setTriggerFilter] = useState('ALL');
    const [searchTerm, setSearchTerm] = useState('');

    const fetchLogs = async () => {
        try {
            setLoading(true);
            const params = { limit: 50, page };
            if (targetFilter !== 'ALL') params.target = targetFilter;
            if (channelFilter !== 'ALL') params.channel = channelFilter;
            if (statusFilter !== 'ALL') params.status = statusFilter;
            const res = await logsApi.getAll(params);
            setLogs(res.data || []);
            setPagination(res.pagination || {});
        } catch (err) {
            console.error('Failed to fetch logs:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchLogs(); }, [page, targetFilter, channelFilter, statusFilter]);

    const filteredLogs = useMemo(() => {
        return logs.filter(log => {
            const matchSearch = !searchTerm ||
                (log.entity_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                (log.template_name || log.title || '').toLowerCase().includes(searchTerm.toLowerCase());
            const matchTrigger = triggerFilter === 'ALL' ||
                (triggerFilter === 'CAMPAIGN' && log.is_campaign) ||
                (triggerFilter === 'TRANSACTIONAL' && !log.is_campaign);
            return matchSearch && matchTrigger;
        });
    }, [logs, searchTerm, triggerFilter]);

    if (loading) return <div className="flex items-center justify-center h-64 text-slate-400">Loading logs...</div>;

    return (
        <div className="space-y-5">
            {/* Filters */}
            <div className="flex flex-wrap gap-3 items-center justify-between">
                <div className="flex flex-wrap gap-2">
                    <div className="flex bg-slate-100 p-1 rounded-xl">
                        {['ALL', 'USER', 'VENDOR'].map(f => (
                            <button key={f} onClick={() => { setTargetFilter(f); setPage(1); }}
                                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wide transition-all ${targetFilter === f ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500'}`}>
                                {f === 'USER' ? <User size={11} /> : f === 'VENDOR' ? <Store size={11} /> : null} {f}
                            </button>
                        ))}
                    </div>
                    <div className="flex bg-slate-100 p-1 rounded-xl">
                        {['ALL', 'TRANSACTIONAL', 'CAMPAIGN'].map(f => (
                            <button key={f} onClick={() => setTriggerFilter(f)}
                                className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wide transition-all ${triggerFilter === f ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500'}`}>
                                {f}
                            </button>
                        ))}
                    </div>
                    <div className="flex bg-slate-100 p-1 rounded-xl">
                        {['ALL', 'SENT', 'DELIVERED', 'OPENED', 'FAILED'].map(f => (
                            <button key={f} onClick={() => { setStatusFilter(f); setPage(1); }}
                                className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wide transition-all ${statusFilter === f ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-500'}`}>
                                {f}
                            </button>
                        ))}
                    </div>
                </div>
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                    <input
                        type="text"
                        placeholder="Search by name or template..."
                        className="pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {/* Table */}
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50 border-b border-slate-200">
                            <tr>
                                <th className="px-4 py-3 text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Trigger</th>
                                <th className="px-4 py-3 text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Template / Title</th>
                                <th className="px-4 py-3 text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Recipient</th>
                                <th className="px-4 py-3 text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Channel</th>
                                <th className="px-4 py-3 text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Status</th>
                                <th className="px-4 py-3 text-[11px] font-semibold text-slate-500 uppercase tracking-wide text-right">Time</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filteredLogs.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-4 py-10 text-center text-sm text-slate-400">No log entries match the current filters.</td>
                                </tr>
                            ) : filteredLogs.map((log) => (
                                <tr key={log.id} className="hover:bg-slate-50/50 transition-colors">
                                    <td className="px-4 py-3 align-top">
                                        {log.is_campaign ? (
                                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-amber-50 text-amber-700 border border-amber-200">
                                                <Zap size={10} /> Campaign
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-indigo-50 text-indigo-700 border border-indigo-200">
                                                Auto
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-4 py-3 align-top">
                                        <p className="text-sm font-semibold text-slate-800">{log.template_name || log.title || '—'}</p>
                                        {log.campaign_id && <p className="text-[10px] text-slate-400 font-mono">Campaign #{log.campaign_id}</p>}
                                    </td>
                                    <td className="px-4 py-3 align-top">
                                        <p className="text-sm font-semibold text-slate-800">{log.entity_name || '—'}</p>
                                        {log.entity_id && <p className="text-[10px] font-mono text-slate-400">{log.entity_id}</p>}
                                    </td>
                                    <td className="px-4 py-3 align-top">
                                        <ChannelBadge type={log.channel} />
                                    </td>
                                    <td className="px-4 py-3 align-top">
                                        <StatusBadge status={log.status} />
                                        {log.failure_reason && (
                                            <div className="flex items-center gap-1 text-[9px] text-rose-600 font-medium bg-rose-50 px-1.5 py-0.5 rounded border border-rose-100 w-fit mt-1">
                                                <AlertTriangle size={9} /> {log.failure_reason}
                                            </div>
                                        )}
                                    </td>
                                    <td className="px-4 py-3 text-right align-top">
                                        <span className="text-[10px] font-mono text-slate-400">
                                            {log.sent_at ? new Date(log.sent_at).toLocaleString() : new Date(log.created_at).toLocaleString()}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {pagination.total_pages > 1 && (
                    <div className="p-4 border-t border-slate-100 flex items-center justify-between">
                        <p className="text-xs text-slate-500">
                            Page {pagination.current_page} of {pagination.total_pages} · {pagination.total_items} entries
                        </p>
                        <div className="flex gap-2">
                            <button
                                disabled={page <= 1}
                                onClick={() => setPage(p => p - 1)}
                                className="px-3 py-1.5 text-xs font-medium bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                                Previous
                            </button>
                            <button
                                disabled={page >= pagination.total_pages}
                                onClick={() => setPage(p => p + 1)}
                                className="px-3 py-1.5 text-xs font-medium bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                                Next
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default PushLogs;
