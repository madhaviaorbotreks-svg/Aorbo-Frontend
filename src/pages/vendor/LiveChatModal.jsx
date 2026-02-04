import React, { useState, useEffect, useRef } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { MessageCircle, Send } from 'lucide-react';
import { toast } from 'sonner';
import { socketService } from '@/lib/socketService';

const LiveChatModal = ({ isOpen, onClose, ticket, vendorId, vendorName }) => {
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [agentTyping, setAgentTyping] = useState(false);
    const [isConnected, setIsConnected] = useState(false);
    const [connectionStatus, setConnectionStatus] = useState('disconnected');
    const messagesEndRef = useRef(null);

    // Add missing function
    const generateChatId = () => {
        return `chat_${vendorId}_${ticket?.assigned_to?.id || 'agent'}_${ticket?.ticket_id}`;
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
    
    // Add this function to LiveChatModal
    const testSocketConnection = async () => {
        const token = localStorage.getItem("aorboToken");
        // Test if server is reachable
        try {
            const response = await fetch(`${API_BASE_URL.replace('ws://', 'http://').replace('wss://', 'https://')}/health`);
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
            const token = localStorage.getItem('access_token') || '';
            console.log('Attempting socket connection with token:', token ? 'Token exists' : 'No token');
            
            if (token) {
                try {
                    socketService.connect(token);
                    setTimeout(() => {
                        const connected = socketService.isConnected();
                        console.log('Socket connection status after connect:', connected);
                        setIsConnected(connected);
                        setConnectionStatus(connected ? 'connected' : 'disconnected');
                    }, 100);
                    
                    socketService.on('chat_message', handleNewMessage); // Changed from 'new_message'
                    socketService.on('typing', handleTyping);
                    socketService.on('joined_room', handleUserJoined);
                    socketService.on('left_room', handleUserLeft);
                     
                    // Join chat room
                    const chatId = ticket.ticket_id || generateChatId();
                    console.log('Joining chat room:', chatId);
                    socketService.joinRoom(chatId);
                    
                    // Monitor connection status continuously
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
                        // Clean up listeners with correct event names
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
                    toast.error('Failed to connect to chat server');
                }
            } else {
                toast.error('Authentication token not found');
                console.error('No authentication token found in localStorage');
            }
        }
    }, [isOpen, vendorId, ticket]);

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

    // FIXED: Updated handleNewMessage to match SocketService data structure
    const handleNewMessage = (data) => {
        console.log('New message received via socket (RAW DATA):', data);
        const messageData = data.message || data;
        const chatId = data.chat_id || data.chatId;
        console.log('Processed message data:', { messageData, chatId });
        
        // Check if message is for this chat
        const isMessageForThisChat = 
            (messageData.sender_id === vendorId && messageData.receiver_id === ticket?.assigned_to?.id) ||
            (messageData.receiver_id === vendorId && messageData.sender_id === ticket?.assigned_to?.id) || chatId === ticket?.ticket_id;
        
        if (isMessageForThisChat) {
            const newMessageObj = {
                id: Date.now(),
                text: messageData.message || messageData.text || '',
                sender: messageData.sender_type === 'agent' || messageData.sender_type === 'admin' ? 'agent' : 'vendor',
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                type: messageData.message_type || 'text',
                sender_id: messageData.sender_id,
                receiver_id: messageData.receiver_id,
                sender_type: messageData.sender_type,
                message_type: messageData.message_type,
                chat_id: chatId
            };
            
            console.log('Adding message to state:', newMessageObj);
            setMessages(prev => [...prev, newMessageObj]);
            
            // Reset typing indicator if agent sent a message
            if (messageData.sender_type === 'agent' || messageData.sender_type === 'admin') {
                setAgentTyping(false);
            }
        } else {
            console.log('Message not for this chat:', {
                messageSender: messageData.sender_id,
                vendorId,
                messageReceiver: messageData.receiver_id,
                agentId: ticket?.assigned_to?.id
            });
        }
    };

    const handleTyping = (data) => {
        // console.log('Typing event received:', data);
        // Check if typing is for this chat
        if (data.chat_id === ticket?.ticket_id && data.sender_id === ticket?.assigned_to?.id) {
            setAgentTyping(data.is_typing);
        }
    };

    const handleUserJoined = (data) => {
        console.log('User joined room:', data);
        if (data.user_id === ticket?.assigned_to?.id || data.userId === ticket?.assigned_to?.id) {
            toast.info(`${ticket?.assigned_to?.name} joined the chat`);
        }
    };

    const handleUserLeft = (data) => {
        console.log('User left room:', data);
        if (data.user_id === ticket?.assigned_to?.id || data.userId === ticket?.assigned_to?.id) {
            toast.warning(`${ticket?.assigned_to?.name} left the chat`);
        }
    };

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSendMessage = () => {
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
                type: 'text'
            };
            
            setMessages(prev => [...prev, localMessage]);

            const success = socketService.sendMessage({
                sender_id: vendorId,
                receiver_id: ticket?.assigned_to?.id || '',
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

    const renderMessageContent = (message) => {
        return (
            <>
                <p>{message.text}</p>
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
                        <span className={`text-xs px-2 py-1 rounded-full ${
                            isConnected 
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
                                    {(ticket?.assigned_to?.name || "User").trim().charAt(0).toUpperCase()}
                                </AvatarFallback>
                            </Avatar>
                            <div>
                                <p className="font-semibold text-gray-900">{ticket?.assigned_to?.name || "User"}</p>
                                <p className="text-xs text-gray-500">
                                    {ticket?.issue_type === "technical_issue" ? "Technical" : "Account"} Support
                                </p>
                            </div>
                        </div>
                        <div className="text-xs text-gray-500">
                            <span>Socket ID: {socketService['socket']?.id || 'N/A'}</span>
                        </div>
                    </div>

                    {/* Messages Area */}
                    <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gradient-to-b from-white to-gray-50">
                        {messages.map((message) => (
                            <div 
                                key={message.id} 
                                className={`flex ${message.sender === 'vendor' ? 'justify-end' : 'justify-start'}`}
                            >
                                <div className={`max-w-xs lg:max-w-md p-4 rounded-2xl shadow-sm border ${
                                    message.sender === 'vendor'
                                        ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white'
                                        : 'bg-white shadow-lg border-gray-200'
                                }`}>
                                    {renderMessageContent(message)}
                                    <div className="text-xs opacity-75 mt-1">
                                        {message.sender_type || message.sender}
                                    </div>
                                </div>
                            </div>
                        ))}

                        {agentTyping && (
                            <div className="flex justify-start">
                                <div className="bg-white px-4 py-3 rounded-2xl shadow-lg border inline-flex space-x-1">
                                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                                </div>
                            </div>
                        )}

                        <div ref={messagesEndRef} />
                    </div>
                </div>

                {/* Input Area */}
                <div className="p-4 bg-white border-t border-gray-200">
                    <div className="flex flex-wrap gap-2 mb-2">
                        <button
                            type="button"
                            className="px-3 py-1.5 bg-white/80 hover:bg-white border border-blue-200 hover:border-blue-300 text-xs text-blue-800 rounded-full shadow-sm hover:shadow-md transition-all duration-200 flex items-center gap-1"
                            onClick={() => setNewMessage('Could you please share invoice?')}
                        >
                            Could you please share invoice?
                        </button>
                        <button
                            type="button"
                            className="px-3 py-1.5 bg-white/80 hover:bg-white border border-blue-200 hover:border-blue-300 text-xs text-blue-800 rounded-full shadow-sm hover:shadow-md transition-all duration-200 flex items-center gap-1"
                            onClick={() => setNewMessage('Checking status please')}
                        >
                            Checking status please
                        </button>
                        <button
                            type="button"
                            className="px-3 py-1.5 bg-white/80 hover:bg-white border border-blue-200 hover:border-blue-300 text-xs text-blue-800 rounded-full shadow-sm hover:shadow-md transition-all duration-200 flex items-center gap-1"
                            onClick={() => setNewMessage('Is there any report shipment?')}
                        >
                            Is there any report shipment?
                        </button>
                    </div>

                    <div className="flex items-end space-x-3">
                        <div className="flex-1 relative">
                            <Input
                                value={newMessage}
                                onChange={(e) => setNewMessage(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && handleSendMessage()}
                                placeholder={`Type your message... ${!isConnected ? '(Not connected)' : ''}`}
                                className={`h-12 pr-12 focus-visible:ring-blue-500 bg-gray-50 border-gray-200 ${!isConnected ? 'opacity-70' : ''}`}
                                disabled={!isConnected}
                            />
                            <Button
                                type="button"
                                size="sm"
                                className="absolute right-2 top-1/2 -translate-y-1/2 h-9 w-9 p-0 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 disabled:opacity-50"
                                onClick={handleSendMessage}
                                disabled={!newMessage.trim() || !isConnected}
                            >
                                <Send className="h-4 w-4" />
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