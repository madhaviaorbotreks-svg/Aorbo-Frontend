
import React from 'react';
import { SupportTicket, Vendor } from  '../../../../Type/vendorManagementTypes';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { LifeBuoyIcon, ClockIcon } from '../icons';
import { ToastType } from '../ui/Toast';

const getTicketAge = (dateTime: string): string => {
    const ticketDate = new Date(dateTime);
    const now = new Date();
    const diffMs = now.getTime() - ticketDate.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHours / 24);

    if (diffDays > 0) return `${diffDays} day(s)`;
    return `${diffHours} hour(s)`;
};

interface SupportTicketSectionProps {
    vendor: Vendor;
    onUpdate: (vendor: Vendor) => void;
    showToast: (message: string, type?: ToastType) => void;
}

export const SupportTicketSection: React.FC<SupportTicketSectionProps> = ({ vendor, onUpdate, showToast }) => {
    const { supportTickets: tickets } = vendor;

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Resolved': return 'bg-emerald-100 text-emerald-800';
            case 'Escalated': return 'bg-rose-100 text-rose-800';
            case 'In Progress': return 'bg-amber-100 text-amber-800';
            default: return 'bg-slate-100 text-slate-800';
        }
    };

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center">
                        <LifeBuoyIcon className="h-5 w-5 mr-2 text-indigo-600" />
                        Platform Support Tickets
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-200">
                            <thead className="bg-slate-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Ticket ID</th>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Category</th>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Age</th>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Last Comment</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-slate-100">
                                {tickets.map((ticket) => (
                                    <tr key={ticket.id} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-mono font-medium text-indigo-600">{ticket.id}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-800">{ticket.category}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                                            <div className="flex items-center">
                                                <ClockIcon className="h-4 w-4 mr-1 text-slate-400" />
                                                {getTicketAge(ticket.dateTime)}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <Badge className={getStatusColor(ticket.status)}>{ticket.status}</Badge>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-slate-500 max-w-xs truncate">{ticket.lastComment}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {tickets.length === 0 && (
                            <div className="text-center py-10 text-slate-400 font-medium">No support tickets found.</div>
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};