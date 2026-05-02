import { useState, useEffect } from 'react';
import { X, Save } from 'lucide-react';
import { templateApi } from '../../../../lib/pushApi';

const CHANNELS = ['PUSH', 'SMS', 'MAIL'];

const EVENT_TYPES = [
    'BOOKING_INITIATED', 'BOOKING_CONFIRMED', 'BOOKING_FAILED', 'BOOKING_PENDING',
    'REMINDER_7D', 'REMINDER_2D', 'REMINDER_1D', 'REMINDER_3H', 'REMINDER_2H',
    'PICKUP_REMINDER', 'BOOKING_CANCELLED', 'REFUND_INITIATED', 'REFUND_COMPLETED',
    'DATE_CHANGED', 'PICKUP_CHANGED', 'GUIDE_ASSIGNED',
    'SUPPORT_TICKET_CREATED', 'SUPPORT_TICKET_UPDATED', 'SUPPORT_TICKET_RESOLVED',
    'TREK_COMPLETED', 'FEEDBACK_REQUEST', 'FEEDBACK_FOLLOWUP', 'FEEDBACK_REMINDER',
    'PROFILE_INCOMPLETE', 'WEATHER_ALERT', 'EMERGENCY_ALERT', 'MEDICAL_FORM_PENDING',
    'PAYMENT_DUE', 'ID_PROOF_REMINDER', 'ITINERARY_SHARED', 'PHOTOS_AVAILABLE',
    'GROUP_CHAT_CREATED', 'NEW_CHAT_MESSAGE', 'PACKING_CHECKLIST', 'INSURANCE_REMINDER',
    'LOYALTY_POINTS', 'LOYALTY_EXPIRY', 'SAFETY_CHECKIN',
    // Vendor-specific
    'NEW_BOOKING_VENDOR', 'BULK_BOOKING_ALERT', 'TREK_APPROVAL', 'TREK_REJECTION',
    'TREK_SUSPENDED', 'TREK_UPDATED_ADMIN', 'SETTLEMENT_INITIATED', 'SETTLEMENT_COMPLETED',
    'COMMISSION_DEDUCTED', 'PENALTY_DEDUCTED', 'TREK_CANCELLED_ADMIN', 'DATE_CHANGE_APPROVED',
    'LOW_SLOT_ALERT', 'FULLY_BOOKED', 'SLOT_REOPENED', 'ACCOUNT_APPROVED', 'ACCOUNT_SUSPENDED',
    'KYC_APPROVED', 'KYC_REJECTED', 'DOCUMENT_EXPIRY', 'LOW_RATING_ALERT',
    'CANCELLATION_WARNING', 'EQUIPMENT_MISSING', 'DELAY_REPORT', 'PERFORMANCE_REPORT',
    'POLICY_VIOLATION', 'PAYMENT_HOLD', 'DISPUTE_RAISED', 'TIER_UPGRADE',
    'INACTIVITY_ALERT', 'FEATURE_ANNOUNCEMENT', 'TREK_START_ALERT',
];

const PushTemplateEditor = ({ template, onClose, onSaved }) => {
    const isEdit = !!template;
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState({
        name: '',
        target: 'USER',
        event_type: 'BOOKING_CONFIRMED',
        channels: ['PUSH'],
        message_title: '',
        body: '',
        from_email: '',
        sms_sender_id: '',
        deep_link: '',
        is_active: true,
        schedule_type: 'IMMEDIATE',
        relative_time: '',
    });

    useEffect(() => {
        if (template) {
            setForm({
                name: template.name || '',
                target: template.target || 'USER',
                event_type: template.event_type || 'BOOKING_CONFIRMED',
                channels: template.channels || ['PUSH'],
                message_title: template.message_title || '',
                body: template.body || '',
                from_email: template.from_email || '',
                sms_sender_id: template.sms_sender_id || '',
                deep_link: template.deep_link || '',
                is_active: template.is_active !== undefined ? template.is_active : true,
                schedule_type: template.schedule_type || 'IMMEDIATE',
                relative_time: template.relative_time || '',
            });
        }
    }, [template]);

    const set = (field, value) => setForm(f => ({ ...f, [field]: value }));

    const toggleChannel = (ch) => {
        setForm(f => ({
            ...f,
            channels: f.channels.includes(ch) ? f.channels.filter(c => c !== ch) : [...f.channels, ch],
        }));
    };

    const handleSave = async () => {
        if (!form.name || !form.event_type || !form.body) {
            alert('Name, event type, and body are required.');
            return;
        }
        if (form.channels.length === 0) {
            alert('At least one channel must be selected.');
            return;
        }
        try {
            setSaving(true);
            if (isEdit) {
                await templateApi.update(template.id, form);
            } else {
                await templateApi.create(form);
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
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-gradient-to-r from-emerald-50 to-teal-50">
                    <h2 className="text-lg font-black text-slate-800">{isEdit ? 'Edit Template' : 'New Template'}</h2>
                    <button onClick={onClose} className="p-2 hover:bg-white rounded-lg transition-colors text-slate-500">
                        <X size={18} />
                    </button>
                </div>

                <div className="overflow-y-auto p-6 space-y-5 flex-1">
                    {/* Name */}
                    <div>
                        <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1.5">Template Name *</label>
                        <input type="text" value={form.name} onChange={(e) => set('name', e.target.value)}
                            placeholder="e.g. Booking Confirmed — Push"
                            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20" />
                    </div>

                    {/* Target + Event Type */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1.5">Target *</label>
                            <select value={form.target} onChange={(e) => set('target', e.target.value)}
                                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none bg-white">
                                <option value="USER">Users</option>
                                <option value="VENDOR">Vendors</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1.5">Event Type *</label>
                            <select value={form.event_type} onChange={(e) => set('event_type', e.target.value)}
                                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none bg-white">
                                {EVENT_TYPES.map(et => <option key={et} value={et}>{et.replace(/_/g, ' ')}</option>)}
                            </select>
                        </div>
                    </div>

                    {/* Channels */}
                    <div>
                        <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-2">Channels *</label>
                        <div className="flex gap-3">
                            {CHANNELS.map(ch => (
                                <button key={ch} type="button" onClick={() => toggleChannel(ch)}
                                    className={`flex-1 py-2 rounded-xl border-2 text-xs font-black uppercase tracking-widest transition-all ${
                                        form.channels.includes(ch) ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-slate-200 text-slate-400'
                                    }`}>
                                    {ch}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Title + Body */}
                    <div>
                        <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1.5">Message Title</label>
                        <input type="text" value={form.message_title} onChange={(e) => set('message_title', e.target.value)}
                            placeholder="e.g. Your booking is confirmed!"
                            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20" />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1.5">Body *</label>
                        <textarea value={form.body} onChange={(e) => set('body', e.target.value)} rows={3}
                            placeholder="Hi {name}, your trek is confirmed for {date}..."
                            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 resize-none" />
                        <p className="text-[10px] text-slate-400 mt-1">Use {'{name}'}, {'{date}'}, {'{trek_name}'} as placeholders.</p>
                    </div>

                    {/* Deep Link */}
                    <div>
                        <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1.5">Deep Link</label>
                        <input type="text" value={form.deep_link} onChange={(e) => set('deep_link', e.target.value)}
                            placeholder="aorbo://booking/123"
                            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20" />
                    </div>

                    {/* Schedule Type */}
                    <div>
                        <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-2">Send Timing</label>
                        <div className="flex gap-3 mb-3">
                            {['IMMEDIATE', 'RELATIVE'].map(s => (
                                <button key={s} type="button" onClick={() => set('schedule_type', s)}
                                    className={`px-5 py-2 rounded-xl border-2 text-xs font-black uppercase tracking-widest transition-all ${
                                        form.schedule_type === s ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-slate-200 text-slate-400'
                                    }`}>
                                    {s === 'IMMEDIATE' ? 'Immediate' : 'Relative Delay'}
                                </button>
                            ))}
                        </div>
                        {form.schedule_type === 'RELATIVE' && (
                            <input type="text" value={form.relative_time} onChange={(e) => set('relative_time', e.target.value)}
                                placeholder="e.g. 2h, 1d, 30m"
                                className="w-full px-4 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none" />
                        )}
                    </div>

                    {/* Active toggle */}
                    <div className="flex items-center gap-3">
                        <button type="button" onClick={() => set('is_active', !form.is_active)}
                            className={`relative w-12 h-6 rounded-full transition-colors ${form.is_active ? 'bg-emerald-500' : 'bg-slate-200'}`}>
                            <span className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${form.is_active ? 'translate-x-7' : 'translate-x-1'}`} />
                        </button>
                        <span className="text-sm font-medium text-slate-700">{form.is_active ? 'Active' : 'Inactive'}</span>
                    </div>
                </div>

                <div className="flex gap-3 p-6 border-t border-slate-200 bg-slate-50">
                    <button onClick={onClose} className="flex-1 py-2.5 border border-slate-200 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-100 transition-colors">
                        Cancel
                    </button>
                    <button onClick={handleSave} disabled={saving}
                        className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-bold hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-100 disabled:opacity-60">
                        <Save size={15} /> {saving ? 'Saving...' : (isEdit ? 'Update Template' : 'Create Template')}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default PushTemplateEditor;
