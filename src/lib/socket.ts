import { io, Socket } from 'socket.io-client';
import { config } from './config';
import { store } from '@/store';
import { addNotification } from '@/store/slices/notificationSlice';

class SocketService {
  private socket: Socket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;

  connect(userId?: number) {
    if (this.socket?.connected) {
      console.log('Socket already connected');
      return;
    }

    this.socket = io(config.socketUrl, {
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: this.maxReconnectAttempts,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
    });

    this.setupEventListeners(userId);
  }

  private setupEventListeners(userId?: number) {
    if (!this.socket) return;

    this.socket.on('connect', () => {
      console.log('Socket connected successfully');
      this.reconnectAttempts = 0;
      
      // Join user room for personalized notifications
      if (userId) {
        this.socket?.emit('join_user_room', userId);
      }
    });

    this.socket.on('disconnect', (reason) => {
      console.log('Socket disconnected:', reason);
      
      if (reason === 'io server disconnect') {
        // Server disconnected, need to reconnect manually
        this.socket?.connect();
      }
    });

    this.socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
      this.reconnectAttempts++;
      
      if (this.reconnectAttempts >= this.maxReconnectAttempts) {
        console.error('Max reconnection attempts reached');
        this.socket?.disconnect();
      }
    });

    // Listen for notifications
    this.socket.on('notification', (notification) => {
      console.log('Received notification:', notification);
      store.dispatch(addNotification(notification));
    });

    // Listen for booking updates
    this.socket.on('booking_update', (bookingUpdate) => {
      console.log('Received booking update:', bookingUpdate);
      
      // Add notification for booking update
      store.dispatch(addNotification({
        user_id: bookingUpdate.user_id,
        title: 'Booking Update',
        message: `Your booking status has been updated to ${bookingUpdate.status}`,
        type: 'info',
        read: false,
        data: bookingUpdate,
      }));
    });

    // Listen for parking slot updates
    this.socket.on('slot_update', (slotUpdate) => {
      console.log('Received slot update:', slotUpdate);
      
      // Add notification for slot availability
      if (slotUpdate.status === 'available') {
        store.dispatch(addNotification({
          title: 'Slot Available',
          message: `Slot ${slotUpdate.slot_number} is now available`,
          type: 'success',
          read: false,
          data: slotUpdate,
        }));
      }
    });

    // Listen for system announcements
    this.socket.on('system_announcement', (announcement) => {
      console.log('Received system announcement:', announcement);
      store.dispatch(addNotification({
        title: announcement.title || 'System Announcement',
        message: announcement.message,
        type: announcement.type || 'info',
        read: false,
        data: announcement,
      }));
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  emit(event: string, data: any) {
    if (this.socket?.connected) {
      this.socket.emit(event, data);
    } else {
      console.warn('Socket not connected, cannot emit event:', event);
    }
  }

  joinRoom(room: string) {
    this.emit('join_room', room);
  }

  leaveRoom(room: string) {
    this.emit('leave_room', room);
  }

  isConnected(): boolean {
    return this.socket?.connected || false;
  }

  // Real-time events for parking system
  subscribeToArea(areaId: number) {
    this.joinRoom(`area_${areaId}`);
  }

  unsubscribeFromArea(areaId: number) {
    this.leaveRoom(`area_${areaId}`);
  }

  subscribeToBooking(bookingId: number) {
    this.joinRoom(`booking_${bookingId}`);
  }

  unsubscribeFromBooking(bookingId: number) {
    this.leaveRoom(`booking_${bookingId}`);
  }

  // Send booking events
  sendBookingEvent(bookingId: number, event: string, data: any) {
    this.emit('booking_event', {
      bookingId,
      event,
      data,
      timestamp: new Date().toISOString(),
    });
  }

  // Send slot events
  sendSlotEvent(slotId: number, event: string, data: any) {
    this.emit('slot_event', {
      slotId,
      event,
      data,
      timestamp: new Date().toISOString(),
    });
  }
}

// Create singleton instance
const socketService = new SocketService();

export default socketService;
