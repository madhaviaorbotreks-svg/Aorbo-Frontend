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
    if (user?.id && ticket?.vendorId) {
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
          const connectionCleanup = socketService.onConnectionStatusChange((connected) => {
            console.log('ChatPanel - Connection status changed:', connected);
            setIsConnected(connected);
            setConnectionStatus(connected ? 'connected' : 'disconnected');
          });
          const status = socketService.getConnectionStatus();
          setIsConnected(status.connected);
          setConnectionStatus(status.connected ? 'connected' : 'disconnected');

          // Set up socket listeners
          const setupListeners = () => {
            console.log('ChatPanel - Setting up listeners');
            socketService.on('chat_message', handleNewMessage);
            socketService.on('new_message', handleNewMessage);
            socketService.on('message', handleNewMessage);
            socketService.on('send_message', handleNewMessage);
            socketService.on('receive_message', handleNewMessage);
            socketService.on('typing', handleTyping);
            socketService.on('joined_room', handleUserJoined);
            socketService.on('left_room', handleUserLeft);
            socketService.on('connection_status', (data:any) => {
              console.log('Connection status event:', data);
              setIsConnected(data.connected);
            });
          };
          setupListeners();

          // Join chat room
          const chatId = ticket.id || generateChatId();
          console.log('ChatPanel - Joining chat room with ID:', chatId);
          // Join with a slight delay to ensure socket is ready
          setTimeout(() => {
            if (socketService.isConnected()) {
              socketService.joinRoom(chatId);
            } else {
              console.warn('Socket not connected, cannot join room');
            }
          }, 1000);

          return () => {
            console.log('ChatPanel - Cleaning up');
            connectionCleanup();
            // Clean up listeners
            socketService.off('chat_message', handleNewMessage);
            socketService.off('new_message', handleNewMessage);
            socketService.off('message', handleNewMessage);
            socketService.off('send_message', handleNewMessage);
            socketService.off('receive_message', handleNewMessage);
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
  }, [user?.id, ticket?.vendorId, ticket?.id]);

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
  const handleNewMessage = useCallback((data: any) => {
    console.log('📨 ChatPanel - Received socket event:', {
      event: 'new_message', data: data, rawData: JSON.stringify(data)
    });
    
    try {
      let messageData, chatId;
      if (data.message) {
        messageData = data.message;
        chatId = data.chat_id || data.chatId;
      } else if (data.text || data.message) {
        // Direct message structure
        messageData = data;
        chatId = data.chat_id || data.chatId || data.roomId;
      } else {
        console.warn('Unknown message structure:', data);
        return;
      }
      console.log('🔄 Extracted:', { messageData, chatId });
      // Get expected chat ID
      const expectedChatId = ticket.id || generateChatId();
      // Check if message is for this chat
      const isMessageForThisChat = (
        (messageData.sender_id == ticket.vendorId && messageData.receiver_id == user?.id) ||
        (messageData.receiver_id == ticket.vendorId && messageData.sender_id == user?.id)
      );
      if (!isMessageForThisChat) {
        console.log('❌ Message not for this chat:', {
          receivedChatId: chatId,
          expectedChatId,
          ticketId: ticket.id,
          messageSender: messageData.sender_id,
          userId: user?.id,
          vendorId: ticket.vendorId
        });
        return;
      }
      console.log('✅ Message is for this chat');
      // Prevent duplicate messages
      const messageId = `msg_${messageData.sender_id}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      const messageText = messageData.message || messageData.text || '';
      const isFromCurrentUser = messageData.sender_id == user?.id;
      // Check if we already have this message
      const isDuplicate = messages.some(msg => 
        msg.text === messageText && 
        msg.sender_id === messageData.sender_id &&
        Math.abs(new Date(msg.timestamp).getTime() - Date.now()) < 5000
      );
      
      if (isDuplicate) {
        console.log('⏭️ Skipping duplicate message');
        return;
      }
      
      // Determine sender type
      let sender: SenderType;
      if (isFromCurrentUser) {
        sender = SenderType.AGENT;
      } else if (messageData.sender_type === 'vendor') {
        sender = SenderType.VENDOR;
      } else {
        sender = messageData.sender_id == ticket.vendorId ? SenderType.VENDOR : SenderType.AGENT;
      }
      const newMessage: Message = {
        id: messageId,
        text: messageText,
        sender: sender,
        timestamp: new Date(messageData.timestamp || Date.now()),
        sender_id: messageData.sender_id,
        receiver_id: messageData.receiver_id,
        sender_type: messageData.sender_type || (isFromCurrentUser ? role : 'vendor'),
        message_type: messageData.message_type || 'text',
        chat_id: chatId
      };

      console.log('➕ Adding new message to state:', newMessage);
      setMessages(prev => [...prev, newMessage]);

      // Reset typing indicator if vendor sent a message
      if (messageData.sender_id == ticket.vendorId) {
        setVendorTyping(false);
      }
    } catch (error) {
      console.error('❌ Error processing incoming message:', error, data);
    }
  }, [ticket.id, ticket.vendorId, user?.id, messages, role]);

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
    if (!inputText.trim()) return;
    if (!socketService.isConnected()) {
      console.error('Not connected to chat server');
      return;
    }
    const messageToSend = inputText.trim();
    const chatId = ticket.id || generateChatId();
    console.log('ChatPanel - Sending message:', { sender_id: user?.id, receiver_id: ticket.vendorId, chat_id: chatId, message: messageToSend });
    const success = socketService.sendMessage({
      sender_id: user?.id || '',
      receiver_id: ticket.vendorId || '',
      sender_type: role,
      message: messageToSend,
      message_type: 'text'
    });

    if (success) {
      console.log('✅ Message sent successfully');
      setInputText('');
      sendTypingIndicator(false);
    } else {
      console.error('❌ Failed to send message');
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

 
  const generateChatId = () => {
    return ticket?.id || `chat_${ticket.vendorId}_${user?.id}_${ticket?.id}`;
  };

  // In ChatPanel.tsx, add:
  const resetChat = useCallback(() => {
    console.log('Resetting chat state');
    setMessages(ticket.messages || []);
    setInputText('');
    setVendorTyping(false);
    setIsTyping(false);
    setIsSending(false);
    sentMessageIds.current.clear();
    // Leave any existing room
    if (ticket.id) {
      socketService.leaveRoom(ticket.id);
    }
  }, [ticket.id]);

  // Call reset when ticket changes
  useEffect(() => {
    resetChat();
  }, [ticket.id, resetChat]);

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
                  {/* {process.env.NODE_ENV === 'development' && (
                    <div className="text-xs opacity-50 mt-1">
                      {msg.sender === SenderType.AGENT ? 'You' : 'Vendor'}
                    </div>
                  )} */}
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