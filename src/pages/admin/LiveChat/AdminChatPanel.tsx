import React, { useEffect, useRef, useState } from 'react';
import { Message, SenderType, Ticket } from '../../../Type/LiveChatTypes';
import { format } from 'date-fns';
import { AlertTriangle, Loader2, RefreshCw } from 'lucide-react';
import { TIMEOUT_CHAT_DURATION_LIMIT } from './constants';
import { useAuth } from '../../../contexts/AuthContext';
import { liveService } from '../../../lib/liveService';

interface ChatPanelProps {
  ticket: Ticket;
  role: any;
}

const AdminChatPanel: React.FC<ChatPanelProps> = ({ ticket, role }) => {
  const auth: any = useAuth();
  const { user } = auth;
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [timeLeft, setTimeLeft] = useState<number>(TIMEOUT_CHAT_DURATION_LIMIT / 1000);
  const [isOvertime, setIsOvertime] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  // Fetch messages from API
  useEffect(() => {
    fetchMessages();
  }, [ticket?.id, user?.id]);

  const fetchMessages = async () => {
    try {
      if (!user?.id || !ticket?.vendorId) {
        console.warn('Cannot fetch messages: missing user ID or vendor ID');
        return;
      }
      
      setIsLoading(true);
      const response = await liveService.getMessageList(user.id, ticket.vendorId);
      
      if (!response?.success) {
        console.error('Failed to fetch messages:', response?.message);
        return;
      }

      // Process and normalize the messages
      if (response.data && Array.isArray(response.data)) {
        const normalizedMessages: Message[] = response.data.map((msg: any) => {
          // Determine sender type based on IDs
          let sender: SenderType;
          if (msg.sender_id == user.id) {
            sender = SenderType.AGENT;
          } else if (msg.sender_id == ticket.vendorId) {
            sender = SenderType.VENDOR;
          } else {
            sender = SenderType.AGENT; // Default fallback
          }

          return {
            id: `msg_db_${msg.id}`,
            text: msg.message || '',
            sender: sender,
            timestamp: new Date(msg.createdAt || Date.now()),
            sender_id: String(msg.sender_id),
            receiver_id: String(msg.receiver_id),
            sender_type: msg.sender_type || (sender === SenderType.AGENT ? role : 'vendor'),
            message_type: msg.message_type || 'text',
            chat_id: ticket.id || '',
            is_read: msg.is_read || false,
            read_at: msg.read_at ? new Date(msg.read_at) : undefined
          };
        });

        // Sort messages by timestamp (oldest to newest)
        normalizedMessages.sort((a, b) => 
          a.timestamp.getTime() - b.timestamp.getTime()
        );

        setMessages(normalizedMessages);
      } else {
        setMessages([]);
      }
    } catch (err) {
      console.error('Message fetch failed:', err);
      setMessages([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Chat Duration Timer
  useEffect(() => {
    if (!ticket.timerStartedAt) return;
    
    const interval = setInterval(() => {
      const elapsed = Date.now() - ticket.timerStartedAt!.getTime();
      const remaining = (TIMEOUT_CHAT_DURATION_LIMIT - elapsed) / 1000;
      
      if (remaining <= 0) {
        setIsOvertime(true);
        setTimeLeft(0);
      } else {
        setIsOvertime(false);
        setTimeLeft(remaining);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [ticket.timerStartedAt]);

  // Format time display for timer
  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  // Refresh messages manually
  const handleRefreshMessages = () => {
    fetchMessages();
  };

  return (
    <div className="flex-1 flex flex-col bg-slate-50 h-full relative">
      {/* Chat Header */}
      <div className="h-16 border-b border-slate-200 flex justify-between items-center px-6 bg-white shadow-sm z-20">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold">
            {(ticket.vendorName?.[0] || 'V').toUpperCase()}
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              {ticket.vendorName}
              <span className="text-xs font-mono font-normal text-slate-400 px-2 py-0.5 bg-slate-100 rounded border border-slate-200">
                {ticket.vendorId}
              </span>
            </h1>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span>Status: </span>
              <span className="text-blue-600 font-bold uppercase">{ticket.status}</span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          {/* Timer Display */}
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-sm font-mono transition-colors ${
            isOvertime 
              ? 'bg-red-100 text-red-700 border-red-300 animate-pulse font-bold' 
              : timeLeft < 60 
                ? 'bg-amber-50 text-amber-600 border-amber-200 font-bold' 
                : 'bg-slate-50 text-slate-600 border-slate-200'
          }`}>
            {isOvertime && <AlertTriangle size={14} />}
            <span>{formatTime(timeLeft)}</span>
          </div>
          
          {/* Connection Status */}
          <button onClick={handleRefreshMessages} disabled={isLoading} className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-600 text-xs font-medium rounded-full border border-blue-200 transition-colors">
            {isLoading ? (
              <Loader2 size={14} className="animate-spin" />
              ) : ( <><RefreshCw size={14} /> Refresh</> )
            }
          </button>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto bg-[#f0f2f5] p-6 custom-scrollbar">
        {isLoading ? (
          <div className="flex flex-col justify-center items-center h-full">
            <Loader2 size={32} className="animate-spin text-blue-600 mb-3" />
            <span className="text-slate-600">Loading messages...</span>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col justify-center items-center h-full text-slate-500">
            <div className="text-center">
              <p className="mb-2 text-lg">No messages found</p>
              <p className="text-sm mb-4">Click refresh to check for new messages</p>
              <button
                onClick={handleRefreshMessages}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Refresh Messages
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex justify-center my-4">
              <span className="text-[10px] font-medium text-slate-400 bg-slate-200/50 px-3 py-1 rounded-full uppercase tracking-wide border border-slate-200">
                Session started {format(ticket.createdAt, 'h:mm a')}
              </span>
            </div>
            
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex w-full ${msg.sender === SenderType.AGENT ? 'justify-end' : 'justify-start'}`}
              >
                <div className="flex flex-col max-w-[70%]">
                  <div
                    className={`rounded-2xl p-4 shadow-sm relative group space-y-2 ${
                      msg.sender === SenderType.AGENT
                        ? 'bg-blue-600 text-white rounded-br-none'
                        : 'bg-white text-slate-800 border border-slate-200 rounded-bl-none'
                    }`}
                  >
                    <p className="text-sm leading-relaxed whitespace-pre-wrap font-medium">{msg.text}</p>
                  </div>
                  <span
                    className={`text-[10px] mt-1 px-1 ${
                      msg.sender === SenderType.AGENT ? 'text-right text-slate-400' : 'text-left text-slate-400'
                    }`}
                  >
                    {format(msg.timestamp, 'h:mm a')}
                  </span>
                </div>
              </div>
            ))}
            
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminChatPanel;