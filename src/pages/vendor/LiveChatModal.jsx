import React, { useState, useEffect, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { MessageCircle, Send, X, Phone, Minimize2, Paperclip, Image, FileText } from 'lucide-react';
import { toast } from 'sonner';

const LiveChatModal = ({ isOpen, onClose, ticket, vendorId, vendorName, vendorEmail }) => {
    const [messages, setMessages] = useState([
        { id: 1, text: `Hi! I've created Ticket #${ticket?.ticket_id} for "My GST credit is not in the dashboard"`, sender: 'vendor', time: '3:58 PM' },
        { id: 2, text: `Thanks for reaching out ${vendorName}. Can you please share your invoice number or phone number so I can check your order?`, sender: 'agent', time: '3:59 PM' }
    ]);
    const [newMessage, setNewMessage] = useState('');
    const [agentTyping, setAgentTyping] = useState(false);
    const [showAttachmentPreview, setShowAttachmentPreview] = useState(false);
    const [attachmentPreview, setAttachmentPreview] = useState(null);
    const messagesEndRef = useRef(null);
    const fileInputRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSendMessage = () => {
        if (newMessage.trim()) {
            const message = {
                id: Date.now(),
                text: newMessage,
                sender: 'vendor',
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                type: 'text'
            };
            console.log({
                sender_id: vendorId,
                receiver_id: ticket?.assigned_to?.id || '',
                chat_message: newMessage,
            });
            // const success = socketService.sendMessage({
            //     sender_id: vendorId,
            //     receiver_id: ticket?.assigned_to?.id || '',
            //     chat_message: newMessage,
            // });
            setMessages(prev => [...prev, message]);
            setNewMessage('');

            setTimeout(() => {
                setMessages(prev => [...prev, {
                    id: Date.now() + 1,
                    text: `Thanks ${vendorName}! Let me check that for you...`,
                    sender: 'agent',
                    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                    type: 'text'
                }]);
            }, 1500);
        }
    };

    const handleAttachment = (e) => {
        const file = e.target.files[0];
        if (file) {
            setAttachmentPreview({
                name: file.name,
                size: (file.size / 1024).toFixed(1) + ' KB',
                type: file.type.startsWith('image/') ? 'image' : 'file',
                url: URL.createObjectURL(file)
            });
            setShowAttachmentPreview(true);
        }
    };

    const sendAttachment = () => {
        if (attachmentPreview) {
            const message = {
                id: Date.now(),
                text: attachmentPreview.name,
                sender: 'vendor',
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                type: attachmentPreview.type,
                url: attachmentPreview.url,
                size: attachmentPreview.size
            };
            setMessages(prev => [...prev, message]);
            setShowAttachmentPreview(false);
            setAttachmentPreview(null);
            fileInputRef.current.value = '';

            // Simulate agent response
            setTimeout(() => {
                setMessages(prev => [...prev, {
                    id: Date.now() + 1,
                    text: 'Thanks for the file! Let me review it.',
                    sender: 'agent',
                    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                    type: 'text'
                }]);
            }, 1500);
        }
    };

    const handleCloseChat = () => {
        toast.success('Chat session ended. Ticket marked as resolved.');
        onClose();
    };

    const renderMessageContent = (message) => {
        if (message.type === 'image') {
            return (
                <div className="w-48">
                    <img src={message.url} alt="attachment" className="w-full h-32 object-cover rounded-lg" />
                    <p className="text-xs text-gray-500 mt-1 truncate">{message.text}</p>
                </div>
            );
        }
        if (message.type === 'file') {
            return (
                <div className="flex items-center space-x-2 p-2 bg-blue-50 rounded-lg">
                    <FileText className="h-5 w-5 text-blue-500 flex-shrink-0" />
                    <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium truncate">{message.text}</p>
                        <p className="text-xs text-gray-500">{message.size}</p>
                    </div>
                </div>
            );
        }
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
                <DialogHeader className="bg-gradient-to-r from-blue-500 to-indigo-500 p-4 border-b border-blue-200 flex items-center justify-between mt-2">
                    <div className="flex items-center space-x-3">
                        <div className="bg-white p-2 rounded-full shadow-md">
                            <MessageCircle className="h-5 w-5 text-blue-600" />
                        </div>
                        <div>
                            <div className="flex items-center space-x-2">
                                <h3 className="font-bold text-lg text-white">Live Chat</h3>
                                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                            </div>
                            <p className="text-xs text-blue-100">Ticket #{ticket?.ticket_id} • Active Support</p>
                        </div>
                    </div>

                </DialogHeader>

                {/* Agent Info & Messages */}
                <div className="flex-1 flex flex-col min-h-0">
                    {/* Agent Info Bar */}
                    <div className="bg-gradient-to-r from-slate-50 to-gray-50 px-4 py-3 border-b border-gray-200 flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                            <Avatar className="h-10 w-10 border-2 border-blue-200">
                                <AvatarImage src="/agent-avatar.jpg" />
                                <AvatarFallback className="bg-blue-100 text-blue-800">{(ticket?.assigned_to?.name || "User").trim().charAt(0).toUpperCase()}</AvatarFallback>
                            </Avatar>
                            <div>
                                <p className="font-semibold text-gray-900">{ticket?.assigned_to?.name || "User"}</p>
                                <p className="text-xs text-gray-500">{ticket?.issue_type=== "technical_issue" ? "Technical": "Account"} Support</p>
                            </div>
                        </div>
                        <div className="text-xs text-gray-500">
                            <span>42s ago</span>
                        </div>
                    </div>

                    {/* Messages Area */}
                    <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gradient-to-b from-white to-gray-50">
                        {messages.map((message) => (
                            <div key={message.id} className={`flex ${message.sender === 'vendor' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-xs lg:max-w-md p-4 rounded-2xl shadow-sm border ${message.sender === 'vendor'
                                    ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white'
                                    : 'bg-white shadow-lg border-gray-200'}`}>
                                    {renderMessageContent(message)}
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
                    {showAttachmentPreview && (
                        <div className="mb-3 p-3 bg-blue-50 border border-blue-200 rounded-xl flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                                {attachmentPreview.type === 'image' ? (
                                    <Image className="h-8 w-8 text-blue-500" />
                                ) : (
                                    <FileText className="h-8 w-8 text-blue-500" />
                                )}
                                <div>
                                    <p className="font-medium text-sm">{attachmentPreview.name}</p>
                                    <p className="text-xs text-gray-500">{attachmentPreview.size}</p>
                                </div>
                            </div>
                            <div className="flex space-x-2">
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    className="h-8"
                                    onClick={sendAttachment}
                                >
                                    Send
                                </Button>
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="ghost"
                                    className="h-8 p-0 w-8"
                                    onClick={() => {
                                        setShowAttachmentPreview(false);
                                        setAttachmentPreview(null);
                                        fileInputRef.current.value = '';
                                    }}
                                >
                                    <X className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                    )}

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
                        {/* <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="h-12 w-12 p-0 text-gray-500 hover:text-blue-500 hover:bg-blue-50"
                            onClick={() => fileInputRef.current.click()}
                        >
                            <Paperclip className="h-5 w-5" />
                        </Button> */}

                        <div className="flex-1 relative">
                            {/* <Input
                                ref={fileInputRef}
                                type="file"
                                className="hidden"
                                accept="image/*,.pdf,.doc,.docx"
                                onChange={handleAttachment}
                            /> */}
                            <Input
                                value={newMessage}
                                onChange={(e) => setNewMessage(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && handleSendMessage()}
                                placeholder="Type your message..."
                                className="h-12 pr-12 focus-visible:ring-blue-500 bg-gray-50 border-gray-200"
                            />
                            <Button
                                type="button"
                                size="sm"
                                className="absolute right-2 top-1/2 -translate-y-1/2 h-9 w-9 p-0 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700"
                                onClick={handleSendMessage}
                                disabled={!newMessage.trim()}
                            >
                                <Send className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                    {/* <p className="text-xs text-gray-500 mt-2 flex items-center gap-1">
                        <Paperclip className="h-3 w-3" />
                        Press Enter to send • Supports images, PDF, Word docs
                    </p> */}
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default LiveChatModal;
