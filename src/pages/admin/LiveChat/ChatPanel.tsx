import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Message, SenderType, Ticket } from '../../../Type/LiveChatTypes';
import { format } from 'date-fns';
import { Send, AlertTriangle, Paperclip, Wifi, WifiOff, Loader2 } from 'lucide-react';
import { QUICK_REPLIES, TIMEOUT_CHAT_DURATION_LIMIT } from './constants';
import { useAuth } from '../../../contexts/AuthContext';
import { socketService } from '../../../lib/socketService';

interface ChatPanelProps {
  ticket: Ticket;
  role: any;
  onEndChat: () => void;
  onDockChat: () => void;
  onMinimize: () => void;
}

const ChatPanel: React.FC<ChatPanelProps> = ({ ticket, onEndChat, onDockChat, onMinimize, role }) => {
  const auth: any = useAuth();
  const { user, logout } = auth;
  const [isTyping, setIsTyping] = useState(false);
  const [vendorTyping, setVendorTyping] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [inputText, setInputText] = useState('');
  const [messages, setMessages] = useState<Message[]>(ticket.messages || []);
  const [connectionStatus, setConnectionStatus] = useState('disconnected');
  const scrollRef = useRef<HTMLDivElement>(null);
  const [timeLeft, setTimeLeft] = useState<number>(TIMEOUT_CHAT_DURATION_LIMIT / 1000);
  const [isOvertime, setIsOvertime] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const sentMessageIds = useRef<Set<string>>(new Set());

  // Auto-scroll to bottom
  const scrollToBottom = () => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, vendorTyping]);

  // Initialize socket connection
  useEffect(() => {
    if (user?.id && ticket?.id) {
      const token = localStorage.getItem('aorboToken') || '';
      console.log('ChatPanel - Initializing socket connection:', {
        userId: user.id,
        ticketId: ticket.id,
        vendorId: ticket.vendorId,
        hasToken: !!token
      });

      if (token) {
        try {
          socketService.connect(token);
          setTimeout(() => {
            const connected = socketService.isConnected();
            console.log('ChatPanel - Socket connection status:', connected);
            setIsConnected(connected);
            setConnectionStatus(connected ? 'connected' : 'disconnected');
          }, 100);

          // Set up socket listeners
          socketService.on('chat_message', handleNewMessage);
          socketService.on('typing', handleTyping);
          socketService.on('joined_room', handleUserJoined);
          socketService.on('left_room', handleUserLeft);

          // Join chat room
          const chatId = ticket.id;
          console.log('ChatPanel - Joining chat room:', chatId);
          socketService.joinRoom(chatId);

          // Monitor connection status
          const connectionCheckInterval = setInterval(() => {
            const currentStatus = socketService.isConnected();
            setConnectionStatus(currentStatus ? 'connected' : 'disconnected');
            setIsConnected(currentStatus);
            if (!currentStatus) {
              console.warn('Socket disconnected. Attempting to reconnect...');
            }
          }, 2000);

          return () => {
            clearInterval(connectionCheckInterval);
            // Clean up listeners
            socketService.off('chat_message', handleNewMessage);
            socketService.off('typing', handleTyping);
            socketService.off('joined_room', handleUserJoined);
            socketService.off('left_room', handleUserLeft);

            // Leave room
            if (chatId) {
              socketService.leaveRoom(chatId);
            }
          };
        } catch (error) {
          console.error('Error in socket connection:', error);
        }
      } else {
        console.error('No authentication token found');
      }
    }
  }, [user?.id, ticket?.id, ticket?.vendorId]);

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

  // Connection status monitoring
  useEffect(() => {
    const checkConnection = () => {
      const connected = socketService.isConnected();
      setIsConnected(connected);
    };
    
    // Check initially
    checkConnection();
    // Check periodically
    const interval = setInterval(checkConnection, 3000);
    return () => clearInterval(interval);
  }, []);

  // Handle incoming messages
  const handleNewMessage = (data: any) => {
    console.log('ChatPanel - New message received:', data);
    const messageData = data.message || data;
    const chatId = data.chat_id || data.chatId;
    console.log('Processed message data:', { messageData, chatId });

    // Check if message is for this chat
    const isMessageForThisChat = 
      (messageData.sender_id === user?.id && messageData.receiver_id === ticket.vendorId) ||
      (messageData.receiver_id === user?.id && messageData.sender_id === ticket.vendorId) ||
      chatId === ticket.id;

    if (isMessageForThisChat) {
      // Check if this is a message we just sent (avoid duplicates)
      const isMessageFromMe = messageData.sender_id === user?.id;
      
      if (isMessageFromMe) {
        // This is our own message coming back from server
        // Check if we already have it in our local messages
        const messageAlreadyExists = messages.some(msg => 
          msg.sender_id === messageData.sender_id && 
          msg.text === messageData.message &&
          Math.abs(new Date(msg.timestamp).getTime() - Date.now()) < 5000 // Within 5 seconds
        );
        
        if (messageAlreadyExists) {
          console.log('Skipping duplicate message from self');
          return;
        }
      }
      
      // Determine if message is from vendor (incoming) or agent (outgoing)
      const isFromVendor = messageData.sender_id === ticket.vendorId;
      
      const newMessage: Message = {
        id: Date.now().toString(),
        text: messageData.message || messageData.text || '',
        sender: isFromVendor ? SenderType.VENDOR : SenderType.AGENT,
        timestamp: new Date(),
        sender_id: messageData.sender_id,
        receiver_id: messageData.receiver_id,
        sender_type: messageData.sender_type,
        message_type: messageData.message_type || 'text'
      };

      console.log('Adding message to state:', newMessage);
      setMessages(prev => [...prev, newMessage]);

      // Reset typing indicator if vendor sent a message
      if (isFromVendor) {
        setVendorTyping(false);
      }
    } else {
      console.log('Message not for this chat:', {
        messageSender: messageData.sender_id,
        userId: user?.id,
        messageReceiver: messageData.receiver_id,
        vendorId: ticket.vendorId
      });
    }
  };

  const handleTyping = (data: any) => {
    // console.log('Typing event received:', data);
    // Check if typing is for this chat and from vendor
    if (data.chat_id === ticket.id && data.sender_id === ticket.vendorId) {
      setVendorTyping(data.is_typing);
    }
  };

  const handleUserJoined = (data: any) => {
    console.log('User joined room:', data);
    if (data.user_id === ticket.vendorId || data.userId === ticket.vendorId) {
      console.log(`${ticket.vendorName} joined the chat`);
    }
  };

  const handleUserLeft = (data: any) => {
    console.log('User left room:', data);
    if (data.user_id === ticket.vendorId || data.userId === ticket.vendorId) {
      console.log(`${ticket.vendorName} left the chat`);
    }
  };

  const handleSendMessage = () => {
    if (!inputText.trim()) {
      return;
    }

    if (!socketService.isConnected()) {
      console.error('Not connected to chat server');
      return;
    }

    // Don't show optimistic message - wait for server confirmation
    // This prevents duplicates
    const messageToSend = inputText.trim();
    setInputText('');
    sendTypingIndicator(false);
    // Send message via socket only
    const success = socketService.sendMessage({
      sender_id: user?.id || '',
      receiver_id: ticket.vendorId || '',
      sender_type: role,
      message: messageToSend,
      message_type: 'text'
    });

    if (!success) {
      console.error('Failed to send message via socket');
      // Optionally, you could show an error toast here
    } else {
      console.log('Message sent successfully');
    }
  };

  const sendTypingIndicator = (isTyping: boolean) => {
    if (socketService.isConnected() && user?.id && ticket.id) {
      // console.log('Sending typing indicator:', { chatId: ticket.id, userId: user.id, isTyping });
      socketService.sendTyping(ticket.id, user.id, isTyping);
    }
  };

  // Handle typing events
  useEffect(() => {
    const timer = setTimeout(() => {
      if (inputText.trim()) {
        sendTypingIndicator(true);
      }
    }, 500);
    return () => {
      clearTimeout(timer);
      sendTypingIndicator(false);
    };
  }, [inputText]);

  const handleQuickReply = (reply: string) => {
    setInputText(reply);
    // Auto-send after short delay
    setTimeout(() => {
      handleSendMessage();
    }, 100);
  };

  const handleEndChat = () => {
    // Leave room before ending chat
    if (ticket.id) {
      socketService.leaveRoom(ticket.id);
    }
    onEndChat();
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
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
          
          {/* Connection Status */}
          <div className="flex items-center space-x-2">
            <span className={`text-xs px-2 py-1 rounded-full ${
              isConnected 
                ? 'bg-green-600/30 text-green-700' 
                : 'bg-red-600/30 text-red-700'
            }`}>
              {isConnected ? 'Connected' : 'Disconnected'}
            </span>
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto bg-[#f0f2f5] p-6 custom-scrollbar">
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
                  {/* Images in message */}
                  {msg.images && msg.images.length > 0 && (
                    <div className="grid grid-cols-2 gap-2 mb-2">
                      {msg.images.map((img, idx) => (
                        <img key={idx} src={img} alt="Attachment" className="rounded-lg border border-white/20 w-full h-auto object-cover" />
                      ))}
                    </div>
                  )}

                  <p className="text-sm leading-relaxed whitespace-pre-wrap font-medium">{msg.text}</p>
                  
                  {/* Debug info - only show in development */}
                  {process.env.NODE_ENV === 'development' && (
                    <div className="text-xs opacity-50 mt-1">
                      {msg.sender === SenderType.AGENT ? 'You' : 'Vendor'}
                    </div>
                  )}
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
          
          <div ref={messagesEndRef} />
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
              className="whitespace-nowrap px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-medium rounded-full border border-blue-200 transition-colors disabled:opacity-50"
              disabled={!isConnected || isSending}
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
              placeholder={`Type your message... ${!isConnected ? '(Not connected)' : ''}`}
              disabled={!isConnected || isSending}
              className="w-full bg-slate-50 border border-slate-300 text-slate-900 rounded-xl pl-4 pr-10 py-3.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none disabled:opacity-50"
            />
            <button 
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-600 transition-colors disabled:opacity-50"
              disabled={!isConnected}
            >
              <Paperclip size={20} />
            </button>
          </div>
          
          <button
            onClick={handleSendMessage}
            disabled={!inputText.trim() || !isConnected || isSending}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white p-3.5 rounded-xl shadow-md hover:shadow-lg transition-all active:scale-95 disabled:active:scale-100 flex items-center justify-center min-w-[44px]"
          >
            {isSending ? (
              <Loader2 size={20} className="animate-spin" />
            ) : (
              <Send size={20} />
            )}
          </button>
          
          <button
            onClick={handleEndChat}
            disabled={isSending}
            className="bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 px-4 py-3.5 rounded-xl text-sm font-bold transition-colors whitespace-nowrap disabled:opacity-50"
          >
            End Chat
          </button>
        </div>
        
        {!isConnected && (
          <div className="mt-2 p-2 bg-yellow-50 border border-yellow-200 rounded-md">
            <p className="text-xs text-yellow-700">
              ⚠️ Not connected to chat server. Messages may not be delivered.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatPanel;