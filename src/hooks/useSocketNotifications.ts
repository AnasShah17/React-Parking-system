import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/store';
import { addNotification } from '@/store/slices/notificationSlice';
import { useSocket, NotificationData } from '@/services/socketService';

export function useSocketNotifications(userId?: number) {
  const dispatch = useDispatch();
  const socket = useSocket();

  useEffect(() => {
    if (userId) {
      socket.connect(userId);
    }

    // Listen for notifications
    socket.on('notification', (notification: NotificationData) => {
      dispatch(addNotification({
        user_id: notification.userId,
        title: notification.title,
        message: notification.message,
        type: notification.type === 'booking' ? 'success' : 
              notification.type === 'payment' ? 'success' : 
              notification.type === 'system' ? 'info' : 'info',
        read: false,
        data: notification.data,
      }));
    });

    socket.on('booking_update', (data) => {
      dispatch(addNotification({
        user_id: data.user_id,
        title: 'Booking Update',
        message: data.message,
        type: data.status === 'confirmed' ? 'success' : 
              data.status === 'cancelled' ? 'warning' : 'info',
        read: false,
        data,
      }));
    });

    socket.on('slot_status_change', (data) => {
      dispatch(addNotification({
        user_id: data.user_id,
        title: 'Slot Status Changed',
        message: data.message,
        type: 'info',
        read: false,
        data,
      }));
    });

    socket.on('socket_connected', () => {
      console.log('Socket connected successfully');
    });

    socket.on('socket_disconnected', () => {
      console.log('Socket disconnected');
    });

    return () => {
      socket.off('notification');
      socket.off('booking_update');
      socket.off('slot_status_change');
      socket.off('socket_connected');
      socket.off('socket_disconnected');
    };
  }, [userId, dispatch, socket]);

  return {
    isConnected: socket.isConnected(),
    sendNotification: socket.sendNotification,
    joinRoom: socket.joinRoom,
    leaveRoom: socket.leaveRoom,
  };
}
