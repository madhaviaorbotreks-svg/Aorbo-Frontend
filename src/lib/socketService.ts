import io from 'socket.io-client';

interface MessageData {
  sender_id: string | number;
  receiver_id: string | number;
  sender_type: 'admin' | 'customer' | 'vendor';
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
const API_BASE_URL ="http://72.61.239.111:3001/";
type Socket = ReturnType<typeof io>;
class SocketService {
  private socket: Socket | null = null;
  private listeners = new Map<string, Set<EventCallback<any>>>();
  private roomId: string | number | null = null;

  connect(token: string) {
    if (this.socket?.connected) return;

    this.socket = io(API_BASE_URL, {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });
    // Add timeout to detect connection failure
    const connectionTimeout = setTimeout(() => {
      if (!this.socket?.connected) {
        console.error('Socket connection timeout after 5 seconds');
        console.log('Current socket state:', {
          connected: this.socket?.connected,
          id: this.socket?.id,
          io: this.socket?.io
        });
      }
    }, 5000);

    // Connection events
    this.socket.on('connect', () => {
      clearTimeout(connectionTimeout);
      console.log('Socket connected:', this.socket?.id);
      if (this.roomId) {
        this.joinRoom(this.roomId);
      }
    });

    this.socket.on('disconnect', (reason: string) => {
      console.log('Socket disconnected:', reason);
    });

    this.socket.on('connect_error', (error: Error) => {
      clearTimeout(connectionTimeout);
      console.error('Socket connection error:', error);
    });

    // Add more event listeners for debugging
    this.socket.on('connect_timeout', (timeout:any) => {
      console.error('Socket connection timeout:', timeout);
    });

    this.socket.on('error', (error:any) => {
      console.error('Socket error:', error);
    });

    // Message handler
    this.socket.on('new_message', (data: IncomingMessageData) => {
      console.log('New message received from backend:', data);
      const messageData = {
        sender_id: data.message.sender_id,
        receiver_id: data.message.receiver_id,
        sender_type: data.message.sender_type,
        message: data.message.message,
        message_type: data.message.message_type || 'text',
        chat_id: data.chat_id
      };
      this.emitToListeners('new_message', messageData);
    });

    // Typing handler
    this.socket.on('typing', (data: TypingData) => {
      this.emitToListeners('typing', data);
    });

    // Add other event handlers
    this.socket.on('user_joined', (data: any) => {
      this.emitToListeners('user_joined', data);
    });

    this.socket.on('user_left', (data: any) => {
      this.emitToListeners('user_left', data);
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.listeners.clear();
      this.roomId = null;
    }
  }

  joinRoom(roomId: string | number) {
    if (roomId && this.socket) {
      this.roomId = roomId;
      this.socket.emit('join_room', `chat_${roomId}`);
      console.log(`Joined room: chat_${roomId}`);
    }
  }

  leaveRoom(roomId: string | number) {
    if (roomId && this.socket) {
      this.socket.emit('leave_room', `chat_${roomId}`);
      if (this.roomId === roomId) {
        this.roomId = null;
      }
    }
  }

  sendMessage(messageData: MessageData): boolean {
    if (this.socket?.connected) {
      console.log('Emitting chat_message to backend:', messageData);
      this.socket.emit('chat_message', {
        sender_id: Number(messageData.sender_id),
        receiver_id: Number(messageData.receiver_id),
        sender_type: messageData.sender_type,
        message: messageData.message,
        message_type: messageData.message_type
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
    this.listeners.get(event)?.add(callback);
  }

  off<T>(event: string, callback: EventCallback<T>) {
    if (this.listeners.has(event)) {
      this.listeners.get(event)?.delete(callback);
    }
  }

  private emitToListeners<T>(event: string, data: T) {
    if (this.listeners.has(event)) {
      this.listeners.get(event)?.forEach(callback => callback(data));
    }
  }

  // Get socket connection status
  isConnected(): boolean {
    return this.socket?.connected || false;
  }
}

// Create singleton instance
export const socketService = new SocketService();