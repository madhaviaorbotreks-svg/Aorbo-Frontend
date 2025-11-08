import { useState, useEffect, useRef } from "react";
import { MessageSquare, Send, Search, X } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { apiAdmin } from "@/lib/api";
import socketService from "@/services/socketService";
import { toast } from "sonner";

export default function Chats() {
    const [chats, setChats] = useState([]);
    const [selectedChat, setSelectedChat] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState("");
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const messagesEndRef = useRef(null);

    // Get current user from localStorage
    const user = JSON.parse(localStorage.getItem("aorboUser") || "{}");

    useEffect(() => {
        fetchChats();

        // Connect to Socket.IO
        socketService.connect("admin", user.id);

        // Listen for new messages
        socketService.onMessageReceived((message) => {
            console.log("Message received:", message);

            if (selectedChat && message.chatId === selectedChat.id) {
                setMessages((prev) => [...prev, message]);
                scrollToBottom();

                // Mark as read if chat is open
                socketService.markMessagesAsRead(selectedChat.id, "admin");
            }

            // Update chat list
            fetchChats();
        });

        socketService.onMessagesMarkedRead((data) => {
            console.log("Messages marked as read:", data);
            if (selectedChat && data.chatId === selectedChat.id) {
                setMessages((prev) =>
                    prev.map((msg) =>
                        msg.senderType === "customer" ? { ...msg, isRead: true } : msg
                    )
                );
            }
        });

        return () => {
            socketService.removeAllListeners();
            socketService.disconnect();
        };
    }, []);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    const fetchChats = async () => {
        try {
            setLoading(true);
            const queryParams = new URLSearchParams({
                limit: 50,
                ...(searchTerm && { search: searchTerm })
            }).toString();
            const response = await apiAdmin.get(
                `/api/admin/chats${queryParams ? `?${queryParams}` : ""}`
            );

            if (response.success) {
                setChats(response.data.chats);
            }
        } catch (error) {
            console.error("Error fetching chats:", error);
            toast.error("Failed to load chats");
        } finally {
            setLoading(false);
        }
    };

    const fetchMessages = async (chatId) => {
        try {
            const response = await apiAdmin.get(`/api/admin/chats/${chatId}/messages`);

            if (response.success) {
                setMessages(response.data.messages);
                socketService.joinChat(chatId);
                socketService.markMessagesAsRead(chatId, "admin");
            }
        } catch (error) {
            console.error("Error fetching messages:", error);
            toast.error("Failed to load messages");
        }
    };

    const handleSelectChat = async (chat) => {
        setSelectedChat(chat);
        await fetchMessages(chat.id);
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();

        if (!newMessage.trim() || !selectedChat) return;

        setSending(true);
        try {
            socketService.sendMessage(
                selectedChat.id,
                newMessage.trim(),
                "admin",
                user.id
            );

            setNewMessage("");
        } catch (error) {
            console.error("Error sending message:", error);
            toast.error("Failed to send message");
        } finally {
            setSending(false);
        }
    };

    const filteredChats = chats.filter((chat) => {
        if (!searchTerm) return true;
        const customerName = chat.customer?.name?.toLowerCase() || "";
        const customerPhone = chat.customer?.phone || "";
        const customerEmail = chat.customer?.email?.toLowerCase() || "";
        const search = searchTerm.toLowerCase();

        return (
            customerName.includes(search) ||
            customerPhone.includes(search) ||
            customerEmail.includes(search)
        );
    });

    return (
        <div className="h-[calc(100vh-8rem)]">
            <div className="mb-6">
                <h1 className="text-3xl font-bold text-gray-900">Customer Chats</h1>
                <p className="text-gray-600 mt-2">
                    Communicate with customers in real-time
                </p>
            </div>

            <div className="grid grid-cols-12 gap-6 h-[calc(100%-5rem)]">
                {/* Chat List */}
                <Card className="col-span-4 flex flex-col">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <MessageSquare className="h-5 w-5" />
                            Conversations
                        </CardTitle>
                        <div className="relative mt-2">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                            <Input
                                placeholder="Search customers..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-10"
                            />
                        </div>
                    </CardHeader>
                    <CardContent className="flex-1 overflow-hidden p-0">
                        <ScrollArea className="h-full">
                            {loading ? (
                                <div className="p-4 text-center text-gray-500">
                                    Loading chats...
                                </div>
                            ) : filteredChats.length === 0 ? (
                                <div className="p-4 text-center text-gray-500">
                                    No chats found
                                </div>
                            ) : (
                                <div className="divide-y">
                                    {filteredChats.map((chat) => (
                                        <div
                                            key={chat.id}
                                            onClick={() => handleSelectChat(chat)}
                                            className={`p-4 cursor-pointer hover:bg-gray-50 transition-colors ${
                                                selectedChat?.id === chat.id
                                                    ? "bg-blue-50 border-l-4 border-blue-500"
                                                    : ""
                                            }`}
                                        >
                                            <div className="flex items-start justify-between">
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-2">
                                                        <h3 className="font-semibold text-gray-900">
                                                            {chat.customer?.name || "Unknown"}
                                                        </h3>
                                                        {chat.unreadAdminCount > 0 && (
                                                            <Badge variant="destructive" className="text-xs">
                                                                {chat.unreadAdminCount}
                                                            </Badge>
                                                        )}
                                                    </div>
                                                    <p className="text-sm text-gray-500">
                                                        {chat.customer?.phone}
                                                    </p>
                                                    {chat.lastMessage && (
                                                        <p className="text-sm text-gray-600 mt-1 truncate">
                                                            {chat.lastMessage.message}
                                                        </p>
                                                    )}
                                                </div>
                                                <div className="text-xs text-gray-400">
                                                    {chat.lastMessageAt
                                                        ? new Date(chat.lastMessageAt).toLocaleDateString()
                                                        : ""}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </ScrollArea>
                    </CardContent>
                </Card>

                {/* Chat Window */}
                <Card className="col-span-8 flex flex-col">
                    {selectedChat ? (
                        <>
                            <CardHeader className="border-b">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <CardTitle>{selectedChat.customer?.name}</CardTitle>
                                        <p className="text-sm text-gray-500 mt-1">
                                            {selectedChat.customer?.phone}
                                        </p>
                                    </div>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => {
                                            setSelectedChat(null);
                                            setMessages([]);
                                        }}
                                    >
                                        <X className="h-4 w-4" />
                                    </Button>
                                </div>
                            </CardHeader>

                            <CardContent className="flex-1 overflow-hidden p-4">
                                <ScrollArea className="h-full pr-4">
                                    <div className="space-y-4">
                                        {messages.map((message) => (
                                            <div
                                                key={message.id}
                                                className={`flex ${
                                                    message.senderType === "admin"
                                                        ? "justify-end"
                                                        : "justify-start"
                                                }`}
                                            >
                                                <div
                                                    className={`max-w-[70%] rounded-lg p-3 ${
                                                        message.senderType === "admin"
                                                            ? "bg-blue-500 text-white"
                                                            : "bg-gray-100 text-gray-900"
                                                    }`}
                                                >
                                                    <p className="text-sm">{message.message}</p>
                                                    <p
                                                        className={`text-xs mt-1 ${
                                                            message.senderType === "admin"
                                                                ? "text-blue-100"
                                                                : "text-gray-500"
                                                        }`}
                                                    >
                                                        {new Date(message.createdAt).toLocaleTimeString()}
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                        <div ref={messagesEndRef} />
                                    </div>
                                </ScrollArea>
                            </CardContent>

                            <div className="border-t p-4">
                                <form onSubmit={handleSendMessage} className="flex gap-2">
                                    <Input
                                        placeholder="Type a message..."
                                        value={newMessage}
                                        onChange={(e) => setNewMessage(e.target.value)}
                                        disabled={sending}
                                        className="flex-1"
                                    />
                                    <Button type="submit" disabled={sending || !newMessage.trim()}>
                                        <Send className="h-4 w-4" />
                                    </Button>
                                </form>
                            </div>
                        </>
                    ) : (
                        <div className="flex-1 flex items-center justify-center text-gray-500">
                            <div className="text-center">
                                <MessageSquare className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                                <p>Select a conversation to start chatting</p>
                            </div>
                        </div>
                    )}
                </Card>
            </div>
        </div>
    );
}
