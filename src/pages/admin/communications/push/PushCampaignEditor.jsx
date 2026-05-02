import { useState, useEffect } from 'react';
import { X, Save, Send } from 'lucide-react';
import { campaignApi } from '../../../../lib/pushApi';

const CATEGORIES = [
    'OFFER', 'COUPON', 'ANNOUNCEMENT', 'UPGRADE', 'DEVOTIONAL', 'PERFORMANCE',
    'NEW_LAUNCH', 'FLASH_SALE', 'LOYALTY', 'REFERRAL', 'SAFETY', 'TIPS',
    'WEBINAR', 'POLICY', 'PAYOUT_UPDATE', 'KYC_REQUEST', 'SLOT_UPDATE', 'VENDOR_AWARD',
];

const CHANNELS = ['PUSH', 'SMS', 'MAIL'];

const PushCampaignEditor = ({ campaign, onClose, onSaved }) => {
    const isEdit = !!campaign;
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState({
        name: '',
        target: 'USER',
        category: 'ANNOUNCEMENT',
        channels: ['PUSH'],
        title: '',
        body: '',
        redirect_url: '',
        schedule_type: 'NOW',
        schedule_time: '',
        end_time: '',
        audience_filter: 'ALL',
        is_ab_test: false,
        variant_b_title: '',
        variant_b_body: '',
    });

    useEffect(() => {
        if (campaign) {
            setForm({
                name: campaign.name || '',
                target: campaign.target || 'USER',
                category: campaign.category || 'ANNOUNCEMENT',
                channels: campaign.channels || ['PUSH'],
                title: campaign.title || '',
                body: campaign.body || '',
                redirect_url: campaign.redirect_url || '',
                schedule_type: campaign.schedule_type || 'NOW',
                schedule_time: campaign.schedule_time || '',
                end_time: campaign.end_time || '',
                audience_filter: campaign.audience_filter || 'ALL',
                is_ab_test: campaign.is_ab_test || false,
                variant_b_title: campaign.variant_b_title || '',
                variant_b_body: campaign.variant_b_body || '',
            });
        }
    }, [campaign]);

    const set = (field, value) => setForm(f => ({ ...f, [field]: value }));

    const toggleChannel = (ch) => {
        setForm(f => ({
            ...f,
            channels: f.channels.includes(ch) ? f.channels.filter(c => c !== ch) : [...f.channels, ch],
        }));
    };

    const handleSave = async (andDispatch = false) => {
        if (!form.name || !form.title || !form.body) {
            alert('Name, title, and body are required.');
            return;
        }
        if (form.channels.length === 0) {
            alert('At least one channel must be selected.');
            return;
        }
        try {
            setSaving(true);
            const payload = { ...form };
            if (payload.schedule_type === 'NOW') { delete payload.schedule_time; delete payload.end_time; }

            let saved;
            if (isEdit) {
                saved = await campaignApi.update(campaign.id, payload);
            } else {
                saved = await campaignApi.create(payload);
            }

            if (andDispatch && saved?.id) {
                await campaignApi.dispatch(saved.id);
            }

            onSaved();
        } catch (err) {
            alert('Failed to save: ' + (err.response?.data?.error || err.message));
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={(e) => e.target === e.currentTarget && onClose()}>
            <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-gradient-to-r from-indigo-50 to-purple-50">
                    <h2 className="text-lg font-black text-slate-800">{isEdit ? 'Edit Campaign' : 'New Campaign'}</h2>
                    <button onClick={onClose} className="p-2 hover:bg-white rounded-lg transition-colors text-slate-500">
                        <X size={18} />
                    </button>
                </div>

                <div className="overflow-y-auto p-6 space-y-5 flex-1">
                    {/* Name */}
                    <div>
                        <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1.5">Campaign Name *</label>
                        <input
                            type="text"
                            value={form.name}
                            onChange={(e) => set('name', e.target.value)}
                            placeholder="e.g. Summer Flash Sale 2026"
                            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                        />
                    </div>

                    {/* Target + Category */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1.5">Target *</label>
                            <select value={form.target} onChange={(e) => set('target', e.target.value)}
                                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 bg-white">
                                <option value="USER">Users</option>
                                <option value="VENDOR">Vendors</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1.5">Category *</label>
                            <select value={form.category} onChange={(e) => set('category', e.target.value)}
                                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 bg-white">
                                {CATEGORIES.map(c => <option key={c} value={c}>{c.replace(/_/g, ' ')}</option>)}
                            </select>
                        </div>
                    </div>

                    {/* Channels */}
                    <div>
                        <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-2">Channels *</label>
                        <div className="flex gap-3">
                            {CHANNELS.map(ch => (
                                <button
                                    key={ch}
                                    type="button"
                                    onClick={() => toggleChannel(ch)}
                                    className={`flex-1 py-2 rounded-xl border-2 text-xs font-black uppercase tracking-widest transition-all ${
                                        form.channels.includes(ch)
                                            ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                                            : 'border-slate-200 text-slate-400 hover:border-slate-300'
                                    }`}
                                >
                                    {ch}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Message */}
                    <div>
                        <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1.5">Notification Title *</label>
                        <input
                            type="text"
                            value={form.title}
                            onChange={(e) => set('title', e.target.value)}
                            placeholder="e.g. Exclusive offer for trekkers!"
                            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1.5">Notification Body *</label>
                        <textarea
                            value={form.body}
                            onChange={(e) => set('body', e.target.value)}
                            rows={3}
                            placeholder="Write your notification message here..."
                            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 resize-none"
                        />
                    </div>

                    {/* Redirect URL */}
                    <div>
                        <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1.5">Redirect URL</label>
                        <input
                            type="text"
                            value={form.redirect_url}
                            onChange={(e) => set('redirect_url', e.target.value)}
                            placeholder="https://..."
                            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                        />
                    </div>

                    {/* Schedule */}
                    <div>
                        <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-2">Schedule</label>
                        <div className="flex gap-3 mb-3">
                            {['NOW', 'LATER'].map(s => (
                                <button key={s} type="button" onClick={() => set('schedule_type', s)}
                                    className={`px-5 py-2 rounded-xl border-2 text-xs font-black uppercase tracking-widest transition-all ${
                                        form.schedule_type === s ? 'border-indigo-500 bg-indigo-50 text-indigo-700' : 'border-slate-200 text-slate-400'
                                    }`}>
                                    {s === 'NOW' ? 'Send Now' : 'Schedule Later'}
                                </button>
                            ))}
                        </div>
                        {form.schedule_type === 'LATER' && (
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs text-slate-500 mb-1">Start Time</label>
                                    <input type="datetime-local" value={form.schedule_time} onChange={(e) => set('schedule_time', e.target.value)}
                                        className="w-full px-4 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none" />
                                </div>
                                <div>
                                    <label className="block text-xs text-slate-500 mb-1">End Time (optional)</label>
                                    <input type="datetime-local" value={form.end_time} onChange={(e) => set('end_time', e.target.value)}
                                        className="w-full px-4 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none" />
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                <div className="flex gap-3 p-6 border-t border-slate-200 bg-slate-50">
                    <button onClick={onClose} className="flex-1 py-2.5 border border-slate-200 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-100 transition-colors">
                        Cancel
                    </button>
                    <button onClick={() => handleSave(false)} disabled={saving}
                        className="flex-1 flex items-center justify-center gap-2 py-2.5 border border-indigo-200 bg-indigo-50 text-indigo-700 rounded-xl text-sm font-bold hover:bg-indigo-100 transition-colors disabled:opacity-60">
                        <Save size={15} /> {saving ? 'Saving...' : 'Save as Draft'}
                    </button>
                    <button onClick={() => handleSave(true)} disabled={saving}
                        className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-bold hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-100 disabled:opacity-60">
                        <Send size={15} /> {saving ? '...' : 'Save & Dispatch'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default PushCampaignEditor;
