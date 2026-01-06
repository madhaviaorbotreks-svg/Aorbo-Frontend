
import React, { useState, useMemo } from 'react';
import { Dispute, Vendor } from  '../../../../Type/vendorManagementTypes';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { AlertTriangleIcon, ClockIcon, ListIcon, CalendarIcon, CheckCircleIcon } from '../icons';
import { ToastType } from '../ui/Toast';

// Handle potentially undefined values for SLA calculations
const getSlaColor = (lastUpdated: string | undefined, sla: string | undefined): string => {
    if (!lastUpdated || !sla) return 'text-gray-500';
    const now = new Date();
    const updatedDate = new Date(lastUpdated);
    const slaHours = parseInt(sla, 10);
    if (isNaN(slaHours)) return 'text-gray-500';

    const deadline = new Date(updatedDate.getTime() + slaHours * 60 * 60 * 1000);
    const hoursRemaining = (deadline.getTime() - now.getTime()) / (1000 * 60 * 60);

    if (hoursRemaining < 0) return 'text-red-600 font-bold animate-pulse'; // Overdue
    if (hoursRemaining < slaHours / 4) return 'text-yellow-600 font-semibold'; // Nearing deadline
    return 'text-green-600'; // On track
}

interface DisputesSectionProps {
    vendor: Vendor;
    onUpdate: (vendor: Vendor) => void;
    showToast: (message: string, type?: ToastType) => void;
}

export const DisputesSection: React.FC<DisputesSectionProps> = ({ vendor, onUpdate, showToast }) => {
    const { disputes } = vendor;
    const [showResolved, setShowResolved] = useState(false);

    const pendingDisputes = useMemo(() => disputes.filter(d => d.status === 'Pending'), [disputes]);
    const resolvedDisputes = useMemo(() => disputes.filter(d => d.status === 'Resolved'), [disputes]);
    
    const activeDisputes = pendingDisputes.length;
    const totalDisputes = disputes.length;
    const avgDisputesPerWeek = (totalDisputes / 52).toFixed(2);
    
    const disputesToShow = showResolved ? resolvedDisputes : pendingDisputes;
    const tableTitle = showResolved ? 'Resolved Disputes' : 'Pending Disputes';

    const handleResolve = (disputeId: string) => {
        const updatedDisputes = disputes.map(d => d.id === disputeId ? { ...d, status: 'Resolved' as const } : d);
        onUpdate({ ...vendor, disputes: updatedDisputes });
        showToast(`Dispute ${disputeId} marked as resolved.`, 'success');
    };

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Active Disputes</CardTitle>
                        <AlertTriangleIcon className="h-4 w-4 text-red-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{activeDisputes}</div>
                        <p className="text-xs text-gray-500">Currently pending</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Avg SLA</CardTitle>
                        <ClockIcon className="h-4 w-4 text-gray-400" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">36 Hours</div>
                        <p className="text-xs text-gray-500">Average resolution time</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Disputes Raised</CardTitle>
                        <ListIcon className="h-4 w-4 text-gray-400" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{totalDisputes}</div>
                        <p className="text-xs text-gray-500">All time</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Avg Disputes/Week</CardTitle>
                        <CalendarIcon className="h-4 w-4 text-gray-400" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{avgDisputesPerWeek}</div>
                        <p className="text-xs text-gray-500">Based on annual data</p>
                    </CardContent>
                </Card>
            </div>
            <Card>
                <CardHeader>
                    <div className="flex justify-between items-center">
                        <CardTitle>{tableTitle}</CardTitle>
                        <button 
                          onClick={() => setShowResolved(!showResolved)}
                          className="px-3 py-1.5 text-sm font-medium rounded-full transition-colors bg-gray-100 text-gray-700 hover:bg-gray-200"
                        >
                            {showResolved ? 'Show Pending' : `Show Resolved (${resolvedDisputes.length})`}
                        </button>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    {['BOOKING ID', 'KEYWORD', 'DATE & TIME', 'LAST UPDATED', 'LAST UPDATED BY', 'SLA', 'ACTIONS'].map(header => (
                                        <th key={header} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{header}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {disputesToShow.map((dispute) => (
                                    <tr key={dispute.id}>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">{dispute.bookingId}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{dispute.keyword}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{dispute.dateTime}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{dispute.lastUpdated}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{dispute.lastUpdatedByAgent} ({dispute.lastUpdatedByAgentId})</td>
                                        <td className={`px-6 py-4 whitespace-nowrap text-sm font-bold ${dispute.status === 'Pending' ? getSlaColor(dispute.lastUpdated, dispute.sla) : 'text-gray-500'}`}>{dispute.sla}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                                            <button className="text-indigo-600 hover:text-indigo-900 font-medium">View</button>
                                            {dispute.status === 'Pending' && (
                                                <button onClick={() => handleResolve(dispute.id)} className="text-emerald-600 hover:text-emerald-900 font-medium">Mark as Solved</button>
                                            )}
                                            {dispute.status === 'Resolved' && <span className="flex items-center text-green-600"><CheckCircleIcon className="w-4 h-4 mr-1"/> Resolved</span>}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                         {disputesToShow.length === 0 && <p className="text-center py-8 text-gray-500">No {showResolved ? 'resolved' : 'pending'} disputes.</p>}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};
