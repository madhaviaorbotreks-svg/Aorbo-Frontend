import React, { useState, useEffect } from "react";
import { toast } from "sonner";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    MessageSquare,
    Send,
    User,
    Calendar,
    AlertCircle,
    CheckCircle,
    Clock,
    Loader2,
    Plus,
    Eye,
    Reply,
    Archive,
    Trash2,
    Filter,
    Search,
} from "lucide-react";
import { apiVendor } from "@/lib/api";

const Messages = () => {
    const [messages, setMessages] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
    const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
    const [selectedMessage, setSelectedMessage] = useState(null);
    const [unreadCount, setUnreadCount] = useState(0);
    const [filter, setFilter] = useState("all");
    const [searchTerm, setSearchTerm] = useState("");

    // Form state for new message
    const [formData, setFormData] = useState({
        recipient_type: "customer",
        recipient_id: "",
        subject: "",
        message: "",
        priority: "normal",
        message_type: "general",
    });

    // Fetch messages data
    const fetchMessages = async () => {
        try {
            setIsLoading(true);
            setError(null);
            
            const response = await apiVendor.getMessages({ filter, search: searchTerm });
            
            if (response.success) {
                setMessages(response.data.messages || []);
                setUnreadCount(response.data.unread_count || 0);
            } else {
                throw new Error(response.message || "Failed to fetch messages");
            }
        } catch (error) {
            console.error("Messages fetch error:", error);
            setError(error.message);
            toast.error("Failed to load messages");
        } finally {
            setIsLoading(false);
        }
    };

    // Create new message
    const createMessage = async () => {
        try {
            if (!formData.subject || !formData.message) {
                toast.error("Please fill in all required fields");
                return;
            }

            const response = await apiVendor.createMessage(formData);
            
            if (response.success) {
                toast.success("Message sent successfully");
                setIsCreateDialogOpen(false);
                setFormData({
                    recipient_type: "customer",
                    recipient_id: "",
                    subject: "",
                    message: "",
                    priority: "normal",
                    message_type: "general",
                });
                fetchMessages(); // Refresh data
            } else {
                throw new Error(response.message || "Failed to send message");
            }
        } catch (error) {
            console.error("Create message error:", error);
            toast.error("Failed to send message");
        }
    };

    // Mark message as read
    const markAsRead = async (messageId) => {
        try {
            const response = await apiVendor.markMessageAsRead(messageId);
            
            if (response.success) {
                fetchMessages(); // Refresh data
            } else {
                throw new Error(response.message || "Failed to mark message as read");
            }
        } catch (error) {
            console.error("Mark as read error:", error);
            toast.error("Failed to mark message as read");
        }
    };

    // Reply to message
    const replyToMessage = async (messageId, replyText) => {
        try {
            const response = await apiVendor.replyToMessage(messageId, { reply: replyText });
            
            if (response.success) {
                toast.success("Reply sent successfully");
                fetchMessages(); // Refresh data
            } else {
                throw new Error(response.message || "Failed to send reply");
            }
        } catch (error) {
            console.error("Reply error:", error);
            toast.error("Failed to send reply");
        }
    };

    // Load data on component mount
    useEffect(() => {
        fetchMessages();
    }, [filter, searchTerm]);

    // Format date
    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString("en-IN", {
            year: "numeric",
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    // Get priority badge variant
    const getPriorityBadgeVariant = (priority) => {
        switch (priority) {
            case "high":
                return "destructive";
            case "normal":
                return "default";
            case "low":
                return "secondary";
            default:
                return "default";
        }
    };

    // Get message type badge variant
    const getMessageTypeBadgeVariant = (type) => {
        switch (type) {
            case "support":
                return "destructive";
            case "booking":
                return "default";
            case "general":
                return "secondary";
            default:
                return "secondary";
        }
    };

    // Get status badge variant
    const getStatusBadgeVariant = (status) => {
        switch (status) {
            case "unread":
                return "destructive";
            case "read":
                return "default";
            case "replied":
                return "outline";
            default:
                return "secondary";
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-center">
                    <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">Error Loading Messages</h3>
                    <p className="text-gray-500 mb-4">{error}</p>
                    <Button onClick={fetchMessages}>Try Again</Button>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold">Messages</h1>
                    <p className="text-gray-500">Manage your communications</p>
                </div>
                <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                    <DialogTrigger asChild>
                        <Button>
                            <Plus className="mr-2 h-4 w-4" />
                            New Message
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-md">
                        <DialogHeader>
                            <DialogTitle>Send New Message</DialogTitle>
                            <DialogDescription>
                                Send a message to customers or support team
                            </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                            <div>
                                <Label htmlFor="recipient_type">Recipient Type</Label>
                                <Select
                                    value={formData.recipient_type}
                                    onValueChange={(value) => setFormData({ ...formData, recipient_type: value })}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="customer">Customer</SelectItem>
                                        <SelectItem value="support">Support Team</SelectItem>
                                        <SelectItem value="admin">Admin</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div>
                                <Label htmlFor="subject">Subject</Label>
                                <Input
                                    id="subject"
                                    placeholder="Enter message subject"
                                    value={formData.subject}
                                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                                />
                            </div>

                            <div>
                                <Label htmlFor="message">Message</Label>
                                <Textarea
                                    id="message"
                                    placeholder="Enter your message"
                                    value={formData.message}
                                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                                    rows={4}
                                />
                            </div>

                            <div>
                                <Label htmlFor="priority">Priority</Label>
                                <Select
                                    value={formData.priority}
                                    onValueChange={(value) => setFormData({ ...formData, priority: value })}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="low">Low</SelectItem>
                                        <SelectItem value="normal">Normal</SelectItem>
                                        <SelectItem value="high">High</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div>
                                <Label htmlFor="message_type">Message Type</Label>
                                <Select
                                    value={formData.message_type}
                                    onValueChange={(value) => setFormData({ ...formData, message_type: value })}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="general">General</SelectItem>
                                        <SelectItem value="support">Support</SelectItem>
                                        <SelectItem value="booking">Booking Related</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                                Cancel
                            </Button>
                            <Button onClick={createMessage}>
                                <Send className="mr-2 h-4 w-4" />
                                Send Message
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>

            {/* Message Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Messages</CardTitle>
                        <MessageSquare className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{messages.length}</div>
                        <p className="text-xs text-muted-foreground">
                            All time
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Unread Messages</CardTitle>
                        <AlertCircle className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-red-600">{unreadCount}</div>
                        <p className="text-xs text-muted-foreground">
                            Require attention
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">High Priority</CardTitle>
                        <AlertCircle className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-orange-600">
                            {messages.filter(m => m.priority === "high").length}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Urgent messages
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Replied</CardTitle>
                        <CheckCircle className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-green-600">
                            {messages.filter(m => m.status === "replied").length}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Messages with replies
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Filters and Search */}
            <Card>
                <CardHeader>
                    <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2">
                                <Filter className="h-4 w-4" />
                                <Select value={filter} onValueChange={setFilter}>
                                    <SelectTrigger className="w-32">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All</SelectItem>
                                        <SelectItem value="unread">Unread</SelectItem>
                                        <SelectItem value="read">Read</SelectItem>
                                        <SelectItem value="high_priority">High Priority</SelectItem>
                                        <SelectItem value="support">Support</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                            <Input
                                placeholder="Search messages..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-10 w-64"
                            />
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    {messages.length === 0 ? (
                        <div className="text-center py-8">
                            <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                            <h3 className="text-lg font-semibold mb-2">No Messages Found</h3>
                            <p className="text-gray-500 mb-4">
                                {searchTerm ? "No messages match your search." : "You don't have any messages yet."}
                            </p>
                            {!searchTerm && (
                                <Button onClick={() => setIsCreateDialogOpen(true)}>
                                    <Plus className="mr-2 h-4 w-4" />
                                    Send First Message
                                </Button>
                            )}
                        </div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>From/To</TableHead>
                                    <TableHead>Subject</TableHead>
                                    <TableHead>Type</TableHead>
                                    <TableHead>Priority</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {messages.map((message) => (
                                    <TableRow 
                                        key={message.id}
                                        className={message.status === "unread" ? "bg-blue-50" : ""}
                                    >
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <User className="h-4 w-4 text-gray-500" />
                                                <span className="font-medium">
                                                    {message.sender_name || message.recipient_name}
                                                </span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="font-medium">
                                            {message.subject}
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={getMessageTypeBadgeVariant(message.message_type)}>
                                                {message.message_type}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={getPriorityBadgeVariant(message.priority)}>
                                                {message.priority}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={getStatusBadgeVariant(message.status)}>
                                                {message.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <Calendar className="h-4 w-4 text-gray-500" />
                                                {formatDate(message.created_at)}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => {
                                                        setSelectedMessage(message);
                                                        setIsViewDialogOpen(true);
                                                        if (message.status === "unread") {
                                                            markAsRead(message.id);
                                                        }
                                                    }}
                                                >
                                                    <Eye className="h-4 w-4" />
                                                </Button>
                                                {message.status !== "replied" && (
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => {
                                                            setSelectedMessage(message);
                                                            setIsViewDialogOpen(true);
                                                        }}
                                                    >
                                                        <Reply className="h-4 w-4" />
                                                    </Button>
                                                )}
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>

            {/* View Message Details Dialog */}
            <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Message Details</DialogTitle>
                        <DialogDescription>
                            View and reply to this message
                        </DialogDescription>
                    </DialogHeader>
                    {selectedMessage && (
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label className="text-sm font-medium">From</Label>
                                    <p className="text-sm text-gray-600">{selectedMessage.sender_name}</p>
                                </div>
                                <div>
                                    <Label className="text-sm font-medium">To</Label>
                                    <p className="text-sm text-gray-600">{selectedMessage.recipient_name}</p>
                                </div>
                                <div>
                                    <Label className="text-sm font-medium">Subject</Label>
                                    <p className="text-sm font-semibold">{selectedMessage.subject}</p>
                                </div>
                                <div>
                                    <Label className="text-sm font-medium">Date</Label>
                                    <p className="text-sm text-gray-600">{formatDate(selectedMessage.created_at)}</p>
                                </div>
                                <div>
                                    <Label className="text-sm font-medium">Priority</Label>
                                    <Badge variant={getPriorityBadgeVariant(selectedMessage.priority)}>
                                        {selectedMessage.priority}
                                    </Badge>
                                </div>
                                <div>
                                    <Label className="text-sm font-medium">Type</Label>
                                    <Badge variant={getMessageTypeBadgeVariant(selectedMessage.message_type)}>
                                        {selectedMessage.message_type}
                                    </Badge>
                                </div>
                            </div>

                            <div>
                                <Label className="text-sm font-medium">Message</Label>
                                <div className="mt-2 p-4 bg-gray-50 rounded-md">
                                    <p className="text-sm text-gray-700 whitespace-pre-wrap">
                                        {selectedMessage.message}
                                    </p>
                                </div>
                            </div>

                            {selectedMessage.replies && selectedMessage.replies.length > 0 && (
                                <div>
                                    <Label className="text-sm font-medium">Replies</Label>
                                    <div className="mt-2 space-y-2">
                                        {selectedMessage.replies.map((reply, index) => (
                                            <div key={index} className="p-3 bg-blue-50 rounded-md">
                                                <div className="flex justify-between items-start mb-2">
                                                    <span className="text-sm font-medium">{reply.sender_name}</span>
                                                    <span className="text-xs text-gray-500">
                                                        {formatDate(reply.created_at)}
                                                    </span>
                                                </div>
                                                <p className="text-sm text-gray-700">{reply.reply}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {selectedMessage.status !== "replied" && (
                                <div>
                                    <Label className="text-sm font-medium">Reply</Label>
                                    <Textarea
                                        placeholder="Type your reply..."
                                        className="mt-2"
                                        rows={3}
                                        id="reply-text"
                                    />
                                </div>
                            )}
                        </div>
                    )}
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsViewDialogOpen(false)}>
                            Close
                        </Button>
                        {selectedMessage && selectedMessage.status !== "replied" && (
                            <Button onClick={() => {
                                const replyText = document.getElementById("reply-text")?.value;
                                if (replyText) {
                                    replyToMessage(selectedMessage.id, replyText);
                                    setIsViewDialogOpen(false);
                                } else {
                                    toast.error("Please enter a reply");
                                }
                            }}>
                                <Reply className="mr-2 h-4 w-4" />
                                Send Reply
                            </Button>
                        )}
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default Messages;
