import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Message, SenderType, Ticket } from '../../../Type/LiveChatTypes';
import { format } from 'date-fns';
import { Send, AlertTriangle, Paperclip, Wifi, WifiOff, Loader2, X } from 'lucide-react';
import { QUICK_REPLIES, TIMEOUT_CHAT_DURATION_LIMIT } from './constants';
import { useAuth } from '../../../contexts/AuthContext';
import { socketService } from '../../../lib/socketService';
import { liveService } from '../../../lib/liveService';
import { imagePath } from '../../../lib/mappers/operatorMapper';
import { toast } from 'sonner';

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
  // New states for file upload
  const [isUploading, setIsUploading] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to bottom
  const scrollToBottom = () => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };
  useEffect(()=>{
    fetchMessages();
  },[]);
  // Update the fetchMessages function
  const fetchMessages = useCallback(async () => {
    try {
      if (!user?.id || !ticket?.vendorId) {
        console.warn('Cannot fetch messages: missing user ID or vendor ID');
        return;
      }
      const response = await liveService.getMessageList(user.id, ticket.vendorId);
      if (!response?.success) {
        console.error('Failed to fetch messages:', response?.message);
        return;
      }
      console.log('Messages API response:', {
        total: response.total,
        count: response.data?.length,
        dataSample: response.data?.slice(0, 3)
      });
      if (response.data && Array.isArray(response.data)) {
        const normalizedMessages: Message[] = response.data.map((msg: any) => {
          console.log('Processing message:', {
            msgId: msg.id,
            sender_id: msg.sender_id,
            receiver_id: msg.receiver_id,
            message: msg.message,
            user_id: user.id,
            vendor_id: ticket.vendorId
          });
          let sender: SenderType;
          if (msg.sender_id == user.id) {
            sender = SenderType.AGENT;
            console.log(`Message ${msg.id}: Sender is AGENT (current user)`);
          } else if (msg.sender_id == ticket.vendorId) {
            sender = SenderType.VENDOR;
            console.log(`Message ${msg.id}: Sender is VENDOR`);
          } else {
            console.warn(`Message ${msg.id}: Unknown sender_id ${msg.sender_id}`);
            sender = SenderType.AGENT;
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
            chat_id: ticket.id || generateChatId(),
            is_read: msg.is_read || false,
            read_at: msg.read_at ? new Date(msg.read_at) : undefined,
            file_url: msg.file_url || msg.attachment_url || null,
            images: msg.file_url ? [msg.file_url] : [],
          };
        });
        normalizedMessages.sort((a, b) => 
          a.timestamp.getTime() - b.timestamp.getTime()
        );
        setMessages(normalizedMessages);
        const agentMessages = normalizedMessages.filter(m => m.sender === SenderType.AGENT);
        const vendorMessages = normalizedMessages.filter(m => m.sender === SenderType.VENDOR);
        console.log(`Total messages: ${normalizedMessages.length} (Agent: ${agentMessages.length}, Vendor: ${vendorMessages.length})`);
        const unreadMessages = normalizedMessages.filter(
          msg => !msg.is_read && msg.sender_id != user.id
        );
        if (unreadMessages.length > 0) {
          console.log(`Found ${unreadMessages.length} unread messages from vendor`);
        }
      } else {
        console.warn('No messages data in response');
        setMessages([]);
      }
    } catch (err) {
      console.error('Message fetch failed:', err);
    }
  }, [ticket?.vendorId, ticket?.id, user?.id, role]);

  useEffect(() => {
    if (!user?.id || !ticket?.vendorId || messages.length > 0) return;
    try {
      const chatHistoryKey = `chat_${user.id}_${ticket.vendorId}`;
      const storedMessages = localStorage.getItem(chatHistoryKey);
      if (storedMessages) {
        console.log('Loading messages from local storage...');
        const parsedMessages: Message[] = JSON.parse(storedMessages);
        parsedMessages.forEach(msg => {
          msg.timestamp = new Date(msg.timestamp);
          if (msg.read_at) msg.read_at = new Date(msg.read_at);
        });
        parsedMessages.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
        console.log(`Loaded ${parsedMessages.length} messages from local storage (temporary)`);
      }
    } catch (error) {
      console.warn('Failed to load messages from local storage:', error);
    }
  }, [user?.id, ticket?.vendorId, messages.length]);
  useEffect(() => {
    return () => {
      setMessages([]);
    };
  }, [ticket.id]);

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

          const setupListeners = () => {
            console.log('ChatPanel - Setting up listeners');
            socketService.on('chat_message', handleNewMessage);
            socketService.on('new_message', handleNewMessage);
            socketService.on('message', handleNewMessage);
            socketService.on('send_message', handleNewMessage);
            socketService.on('receive_attachment', handleReceiveAttachment);
            socketService.on('receive_message', handleNewMessage);
            socketService.on('typing', handleTyping);
            socketService.on('joined_room', handleUserJoined);
            socketService.on('left_room', handleUserLeft);
            socketService.on('connection_status', (data: any) => {
              console.log('Connection status event:', data);
              setIsConnected(data.connected);
            });
          };
          setupListeners();

          const chatId = ticket.ticket_id || ticket.id || generateChatId();
          console.log('ChatPanel - Joining chat room with ID:', chatId);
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
            socketService.off('chat_message', handleNewMessage);
            socketService.off('new_message', handleNewMessage);
            socketService.off('message', handleNewMessage);
            socketService.off('send_message', handleNewMessage);
            socketService.off('receive_attachment', handleReceiveAttachment);
            socketService.off('receive_message', handleNewMessage);
            socketService.off('typing', handleTyping);
            socketService.off('joined_room', handleUserJoined);
            socketService.off('left_room', handleUserLeft);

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
    
    checkConnection();
    const interval = setInterval(checkConnection, 3000);
    return () => clearInterval(interval);
  }, []);

  // Handle incoming messages
  const handleNewMessage = useCallback((data: any) => {
    try {
      // Backend emits flat: { id, sender_id, receiver_id, message, sender_type, message_type, createdAt }
      // socketService now passes this through unchanged
      const messageData = data;
      const chatId = data.chat_id || data.chatId;

      const senderId = String(messageData.sender_id);
      const receiverId = String(messageData.receiver_id);
      const userIdStr = String(user?.id);
      const vendorIdStr = String(ticket.vendorId);

      const isMessageForThisChat = (
        (senderId === vendorIdStr && receiverId === userIdStr) ||
        (receiverId === vendorIdStr && senderId === userIdStr)
      );
      if (!isMessageForThisChat) return;

      const now = Date.now();
      const isDuplicate = messages.some(msg => {
        const isSameText = msg.text === (messageData.message || messageData.text);
        const isSameSender = String(msg.sender_id) === senderId;
        const timeDiff = Math.abs(msg.timestamp.getTime() - now);
        return isSameText && isSameSender && timeDiff < 5000;
      });
      if (isDuplicate) return;

      const isFromCurrentUser = senderId === userIdStr;
      const sender: SenderType = isFromCurrentUser ? SenderType.AGENT : SenderType.VENDOR;

      const newMessage: Message = {
        id: `socket_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        text: messageData.message || messageData.text || '',
        sender: sender,
        timestamp: new Date(messageData.createdAt || messageData.timestamp || Date.now()),
        sender_id: senderId,
        receiver_id: receiverId,
        sender_type: messageData.sender_type || (isFromCurrentUser ? role : 'vendor'),
        message_type: messageData.message_type || 'text',
        chat_id: chatId,
        is_read: isFromCurrentUser,
        read_at: isFromCurrentUser ? new Date() : undefined,
        file_url: messageData.file_url || messageData.attachment_url || undefined,
      };

      setMessages(prev => {
        const updated = [...prev, newMessage];
        updated.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
        return updated;
      });

      if (!isFromCurrentUser) setVendorTyping(false);

      try {
        const chatHistoryKey = `chat_${user?.id}_${ticket.vendorId}`;
        const existingHistory = JSON.parse(localStorage.getItem(chatHistoryKey) || '[]');
        existingHistory.push({ sender_id: senderId, message: messageData.message || messageData.text, createdAt: new Date() });
        localStorage.setItem(chatHistoryKey, JSON.stringify(existingHistory.slice(-100)));
      } catch { /* storage errors are non-fatal */ }
    } catch (error) {
      console.error('❌ Error processing incoming message:', error, data);
    }
  }, [ticket.id, ticket.vendorId, user?.id, messages, role]);

  const handleReceiveAttachment = useCallback((data: any) => {
    try {
      // socketService now passes raw data directly
      const attachment = data;
      const chatId = attachment.chat_id || ticket.id;
      const senderId = String(attachment.sender_id);
      const receiverId = String(attachment.receiver_id);
      const userIdStr = String(user?.id);
      const vendorIdStr = String(ticket.vendorId);

      const isForThisChat = (
        (senderId === vendorIdStr && receiverId === userIdStr) ||
        (senderId === userIdStr && receiverId === vendorIdStr)
      );

      if (!isForThisChat) {
        console.log('❌ Attachment not for this chat');
        return;
      }

      // Prevent duplicates
      const now = Date.now();
      const isDuplicate = messages.some(msg => 
        msg.message_type === 'image' &&
        msg.file_url === attachment.file_url &&
        Math.abs(msg.timestamp.getTime() - now) < 5000
      );
      if (isDuplicate) {
        console.log('⏭️ Skipping duplicate attachment');
        return;
      }

      const isFromCurrentUser = senderId === userIdStr;
      const sender: SenderType = isFromCurrentUser ? SenderType.AGENT : SenderType.VENDOR;

      const newMessage: Message = {
        id: `attach_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
        text: '',
        sender: sender,
        timestamp: new Date(attachment.timestamp || Date.now()),
        sender_id: senderId,
        receiver_id: receiverId,
        sender_type: attachment.sender_type || (isFromCurrentUser ? role : 'vendor'),
        message_type: 'image',
        chat_id: chatId,
        is_read: isFromCurrentUser,
        read_at: isFromCurrentUser ? new Date() : undefined,
        file_url: attachment.file_url,
        images: attachment.file_url ? [attachment.file_url] : [],
      };

      setMessages(prev => [...prev, newMessage].sort((a, b) => 
        a.timestamp.getTime() - b.timestamp.getTime()
      ));

      if (!isFromCurrentUser) {
        setVendorTyping(false);
      }
    } catch (error) {
      console.error('❌ Error processing attachment:', error, data);
    }
  }, [ticket.id, ticket.vendorId, user?.id, messages, role]);

  const handleTyping = (data: any) => {
    const chatId = ticket.ticket_id || ticket.id;
    if (data.chat_id === chatId && data.sender_id === ticket.vendorId) {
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

  // Handle file selection
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be less than 5MB');
      return;
    }
    setSelectedFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };
 
  const clearImageSelection = () => {
    setSelectedFile(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleImageUpload = async () => {
    if (!selectedFile) return;
    if (!isConnected) {
      toast.error('Not connected to chat server');
      return;
    }
    setIsUploading(true);
    try {
      const response = await liveService.uploadAttachment(
        user?.id || '',
        ticket.vendorId || '',
        selectedFile
      );
      if (response?.success) {
        toast.success('Image uploaded successfully');
        const uploadedFileUrl = response?.newMessage?.file_url || '';
        const fullImageUrl = imagePath(uploadedFileUrl);
        // Send attachment via socket using sendAttachment method
        const success = socketService.sendAttachment({
          sender_id: user?.id || '',
          receiver_id: ticket.vendorId || '',
          file_url: uploadedFileUrl,
          message_type: 'image'
        });
        if (!success) {
          toast.error('Failed to send attachment. Please check connection.');
        }
        // Clear selections
        clearImageSelection();
        setInputText('');
      } else {
        toast.error(response?.message || 'Failed to upload image');
      }
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Error uploading image');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSendMessage = () => {
    if (selectedFile) {
      handleImageUpload();
      return;
    }
    if (!inputText.trim()) return;
    if (!socketService.isConnected()) {
      toast.error('Not connected to chat server');
      return;
    }
    const messageToSend = inputText.trim();
    const chatId = ticket.ticket_id || ticket.id || generateChatId();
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
      toast.error('Failed to send message');
      console.error('❌ Failed to send message');
    }
  };

  const sendTypingIndicator = (isTyping: boolean) => {
    const chatId = ticket.ticket_id || ticket.id;
    if (socketService.isConnected() && user?.id && chatId) {
      socketService.sendTyping(chatId, user.id, isTyping);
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
    if (!socketService.isConnected()) {
      toast.error('Not connected to chat server');
      return;
    }
    const chatId = ticket.ticket_id || ticket.id || generateChatId();
    const success = socketService.sendMessage({
      sender_id: user?.id || '',
      receiver_id: ticket.vendorId || '',
      sender_type: role,
      message: reply,
      message_type: 'text',
    });
    if (success) {
      setInputText('');
    } else {
      toast.error('Failed to send message');
    }
  };

  const handleEndChat = () => {
    const chatId = ticket.ticket_id || ticket.id;
    if (chatId) {
      socketService.leaveRoom(chatId);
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

  // Use ticket_id (the same room ID the vendor joins) so messages are in the same room
  const generateChatId = () => {
    return ticket?.ticket_id || ticket?.id || `chat_${ticket.vendorId}_${user?.id}_${ticket?.id}`;
  };

  const resetChat = useCallback(() => {
    console.log('Resetting chat state');
    setMessages(ticket.messages || []);
    setInputText('');
    setVendorTyping(false);
    setIsTyping(false);
    setIsSending(false);
    sentMessageIds.current.clear();
    const chatId = ticket.ticket_id || ticket.id;
    if (chatId) {
      socketService.leaveRoom(chatId);
    }
  }, [ticket.ticket_id, ticket.id]);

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
                  {msg.message_type === "image" && msg.file_url ? (
                    <img 
                      src={imagePath(msg.file_url)} 
                      alt="attachment"
                      onError={(e) => { 
                        e.currentTarget.src = '/placeholder-image.png'; 
                      }} 
                      className="rounded-lg max-w-full h-auto border border-white/20 cursor-pointer hover:opacity-90 transition-opacity"
                      onClick={() => window.open(imagePath(msg.file_url!), '_blank')}
                    />
                  ) : (
                    <p className="text-sm leading-relaxed whitespace-pre-wrap font-medium">{msg.text}</p>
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
        {/* Image Preview */}
        {imagePreview && (
          <div className="mb-3 relative inline-block">
            <img 
              src={imagePreview} 
              alt="Preview" 
              className="h-24 w-auto rounded-lg border-2 border-blue-200"
            />
            <button
              onClick={clearImageSelection}
              className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
            >
              <X size={14} />
            </button>
          </div>
        )}
        {/* Quick Replies */}
        <div className="flex gap-2 overflow-x-auto pb-3 mb-1 no-scrollbar">
          {QUICK_REPLIES.map((reply, i) => (
            <button
              key={i}
              onClick={() => handleQuickReply(reply)}
              className="whitespace-nowrap px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-medium rounded-full border border-blue-200 transition-colors disabled:opacity-50"
              disabled={!isConnected || isSending || isUploading}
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
              disabled={!isConnected || isSending || isUploading}
              className="w-full bg-slate-50 border border-slate-300 text-slate-900 rounded-xl pl-4 pr-20 py-3.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none disabled:opacity-50"
            />
            {/* Attachment button */}
            <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileSelect} className="hidden"/>
            <button type="button" onClick={() => fileInputRef.current?.click()}
              disabled={!isConnected || isUploading} className="absolute right-12 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-600 transition-colors disabled:opacity-50"
            >
              <Paperclip size={20} />
            </button>
          </div>
          
          <button onClick={handleSendMessage} disabled={(!inputText.trim() && !selectedFile) || !isConnected || isSending || isUploading}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white p-3.5 rounded-xl shadow-md hover:shadow-lg transition-all active:scale-95 disabled:active:scale-100 flex items-center justify-center min-w-[44px]"
          >
            {isSending || isUploading ? (
              <Loader2 size={20} className="animate-spin" />
            ) : (
              <Send size={20} />
            )}
          </button>
          
          <button
            onClick={handleEndChat}
            disabled={isSending || isUploading}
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