import { useState, useEffect, useMemo } from 'react';
import { Plus, Search, Edit3, Trash2, Users, Store, CheckCircle2, XCircle, Filter } from 'lucide-react';
import { templateApi } from '../../../../lib/pushApi';

const PushTemplates = ({ onEdit }) => {
    const [templates, setTemplates] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [targetFilter, setTargetFilter] = useState('ALL');
    const [activeFilter, setActiveFilter] = useState('ALL');

    const fetchTemplates = async () => {
        try {
            setLoading(true);
            const res = await templateApi.getAll({ limit: 200 });
            setTemplates(res.data || []);
        } catch (err) {
            console.error('Failed to fetch templates:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchTemplates(); }, []);

    const filtered = useMemo(() => {
        return templates.filter(t => {
            const matchSearch = t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (t.event_type || '').toLowerCase().includes(searchTerm.toLowerCase());
            const matchTarget = targetFilter === 'ALL' || t.target === targetFilter;
            const matchActive = activeFilter === 'ALL' ||
                (activeFilter === 'ACTIVE' && t.is_active) ||
                (activeFilter === 'INACTIVE' && !t.is_active);
            return matchSearch && matchTarget && matchActive;
        });
    }, [templates, searchTerm, targetFilter, activeFilter]);

    const handleToggleActive = async (tmpl) => {
        try {
            await templateApi.update(tmpl.id, { is_active: !tmpl.is_active });
            await fetchTemplates();
        } catch {
            alert('Failed to update template.');
        }
    };

    const handleDelete = async (id, name) => {
        if (!confirm(`Delete template "${name}"?`)) return;
        try {
            await templateApi.delete(id);
            await fetchTemplates();
        } catch {
            alert('Failed to delete template.');
        }
    };

    if (loading) return <div className="flex items-center justify-center h-64 text-slate-400">Loading templates...</div>;

    return (
        <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-5 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex gap-3 items-center flex-wrap">
                        <div className="flex bg-slate-100 p-1 rounded-xl">
                            {['ALL', 'USER', 'VENDOR'].map(f => (
                                <button
                                    key={f}
                                    onClick={() => setTargetFilter(f)}
                                    className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${targetFilter === f ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500'}`}
                                >
                                    {f}
                                </button>
                            ))}
                        </div>
                        <div className="flex bg-slate-100 p-1 rounded-xl">
                            {['ALL', 'ACTIVE', 'INACTIVE'].map(f => (
                                <button
                                    key={f}
                                    onClick={() => setActiveFilter(f)}
                                    className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${activeFilter === f ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500'}`}
                                >
                                    {f}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="flex gap-3 items-center">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                            <input
                                type="text"
                                placeholder="Search templates..."
                                className="pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <button
                            onClick={() => onEdit(null)}
                            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-[10px] font-black uppercase tracking-widest shadow-lg shadow-indigo-100"
                        >
                            <Plus size={16} /> New Template
                        </button>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50 border-b border-slate-200">
                            <tr>
                                <th className="px-4 py-3 text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Template</th>
                                <th className="px-4 py-3 text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Target</th>
                                <th className="px-4 py-3 text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Event Type</th>
                                <th className="px-4 py-3 text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Channels</th>
                                <th className="px-4 py-3 text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Status</th>
                                <th className="px-4 py-3 text-[11px] font-semibold text-slate-500 uppercase tracking-wide text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filtered.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-4 py-10 text-center text-sm text-slate-400">No templates match the current filters.</td>
                                </tr>
                            ) : filtered.map((tmpl) => (
                                <tr key={tmpl.id} className="hover:bg-slate-50/50 transition-colors">
                                    <td className="px-4 py-3 align-top">
                                        <p className="text-sm font-semibold text-slate-800">{tmpl.name}</p>
                                        {tmpl.message_title && <p className="text-xs text-slate-500 mt-0.5">{tmpl.message_title}</p>}
                                        <p className="text-[10px] font-mono text-slate-400 mt-0.5">#{tmpl.id}</p>
                                    </td>
                                    <td className="px-4 py-3 align-top">
                                        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium ${tmpl.target === 'USER' ? 'bg-blue-50 text-blue-700' : 'bg-purple-50 text-purple-700'}`}>
                                            {tmpl.target === 'USER' ? <Users size={11} /> : <Store size={11} />}
                                            {tmpl.target}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 align-top">
                                        <span className="text-xs text-slate-600 font-mono bg-slate-100 px-2 py-1 rounded">
                                            {tmpl.event_type}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 align-top">
                                        <div className="flex gap-1 flex-wrap">
                                            {(tmpl.channels || []).map(ch => (
                                                <span key={ch} className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                                                    ch === 'PUSH' ? 'bg-blue-50 text-blue-600' :
                                                    ch === 'SMS' ? 'bg-emerald-50 text-emerald-600' :
                                                    'bg-amber-50 text-amber-600'
                                                }`}>{ch}</span>
                                            ))}
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 align-top">
                                        <button
                                            onClick={() => handleToggleActive(tmpl)}
                                            className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium transition-colors ${tmpl.is_active ? 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
                                        >
                                            {tmpl.is_active ? <CheckCircle2 size={12} /> : <XCircle size={12} />}
                                            {tmpl.is_active ? 'Active' : 'Inactive'}
                                        </button>
                                    </td>
                                    <td className="px-4 py-3 text-right align-top">
                                        <div className="flex items-center justify-end gap-1">
                                            <button
                                                onClick={() => onEdit(tmpl)}
                                                className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors"
                                                title="Edit"
                                            >
                                                <Edit3 size={14} />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(tmpl.id, tmpl.name)}
                                                className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors"
                                                title="Delete"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default PushTemplates;
