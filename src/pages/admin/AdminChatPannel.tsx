import React, { useState, useEffect } from 'react';
import { liveService } from '../../lib/liveService';
import { imagePath } from '../../lib/mappers/operatorMapper';
interface ChatTicketData {
  id: number;
  ticket_id: string;
  status: string;
  priority: string;
  created_at: string;
  updated_at: string;
  assigned_agent_id: string;
  assigned_agent_name: string;
  issue_title: string;
  issue_type: string;
  issue_category: string;
  disputed_amount: string;
  sla: string | null;
  duration_sec: number;
  vendor_name: string;
  vendor_phone: string;
  vendor_email: string;
  vendor_id?: string;
  user_id?: string;
}

interface AdminChatPannelProps {
  data: ChatTicketData | null;   // null = modal is closed
  onClose: () => void;
}

const AdminChatPannel: React.FC<AdminChatPannelProps> = ({ data, onClose }) => {
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({ currentPage: 1, totalPages: 1 });

  useEffect(() => {
    if (!data) return;
    fetchMessages(data.vendor_id || data.user_id, data.assigned_agent_id, 1);
  }, [data?.ticket_id]);

  const fetchMessages = async (vendorId: string, agentId: string, page: number) => {
    setLoading(true);
    try {
      const response = await liveService.getMessageList(vendorId, agentId, page);
      if (response.success) {
        setMessages(response.data);
        setPagination({
          currentPage: response.currentPage ?? 1,
          totalPages: response.totalPages ?? 1,
        });
      }
    } catch (error) {
      console.error('Error fetching messages:', error);
    } finally {
      setLoading(false);
    }
  };

  // Don't render anything if no ticket selected
  if (!data) return null;

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });

  const statusColor: Record<string, string> = {
    open:        'bg-yellow-100 text-yellow-700',
    closed:      'bg-green-100 text-green-700',
    in_progress: 'bg-blue-100 text-blue-700',
  };

  const priorityColor: Record<string, string> = {
    high:   'bg-red-100 text-red-700',
    medium: 'bg-orange-100 text-orange-700',
    low:    'bg-gray-100 text-gray-600',
  };

  return (
    <>
      <div
        className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
        onClick={onClose}
      >
        <div
          className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="bg-gradient-to-r from-slate-800 to-blue-700 px-6 py-5 text-white flex-shrink-0">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs uppercase tracking-widest text-blue-200 mb-1">Chat Conversation</p>
                <h2 className="text-lg font-bold leading-tight">{data.ticket_id}</h2>
                <p className="text-sm text-blue-100 mt-1">
                  🏢 {data.vendor_name} &nbsp;↔&nbsp; 🎧 {data.assigned_agent_name}
                </p>
              </div>
              <button
                onClick={onClose}
                className="ml-4 text-white/70 hover:text-white text-2xl leading-none transition-colors"
              >
                ×
              </button>
            </div>

            <div className="flex flex-wrap gap-2 mt-4">
              <span className="bg-white/15 text-white text-xs font-medium px-3 py-1 rounded-full">
                {data.issue_category}
              </span>
              <span className={`text-xs font-semibold px-3 py-1 rounded-full ${statusColor[data.status] ?? 'bg-gray-100 text-gray-600'}`}>
                {data.status.toUpperCase()}
              </span>
              <span className={`text-xs font-semibold px-3 py-1 rounded-full ${priorityColor[data.priority] ?? 'bg-gray-100 text-gray-600'}`}>
                {data.priority.toUpperCase()} PRIORITY
              </span>
              <span className="bg-green-100 text-green-700 text-xs font-semibold px-3 py-1 rounded-full">
                ₹{Number(data.disputed_amount).toLocaleString()}
              </span>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto px-6 py-5 bg-slate-50 flex flex-col gap-4">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-16 text-slate-400">
                <div className="w-10 h-10 border-4 border-slate-200 border-t-blue-500 rounded-full animate-spin mb-3" />
                Loading messages…
              </div>
            ) : messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-slate-400">
                <svg className="w-14 h-14 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
                No messages in this conversation
              </div>
            ) : (
              messages.map((message) => {
                const isVendor = String(message.sender_id) === String(data.vendor_id || data.user_id);
                return (
                  <div key={message.id} className={`flex ${isVendor ? 'justify-start' : 'justify-end'}`}>
                    <div className={`max-w-[72%] rounded-2xl px-4 py-3 shadow-sm ${
                      isVendor
                        ? 'bg-white text-slate-800 rounded-tl-sm'
                        : 'bg-blue-600 text-white rounded-tr-sm'
                    }`}>
                      <div className="flex items-center gap-2 mb-1.5">
                        <span className="text-xs font-semibold">
                          {isVendor ? `🏢 ${data.vendor_name}` : `🎧 ${data.assigned_agent_name}`}
                        </span>
                        <span className={`text-xs ${isVendor ? 'text-slate-400' : 'text-blue-200'}`}>
                          {formatDate(message.createdAt)}
                        </span>
                      </div>
                      <p className="text-sm leading-relaxed break-words">{message.message}</p>
                      {message.attachment_url && (
                        <img
                          src={imagePath(message.attachment_url)}
                          alt="Attachment"
                          className="mt-2 max-w-full h-auto rounded-lg border border-white/20"
                          style={{ maxHeight: 240 }}
                        />
                      )}
                      {message.file_url && (
                        <div className="mt-2">
                          {/\.(jpg|jpeg|png|gif|webp)$/i.test(message.file_url) ? (
                            <img
                              src={imagePath(message.file_url)}
                              alt="File"
                              className="max-w-full h-auto rounded-lg border border-white/20"
                              style={{ maxHeight: 240 }}
                            />
                          ) : (
                            <a
                              href={imagePath(message.file_url)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={`text-xs underline ${isVendor ? 'text-blue-600' : 'text-blue-200'}`}
                            >
                              📄 View File
                            </a>
                          )}
                        </div>
                      )}

                      <div className={`mt-1.5 text-right text-xs ${isVendor ? 'text-slate-400' : 'text-blue-200'}`}>
                        {message.is_read
                          ? `✓✓ Read${message.read_at ? ' ' + formatDate(message.read_at) : ''}`
                          : '✓ Sent'}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {pagination.totalPages > 1 && (
            <div className="flex-shrink-0 flex items-center justify-center gap-3 px-6 py-4 border-t border-slate-100 bg-white">
              <button
                onClick={() => fetchMessages(data.vendor_id || data?.user_id, data.assigned_agent_id, pagination.currentPage - 1)}
                disabled={pagination.currentPage === 1}
                className="px-4 py-2 bg-blue-500 text-white text-sm rounded-lg disabled:bg-slate-200 disabled:text-slate-400 hover:bg-blue-600 transition-colors"
              >
                Previous
              </button>
              <span className="text-sm text-slate-600">
                Page {pagination.currentPage} of {pagination.totalPages}
              </span>
              <button
                onClick={() => fetchMessages(data.vendor_id || data.user_id, data.assigned_agent_id, pagination.currentPage + 1)}
                disabled={pagination.currentPage === pagination.totalPages}
                className="px-4 py-2 bg-blue-500 text-white text-sm rounded-lg disabled:bg-slate-200 disabled:text-slate-400 hover:bg-blue-600 transition-colors"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default AdminChatPannel;