import React, { useState, useEffect, useRef } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { MessageCircle, Send, Paperclip, X, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { socketService } from '@/lib/socketService';
import { liveService } from '@/lib/liveService';
import { imagePath } from '../../lib/mappers/operatorMapper';

const LiveChatModal = ({ isOpen, onClose, ticket, vendorId, vendorName }) => {
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [agentTyping, setAgentTyping] = useState(false);
    const [isConnected, setIsConnected] = useState(false);
    const [connectionStatus, setConnectionStatus] = useState('disconnected');
    const [isUploading, setIsUploading] = useState(false);
    const [imagePreview, setImagePreview] = useState(null);
    const [selectedFile, setSelectedFile] = useState(null);
    const fileInputRef = useRef(null);
    const messagesEndRef = useRef(null);

    // Resolve agent ID — assigned_to can be an object {id, name} or a plain integer
    const agentId = ticket?.assigned_to?.id ?? ticket?.assigned_to ?? null;
    const agentName = ticket?.assigned_to?.name || ticket?.assignedUser?.name || "Support Agent";

    // Add missing function
    const generateChatId = () => {
        return `chat_${vendorId}_${agentId || 'agent'}_${ticket?.ticket_id}`;
    };

    // Debug connection status
    useEffect(() => {
        testSocketConnection()
        if (isOpen) {
            console.log('LiveChatModal - Current State:', {
                isOpen,
                vendorId,
                ticketId: ticket?.ticket_id,
                receiverId: ticket?.assigned_to?.id,
                tokenExists: !!localStorage.getItem('access_token'),
                socketConnected: socketService.isConnected()
            });
        }
    }, [isOpen, vendorId, ticket]);

    const testSocketConnection = async () => {
        const token = localStorage.getItem("aorboToken");
        const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || "http://localhost:3001";
        // Test if server is reachable
        try {
            const response = await fetch(`${apiBaseUrl.replace('ws://', 'http://').replace('wss://', 'https://')}/health`);
            console.log('4. Server health check:', response.ok ? 'OK' : 'Failed');
        } catch (error) {
            console.error('4. Server health check failed:', error.message);
        }
        // Check current socket state
        console.log('5. Current socket state:', {
            socketExists: !!socketService['socket'],
            connected: socketService.isConnected(),
            socketId: socketService['socket']?.id
        });
        // Try to connect manually
        if (token) {
            console.log('6. Attempting manual connection...');
            socketService.connect(token);
            // Check after 2 seconds
            setTimeout(() => {
                console.log('7. Connection result after 2s:', {
                    connected: socketService.isConnected(),
                    socketId: socketService['socket']?.id
                });
            }, 2000);
        }
    };
    // Initialize socket connection
    useEffect(() => {
        if (isOpen && vendorId && ticket) {
            const token = localStorage.getItem('aorboToken') || localStorage.getItem('access_token') || '';
            console.log('LiveChatModal - Initializing with:', { vendorId, ticketId: ticket.ticket_id, hasToken: !!token });

            if (token) {
                testServerConnection();
                socketService.connect(token);
                const setupListeners = () => {
                    // Listen for all message events
                    socketService.on('chat_message', handleNewMessage);
                    socketService.on('new_message', handleNewMessage);
                    socketService.on('message', handleNewMessage);
                    socketService.on('receive_attachment', handleIncomingAttachment);
                    // Other events
                    socketService.on('typing', handleTyping);
                    socketService.on('joined_room', handleUserJoined);
                    socketService.on('left_room', handleUserLeft);

                    console.log('📡 Event listeners setup complete');
                };
                // Join room with proper chat ID
                const joinChatRoom = () => {
                    const chatId = ticket.ticket_id || generateChatId();
                    console.log('🚪 Joining room:', chatId);
                    socketService.joinRoom(chatId);
                };
                // Setup listeners and join room after short delay
                setTimeout(() => {
                    setupListeners();
                    joinChatRoom();
                    // Check connection status
                    const status = socketService.getConnectionStatus();
                    console.log('Connection status:', status);
                    setIsConnected(status.connected);
                    setConnectionStatus(status.connected ? 'connected' : 'disconnected');
                }, 500);
                // Cleanup function
                return () => {
                    console.log('🧹 Cleaning up LiveChatModal socket listeners');
                    socketService.off('chat_message', handleNewMessage);
                    socketService.off('new_message', handleNewMessage);
                    socketService.off('message', handleNewMessage);
                    socketService.off('receive_attachment', handleIncomingAttachment);
                    socketService.off('typing', handleTyping);
                    socketService.off('joined_room', handleUserJoined);
                    socketService.off('left_room', handleUserLeft);
                    // Leave room
                    const chatId = ticket.ticket_id || generateChatId();
                    socketService.leaveRoom(chatId);
                };
            }
        }
    }, [isOpen, vendorId, ticket]);

    const testServerConnection = async () => {
        try {
            const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || "http://localhost:3001";
            const testUrl = apiBaseUrl.replace('ws://', 'http://').replace('wss://', 'https://');
            const response = await fetch(`${testUrl}/health`, {
                method: 'GET',
                headers: { 'Content-Type': 'application/json' }
            });
            console.log('Server health check:', response.ok ? '✅ OK' : '❌ Failed');
        } catch (error) {
            console.error('Server connection test failed:', error);
        }
    };

    // Add connection status monitoring
    useEffect(() => {
        const checkConnection = () => {
            const connected = socketService.isConnected();
            // console.log('Connection check:', {
            //     timestamp: new Date().toISOString(),
            //     connected,
            //     socketExists: !!socketService['socket'],
            //     socketId: socketService['socket']?.id
            // });
            setIsConnected(connected);
        };
        // Check initially
        checkConnection();
        // Check periodically
        const interval = setInterval(checkConnection, 3000);
        return () => clearInterval(interval);
    }, []);

    // Handles incoming socket messages — backend emits flat { id, sender_id, receiver_id, message, ... }
    const handleNewMessage = (data) => {
        const isSentByCurrentUser = data.sender_id == vendorId;
        const isMessageForThisChat =
            (data.sender_id == agentId && data.receiver_id == vendorId) ||
            (data.sender_id == vendorId && data.receiver_id == agentId);

        if (!isMessageForThisChat) return;

        const senderType = isSentByCurrentUser
            ? 'vendor'
            : (data.sender_type === 'agent' || data.sender_type === 'admin') ? 'agent' : 'vendor';

        const newMessageObj = {
            id: data.id || Date.now(),
            text: data.message || data.text || '',
            sender: senderType,
            time: new Date(data.createdAt || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            type: data.message_type || 'text',
            sender_id: data.sender_id,
            receiver_id: data.receiver_id,
            sender_type: data.sender_type,
            message_type: data.message_type,
            is_from_current_user: isSentByCurrentUser,
            image_url: data.file_url || data.attachment_url,
        };

        setMessages(prev => {
            if (prev.some(m => m.id === newMessageObj.id)) return prev;
            return [...prev, newMessageObj];
        });

        if (data.sender_type === 'agent' || data.sender_type === 'admin') {
            setAgentTyping(false);
        }
    };

    const handleTyping = (data) => {
        if (data.chat_id === ticket?.ticket_id && data.sender_id == agentId) {
            setAgentTyping(data.is_typing);
        }
    };

    const handleUserJoined = (data) => {
        if (data.user_id == agentId || data.userId == agentId) {
            toast.info(`${agentName} joined the chat`);
        }
    };

    const handleUserLeft = (data) => {
        if (data.user_id == agentId || data.userId == agentId) {
            toast.warning(`${agentName} left the chat`);
        }
    };

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    // Handle file selection
    const handleFileSelect = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        // Validate file type
        if (!file.type.startsWith('image/')) {
            toast.error('Please upload an image file');
            return;
        }
        // Validate file size (5MB limit)
        if (file.size > 5 * 1024 * 1024) {
            toast.error('Image must be less than 5MB');
            return;
        }
        setSelectedFile(file);
        // Create preview
        const reader = new FileReader();
        reader.onloadend = () => {
            setImagePreview(reader.result);
        };
        reader.readAsDataURL(file);
    };

    // Clear image selection
    const clearImageSelection = () => {
        setSelectedFile(null);
        setImagePreview(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    // Upload image attachment
    const handleImageUpload = async () => {
        if (!selectedFile) return;
        if (!isConnected) {
            toast.error('Not connected to chat server');
            return;
        }
        setIsUploading(true);
        try {
            const response = await liveService.uploadAttachment(
                vendorId,
                agentId || '',
                selectedFile
            );
            if (response?.success) {
                toast.success('Image uploaded successfully');
                const uploadedFileUrl = response?.newMessage?.file_url || '';
                const success = socketService.sendAttachment({
                    sender_id: vendorId,
                    receiver_id: agentId || '',
                    file_url: uploadedFileUrl,
                    message_type: 'image'
                });
                if (!success) {
                    toast.error('Failed to send attachment. Please check connection.');
                }
                // Clear selections
                clearImageSelection();
                setNewMessage('');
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
        // If there's an image selected, upload it
        if (selectedFile) {
            handleImageUpload();
            return;
        }
        if (newMessage.trim()) {
            if (!socketService.isConnected()) {
                toast.error('Not connected to chat server. Please try again.');
                return;
            }
            const localMessage = {
                id: Date.now(),
                text: newMessage,
                sender: 'vendor',
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                type: 'text',
                sender_id: vendorId,
                receiver_id: agentId || '',
                sender_type: 'vendor',
                message_type: 'text',
                is_from_current_user: true
            };

            setMessages(prev => [...prev, localMessage]);

            const success = socketService.sendMessage({
                sender_id: vendorId,
                receiver_id: agentId || '',
                sender_type: 'vendor',
                message: newMessage,
                message_type: 'text'
            });
            if (!success) {
                toast.error('Failed to send message. Please check connection.');
                setMessages(prev => prev.filter(msg => msg.id !== localMessage.id));
            } else {
                console.log('Message sent successfully');
            }

            setNewMessage('');
            sendTypingIndicator(false);
        }
    };

    // Add this helper function at the top of your component
    const getMessageDirection = (message) => {
        // If message has the is_from_current_user flag, use it
        if (message.hasOwnProperty('is_from_current_user')) {
            return message.is_from_current_user ? 'right' : 'left';
        }

        // Otherwise, compare sender_id with current vendorId
        if (message.sender_id == vendorId) {
            return 'right'; // Sent by current user
        }

        // Check if sender is agent/admin
        if (message.sender_type === 'agent' || message.sender_type === 'admin') {
            return 'left'; // Received from agent
        }

        // Default to left if we're not sure
        return 'left';
    };

    const sendTypingIndicator = (isTyping) => {
        const chatId = ticket?.ticket_id || generateChatId();
        // console.log('Sending typing indicator:', { chatId, vendorId, isTyping });
        socketService.sendTyping(chatId, vendorId, isTyping);
    };

    // Handle typing events
    useEffect(() => {
        const timer = setTimeout(() => {
            if (newMessage.trim()) {
                sendTypingIndicator(true);
            }
        }, 500);

        return () => {
            clearTimeout(timer);
            sendTypingIndicator(false);
        };
    }, [newMessage]);

    const handleCloseChat = () => {
        toast.success('Chat session ended. Ticket marked as resolved.');
        const chatId = ticket.ticket_id || generateChatId();
        socketService.leaveRoom(chatId);
        onClose();
    };

    const handleIncomingAttachment = (data) => {
        const isForThisChat =
            (data.sender_id == agentId && data.receiver_id == vendorId) ||
            (data.sender_id == vendorId && data.receiver_id == agentId);
        if (!isForThisChat) return;
        // 🚫 prevent duplicate by ID
        setMessages(prev => {
            const alreadyExists = prev.some(msg => msg.id === data.id);
            if (alreadyExists) return prev;
            const isSentByCurrentUser = data.sender_id == vendorId;
            const newMessageObj = {
                id: data.id || Date.now(),
                text: '',
                sender: isSentByCurrentUser ? 'vendor' : 'agent',
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                type: data.message_type || 'image',
                sender_id: data.sender_id,
                receiver_id: data.receiver_id,
                sender_type: isSentByCurrentUser ? 'vendor' : 'agent',
                message_type: data.message_type || 'image',
                is_from_current_user: isSentByCurrentUser,
                image_url: imagePath(data.file_url)
            };
            return [...prev, newMessageObj];
        });
    };

    const renderMessageContent = (message) => {
        return (
            <>
                {message.image_url && (
                    <img
                        src={message.image_url}
                        alt="Attachment"
                        className="rounded-lg mb-2 max-w-full h-auto cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => window.open(imagePath(message.image_url), '_blank')}
                    />
                )}
                {message.text && <p>{message.text}</p>}
                <p className="text-xs mt-1 text-gray-500">{message.time}</p>
            </>
        );
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-2xl h-[80vh] flex flex-col bg-white border-0 shadow-2xl">
                {/* Header */}
                <div className="bg-gradient-to-r from-blue-500 to-indigo-500 p-4 border-b border-blue-200 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                        <div className="bg-white p-2 rounded-full shadow-md">
                            <MessageCircle className="h-5 w-5 text-blue-600" />
                        </div>
                        <div>
                            <div className="flex items-center space-x-2">
                                <h3 className="font-bold text-lg text-white">Live Chat</h3>
                                <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-400 animate-pulse' : 'bg-red-400'}`}></div>
                            </div>
                            <p className="text-xs text-blue-100">Ticket #{ticket?.ticket_id} • Active Support</p>
                        </div>
                    </div>
                    <div className="flex items-center space-x-2">
                        <span className={`text-xs px-2 py-1 rounded-full ${isConnected
                            ? 'bg-green-600/30 text-green-100'
                            : 'bg-red-600/30 text-red-100'
                            }`}>
                            {isConnected ? 'Connected' : 'Disconnected'}
                        </span>
                        <span className="text-xs text-blue-100 bg-blue-600/30 px-2 py-1 rounded-full">
                            Status: {connectionStatus}
                        </span>
                    </div>
                </div>

                {/* Agent Info & Messages */}
                <div className="flex-1 flex flex-col min-h-0">
                    {/* Agent Info Bar */}
                    <div className="bg-gradient-to-r from-slate-50 to-gray-50 px-4 py-3 border-b border-gray-200 flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                            <Avatar className="h-10 w-10 border-2 border-blue-200">
                                <AvatarFallback className="bg-blue-100 text-blue-800">
                                    {agentName.trim().charAt(0).toUpperCase()}
                                </AvatarFallback>
                            </Avatar>
                            <div>
                                <p className="font-semibold text-gray-900">{agentName}</p>
                                <p className="text-xs text-gray-500">
                                    {ticket?.issue_type === "technical_issue" ? "Technical" : "Account"} Support
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Messages Area */}
                    <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gradient-to-b from-white to-gray-50">
                        {messages.map((message) => {
                            const direction = getMessageDirection(message);
                            const isFromCurrentUser = direction === 'right';
                            return (
                                <div
                                    key={message.id}
                                    className={`flex ${isFromCurrentUser ? 'justify-end' : 'justify-start'}`}
                                >
                                    <div className={`max-w-xs lg:max-w-md p-4 rounded-2xl shadow-sm border ${isFromCurrentUser
                                        ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-br-none'
                                        : 'bg-white shadow-lg border-gray-200 rounded-bl-none'
                                        }`}>
                                        {renderMessageContent(message)}
                                    </div>
                                </div>
                            );
                        })}

                        {agentTyping && (
                            <div className="flex justify-start">
                                <div className="bg-white px-4 py-3 rounded-2xl shadow-lg border inline-flex space-x-1">
                                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                                    <span className="text-xs text-gray-500 ml-2">Agent is typing...</span>
                                </div>
                            </div>
                        )}

                        <div ref={messagesEndRef} />
                    </div>
                </div>

                {/* Input Area */}
                <div className="p-4 bg-white border-t border-gray-200">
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
                    <div className="flex flex-wrap gap-2 mb-2">
                        {[
                            'Could you please share the invoice?',
                            'Checking your status, please wait.',
                            'Your issue has been escalated.',
                            'Please share your booking ID.',
                            'We will resolve this within 24 hours.',
                            'Your payment has been processed.',
                            'Trek captain has been assigned.',
                            'Please check your email for details.',
                        ].map((reply) => (
                            <button
                                key={reply}
                                type="button"
                                className="px-3 py-1.5 bg-white/80 hover:bg-white border border-blue-200 hover:border-blue-300 text-xs text-blue-800 rounded-full shadow-sm hover:shadow-md transition-all duration-200"
                                onClick={() => {
                                    setNewMessage(reply);
                                    // Auto-send after a brief tick so state updates first
                                    setTimeout(() => {
                                        if (!isConnected) return;
                                        const success = socketService.sendMessage({
                                            sender_id: vendorId,
                                            receiver_id: agentId || '',
                                            sender_type: 'vendor',
                                            message: reply,
                                            message_type: 'text',
                                        });
                                        if (success) {
                                            setMessages(prev => [...prev, {
                                                id: Date.now(),
                                                text: reply,
                                                sender: 'vendor',
                                                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                                                type: 'text',
                                                sender_id: vendorId,
                                                receiver_id: agentId || '',
                                                sender_type: 'vendor',
                                                message_type: 'text',
                                                is_from_current_user: true,
                                            }]);
                                            setNewMessage('');
                                        }
                                    }, 0);
                                }}
                                disabled={!isConnected || isUploading}
                            >
                                {reply}
                            </button>
                        ))}
                    </div>

                    <div className="flex items-end space-x-3">
                        <div className="flex-1 relative">
                            <Input
                                value={newMessage}
                                onChange={(e) => setNewMessage(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && handleSendMessage()}
                                placeholder={`Type your message... ${!isConnected ? '(Not connected)' : ''}`}
                                className={`h-12 pr-12 focus-visible:ring-blue-500 bg-gray-50 border-gray-200 ${!isConnected ? 'opacity-70' : ''}`}
                                disabled={!isConnected || isUploading}
                            />
                            {/* Hidden file input */}
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                onChange={handleFileSelect}
                                className="hidden"
                            />
                            {/* Attachment button */}
                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                disabled={!isConnected || isUploading}
                                className="absolute right-12 top-1/2 -translate-y-1/2 text-gray-400 hover:text-blue-600 transition-colors disabled:opacity-50"
                            >
                                <Paperclip size={20} />
                            </button>
                            {/* Send button */}
                            <Button
                                type="button"
                                size="sm"
                                className="absolute right-2 top-1/2 -translate-y-1/2 h-9 w-9 p-0 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 disabled:opacity-50"
                                onClick={handleSendMessage}
                                disabled={(!newMessage.trim() && !selectedFile) || !isConnected || isUploading}
                            >
                                {isUploading ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                    <Send className="h-4 w-4" />
                                )}
                            </Button>
                        </div>
                    </div>
                    {!isConnected && (
                        <div className="mt-2 p-2 bg-yellow-50 border border-yellow-200 rounded-md">
                            <p className="text-xs text-yellow-700">
                                ⚠️ Not connected to chat server. Messages may not be delivered.
                            </p>
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default LiveChatModal;