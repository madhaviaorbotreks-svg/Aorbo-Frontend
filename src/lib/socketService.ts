import io from 'socket.io-client';
interface MessageData {
  sender_id: string | number;
  receiver_id: string | number;
  sender_type: 'admin' | 'customer' | 'vendor' | 'agent';
  message: string;
  message_type: 'text' | 'image' | 'file';
}

interface IncomingMessageData {
  message: {
    message: string;
    sender_type: string;
    sender_id?: string | number;
    receiver_id?: string | number;
    message_type?: string;
  };
  chat_id?: string | number;
}

interface TypingData {
  chat_id: string | number;
  sender_id: string | number;
  is_typing: boolean;
}

interface TicketAssignedData {
  ticket_id: string | number;
  issue_id: string | number;
  assigned_to?: string | number;
  priority: string;
  status: string;
  created_at: string;
}

type EventCallback<T> = (data: T) => void;
const API_BASE_URL = "http://72.61.239.111:3001/";
type Socket = ReturnType<typeof io>;
class SocketService {
  private socket: Socket | null = null;
  private listeners = new Map<string, Set<EventCallback<any>>>();
  private roomId: string | number | null = null;
  private isConnecting = false;
  private connectionStatusCallbacks: Set<EventCallback<boolean>> = new Set();
  private handlersSetup = false;

  connect(token: string) {
    if (this.socket && this.socket.connected) {
      console.log('Socket already connected, reusing connection');
      return;
    }
    
    if (this.isConnecting) {
      console.log('⏳ Socket is already connecting...');
      return;
    }
    console.log('🔌 Connecting socket...');
    this.isConnecting = true;
    if (this.socket) {
      console.log('🔄 Disconnecting existing socket before new connection');
      this.socket.disconnect();
      this.socket = null;
    }
    try {
      this.socket = io(API_BASE_URL, {
        auth: { token },
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionAttempts: 10,
        reconnectionDelay: 1000,
        timeout: 10000,
        query: {
          userId: this.getUserIdFromToken(token)
        }
      });
      this.removeAllSocketListeners();
      // Add more debugging events
      this.socket.on('connect', () => {
        // console.log('✅ Socket connected successfully. ID:', this.socket?.id);
        this.isConnecting = false;
        this.notifyConnectionStatus(true);
        this.handlersSetup = false; // Reset flag on new connection
      });

      this.socket.on('disconnect', (reason: string) => {
        // console.log('❌ Socket disconnected. Reason:', reason);
        this.isConnecting = false;
        this.notifyConnectionStatus(false);
      });

      this.socket.on('connect_error', (error: Error) => {
        console.error('🔴 Connection error:', error);
        this.isConnecting = false;
        this.notifyConnectionStatus(false);
      });

      if (!this.socket.hasListeners('onAny')) {
        this.socket.onAny((eventName: any, ...args) => {
          console.log(`📡 Socket event: ${eventName}`, args);
        });
      }
      this.setupMessageHandlers();

    } catch (error) {
      console.error('🔥 Socket initialization error:', error);
      this.isConnecting = false;
      this.notifyConnectionStatus(false);
    }
  }

  // Add helper to remove all socket listeners
  private removeAllSocketListeners() {
    if (this.socket) {
      // Remove all event listeners from the socket
      this.socket.removeAllListeners();
    }
  }

  private setupMessageHandlers() {
    if (!this.socket || this.handlersSetup) {
      console.log(this.handlersSetup ? '⚠️ Handlers already setup' : '⚠️ No socket available');
      return;
    }

    console.log('🔧 Setting up message handlers...');
    this.handlersSetup = true;

    // FIX: Only listen to 'chat_message' event, not multiple events
    this.socket.on('chat_message', (data: any) => {
      console.log(`📨 Received event "chat_message":`, data);
      this.processIncomingMessage(data);
    });

    this.socket.on('receive_attachment', (data: any) => {
      console.log('📎 Received attachment:', data);
      this.processIncomingAttachment(data);
    });

    // Ticket assigned handler
    this.socket.on('ticket_assigned', (data: TicketAssignedData) => {
      console.log('🎫 Ticket assigned:', data);
      this.emitToListeners('ticket_assigned', data);
    });

    // Typing handler
    this.socket.on('typing', (data: TypingData) => {
      // console.log('⌨️ Typing event:', data);
      this.emitToListeners('typing', data);
    });

    // Room events
    this.socket.on('joined_room', (data: any) => {
      // console.log('🚪 Joined room:', data);
      this.emitToListeners('joined_room', data);
    });

    this.socket.on('left_room', (data: any) => {
      // console.log('🚪 Left room:', data);
      this.emitToListeners('left_room', data);
    });

    // Add connection status events for components
    this.socket.on('connect', () => {
      this.emitToListeners('connection_status', { connected: true });
    });

    this.socket.on('disconnect', () => {
      this.emitToListeners('connection_status', { connected: false });
    });
  }

  private processIncomingMessage(data: any) {
    try {
      console.log(`🔄 Processing chat_message data:`, data);
      
      // Handle different data structures from server
      let processedData = {
        message: {
          message: data.message || data.text || data.content || '',
          sender_type: data.sender_type || data.senderType || 'unknown',
          sender_id: data.sender_id || data.senderId || data.from,
          receiver_id: data.receiver_id || data.receiverId || data.to,
          message_type: data.message_type || data.type || 'text',
          timestamp: data.timestamp || new Date().toISOString(),
          original_id: data.id || data.message_id
        },
        chat_id: data.chat_id || data.roomId || data.chatId || data.room,
        attachments: data.attachments || [],
        rawData: data
      };

      console.log('✅ Processed message:', processedData);
      this.emitToListeners('chat_message', processedData);
    } catch (error) {
      console.error('❌ Error processing message:', error, data);
    }
  }

  private processIncomingAttachment(data: any) {
    try {
      const processedAttachment = {
        id: data.id,
        sender_id: data.sender_id,
        receiver_id: data.receiver_id,
        file_url: data.file_url,
        message_type: data.message_type || 'file',
        timestamp: data.timestamp || new Date().toISOString(),
        chat_id: data.chat_id || this.roomId,
        rawData: data
      };

      console.log('✅ Processed attachment:', processedAttachment);

      this.emitToListeners('receive_attachment', processedAttachment);
    } catch (error) {
      console.error('❌ Error processing attachment:', error, data);
    }
  }

  // Add this helper method
  private getUserIdFromToken(token: string): string {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.userId || payload.id || payload.sub;
    } catch {
      return 'unknown';
    }
  }

  // Method to notify connection status to all listeners
  private notifyConnectionStatus(connected: boolean) {
    this.connectionStatusCallbacks.forEach(callback => {
      try {
        callback(connected);
      } catch (error) {
        console.error('Error in connection status callback:', error);
      }
    });
  }

  // Add this method to subscribe to connection status changes
  onConnectionStatusChange(callback: (connected: boolean) => void) {
    this.connectionStatusCallbacks.add(callback);
    
    // Return cleanup function
    return () => {
      this.connectionStatusCallbacks.delete(callback);
    };
  }

  // Add this method to check connection status
  getConnectionStatus() {
    return {
      connected: this.socket?.connected || false,
      id: this.socket?.id,
      auth: this.socket?.auth
    };
  }

  disconnect() {
    if (this.socket) {
      // console.log('🛑 Disconnecting socket');
      this.socket.disconnect();
      this.socket = null;
      this.isConnecting = false;
      this.listeners.clear();
      this.connectionStatusCallbacks.clear();
      this.roomId = null;
    }
  }

  joinRoom(roomId: string | number) {
    if (this.socket?.connected && roomId) {
      const roomName = `chat_${roomId}`;
      // console.log(`🚪 Joining room: ${roomName}`);
      this.socket.emit('join_room', roomName);
      this.roomId = roomId;
    } else {
      // console.warn('⚠️ Cannot join room - socket not connected or missing roomId');
    }
  }

  leaveRoom(roomId: string | number) {
    if (this.socket?.connected && roomId) {
      const roomName = `chat_${roomId}`;
      // console.log(`🚪 Leaving room: ${roomName}`);
      this.socket.emit('leave_room', roomName);
      if (this.roomId === roomId) {
        this.roomId = null;
      }
    }
  }

  sendMessage(messageData: MessageData): boolean {
    if (this.socket?.connected) {
      // Add chat_id from current room if available
      const enhancedData = {
        ...messageData,
        chat_id: this.roomId
      };
      
      this.socket.emit('chat_message', enhancedData);
      return true;
    }
    // console.warn('⚠️ Socket not connected, message not sent');
    return false;
  }

  sendAttachment(data: { sender_id: string | number; receiver_id: string | number; file_url: string; message_type: 'image' | 'file'; }) {
    if (this.socket?.connected) {
      this.socket.emit('send_attachment', {
        ...data,
        chat_id: this.roomId
      });
      return true;
    }
    return false;
  }

  sendTyping(chatId: string | number, senderId: string | number, isTyping: boolean) {
    if (this.socket?.connected) {
      this.socket.emit('typing', {
        chat_id: chatId,
        sender_id: senderId,
        is_typing: isTyping
      });
    }
  }

  // Listener management
  on<T>(event: string, callback: EventCallback<T>) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    
    const eventListeners = this.listeners.get(event);
    if (eventListeners && !eventListeners.has(callback)) {
      eventListeners.add(callback);
      // console.log(`➕ Added listener for event: ${event} (total: ${eventListeners.size})`);
    }
  }

  off<T>(event: string, callback: EventCallback<T>) {
    if (this.listeners.has(event)) {
      const eventListeners = this.listeners.get(event);
      if (eventListeners) {
        eventListeners.delete(callback);
        // console.log(`➖ Removed listener for event: ${event} (remaining: ${eventListeners.size})`);
        if (eventListeners.size === 0) {
          this.listeners.delete(event);
        }
      }
    }
  }

  private emitToListeners<T>(event: string, data: T) {
    if (this.listeners.has(event)) {
      const callbacks = this.listeners.get(event);
      if (callbacks && callbacks.size > 0) {
        // console.log(`📢 Emitting ${event} to ${callbacks.size} listener(s)`);
        callbacks.forEach(callback => {
          try {
            setTimeout(() => callback(data), 0);
          } catch (error) {
            // console.error(`❌ Error in ${event} listener:`, error);
          }
        });
      }
    }
  }

  // Get socket connection status
  isConnected(): boolean {
    return this.socket?.connected || false;
  }

  // Get socket ID
  getSocketId(): string | undefined {
    return this.socket?.id;
  }

  // Get current room ID
  getCurrentRoom(): string | number | null {
    return this.roomId;
  }
}

// Create singleton instance
export const socketService = new SocketService();