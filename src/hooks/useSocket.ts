import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import socketService from '@/lib/socket';
import { RootState } from '@/store';

export const useSocket = () => {
  const { currentUser, isAuthenticated } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    if (isAuthenticated && currentUser) {
      // Connect socket when user is authenticated
      socketService.connect(Number(currentUser.id));
    } else {
      // Disconnect socket when user is not authenticated
      socketService.disconnect();
    }

    // Cleanup on unmount
    return () => {
      socketService.disconnect();
    };
  }, [isAuthenticated, currentUser]);

  const subscribeToArea = (areaId: number) => {
    socketService.subscribeToArea(areaId);
  };

  const unsubscribeFromArea = (areaId: number) => {
    socketService.unsubscribeFromArea(areaId);
  };

  const subscribeToBooking = (bookingId: number) => {
    socketService.subscribeToBooking(bookingId);
  };

  const unsubscribeFromBooking = (bookingId: number) => {
    socketService.unsubscribeFromBooking(bookingId);
  };

  const sendBookingEvent = (bookingId: number, event: string, data: any) => {
    socketService.sendBookingEvent(bookingId, event, data);
  };

  const sendSlotEvent = (slotId: number, event: string, data: any) => {
    socketService.sendSlotEvent(slotId, event, data);
  };

  const isConnected = socketService.isConnected();

  return {
    isConnected,
    subscribeToArea,
    unsubscribeFromArea,
    subscribeToBooking,
    unsubscribeFromBooking,
    sendBookingEvent,
    sendSlotEvent,
  };
};
