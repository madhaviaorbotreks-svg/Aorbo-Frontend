
import React, { useState, useMemo } from 'react';
import { Dispute, SupportTicket, Vendor } from  '../../../../Type/vendorManagementTypes';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { EyeIcon } from '../icons';

interface SupportAndDisputesSectionProps {
    vendor: Vendor;
    onSwitchSection?: (section: string) => void;
}

export const SupportAndDisputesSection: React.FC<SupportAndDisputesSectionProps> = ({ vendor, onSwitchSection }) => {
    const [view, setView] = useState<'disputes' | 'support'>('disputes');

    const stats = useMemo(() => {
        const activeDisputes = vendor?.disputes?.filter(d => d.status !== 'Resolved')?.length;
        const openSupport = vendor?.supportTickets?.filter(t => t.status !== 'Resolved')?.length;
        const resolvedTotal = vendor?.supportTickets?.filter(t => t.status === 'Resolved')?.length + vendor?.disputes?.filter(d => d.status === 'Resolved')?.length;
        return {
            activeDisputes,
            openSupport,
            resolvedTotal
        };
    }, [vendor.disputes, vendor.supportTickets]);

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Resolved': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
            case 'Escalated': return 'bg-rose-100 text-rose-800 border-rose-200';
            case 'In Progress': return 'bg-amber-100 text-amber-800 border-amber-200';
            default: return 'bg-slate-100 text-slate-800 border-slate-200';
        }
    };

    return (
        <div className="space-y-6">
            {/* Real-time Summary Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card className="bg-white"><CardContent className="p-4"><p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Active User Disputes</p><p className="text-2xl font-black text-rose-600">{stats.activeDisputes}</p></CardContent></Card>
                <Card className="bg-white"><CardContent className="p-4"><p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Open Support Tickets</p><p className="text-2xl font-black text-amber-500">{stats.openSupport}</p></CardContent></Card>
                <Card className="bg-white"><CardContent className="p-4"><p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Avg Response Time</p><p className="text-2xl font-black text-slate-800">4.2h</p></CardContent></Card>
                <Card className="bg-white"><CardContent className="p-4"><p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Lifetime Resolutions</p><p className="text-2xl font-black text-emerald-600">{stats.resolvedTotal}</p></CardContent></Card>
            </div>

            {/* Navigation Tabs */}
            <div className="flex space-x-1 bg-slate-100 p-1 rounded-xl w-fit border border-slate-200">
                <button 
                    onClick={() => setView('disputes')} 
                    className={`px-6 py-2.5 font-bold text-xs rounded-lg transition-all ${view === 'disputes' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                >
                    USER DISPUTES ON VENDOR
                </button>
                <button 
                    onClick={() => setView('support')} 
                    className={`px-6 py-2.5 font-bold text-xs rounded-lg transition-all ${view === 'support' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                >
                    VENDOR PORTAL SUPPORT
                </button>
            </div>

            <Card className="overflow-hidden">
                <CardHeader className="bg-slate-50/50 border-b border-slate-100">
                    <CardTitle className="text-sm font-black uppercase tracking-wider text-slate-800">
                        {view === 'disputes' ? 'Complaints raised by users on bookings' : 'Tickets raised by vendor for platform assistance'}
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-200">
                            <thead className="bg-slate-50/30">
                                {view === 'disputes' ? (
                                    <tr>
                                        <th className="px-6 py-3 text-left text-[10px] font-bold text-slate-400 uppercase tracking-widest">Ticket ID</th>
                                        <th className="px-6 py-3 text-left text-[10px] font-bold text-slate-400 uppercase tracking-widest">Booking ID</th>
                                        <th className="px-6 py-3 text-left text-[10px] font-bold text-slate-400 uppercase tracking-widest">TBR ID</th>
                                        <th className="px-6 py-3 text-left text-[10px] font-bold text-slate-400 uppercase tracking-widest">User Name</th>
                                        <th className="px-6 py-3 text-left text-[10px] font-bold text-slate-400 uppercase tracking-widest">Category</th>
                                        <th className="px-6 py-3 text-left text-[10px] font-bold text-slate-400 uppercase tracking-widest">Status</th>
                                        <th className="px-6 py-3 text-right text-[10px] font-bold text-slate-400 uppercase tracking-widest">Action</th>
                                    </tr>
                                ) : (
                                    <tr>
                                        <th className="px-6 py-3 text-left text-[10px] font-bold text-slate-400 uppercase tracking-widest">Support Ticket</th>
                                        <th className="px-6 py-3 text-left text-[10px] font-bold text-slate-400 uppercase tracking-widest">Category</th>
                                        <th className="px-6 py-3 text-left text-[10px] font-bold text-slate-400 uppercase tracking-widest">Last Agent</th>
                                        <th className="px-6 py-3 text-left text-[10px] font-bold text-slate-400 uppercase tracking-widest">Status</th>
                                        <th className="px-6 py-3 text-right text-[10px] font-bold text-slate-400 uppercase tracking-widest">Action</th>
                                    </tr>
                                )}
                            </thead>
                            <tbody className="bg-white divide-y divide-slate-100">
                                {view === 'disputes' ? vendor?.disputes?.map(d => (
                                    <tr key={d.id} className="hover:bg-slate-50/50 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-xs font-mono font-black text-indigo-600">{d.supportTicketId}</div>
                                            <div className="text-[10px] text-slate-400 font-medium mt-1">{d.supportTicketDateTime}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-xs font-bold text-slate-800">{typeof d.bookingId === 'object' ? (d.bookingId as any)?.id || (d.bookingId as any)?.booking_id || 'N/A' : d.bookingId}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-xs font-black text-slate-700 font-mono">{d.tbrId}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-xs font-bold text-slate-800">{d.userName}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-600 font-medium">{d.category}</td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <Badge className={getStatusColor(d.status || 'Pending')}>{d.status || 'Pending'}</Badge>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <button 
                                                onClick={() => console.log('Viewing Dispute', d.id)}
                                                className="p-1.5 text-slate-300 hover:text-indigo-600 transition-colors rounded hover:bg-indigo-50"
                                            >
                                                <EyeIcon className="h-4 w-4" />
                                            </button>
                                        </td>
                                    </tr>
                                )) : vendor?.supportTickets?.map(t => (
                                    <tr key={t.id} className="hover:bg-slate-50/50 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-xs font-mono font-black text-indigo-600">{t.id}</div>
                                            <div className="text-[10px] text-slate-400 font-medium mt-1">{t.dateTime}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-600 font-black">{t.category}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-xs font-bold text-slate-700">{t.agentName}</td>
                                        <td className="px-6 py-4">
                                            <Badge className={`${getStatusColor(t.status)}`}>{t.status}</Badge>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <button 
                                                onClick={() => console.log('Viewing Support Ticket', t.id)}
                                                className="p-1.5 text-slate-300 hover:text-indigo-600 transition-colors rounded hover:bg-indigo-50"
                                            >
                                                <EyeIcon className="h-4 w-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {(view === 'disputes' ? vendor?.disputes : vendor?.supportTickets)?.length === 0 && (
                            <div className="py-20 text-center text-slate-300 font-bold uppercase tracking-widest text-xs">
                                No records found in this category
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};
