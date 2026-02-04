import io from 'socket.io-client';
import { safeStorage } from './storage';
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

type EventCallback<T> = (data: T) => void;
const API_BASE_URL = "http://72.61.239.111:3001/";
type Socket = ReturnType<typeof io>;
class SocketService {
  private socket: Socket | null = null;
  private listeners = new Map<string, Set<EventCallback<any>>>();
  private roomId: string | number | null = null;
  private isConnecting = false;

  connect(token: string) {
    // Prevent multiple connection attempts
    if (this.socket?.connected || this.isConnecting) {
      // console.log('Socket already connected or connecting');
      return;
    }

    // console.log('🔌 Connecting socket to:', API_BASE_URL);
    this.isConnecting = true;
    try {
      this.socket = io(API_BASE_URL, {
        auth: { token },
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionAttempts: 10,
        reconnectionDelay: 1000,
        timeout: 10000,
        forceNew: false, // Use existing connection if available
      });

      // Connection events
      this.socket.on('connect', () => {
        // console.log('✅ Socket connected successfully. ID:', this.socket?.id);
        this.isConnecting = false;
      });

      this.socket.on('disconnect', (reason: string) => {
        // console.log('❌ Socket disconnected. Reason:', reason);
        this.isConnecting = false;
      });

      this.socket.on('connect_error', (error: Error) => {
        // console.error('🔴 Socket connection error:', error.message);
        this.isConnecting = false;
        // Try fallback transport after delay
        setTimeout(() => {
          if (!this.socket?.connected) {
            // console.log('🔄 Trying fallback connection...');
            this.connect(token);
          }
        }, 2000);
      });

      // Message handler - Backend sends 'chat_message' event
      this.socket.on('chat_message', (data: any) => {
        const processedData = {
          message: {
            message: data.message || data.text || '',
            sender_type: data.sender_type,
            sender_id: data.sender_id,
            receiver_id: data.receiver_id,
            message_type: data.message_type || 'text'
          },
          chat_id: data.chat_id || data.roomId || data.chatId,
          attachments: data.attachments || []
        };
        // console.log(processedData, "processedData");
        
        this.emitToListeners('chat_message', processedData);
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

    } catch (error) {
      // console.error('🔥 Socket initialization error:', error);
      this.isConnecting = false;
    }
  }

  disconnect() {
    if (this.socket) {
      // console.log('🛑 Disconnecting socket');
      this.socket.disconnect();
      this.socket = null;
      this.isConnecting = false;
      this.listeners.clear();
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
      // console.log('📤 Sending message via socket:', messageData);
      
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
}

// Create singleton instance
export const socketService = new SocketService();