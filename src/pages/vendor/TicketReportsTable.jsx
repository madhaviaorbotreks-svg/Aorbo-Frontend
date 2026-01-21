import React, { useState, useEffect } from 'react';
import { apiOmniFAQ } from '../../lib/omniFAQService';

const TicketReportsTable = ({ id }) => {
    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [meta, setMeta] = useState({});

    const ticketList = async (ticketId = id || '') => {
        try {
            setLoading(true);
            setError(null);
            const response = await apiOmniFAQ.tickteList(ticketId);
            if (response.success) {
                setTickets(response.data);
                setMeta(response.meta);
            } else {
                throw new Error(response?.message || 'Failed to fetch tickets');
            }
        } catch (err) {
            setError('Network error occurred');
            console.error('API Error:', err);
            setTickets([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (id !== undefined) {
            ticketList(id);  
        }
    }, [id]);
    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getStatusColor = (status) => {
        const colors = {
            'open': 'bg-yellow-100 text-yellow-800 border-yellow-200',
            'active': 'bg-blue-100 text-blue-800 border-blue-200',
            'resolved': 'bg-green-100 text-green-800 border-green-200'
        };
        return colors[status] || 'bg-gray-100 text-gray-800 border-gray-200';
    };

    const getPriorityColor = (priority) => {
        const colors = {
            'high': 'bg-red-100 text-red-800 border-red-200',
            'medium': 'bg-orange-100 text-orange-800 border-orange-200',
            'low': 'bg-green-100 text-green-800 border-green-200'
        };
        return colors[priority] || 'bg-gray-100 text-gray-800 border-gray-200';
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                <span className="ml-3 text-gray-600">Loading tickets...</span>
            </div>
        );
    }

    if (error && tickets.length === 0) {
        return (
            <div className="text-center py-12">
                <div className="text-red-600 mb-4">❌ {error}</div>
                <button
                    onClick={() => ticketList(id)}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                    Retry
                </button>
            </div>
        );
    }

    return (
        <div className=" max-w-7xl ">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-900">Ticket Reports</h1>
                <button
                    onClick={() => ticketList('')}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
                    disabled={loading}
                >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    Refresh
                </button>
            </div>

            <div className="overflow-x-auto bg-white rounded-xl shadow-sm border border-gray-200">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gradient-to-r from-blue-50 to-indigo-50">
                        <tr>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Ticket ID</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Status</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Priority</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Issue Type</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Category</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Amount</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">SLA</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Created</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Customer</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Booking</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {tickets.map((ticket) => (
                            <tr key={ticket.id} className="hover:bg-gray-50 transition-colors">
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                    {ticket.ticket_id || `#${ticket.id}`}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={`inline-flex px-2.5 py-1 text-xs font-semibold rounded-full border ${getStatusColor(ticket.status)}`}>
                                        {ticket.status.toUpperCase()}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={`inline-flex px-2.5 py-1 text-xs font-semibold rounded-full border ${getPriorityColor(ticket.priority)}`}>
                                        {ticket.priority.toUpperCase()}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-sm text-gray-700 max-w-32 truncate" title={ticket.issue_type}>
                                    {ticket.issue_type}
                                </td>
                                <td className="px-6 py-4 text-sm text-gray-700 max-w-32 truncate" title={ticket.issue_category}>
                                    {ticket.issue_category}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                                    ₹{parseFloat(ticket.disputed_amount).toLocaleString('en-IN')}
                                </td>
                                <td className="px-6 py-4 text-sm text-gray-500">{ticket.sla}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {formatDate(ticket.created_at)}
                                </td>
                                <td className="px-6 py-4 text-sm">
                                    <div className="font-medium text-gray-900">{ticket.customer.name}</div>
                                    <div className="text-xs text-gray-500 truncate">{ticket.customer.phone}</div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className="text-sm font-medium text-blue-600 hover:text-blue-500 cursor-pointer">
                                        #{ticket.booking_id}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {tickets.length > 0 && (
                <div className="mt-6 flex flex-col sm:flex-row justify-between items-center gap-4 text-sm text-gray-500 bg-gray-50 p-4 rounded-lg">
                    <div className="flex items-center gap-4">
                        <span>Showing {tickets.length} of {meta.total || tickets.length} tickets</span>
                        <span>Page {meta.page || 1} of {meta.totalPages || 1}</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="text-xs">Last updated: {new Date().toLocaleTimeString()}</span>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TicketReportsTable;
