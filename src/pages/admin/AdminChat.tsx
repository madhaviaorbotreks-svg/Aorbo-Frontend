import React, { useState, useEffect } from 'react';
import { liveService } from '../../lib/liveService';
import { imagePath } from "../../lib/mappers/operatorMapper";

const AdminChat = () => {
  // State management
  const [vendors, setVendors] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [messages, setMessages] = useState([]);
  const [selectedVendor, setSelectedVendor] = useState(null);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [loading, setLoading] = useState(false);
  const [currentView, setCurrentView] = useState('vendors'); // vendors, tickets, chat
  const [pagination, setPagination] = useState({
    vendors: { currentPage: 1, totalPages: 1 },
    tickets: { currentPage: 1, totalPages: 1 },
    messages: { currentPage: 1, totalPages: 1 }
  });

  // Fetch vendor list
  const fetchVendors = async (page = 1) => {
    setLoading(true);
    try {
      const response = await liveService.getVendorManagementList({
        page: page,
        limit: 10
      });
      if (response.status) {
        setVendors(response.data);
        setPagination(prev => ({
          ...prev,
          vendors: {
            currentPage: response.pagination.currentPage,
            totalPages: response.pagination.totalPages
          }
        }));
      }
    } catch (error) {
      console.error('Error fetching vendors:', error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch tickets by vendor ID
  const fetchTickets = async (vendorId, page = 1) => {
    setLoading(true);
    try {
      const response = await liveService.getTickets(vendorId, {
        limit: 10,
        page: page
      });
      if (response.success) {
        setTickets(response.data || []);
        setPagination(prev => ({
          ...prev,
          tickets: {
            currentPage: response.meta?.page || 1,
            totalPages: response.meta?.totalPages || 1
          }
        }));
      }
    } catch (error) {
      console.error('Error fetching tickets:', error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch chat messages
  const fetchMessages = async (vendorId, agentId, page = 1) => {
    setLoading(true);
    try {
      const response = await liveService.getMessageList(vendorId, agentId);
      if (response.success) {
        setMessages(response.data);
        setPagination(prev => ({
          ...prev,
          messages: {
            currentPage: response.currentPage,
            totalPages: response.totalPages
          }
        }));
      }
    } catch (error) {
      console.error('Error fetching messages:', error);
    } finally {
      setLoading(false);
    }
  };

  // Initial load
  useEffect(() => {
    fetchVendors();
  }, []);

  // Handle vendor selection
  const handleVendorSelect = (vendor) => {
    setSelectedVendor(vendor);
    setSelectedTicket(null);
    setMessages([]);
    setCurrentView('tickets');
    fetchTickets(vendor.user_id);
  };

  // Handle ticket selection
  const handleTicketSelect = (ticket) => {
    setSelectedTicket(ticket);
    setCurrentView('chat');
    // Use selectedVendor.user_id (vendor's actual user ID) and ticket.assigned_agent.id
    fetchMessages(ticket?.vendor?.id, ticket.assigned_agent.id);
  };

  // Handle back navigation
  const handleBack = () => {
    if (currentView === 'chat') {
      setCurrentView('tickets');
      setSelectedTicket(null);
      setMessages([]);
    } else if (currentView === 'tickets') {
      setCurrentView('vendors');
      setSelectedVendor(null);
      setTickets([]);
    }
  };

  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Render vendor list view
  const renderVendorList = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Vendor List</h2>
        <span className="text-sm text-gray-500">
          Page {pagination.vendors.currentPage} of {pagination.vendors.totalPages}
        </span>
      </div>

      <div className="grid gap-4">
        {vendors.map((vendor) => (
          <div
            key={vendor.id}
            onClick={() => handleVendorSelect(vendor)}
            className="bg-white border border-gray-200 rounded-lg p-5 hover:shadow-lg transition-shadow cursor-pointer hover:border-blue-400"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-800 mb-2">
                  {vendor.business_name}
                </h3>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-gray-500">Operator:</span>
                    <span className="ml-2 text-gray-700">
                      {vendor.OperatorDetails?.operatorName}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500">Email:</span>
                    <span className="ml-2 text-gray-700">
                      {vendor.OperatorDetails?.operatorEmail}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500">Phone:</span>
                    <span className="ml-2 text-gray-700">
                      {vendor.OperatorDetails?.operatorMobile}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500">Business Type:</span>
                    <span className="ml-2 text-gray-700">{vendor.business_type}</span>
                  </div>
                </div>
              </div>
              <div className="ml-4">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-medium ${
                    vendor.status === 'active'
                      ? 'bg-green-100 text-green-700'
                      : 'bg-gray-100 text-gray-700'
                  }`}
                >
                  {vendor.status}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      <div className="flex justify-center gap-2 mt-6">
        <button
          onClick={() => fetchVendors(pagination.vendors.currentPage - 1)}
          disabled={pagination.vendors.currentPage === 1}
          className="px-4 py-2 bg-blue-500 text-white rounded-lg disabled:bg-gray-300 disabled:cursor-not-allowed hover:bg-blue-600"
        >
          Previous
        </button>
        <button
          onClick={() => fetchVendors(pagination.vendors.currentPage + 1)}
          disabled={pagination.vendors.currentPage === pagination.vendors.totalPages}
          className="px-4 py-2 bg-blue-500 text-white rounded-lg disabled:bg-gray-300 disabled:cursor-not-allowed hover:bg-blue-600"
        >
          Next
        </button>
      </div>
    </div>
  );

  // Render ticket list view
  const renderTicketList = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <button
            onClick={handleBack}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Tickets</h2>
            <p className="text-sm text-gray-500">
              Vendor: {selectedVendor?.business_name}
            </p>
          </div>
        </div>
        <span className="text-sm text-gray-500">
          Page {pagination.tickets.currentPage} of {pagination.tickets.totalPages}
        </span>
      </div>

      {tickets.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-lg p-10 text-center">
          <svg className="w-16 h-16 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
          </svg>
          <p className="text-gray-500 text-lg">No tickets found for this vendor</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {tickets.map((ticket) => (
            <div
              key={ticket.id}
              onClick={() => handleTicketSelect(ticket)}
              className="bg-white border border-gray-200 rounded-lg p-5 hover:shadow-lg transition-shadow cursor-pointer hover:border-blue-400"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800">
                    {ticket.ticket_id}
                  </h3>
                  <p className="text-sm text-gray-500">{ticket.issue_category}</p>
                </div>
                <div className="flex gap-2">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${
                      ticket.status === 'open'
                        ? 'bg-yellow-100 text-yellow-700'
                        : ticket.status === 'closed'
                        ? 'bg-green-100 text-green-700'
                        : 'bg-blue-100 text-blue-700'
                    }`}
                  >
                    {ticket.status}
                  </span>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${
                      ticket.priority === 'high'
                        ? 'bg-red-100 text-red-700'
                        : ticket.priority === 'medium'
                        ? 'bg-orange-100 text-orange-700'
                        : 'bg-gray-100 text-gray-700'
                    }`}
                  >
                    {ticket.priority}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">Agent:</span>
                  <span className="ml-2 text-gray-700 font-medium">
                    {ticket.assigned_agent?.name || 'N/A'}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500">Vendor :</span>
                  <span className="ml-2 text-gray-700">{ticket.vendor?.name || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-gray-500">Amount:</span>
                  <span className="ml-2 text-gray-700">₹{ticket.disputed_amount || '0'}</span>
                </div>
              </div>

              <div className="mt-3 text-xs text-gray-500">
                Created: {formatDate(ticket.created_at)}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {tickets.length > 0 && pagination.tickets.totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-6">
          <button
            onClick={() =>
              fetchTickets(selectedVendor.user_id, pagination.tickets.currentPage - 1)
            }
            disabled={pagination.tickets.currentPage === 1}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg disabled:bg-gray-300 disabled:cursor-not-allowed hover:bg-blue-600"
          >
            Previous
          </button>
          <button
            onClick={() =>
              fetchTickets(selectedVendor.user_id, pagination.tickets.currentPage + 1)
            }
            disabled={pagination.tickets.currentPage === pagination.tickets.totalPages}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg disabled:bg-gray-300 disabled:cursor-not-allowed hover:bg-blue-600"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );

  // Render chat view
  const renderChat = () => {
    // Get vendor user_id from selectedVendor (the one we clicked on)
    const vendorUserId = selectedVendor?.user_id;
    const agentId = selectedTicket?.assigned_agent?.id;

    return (
      <div className="space-y-4">
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={handleBack}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-gray-800">Chat Messages</h2>
            <p className="text-sm text-gray-500">
              Ticket: {selectedTicket?.ticket_id} | Vendor: {selectedVendor?.business_name} ↔ Agent:{' '}
              {selectedTicket?.assigned_agent?.name}
            </p>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-6 max-h-[600px] overflow-y-auto">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10">
              <svg className="w-16 h-16 text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              <p className="text-gray-500 text-lg">No messages found</p>
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map((message) => {
                // Check if sender is vendor by comparing sender_id with vendor's user_id
                const isVendor = message.sender_id === vendorUserId;
                return (
                  <div
                    key={message.id}
                    className={`flex ${isVendor ? 'justify-start' : 'justify-end'}`}
                  >
                    <div
                      className={`max-w-[70%] ${
                        isVendor
                          ? 'bg-gray-100 text-gray-800'
                          : 'bg-blue-500 text-white'
                      } rounded-lg p-4 shadow-sm`}
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-xs font-semibold">
                          {isVendor ? `Vendor (${selectedVendor?.business_name})` : `Agent (${selectedTicket?.assigned_agent?.name})`}
                        </span>
                        <span className={`text-xs ${isVendor ? 'text-gray-500' : 'text-blue-100'}`}>
                          {formatDate(message.createdAt)}
                        </span>
                      </div>
                      <p className="text-sm break-words">{message.message}</p>
                      {message.attachment_url && (
                        <div className="mt-2">
                          <img
                            src={imagePath(message.attachment_url)}
                            alt="Attachment"
                            className="max-w-full h-auto rounded border border-gray-300"
                            style={{ maxHeight: '300px' }}
                          />
                        </div>
                      )}
                      {message.file_url && (
                        <div className="mt-2">
                          {message.file_url.match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
                            <img
                              src={imagePath(message.file_url)}
                              alt="File"
                              className="max-w-full h-auto rounded border border-gray-300"
                              style={{ maxHeight: '300px' }}
                            />
                          ) : (
                            <a
                              href={imagePath(message.file_url)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={`text-xs underline ${isVendor ? 'text-blue-600' : 'text-blue-100'}`}
                            >
                              📄 View File
                            </a>
                          )}
                        </div>
                      )}
                      {!message.is_read && (
                        <div className={`mt-2 text-xs ${isVendor ? 'text-gray-500' : 'text-blue-100'}`}>
                          ✓ Sent
                        </div>
                      )}
                      {message.is_read && (
                        <div className={`mt-2 text-xs ${isVendor ? 'text-gray-500' : 'text-blue-100'}`}>
                          ✓✓ Read {message.read_at ? `at ${formatDate(message.read_at)}` : ''}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Pagination */}
        {pagination.messages.totalPages > 1 && (
          <div className="flex justify-center gap-2 mt-6">
            <button
              onClick={() =>
                fetchMessages(
                  vendorUserId,
                  agentId,
                  pagination.messages.currentPage - 1
                )
              }
              disabled={pagination.messages.currentPage === 1}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg disabled:bg-gray-300 disabled:cursor-not-allowed hover:bg-blue-600"
            >
              Previous
            </button>
            <span className="px-4 py-2 text-gray-700">
              Page {pagination.messages.currentPage} of {pagination.messages.totalPages}
            </span>
            <button
              onClick={() =>
                fetchMessages(
                  vendorUserId,
                  agentId,
                  pagination.messages.currentPage + 1
                )
              }
              disabled={pagination.messages.currentPage === pagination.messages.totalPages}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg disabled:bg-gray-300 disabled:cursor-not-allowed hover:bg-blue-600"
            >
              Next
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Admin Chat Monitor</h1>
          <p className="text-gray-600 mt-2">
            Monitor conversations between vendors and support agents
          </p>
        </div>

        {/* Loading Spinner */}
        {loading && (
          <div className="flex justify-center items-center py-10">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
          </div>
        )}

        {/* Content */}
        {!loading && (
          <div>
            {currentView === 'vendors' && renderVendorList()}
            {currentView === 'tickets' && renderTicketList()}
            {currentView === 'chat' && renderChat()}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminChat;