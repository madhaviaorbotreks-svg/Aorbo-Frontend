
import React, { useState } from 'react';
import { 
    XMarkIcon, DocumentTextIcon, CheckBadgeIcon, ShieldExclamationIcon, 
    CurrencyDollarIcon, UserGroupIcon, StarIcon, ExclamationTriangleIcon,
    WrenchScrewdriverIcon, ChartBarIcon, BeakerIcon, AdjustmentsHorizontalIcon
} from './icons/Icons';

interface ReferenceManualModalProps {
    isOpen: boolean;
    onClose: () => void;
}

type Section = 'overview' | 'credibility' | 'governance' | 'technical';

export const ReferenceManualModal: React.FC<ReferenceManualModalProps> = ({ isOpen, onClose }) => {
    const [activeSection, setActiveSection] = useState<Section>('overview');

    if (!isOpen) return null;

    const sections: { id: Section; label: string; icon: React.ElementType }[] = [
        { id: 'overview', label: 'Dashboard Pulse (KPIs)', icon: ChartBarIcon },
        { id: 'credibility', label: 'Scoring Engine v3.1', icon: BeakerIcon },
        { id: 'governance', label: 'Governance & Status', icon: ShieldExclamationIcon },
        { id: 'technical', label: 'Engineering Spec', icon: WrenchScrewdriverIcon },
    ];

    const renderContent = () => {
        switch (activeSection) {
            case 'overview':
                return (
                    <div className="space-y-8 animate-fadeIn">
                        <div className="bg-indigo-50 p-6 rounded-2xl border border-indigo-100">
                            <h3 className="text-xl font-black text-indigo-900 mb-2 uppercase tracking-tight">The 10-Indicator Pulse</h3>
                            <p className="text-sm text-indigo-700 leading-relaxed font-medium">
                                The dashboard header calculates 10 distinct Key Performance Indicators to provide an instantaneous audit of platform health.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-4">
                                <h4 className="text-xs font-black text-emerald-600 uppercase tracking-widest border-b border-emerald-100 pb-2">Volume & Growth (Emerald)</h4>
                                <ul className="space-y-3 text-sm text-slate-600">
                                    <li className="flex gap-2">
                                        <span className="font-black text-slate-800 shrink-0">1. Total Vendors:</span>
                                        Absolute count of vendors satisfying active filter criteria.
                                    </li>
                                    <li className="flex gap-2">
                                        <span className="font-black text-slate-800 shrink-0">2. Avg Credibility:</span>
                                        Mean average of the current filtered segment's Credibility Scores.
                                    </li>
                                    <li className="flex gap-2">
                                        <span className="font-black text-slate-800 shrink-0">3. Total Revenue:</span>
                                        Gross sales sum. Formatting: Values ≥ 1L are suffixed with "₹L".
                                    </li>
                                    <li className="flex gap-2">
                                        <span className="font-black text-slate-800 shrink-0">4. Total Reviews:</span>
                                        Aggregated count of the reviews array across all filtered vendors.
                                    </li>
                                    <li className="flex gap-2">
                                        <span className="font-black text-slate-800 shrink-0">5. Total Bookings:</span>
                                        Gross volume of successful booking records.
                                    </li>
                                </ul>
                            </div>
                            <div className="space-y-4">
                                <h4 className="text-xs font-black text-rose-600 uppercase tracking-widest border-b border-rose-100 pb-2">Risk & Marketing (Rose/Lavender)</h4>
                                <ul className="space-y-3 text-sm text-slate-600">
                                    <li className="flex gap-2">
                                        <span className="font-black text-slate-800 shrink-0">6. Reach:</span>
                                        Total customers attracted to the platform via these vendors.
                                    </li>
                                    <li className="flex gap-2">
                                        <span className="font-black text-slate-800 shrink-0">7. Coupons:</span>
                                        Effectiveness of marketing via unique user conversion via codes.
                                    </li>
                                    <li className="flex gap-2">
                                        <span className="font-black text-rose-600 shrink-0">8. Disputes:</span>
                                        Aggregated friction count requiring support intervention.
                                    </li>
                                    <li className="flex gap-2">
                                        <span className="font-black text-rose-600 shrink-0">9. Cancellations:</span>
                                        Total count of platform-wide booking failures.
                                    </li>
                                    <li className="flex gap-2">
                                        <span className="font-black text-rose-700 shrink-0">10. Vendor Faults:</span>
                                        Specific cancellations attributed to vendor failure (C-metric).
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>
                );
            case 'credibility':
                return (
                    <div className="space-y-8 animate-fadeIn">
                        <div className="bg-slate-900 p-8 rounded-[2.5rem] shadow-xl text-center">
                            <h4 className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.3em] mb-4">Algorithm v3.1 Logic Gate</h4>
                            <div className="text-2xl font-mono font-black text-white mb-6">
                                CS = (R × 0.60) + (D × 0.25) + (C × 0.15)
                            </div>
                            <div className="grid grid-cols-3 gap-2 text-[10px] font-black uppercase text-slate-400">
                                <div className="p-2 bg-white/5 rounded-xl border border-white/10">Rating (60%)</div>
                                <div className="p-2 bg-white/5 rounded-xl border border-white/10">Dispute (25%)</div>
                                <div className="p-2 bg-white/5 rounded-xl border border-white/10">Cancel (15%)</div>
                            </div>
                        </div>

                        <div className="space-y-6">
                            <div className="p-5 border-l-4 border-emerald-500 bg-emerald-50/30 rounded-r-xl">
                                <h5 className="font-black text-emerald-900 uppercase text-xs mb-3">Component R: Qualitative Rating (60%)</h5>
                                <p className="text-sm text-slate-600 mb-3">Converts 5-star feedback to quantitative points:</p>
                                <div className="grid grid-cols-5 gap-2 text-center font-mono text-[10px]">
                                    <div className="p-2 bg-white border border-emerald-100 rounded-lg">4.6-5.0★<br/><span className="font-black text-emerald-600 text-sm">5.0</span></div>
                                    <div className="p-2 bg-white border border-emerald-100 rounded-lg">4.1-4.5★<br/><span className="font-black text-emerald-600 text-sm">4.0</span></div>
                                    <div className="p-2 bg-white border border-emerald-100 rounded-lg">3.6-4.0★<br/><span className="font-black text-emerald-600 text-sm">3.0</span></div>
                                    <div className="p-2 bg-white border border-emerald-100 rounded-lg">3.0-3.5★<br/><span className="font-black text-emerald-600 text-sm">2.0</span></div>
                                    <div className="p-2 bg-white border border-emerald-100 rounded-lg">&lt;3.0★<br/><span className="font-black text-emerald-600 text-sm">1.0</span></div>
                                </div>
                            </div>

                            <div className="p-5 border-l-4 border-amber-500 bg-amber-50/30 rounded-r-xl">
                                <h5 className="font-black text-amber-900 uppercase text-xs mb-3">Component D: Dispute Resolution (25%)</h5>
                                <div className="space-y-3">
                                    <div className="bg-white p-3 rounded-lg border border-amber-100 text-xs font-mono text-center">
                                        D = 5.0 - (Avg Resolution Days × 0.35)
                                    </div>
                                    <div className="bg-rose-50 p-4 rounded-xl border border-rose-100">
                                        <p className="text-[10px] font-black text-rose-600 uppercase mb-1">SLA Critical Penalty</p>
                                        <p className="text-sm text-slate-700 leading-tight">
                                            If any dispute ID contains <code className="bg-rose-200 px-1 rounded">"OLD"</code> or is flagged as Overdue (&gt;30 Days), a flat <span className="font-black text-rose-600">-1.0 point</span> is deducted from the D-Score.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="p-5 border-l-4 border-rose-500 bg-rose-50/30 rounded-r-xl">
                                <h5 className="font-black text-rose-900 uppercase text-xs mb-3">Component C: Reliability Penalty (15%)</h5>
                                <div className="bg-white p-3 rounded-lg border border-rose-100 text-xs font-mono text-center mb-3">
                                    C = 5.0 - (Vendor-fault Cancellations × 0.50)
                                </div>
                                <p className="text-xs text-slate-500 italic">*Only cancellations where <code className="bg-slate-100 px-1">cancelledBy === 'Vendor'</code> are included in this metric.</p>
                            </div>
                        </div>
                    </div>
                );
            case 'governance':
                return (
                    <div className="space-y-6 animate-fadeIn">
                        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6">
                            <h3 className="text-lg font-black text-slate-900 mb-4 uppercase tracking-tight">Administrative RBAC Framework</h3>
                            <div className="space-y-4">
                                <div className="flex items-center gap-4 bg-white p-4 rounded-xl border border-slate-100">
                                    <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-black text-xs">SA</div>
                                    <div>
                                        <p className="text-xs font-black uppercase text-indigo-900">Super Admin</p>
                                        <p className="text-xs text-slate-500">Unrestricted access. Authorized for Bans and data resets.</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4 bg-white p-4 rounded-xl border border-slate-100">
                                    <div className="h-10 w-10 rounded-full bg-amber-100 flex items-center justify-center text-amber-600 font-black text-xs">AM</div>
                                    <div>
                                        <p className="text-xs font-black uppercase text-amber-900">Admin Moderator</p>
                                        <p className="text-xs text-slate-500">authorized for On-Hold and Suspended transitions. No deletion.</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="p-4 rounded-xl border border-emerald-100 bg-emerald-50">
                                <p className="text-[10px] font-black text-emerald-600 uppercase mb-1">Active State</p>
                                <p className="text-xs text-slate-600">Full platform privileges. Default standing for new verified partners.</p>
                            </div>
                            <div className="p-4 rounded-xl border border-rose-100 bg-rose-50">
                                <p className="text-[10px] font-black text-rose-600 uppercase mb-1">Banned State</p>
                                <p className="text-xs text-slate-600">Permanent exclusion. Blacklisted by tax ID and corporate domain.</p>
                            </div>
                        </div>
                    </div>
                );
            case 'technical':
                return (
                    <div className="space-y-8 animate-fadeIn">
                        <div>
                            <h3 className="text-lg font-black text-slate-900 mb-4 uppercase tracking-tight">Tier Benchmarking Logic</h3>
                            <p className="text-sm text-slate-600 mb-4">
                                Market comparison bars are calculated relative to the <span className="font-bold">Maximum Tier Value</span> for each specific metric.
                            </p>
                            <div className="bg-slate-50 p-4 rounded-xl font-mono text-[11px] text-slate-700">
                                Bar Width % = (TierValue / MaxTierValue) * 100
                            </div>
                        </div>

                        <div className="space-y-6">
                            <div className="border border-slate-200 p-6 rounded-2xl">
                                <h4 className="text-xs font-black uppercase text-slate-400 mb-4 tracking-widest">Engineering Safety Protocols</h4>
                                <ul className="space-y-4">
                                    <li className="flex gap-3">
                                        <AdjustmentsHorizontalIcon className="h-5 w-5 text-indigo-500 shrink-0" />
                                        <div>
                                            <p className="text-sm font-black text-slate-800">CSV Injection Sanitization</p>
                                            <p className="text-xs text-slate-500">Exports strip or single-quote prefix characters <code className="bg-slate-100 px-1">= + - @</code> to prevent Excel script execution.</p>
                                        </div>
                                    </li>
                                    <li className="flex gap-3">
                                        <ShieldExclamationIcon className="h-5 w-5 text-indigo-500 shrink-0" />
                                        <div>
                                            <p className="text-sm font-black text-slate-800">XSS Logo Sanitization</p>
                                            <p className="text-xs text-slate-500">Dynamic vendor logos are passed through a whitelist protocol check (HTTP/S only) before rendering.</p>
                                        </div>
                                    </li>
                                    <li className="flex gap-3">
                                        <DocumentTextIcon className="h-5 w-5 text-indigo-500 shrink-0" />
                                        <div>
                                            <p className="text-sm font-black text-slate-800">Immutable Audit Logs</p>
                                            <p className="text-xs text-slate-500">Status changes are appended to <code className="bg-slate-100 px-1">suspensionHistory</code> with a timestamp and Admin ID hash.</p>
                                        </div>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>
                );
            default:
                return null;
        }
    };

    return (
        <div className="fixed inset-0 bg-indigo-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 transition-opacity" onClick={onClose}>
            <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-5xl h-[85vh] flex overflow-hidden border border-white/20" onClick={e => e.stopPropagation()}>
                {/* Sidebar */}
                <aside className="w-72 bg-[#f8fafc] border-r border-slate-200 flex flex-col shrink-0">
                    <div className="p-8">
                        <div className="flex items-center space-x-3 text-indigo-600 mb-2">
                            <div className="p-2 bg-indigo-600 text-white rounded-xl shadow-lg shadow-indigo-100">
                                <DocumentTextIcon className="h-6 w-6" />
                            </div>
                            <h2 className="font-black text-xl leading-tight tracking-tighter">Master Spec Manual</h2>
                        </div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">V3.1 PROD-CERTIFIED</p>
                    </div>
                    
                    <nav className="flex-1 overflow-y-auto px-4 space-y-2">
                        {sections.map(section => (
                            <button
                                key={section.id}
                                onClick={() => setActiveSection(section.id)}
                                className={`w-full flex items-center space-x-4 px-5 py-4 text-xs font-black uppercase tracking-widest rounded-2xl transition-all ${
                                    activeSection === section.id
                                        ? 'bg-white text-indigo-600 shadow-xl shadow-indigo-100/50 border border-indigo-50'
                                        : 'text-slate-400 hover:bg-white hover:text-slate-600'
                                }`}
                            >
                                <section.icon className={`h-5 w-5 ${activeSection === section.id ? 'text-indigo-600' : 'text-slate-300'}`} />
                                <span>{section.label}</span>
                            </button>
                        ))}
                    </nav>

                    <div className="p-8">
                        <div className="bg-slate-900 rounded-2xl p-4 text-center">
                            <p className="text-[9px] font-black text-indigo-400 uppercase tracking-widest mb-1">System Health</p>
                            <p className="text-[11px] font-bold text-white">99.98% SLA OK</p>
                        </div>
                    </div>
                </aside>

                {/* Main Content */}
                <main className="flex-1 flex flex-col min-w-0 bg-white">
                    <header className="flex items-center justify-between p-8 border-b border-slate-50">
                        <div className="flex flex-col">
                            <h2 className="text-3xl font-black text-slate-900 tracking-tighter">
                                {sections.find(s => s.id === activeSection)?.label}
                            </h2>
                            <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Official Administrative Documentation</p>
                        </div>
                        <button onClick={onClose} className="p-3 bg-slate-50 hover:bg-rose-50 rounded-2xl text-slate-400 hover:text-rose-500 transition-all border border-slate-100">
                            <XMarkIcon className="h-6 w-6" />
                        </button>
                    </header>
                    <div className="flex-1 overflow-y-auto p-12 custom-scrollbar">
                        <div className="max-w-3xl">
                            {renderContent()}
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
};
