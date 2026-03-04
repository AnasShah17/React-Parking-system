import { io, Socket } from 'socket.io-client';

export interface NotificationData {
  id: string;
  type: 'booking' | 'payment' | 'system' | 'slot_update';
  title: string;
  message: string;
  timestamp: Date;
  userId?: number;
  data?: any;
}

export interface SocketEvents {
  // Client to Server
  join_room: (roomId: string) => void;
  leave_room: (roomId: string) => void;
  send_notification: (notification: NotificationData) => void;
  
  // Server to Client
  notification: (notification: NotificationData) => void;
  booking_update: (data: any) => void;
  slot_status_change: (data: any) => void;
  connect: () => void;
  disconnect: () => void;
  error: (error: any) => void;
}

class SocketService {
  private socket: Socket | null = null;
  private listeners: Map<string, Function[]> = new Map();
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;

  constructor() {
    this.setupSocket();
  }

  private setupSocket() {
    const socketUrl = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3000';
    
    this.socket = io(socketUrl, {
      autoConnect: false,
      reconnection: true,
      reconnectionAttempts: this.maxReconnectAttempts,
      reconnectionDelay: this.reconnectDelay,
      timeout: 10000,
    });

    this.setupEventListeners();
  }

  private setupEventListeners() {
    if (!this.socket) return;

    this.socket.on('connect', () => {
      console.log('Socket connected:', this.socket?.id);
      this.reconnectAttempts = 0;
      this.emit('socket_connected', { socketId: this.socket?.id });
    });

    this.socket.on('disconnect', (reason) => {
      console.log('Socket disconnected:', reason);
      this.emit('socket_disconnected', { reason });
    });

    this.socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
      this.reconnectAttempts++;
      
      if (this.reconnectAttempts >= this.maxReconnectAttempts) {
        this.emit('socket_connection_failed', { error, attempts: this.reconnectAttempts });
      }
    });

    this.socket.on('notification', (notification: NotificationData) => {
      console.log('Received notification:', notification);
      this.emit('notification', notification);
    });

    this.socket.on('booking_update', (data) => {
      console.log('Booking update received:', data);
      this.emit('booking_update', data);
    });

    this.socket.on('slot_status_change', (data) => {
      console.log('Slot status change received:', data);
      this.emit('slot_status_change', data);
    });
  }

  connect(userId?: number) {
    if (!this.socket) {
      this.setupSocket();
    }

    this.socket?.connect();
    
    if (userId) {
      this.socket?.emit('join_room', `user_${userId}`);
      this.socket?.emit('join_room', 'global');
    }
  }

  disconnect() {
    this.socket?.disconnect();
  }

  joinRoom(roomId: string) {
    this.socket?.emit('join_room', roomId);
  }

  leaveRoom(roomId: string) {
    this.socket?.emit('leave_room', roomId);
  }

  sendNotification(notification: NotificationData) {
    this.socket?.emit('send_notification', notification);
  }

  // Event listener management
  on(event: string, callback: Function) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)?.push(callback);
  }

  off(event: string, callback?: Function) {
    if (!this.listeners.has(event)) return;

    if (callback) {
      const callbacks = this.listeners.get(event);
      const index = callbacks?.indexOf(callback);
      if (index !== undefined && index > -1) {
        callbacks?.splice(index, 1);
      }
    } else {
      this.listeners.set(event, []);
    }
  }

  private emit(event: string, data: any) {
    const callbacks = this.listeners.get(event);
    if (callbacks) {
      callbacks.forEach(callback => callback(data));
    }
  }

  // Utility methods
  isConnected(): boolean {
    return this.socket?.connected || false;
  }

  getSocketId(): string | undefined {
    return this.socket?.id;
  }

  // Reconnect manually
  reconnect() {
    this.reconnectAttempts = 0;
    this.disconnect();
    setTimeout(() => this.connect(), 1000);
  }
}

// Singleton instance
export const socketService = new SocketService();

// React hook for socket integration
export function useSocket() {
  const connect = (userId?: number) => socketService.connect(userId);
  const disconnect = () => socketService.disconnect();
  const joinRoom = (roomId: string) => socketService.joinRoom(roomId);
  const leaveRoom = (roomId: string) => socketService.leaveRoom(roomId);
  const sendNotification = (notification: NotificationData) => socketService.sendNotification(notification);
  const on = (event: string, callback: Function) => socketService.on(event, callback);
  const off = (event: string, callback?: Function) => socketService.off(event, callback);
  const isConnected = () => socketService.isConnected();
  const getSocketId = () => socketService.getSocketId();

  return {
    connect,
    disconnect,
    joinRoom,
    leaveRoom,
    sendNotification,
    on,
    off,
    isConnected,
    getSocketId,
  };
}
