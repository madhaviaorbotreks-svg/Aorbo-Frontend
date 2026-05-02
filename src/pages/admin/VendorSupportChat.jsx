import { useState, useEffect, useRef, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MessageSquare, Send, RefreshCw, User, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { apiVendorSupport } from "@/lib/api";
import { socketService } from "@/lib/socketService";
import { useAuth } from "@/contexts/AuthContext";

const STATUS_COLORS = {
    pending:     "bg-yellow-100 text-yellow-700",
    open:        "bg-blue-100 text-blue-700",
    in_progress: "bg-purple-100 text-purple-700",
    resolved:    "bg-green-100 text-green-700",
    closed:      "bg-gray-100 text-gray-700",
    escalated:   "bg-red-100 text-red-700",
    active:      "bg-teal-100 text-teal-700",
};

const PRIORITY_COLORS = {
    low:    "bg-gray-100 text-gray-600",
    medium: "bg-orange-100 text-orange-600",
    high:   "bg-red-100 text-red-600",
    urgent: "bg-red-200 text-red-800",
};

export default function VendorSupportChat() {
    const { user } = useAuth();
    const [tickets, setTickets]               = useState([]);
    const [agents, setAgents]                 = useState([]);
    const [selectedTicket, setSelectedTicket] = useState(null);
    const [messages, setMessages]             = useState([]);
    const [newMessage, setNewMessage]         = useState("");
    const [loading, setLoading]               = useState(false);
    const [msgLoading, setMsgLoading]         = useState(false);
    const [filterStatus, setFilterStatus]     = useState("all");
    const [socketReady, setSocketReady]       = useState(false);
    const messagesEndRef = useRef(null);
    const selectedTicketRef = useRef(null);

    useEffect(() => { selectedTicketRef.current = selectedTicket; }, [selectedTicket]);

    // ── Socket setup ─────────────────────────────────────────────────────────
    useEffect(() => {
        const token = localStorage.getItem("aorboToken");
        if (!token) return;
        socketService.connect(token);
        const unsubStatus = socketService.onConnectionStatusChange(setSocketReady);
        setSocketReady(socketService.isConnected());
        socketService.on("chat_message", handleIncomingMessage);
        socketService.on("receive_attachment", handleIncomingMessage);
        return () => {
            socketService.off("chat_message", handleIncomingMessage);
            socketService.off("receive_attachment", handleIncomingMessage);
            unsubStatus();
        };
    }, []);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    useEffect(() => {
        fetchTickets();
        fetchAgents();
    }, []);

    const fetchTickets = async () => {
        setLoading(true);
        try {
            const params = filterStatus !== "all" ? { status: filterStatus } : {};
            const res = await apiVendorSupport.getTickets(params);
            setTickets(res.data || []);
        } catch (e) {
            console.error("fetchTickets:", e);
            toast.error("Failed to load tickets");
        } finally {
            setLoading(false);
        }
    };

    const fetchAgents = async () => {
        try {
            const res = await apiVendorSupport.getAgents();
            setAgents(res.data || []);
        } catch (e) {
            console.error("fetchAgents:", e);
        }
    };

    const handleSelectTicket = async (ticket) => {
        if (selectedTicketRef.current) socketService.leaveRoom(selectedTicketRef.current.id);
        setSelectedTicket(ticket);
        setMessages([]);
        socketService.joinRoom(ticket.id);
        if (!ticket.assigned_to) return;
        const vendorUserId = ticket.vendor?.user_id;
        if (!vendorUserId) return;
        setMsgLoading(true);
        try {
            const res = await apiVendorSupport.getMessages(vendorUserId, ticket.assigned_to);
            setMessages(res.data || []);
        } catch (e) {
            console.error("loadMessages:", e);
        } finally {
            setMsgLoading(false);
        }
    };

    const handleIncomingMessage = useCallback((data) => {
        const msg = data.message || data;
        const ticket = selectedTicketRef.current;
        if (!ticket) return;
        const vendorUserId = ticket.vendor?.user_id;
        const agentId = ticket.assigned_to;
        // Accept any message between vendor and agent in either direction
        const isRelevant =
            (String(msg.sender_id) === String(vendorUserId) && String(msg.receiver_id) === String(agentId)) ||
            (String(msg.sender_id) === String(agentId)      && String(msg.receiver_id) === String(vendorUserId)) ||
            (String(msg.sender_id) === String(user?.id)     && String(msg.receiver_id) === String(vendorUserId)) ||
            (String(msg.sender_id) === String(vendorUserId) && String(msg.receiver_id) === String(user?.id));
        if (!isRelevant) return;
        setMessages((prev) => {
            if (prev.some((m) => String(m.id) === String(msg.id))) return prev;
            return [...prev, {
                id:          msg.id || Date.now(),
                sender_id:   msg.sender_id,
                receiver_id: msg.receiver_id,
                message:     msg.message || msg.text || "",
                sender_type: msg.sender_type || "agent",
                file_url:    msg.file_url || null,
                createdAt:   msg.createdAt || new Date().toISOString(),
            }];
        });
    }, [user?.id]);

    const handleAssignAgent = async (ticketId, agentId) => {
        try {
            const res = await apiVendorSupport.assignAgent(ticketId, agentId);
            toast.success("Agent assigned");
            const updated = res.data;
            setTickets((prev) => prev.map((t) => t.id === ticketId ? updated : t));
            if (selectedTicket?.id === ticketId) {
                setSelectedTicket(updated);
                const vendorUserId = updated.vendor?.user_id;
                if (vendorUserId) {
                    const msgRes = await apiVendorSupport.getMessages(vendorUserId, parseInt(agentId));
                    setMessages(msgRes.data || []);
                }
            }
        } catch (e) {
            toast.error("Failed to assign agent");
        }
    };

    const handleUpdateStatus = async (ticketId, status) => {
        try {
            console.log(`🔄 Updating ticket ${ticketId} to status: ${status}`);
            const response = await apiVendorSupport.updateStatus(ticketId, status, null);
            console.log(`✅ Status update response:`, response);
            toast.success("Status updated");
            setTickets((prev) => prev.map((t) => t.id === ticketId ? { ...t, status } : t));
            if (selectedTicket?.id === ticketId) setSelectedTicket((prev) => ({ ...prev, status }));
        } catch (e) {
            console.error(`❌ Failed to update status to ${status}:`, e);
            toast.error(`Failed to update status to ${status}: ${e.message || 'Unknown error'}`);
        }
    };

    const handleSendMessage = () => {
        if (!newMessage.trim()) return;
        if (!selectedTicket?.assigned_to) { toast.error("Assign an agent first"); return; }
        const vendorUserId = selectedTicket.vendor?.user_id;
        if (!vendorUserId) { toast.error("Cannot resolve vendor account"); return; }
        const agentId = user?.id;
        const success = socketService.sendMessage({
            sender_id:    agentId,
            receiver_id:  vendorUserId,
            sender_type:  "agent",
            message:      newMessage,
            message_type: "text",
        });
        if (success) {
            setMessages((prev) => [...prev, {
                id:          Date.now(),
                sender_id:   agentId,
                receiver_id: vendorUserId,
                message:     newMessage,
                sender_type: "agent",
                createdAt:   new Date().toISOString(),
            }]);
            setNewMessage("");
        } else {
            toast.error("Socket not connected");
        }
    };

    const filteredTickets = filterStatus === "all" ? tickets : tickets.filter((t) => t.status === filterStatus);

    return (
        <div className="flex h-[calc(100vh-80px)] gap-4 p-4 bg-gray-50">

            {/* ── Left: ticket list ── */}
            <div className="w-80 flex flex-col gap-3 flex-shrink-0">
                <div className="flex items-center justify-between">
                    <h2 className="text-lg font-bold">Vendor Support</h2>
                    <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${socketReady ? "bg-green-500" : "bg-red-400"}`} title={socketReady ? "Connected" : "Disconnected"} />
                        <Button size="sm" variant="outline" onClick={fetchTickets}><RefreshCw className="h-3.5 w-3.5" /></Button>
                    </div>
                </div>

                <Select value={filterStatus} onValueChange={setFilterStatus}>
                    <SelectTrigger className="h-8 text-sm"><SelectValue placeholder="Filter status" /></SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Tickets</SelectItem>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="open">Open</SelectItem>
                        <SelectItem value="in_progress">In Progress</SelectItem>
                        <SelectItem value="resolved">Resolved</SelectItem>
                        <SelectItem value="escalated">Escalated</SelectItem>
                        <SelectItem value="closed">Closed</SelectItem>
                    </SelectContent>
                </Select>

                <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                    {loading && <p className="text-center text-gray-400 text-sm py-6">Loading...</p>}
                    {!loading && filteredTickets.length === 0 && (
                        <div className="text-center text-gray-400 py-10">
                            <AlertCircle className="h-8 w-8 mx-auto mb-2 opacity-40" />
                            <p className="text-sm">No tickets found</p>
                        </div>
                    )}
                    {filteredTickets.map((ticket) => (
                        <Card
                            key={ticket.id}
                            onClick={() => handleSelectTicket(ticket)}
                            className={`cursor-pointer transition-all hover:shadow-md ${selectedTicket?.id === ticket.id ? "ring-2 ring-blue-500 shadow-md" : "hover:border-blue-200"}`}
                        >
                            <CardContent className="p-3">
                                <div className="flex items-center justify-between mb-1">
                                    <span className="font-semibold text-xs text-gray-800">{ticket.ticket_id}</span>
                                    <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${STATUS_COLORS[ticket.status] || "bg-gray-100 text-gray-600"}`}>{ticket.status}</span>
                                </div>
                                <p className="text-xs text-gray-500 truncate mb-1.5">{ticket.description}</p>
                                <div className="flex items-center justify-between">
                                    <span className={`text-xs px-1.5 py-0.5 rounded ${PRIORITY_COLORS[ticket.priority] || ""}`}>{ticket.priority}</span>
                                    <span className="text-xs text-gray-400 truncate max-w-[120px]">{ticket.vendor?.business_name || `Vendor #${ticket.vendor_id}`}</span>
                                </div>
                                {ticket.assignedUser && <p className="text-xs text-blue-500 mt-1 truncate">→ {ticket.assignedUser.name}</p>}
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>

            {/* ── Right: detail + chat ── */}
            <div className="flex-1 flex flex-col gap-3 min-w-0">
                {!selectedTicket ? (
                    <div className="flex-1 flex items-center justify-center text-gray-300">
                        <div className="text-center">
                            <MessageSquare className="h-16 w-16 mx-auto mb-3 opacity-30" />
                            <p className="text-sm">Select a ticket to start chatting</p>
                        </div>
                    </div>
                ) : (
                    <>
                        {/* Ticket header */}
                        <Card>
                            <CardContent className="p-4">
                                <div className="flex items-start justify-between gap-4">
                                    <div className="min-w-0">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <h3 className="font-bold">{selectedTicket.ticket_id}</h3>
                                            <span className={`text-xs px-2 py-0.5 rounded-full ${STATUS_COLORS[selectedTicket.status] || ""}`}>{selectedTicket.status}</span>
                                            <span className={`text-xs px-2 py-0.5 rounded-full ${PRIORITY_COLORS[selectedTicket.priority] || ""}`}>{selectedTicket.priority}</span>
                                        </div>
                                        <p className="text-sm text-gray-500 mt-0.5">
                                            {selectedTicket.issue_type?.replace(/_/g, " ")}
                                            {selectedTicket.vendor?.business_name && <span className="ml-2 text-blue-600">· {selectedTicket.vendor.business_name}</span>}
                                        </p>
                                        <p className="text-sm text-gray-700 mt-1 line-clamp-2">{selectedTicket.description}</p>
                                        <p className="text-xs text-gray-400 mt-1">Reporter: {selectedTicket.name} · {selectedTicket.email}</p>
                                    </div>
                                    <div className="flex flex-col gap-2 flex-shrink-0">
                                        <Select value={selectedTicket.assigned_to?.toString() || ""} onValueChange={(v) => handleAssignAgent(selectedTicket.id, v)}>
                                            <SelectTrigger className="w-48 h-8 text-sm"><SelectValue placeholder="Assign agent..." /></SelectTrigger>
                                            <SelectContent>
                                                {agents.map((a) => (
                                                    <SelectItem key={a.id} value={a.id.toString()}>
                                                        <div className="flex items-center gap-2"><User className="h-3 w-3" />{a.name}</div>
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <Select value={selectedTicket.status} onValueChange={(v) => handleUpdateStatus(selectedTicket.id, v)}>
                                            <SelectTrigger className="w-48 h-8 text-sm"><SelectValue /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="open">Open</SelectItem>
                                                <SelectItem value="in_progress">In Progress</SelectItem>
                                                <SelectItem value="resolved">Resolved</SelectItem>
                                                <SelectItem value="escalated">Escalated</SelectItem>
                                                <SelectItem value="closed">Closed</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Chat */}
                        <Card className="flex-1 flex flex-col overflow-hidden">
                            <CardHeader className="py-2.5 px-4 border-b flex-shrink-0">
                                <CardTitle className="text-sm font-medium flex items-center gap-2">
                                    <MessageSquare className="h-4 w-4 text-blue-500" />
                                    Chat with Vendor
                                    {selectedTicket.assignedUser && <span className="text-xs text-gray-400 font-normal">Agent: {selectedTicket.assignedUser.name}</span>}
                                    {selectedTicket.vendor?.user_id && <span className="text-xs text-gray-400 font-normal ml-auto">Vendor UID: {selectedTicket.vendor.user_id}</span>}
                                </CardTitle>
                            </CardHeader>

                            {/* Messages */}
                            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
                                {msgLoading && <p className="text-center text-gray-400 text-sm py-4">Loading messages...</p>}
                                {!msgLoading && messages.length === 0 && (
                                    <p className="text-center text-gray-400 text-sm py-8">
                                        {selectedTicket.assigned_to ? "No messages yet — start the conversation" : "Assign an agent to enable chat"}
                                    </p>
                                )}
                                {messages.map((msg) => {
                                    const isAgent = msg.sender_type === "agent" || msg.sender_type === "admin" || msg.sender_id == user?.id;
                                    return (
                                        <div key={msg.id} className={`flex ${isAgent ? "justify-end" : "justify-start"}`}>
                                            <div className={`max-w-sm lg:max-w-lg px-4 py-2.5 rounded-2xl text-sm shadow-sm ${
                                                isAgent
                                                    ? "bg-blue-500 text-white rounded-br-none"
                                                    : "bg-white text-gray-800 border border-gray-200 rounded-bl-none"
                                            }`}>
                                                {msg.file_url && <img src={msg.file_url} alt="attachment" className="rounded mb-1 max-w-full max-h-48 object-contain" />}
                                                {msg.message && <p className="break-words">{msg.message}</p>}
                                                <p className={`text-xs mt-1 ${isAgent ? "text-blue-100" : "text-gray-400"}`}>
                                                    {new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })}
                                <div ref={messagesEndRef} />
                            </div>

                            {/* Input */}
                            <div className="p-3 border-t bg-white flex gap-2 flex-shrink-0">
                                <Input
                                    value={newMessage}
                                    onChange={(e) => setNewMessage(e.target.value)}
                                    onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSendMessage()}
                                    placeholder={!selectedTicket.assigned_to ? "Assign an agent first..." : !socketReady ? "Connecting..." : "Type a message..."}
                                    disabled={!selectedTicket.assigned_to || !socketReady}
                                    className="flex-1"
                                />
                                <Button onClick={handleSendMessage} disabled={!selectedTicket.assigned_to || !socketReady || !newMessage.trim()} size="sm" className="px-4">
                                    <Send className="h-4 w-4" />
                                </Button>
                            </div>
                        </Card>
                    </>
                )}
            </div>
        </div>
    );
}
