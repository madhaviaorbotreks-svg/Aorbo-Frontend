import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Message, SenderType, Ticket } from '../../../Type/LiveChatTypes';
import { format } from 'date-fns';
import { Send, AlertTriangle, Paperclip, Wifi, WifiOff, Loader2 } from 'lucide-react';
import { QUICK_REPLIES, TIMEOUT_CHAT_DURATION_LIMIT } from './constants';
import { useAuth } from '../../../contexts/AuthContext';
import { socketService } from '../../../lib/socketService';

interface ChatPanelProps {
  ticket: Ticket;
  onSendMessage: (text: string) => void;
  onEndChat: () => void;
  onDockChat: () => void;
  onMinimize: () => void;
}

const ChatPanel: React.FC<ChatPanelProps> = ({ ticket, onSendMessage, onEndChat, onDockChat, onMinimize }) => {
  const auth: any = useAuth();
  const { user, logout } = auth;
  const [isTyping, setIsTyping] = useState(false);
  const [vendorTyping, setVendorTyping] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [inputText, setInputText] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const [timeLeft, setTimeLeft] = useState<number>(TIMEOUT_CHAT_DURATION_LIMIT / 1000);
  const [isOvertime, setIsOvertime] = useState(false);

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [ticket.messages, vendorTyping]);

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

  // Socket connection status
  useEffect(() => {
    const handleConnect = () => setIsConnected(true);
    const handleDisconnect = () => setIsConnected(false);
    socketService.on('connect', handleConnect);
    socketService.on('disconnect', handleDisconnect);
    // Set initial status
    setIsConnected(socketService.isConnected());
    return () => {
      socketService.off('connect', handleConnect);
      socketService.off('disconnect', handleDisconnect);
    };
  }, []);

  // Typing indicator for vendor
  useEffect(() => {
    const handleTyping = (data: any) => {
      if (data.chat_id === ticket.id && data.sender_id !== user?.id) {
        setVendorTyping(data.is_typing);
        if (data.is_typing) {
          // Clear typing indicator after 3 seconds
          setTimeout(() => {
            setVendorTyping(false);
          }, 3000);
        }
      }
    };
    
    socketService.on('typing', handleTyping);
    
    return () => {
      socketService.off('typing', handleTyping);
    };
  }, [ticket.id, user?.id]);

  // Handle typing indicator for current user
  useEffect(() => {
    let typingTimeout: NodeJS.Timeout;
    
    if (inputText.trim() && user?.id) {
      setIsTyping(true);
      // Send typing event to server
      socketService.sendTyping(ticket.id, user.id, true);
      
      // Clear typing indicator after 1 second of no typing
      typingTimeout = setTimeout(() => {
        setIsTyping(false);
        socketService.sendTyping(ticket.id, user.id, false);
      }, 1000);
    } else {
      setIsTyping(false);
      if (user?.id) {
        socketService.sendTyping(ticket.id, user.id, false);
      }
    }
    
    return () => {
      if (typingTimeout) clearTimeout(typingTimeout);
    };
  }, [inputText, ticket.id, user?.id]);

  const handleSend = () => {
    if (!inputText.trim() || isSending) return;
    
    setIsSending(true);
    onSendMessage(inputText);
    setInputText('');
    setIsSending(false);
  };

  const handleQuickReply = (reply: string) => {
    setInputText(reply);
    // Auto-send after setting text
    setTimeout(() => {
      handleSend();
    }, 100);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-slate-50 h-full relative">
      {/* Chat Header */}
      <div className="h-16 border-b border-slate-200 flex justify-between items-center px-6 bg-white shadow-sm z-20">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className={`w-3 h-3 rounded-full absolute -top-1 -right-1 z-10 ${
              isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'
            }`} />
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold">
              {(ticket.vendorName?.[0] || 'V').toUpperCase()}
            </div>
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
              {vendorTyping && (
                <span className="text-green-600 animate-pulse">
                  Vendor is typing...
                </span>
              )}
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
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto bg-[#f0f2f5] p-6 custom-scrollbar" ref={scrollRef}>
        <div className="space-y-6">
          <div className="flex justify-center my-4">
            <span className="text-[10px] font-medium text-slate-400 bg-slate-200/50 px-3 py-1 rounded-full uppercase tracking-wide border border-slate-200">
              Session started {format(ticket.createdAt, 'h:mm a')}
            </span>
          </div>
          
          {ticket.messages.map((msg) => (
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
                  {/* Images in message */}
                  {msg.images && msg.images.length > 0 && (
                    <div className="grid grid-cols-2 gap-2 mb-2">
                      {msg.images.map((img, idx) => (
                        <img key={idx} src={img} alt="Attachment" className="rounded-lg border border-white/20 w-full h-auto object-cover" />
                      ))}
                    </div>
                  )}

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
          
          {vendorTyping && (
            <div className="flex justify-start">
              <div className="flex items-center gap-1 bg-white px-4 py-3 rounded-2xl rounded-bl-none border border-slate-200">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                  <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                  <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                </div>
                <span className="text-xs text-slate-500 ml-2">Vendor is typing...</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Input Area */}
      <div className="bg-white border-t border-slate-200 p-4">
        {/* Quick Replies */}
        <div className="flex gap-2 overflow-x-auto pb-3 mb-1 no-scrollbar">
          {QUICK_REPLIES.map((reply, i) => (
            <button
              key={i}
              onClick={() => handleQuickReply(reply)}
              className="whitespace-nowrap px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-medium rounded-full border border-blue-200 transition-colors"
            >
              {reply}
            </button>
          ))}
        </div>

        <div className="flex gap-3 items-end">
          <div className="relative flex-1">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type your message..."
              disabled={isSending}
              className="w-full bg-slate-50 border border-slate-300 text-slate-900 rounded-xl pl-4 pr-10 py-3.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none disabled:opacity-50"
            />
            <button className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-600 transition-colors">
              <Paperclip size={20} />
            </button>
          </div>
          
          <button
            onClick={handleSend}
            disabled={!inputText.trim() || isSending}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white p-3.5 rounded-xl shadow-md hover:shadow-lg transition-all active:scale-95 disabled:active:scale-100 flex items-center justify-center min-w-[44px]"
          >
            {isSending ? (
              <Loader2 size={20} className="animate-spin" />
            ) : (
              <Send size={20} />
            )}
          </button>
          
          <button
            onClick={onEndChat}
            disabled={isSending}
            className="bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 px-4 py-3.5 rounded-xl text-sm font-bold transition-colors whitespace-nowrap disabled:opacity-50"
          >
            End Chat
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatPanel;