import React, { useState, useEffect } from 'react';
import { apiOmniFAQ } from '../../lib/omniFAQService';

const TicketReportsTable = ({ id,name,email, page = 1, limit = 20 }) => {
    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [meta, setMeta] = useState({});
    const [currentPage, setCurrentPage] = useState(page);
    const [ticketsPerPage, setTicketsPerPage] = useState(limit);

    const ticketList = async (ticketId = id || '', pageNum = currentPage, pageLimit = ticketsPerPage) => {
        try {
            setLoading(true);
            setError(null);
            const response = await apiOmniFAQ.tickteList(ticketId, pageNum, pageLimit);

            if (response.success) {
                setTickets(response.data);
                setMeta(response.meta);
                setCurrentPage(pageNum);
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
                            {/* <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Booking ID</th> */}
                            {/* <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Status</th> */}
                            {/* <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Priority</th> */}
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Category</th>
                            {/* <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Amount</th> */}
                            {/* <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">SLA</th> */}
                            {/* <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Vendor</th> */}

                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {tickets.map((ticket) => (
                            <tr key={ticket.id} className="hover:bg-gray-50 transition-colors">
                                
                                {/* <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                    <span className="text-sm font-medium text-blue-600 hover:text-blue-500 cursor-pointer">{ticket.ticket_id || `#${ticket.id}`}</span>
                                    {formatDate(ticket.created_at)}
                                </td>  */}
                                
                                {/* <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                    {ticket.created_at}
                                </td> */}
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    <span className="text-sm font-medium text-blue-600 hover:text-blue-500 cursor-pointer">
                                        {ticket.ticket_id || `#${ticket.id}`}<br/>
                                    </span>
                                    <b>Start date : </b>{formatDate(ticket.created_at)}<br/>
                                    <b>End date : </b>{formatDate(ticket.created_at)}
                                </td>
                                {/* <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={`inline-flex px-2.5 py-1 text-xs font-semibold rounded-full border ${getStatusColor(ticket.status)}`}>
                                        {ticket.status.toUpperCase()}
                                    </span>
                                </td> */}
                                {/* <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={`inline-flex px-2.5 py-1 text-xs font-semibold rounded-full border ${getPriorityColor(ticket.priority)}`}>
                                        {ticket.priority.toUpperCase()}
                                    </span>
                                </td> */}
                                <td className="px-6 py-4 text-sm text-gray-700 max-w-32 truncate" title={ticket.issue_type}>
                                    {ticket.issue_type=="technical_issue" ? "Technical Issue" : "Account Issue"}
                                </td>
                               
                                {/* <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                                    ₹{parseFloat(ticket.disputed_amount).toLocaleString('en-IN')}
                                </td> */}
                                {/* <td className="px-6 py-4 text-sm text-gray-500">{ticket.sla}</td> */}
                               
                                {/* <td className="px-6 py-4 text-sm">
                                    <div className="font-medium text-gray-900">{name}</div>
                                    <div className="text-xs text-gray-500 truncate">{email}</div>
                                </td> */}

                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {tickets.length > 0 && (
                <div className="mt-8 p-6 bg-gradient-to-r from-gray-50 to-indigo-50 rounded-2xl border border-gray-200">
                    <div className="flex flex-col lg:flex-row gap-6 items-center justify-between">

                        <div className="flex flex-wrap items-center gap-4 text-sm">
                            <span>Showing {tickets.length} of {meta.total || 0} tickets</span>
                            <span>Page {currentPage} of {meta.totalPages || 1}</span>

                            <div className="flex items-center gap-2">
                                <label className="text-xs text-gray-600">Show:</label>
                                <select
                                    value={ticketsPerPage}
                                    onChange={(e) => {
                                        setTicketsPerPage(Number(e.target.value));
                                        ticketList(id, 1, Number(e.target.value));
                                    }}
                                    className="px-2 py-1 text-sm border rounded-md focus:ring-2 focus:ring-blue-500"
                                >
                                    <option value={10}>10</option>
                                    <option value={20}>20</option>
                                    <option value={50}>50</option>
                                    <option value={100}>100</option>
                                </select>
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => {
                                    if (currentPage > 1) {
                                        ticketList(id, currentPage - 1, ticketsPerPage);
                                    }
                                }}
                                disabled={currentPage === 1 || loading}
                                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                            >
                                Previous
                            </button>

                            <div className="flex items-center gap-1">
                                {meta.totalPages > 1 ? (
                                    Array.from({ length: 5 }, (_, i) => {
                                        const startPage = Math.max(1, Math.min(currentPage - 2, meta.totalPages - 4));
                                        const pageNum = startPage + i;
                                        if (pageNum <= meta.totalPages) {
                                            return (
                                                <button
                                                    key={pageNum}
                                                    onClick={() => ticketList(id, pageNum, ticketsPerPage)}
                                                    className={`px-3 py-2 text-sm font-medium rounded-lg transition-all ${currentPage === pageNum
                                                        ? 'bg-blue-600 text-white shadow-md'
                                                        : 'text-gray-700 bg-white border border-gray-300 hover:bg-gray-50'
                                                        }`}
                                                >
                                                    {pageNum}
                                                </button>
                                            );
                                        }
                                        return null;
                                    })
                                ) : (
                                    <button
                                        disabled
                                        className="px-3 py-2 text-sm font-medium text-gray-400 bg-gray-100 rounded-lg cursor-not-allowed"
                                    >
                                        {currentPage}
                                    </button>
                                )}
                            </div>

                            <button
                                onClick={() => {
                                    if (currentPage < (meta.totalPages || 1)) {
                                        ticketList(id, currentPage + 1, ticketsPerPage);
                                    }
                                }}
                                disabled={currentPage >= (meta.totalPages || 1) || loading}
                                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                            >
                                Next
                            </button>

                            <div className="flex items-center gap-2 ml-4">
                                <span className="text-xs text-gray-600">Go to:</span>
                                <input
                                    type="number"
                                    min={1}
                                    max={meta.totalPages || 1}
                                    value={currentPage}
                                    onChange={(e) => {
                                        const page = Math.max(1, Math.min(Number(e.target.value), meta.totalPages || 1));
                                        setCurrentPage(page);
                                        ticketList(id, page, ticketsPerPage);
                                    }}
                                    className="w-16 px-2 py-1 text-sm border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
};

export default TicketReportsTable;
