import { useState, useEffect, useMemo } from 'react';
import {
    Plus, Search, Edit3, Trash2, Clock, Zap, Eye, Archive, AlertCircle,
    CheckCircle2, Ban, RotateCcw, CheckSquare, Square, Users, Store, ShieldAlert, Send
} from 'lucide-react';
import { campaignApi } from '../../../../lib/pushApi';

const STATUS_STYLES = {
    DRAFT: 'bg-slate-100 text-slate-600 border-slate-200',
    SCHEDULED: 'bg-indigo-50 text-indigo-600 border-indigo-100',
    SENT: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    FAILED: 'bg-rose-50 text-rose-700 border-rose-200',
    CANCELLED: 'bg-amber-50 text-amber-600 border-amber-100',
    EXPIRED: 'bg-slate-100 text-slate-500 border-slate-200',
};

const StatusBadge = ({ status, isDeleted }) => {
    if (isDeleted) return <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium bg-rose-50 text-rose-600 border border-rose-100"><Trash2 size={12} /> Deleted</span>;
    return (
        <span className={`inline-flex items-center px-2 py-1 border rounded-md text-xs font-medium ${STATUS_STYLES[status] || ''}`}>
            {status}
        </span>
    );
};

const PushCampaigns = ({ onEdit }) => {
    const [campaigns, setCampaigns] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('USER');
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedIds, setSelectedIds] = useState(new Set());
    const [dispatching, setDispatching] = useState(null);

    const fetchCampaigns = async () => {
        try {
            setLoading(true);
            const res = await campaignApi.getAll({ limit: 200 });
            setCampaigns(res.data || []);
        } catch (err) {
            console.error('Failed to fetch campaigns:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchCampaigns(); }, []);

    const stats = useMemo(() => ({
        total: campaigns.filter(c => !c.is_deleted && c.status !== 'EXPIRED' && c.status !== 'CANCELLED' && c.status !== 'FAILED').length,
        scheduled: campaigns.filter(c => c.status === 'SCHEDULED' && !c.is_deleted).length,
        sent: campaigns.filter(c => c.status === 'SENT' && !c.is_deleted).length,
        nonDeliverable: campaigns.filter(c => ['EXPIRED', 'CANCELLED', 'FAILED'].includes(c.status)).length,
    }), [campaigns]);

    const filteredCampaigns = useMemo(() => {
        return campaigns.filter(c => {
            const matchesSearch = c.name.toLowerCase().includes(searchTerm.toLowerCase());
            if (activeTab === 'DELETED') {
                return (c.is_deleted || ['EXPIRED', 'CANCELLED', 'FAILED'].includes(c.status)) && matchesSearch;
            }
            return !c.is_deleted && !['EXPIRED', 'CANCELLED', 'FAILED'].includes(c.status) && c.target === activeTab && matchesSearch;
        });
    }, [campaigns, activeTab, searchTerm]);

    const toggleSelect = (id) => {
        const next = new Set(selectedIds);
        if (next.has(id)) next.delete(id); else next.add(id);
        setSelectedIds(next);
    };

    const toggleSelectAll = () => {
        if (selectedIds.size === filteredCampaigns.length) setSelectedIds(new Set());
        else setSelectedIds(new Set(filteredCampaigns.map(c => c.id)));
    };

    const handleDelete = async (id, name) => {
        if (!confirm(`Move "${name}" to Recycle Bin?`)) return;
        try {
            await campaignApi.delete(id);
            await fetchCampaigns();
        } catch (err) {
            alert('Failed to delete campaign.');
        }
    };

    const handleDispatch = async (id, name) => {
        if (!confirm(`Dispatch campaign "${name}" now? This will send push notifications to all eligible devices.`)) return;
        try {
            setDispatching(id);
            const result = await campaignApi.dispatch(id);
            alert(`Campaign dispatched! Reach: ${result.reach}, Sent: ${result.sent}, Failed: ${result.failed}`);
            await fetchCampaigns();
        } catch (err) {
            alert('Dispatch failed: ' + (err.response?.data?.error || err.message));
        } finally {
            setDispatching(null);
        }
    };

    if (loading) return <div className="flex items-center justify-center h-64 text-slate-400">Loading campaigns...</div>;

    return (
        <div className="space-y-6">
            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                    { label: 'Active Campaigns', value: stats.total, icon: Zap, color: 'text-indigo-600' },
                    { label: 'Pending Delivery', value: stats.scheduled, icon: Clock, color: 'text-amber-500' },
                    { label: 'Sent', value: stats.sent, icon: CheckCircle2, color: 'text-emerald-500' },
                    { label: 'Non-Deliverable', value: stats.nonDeliverable, icon: ShieldAlert, color: 'text-rose-500' },
                ].map((s, i) => (
                    <div key={i} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
                        <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{s.label}</p>
                            <p className="text-2xl font-black text-slate-800 mt-1">{s.value}</p>
                        </div>
                        <s.icon size={22} className={s.color} />
                    </div>
                ))}
            </div>

            {/* Table */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-5 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex bg-slate-100 p-1 rounded-xl w-fit">
                        {[
                            { id: 'USER', label: 'Users', Icon: Users },
                            { id: 'VENDOR', label: 'Vendors', Icon: Store },
                            { id: 'DELETED', label: 'Bin & Archive', Icon: Archive },
                        ].map(({ id, label, Icon }) => (
                            <button
                                key={id}
                                onClick={() => { setActiveTab(id); setSelectedIds(new Set()); }}
                                className={`flex items-center gap-2 px-5 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === id ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500'}`}
                            >
                                <Icon size={13} /> {label}
                            </button>
                        ))}
                    </div>
                    <div className="flex gap-3 items-center">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                            <input
                                type="text"
                                placeholder="Search campaigns..."
                                className="pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <button
                            onClick={() => onEdit(null)}
                            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-[10px] font-black uppercase tracking-widest shadow-lg shadow-indigo-100"
                        >
                            <Plus size={16} /> New Campaign
                        </button>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50 border-b border-slate-200">
                            <tr>
                                <th className="px-4 py-3 w-10">
                                    <button onClick={toggleSelectAll} className="text-slate-400 hover:text-indigo-600">
                                        {selectedIds.size === filteredCampaigns.length && filteredCampaigns.length > 0 ? <CheckSquare size={17} /> : <Square size={17} />}
                                    </button>
                                </th>
                                <th className="px-4 py-3 text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Campaign</th>
                                <th className="px-4 py-3 text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Status</th>
                                <th className="px-4 py-3 text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Category</th>
                                <th className="px-4 py-3 text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Reach</th>
                                <th className="px-4 py-3 text-[11px] font-semibold text-slate-500 uppercase tracking-wide text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filteredCampaigns.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-4 py-10 text-center">
                                        <div className="flex flex-col items-center gap-2 opacity-30">
                                            <Archive size={40} />
                                            <p className="text-sm font-medium italic">No records in this segment.</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : filteredCampaigns.map((cmp) => (
                                <tr key={cmp.id} className={`transition-colors group ${selectedIds.has(cmp.id) ? 'bg-indigo-50/30' : 'hover:bg-slate-50/50'}`}>
                                    <td className="px-4 py-3 align-top">
                                        <button onClick={() => toggleSelect(cmp.id)} className={`${selectedIds.has(cmp.id) ? 'text-indigo-600' : 'text-slate-200'} hover:text-indigo-600`}>
                                            {selectedIds.has(cmp.id) ? <CheckSquare size={17} /> : <Square size={17} />}
                                        </button>
                                    </td>
                                    <td className="px-4 py-3 align-top">
                                        <p className="text-sm font-semibold text-slate-800 line-clamp-1">{cmp.name}</p>
                                        <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{cmp.title}</p>
                                        <p className="text-[10px] font-mono text-slate-400 mt-0.5">#{cmp.id}</p>
                                    </td>
                                    <td className="px-4 py-3 align-top">
                                        <StatusBadge status={cmp.status} isDeleted={cmp.is_deleted} />
                                    </td>
                                    <td className="px-4 py-3 align-top">
                                        <span className="inline-flex items-center px-2 py-1 bg-slate-100 text-slate-600 rounded-md text-xs font-medium">
                                            {cmp.category}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 align-top text-sm text-slate-700">
                                        {cmp.reach_count?.toLocaleString() ?? '—'}
                                    </td>
                                    <td className="px-4 py-3 text-right align-top">
                                        <div className="flex items-center justify-end gap-1">
                                            {activeTab !== 'DELETED' && (
                                                <>
                                                    {['DRAFT', 'SCHEDULED'].includes(cmp.status) && !cmp.is_deleted && (
                                                        <button
                                                            onClick={() => handleDispatch(cmp.id, cmp.name)}
                                                            disabled={dispatching === cmp.id}
                                                            className="p-1.5 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-md transition-colors"
                                                            title="Dispatch Now"
                                                        >
                                                            {dispatching === cmp.id ? <Clock size={14} className="animate-spin" /> : <Send size={14} />}
                                                        </button>
                                                    )}
                                                    <button
                                                        onClick={() => onEdit(cmp)}
                                                        className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors"
                                                        title="Edit"
                                                    >
                                                        <Edit3 size={14} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(cmp.id, cmp.name)}
                                                        className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors"
                                                        title="Delete"
                                                    >
                                                        <Trash2 size={14} />
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <div className="p-3 bg-slate-50 border-t border-slate-100 flex items-center gap-2">
                    <AlertCircle size={13} className="text-slate-400" />
                    <p className="text-[10px] text-slate-500">Campaigns in the Bin & Archive tab are soft-deleted and do not dispatch.</p>
                </div>
            </div>
        </div>
    );
};

export default PushCampaigns;
