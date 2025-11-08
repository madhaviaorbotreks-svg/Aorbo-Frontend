import { io } from "socket.io-client";

class SocketService {
    constructor() {
        this.socket = null;
        this.connected = false;
    }

    connect(userType, userId) {
        if (this.socket && this.connected) {
            console.log("Socket already connected");
            return;
        }

        const SOCKET_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3001";

        this.socket = io(SOCKET_URL, {
            transports: ["websocket", "polling"],
            reconnection: true,
            reconnectionDelay: 1000,
            reconnectionDelayMax: 5000,
            reconnectionAttempts: 5,
        });

        this.socket.on("connect", () => {
            console.log("Socket connected:", this.socket.id);
            this.connected = true;

            // Join with user details
            this.socket.emit("user:join", { userType, userId });
        });

        this.socket.on("user:joined", (data) => {
            console.log("User joined successfully:", data);
        });

        this.socket.on("disconnect", () => {
            console.log("Socket disconnected");
            this.connected = false;
        });

        this.socket.on("connect_error", (error) => {
            console.error("Socket connection error:", error);
        });
    }

    disconnect() {
        if (this.socket) {
            this.socket.disconnect();
            this.socket = null;
            this.connected = false;
        }
    }

    joinChat(chatId) {
        if (this.socket && this.connected) {
            this.socket.emit("chat:join", { chatId });
        }
    }

    sendMessage(chatId, message, senderType, senderId) {
        if (this.socket && this.connected) {
            this.socket.emit("message:send", {
                chatId,
                message,
                senderType,
                senderId,
            });
        }
    }

    markMessagesAsRead(chatId, userType) {
        if (this.socket && this.connected) {
            this.socket.emit("messages:mark_read", { chatId, userType });
        }
    }

    onMessageReceived(callback) {
        if (this.socket) {
            this.socket.on("message:received", callback);
        }
    }

    onMessagesMarkedRead(callback) {
        if (this.socket) {
            this.socket.on("messages:marked_read", callback);
        }
    }

    onChatJoined(callback) {
        if (this.socket) {
            this.socket.on("chat:joined", callback);
        }
    }

    sendTyping(chatId, userType, userName) {
        if (this.socket && this.connected) {
            this.socket.emit("user:typing", { chatId, userType, userName });
        }
    }

    stopTyping(chatId, userType) {
        if (this.socket && this.connected) {
            this.socket.emit("user:stop_typing", { chatId, userType });
        }
    }

    onUserTyping(callback) {
        if (this.socket) {
            this.socket.on("user:typing", callback);
        }
    }

    onUserStopTyping(callback) {
        if (this.socket) {
            this.socket.on("user:stop_typing", callback);
        }
    }

    removeAllListeners() {
        if (this.socket) {
            this.socket.removeAllListeners();
        }
    }
}

// Export a singleton instance
const socketService = new SocketService();
export default socketService;
