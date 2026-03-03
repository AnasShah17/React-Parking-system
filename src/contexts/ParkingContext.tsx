import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { toast } from 'sonner';
import { parkingApi, ParkingArea, ParkingSlot, Booking, Feedback, Notification } from '@/lib/api';

interface ParkingContextType {
  areas: ParkingArea[];
  slots: ParkingSlot[];
  bookings: Booking[];
  feedbacks: Feedback[];
  notifications: Notification[];
  isLoading: boolean;
  refreshData: () => Promise<void>;
  addArea: (area: Omit<ParkingArea, 'id' | 'created_at' | 'updated_at'>) => Promise<void>;
  deleteArea: (id: number) => Promise<void>;
  addSlot: (slot: Omit<ParkingSlot, 'id' | 'created_at' | 'updated_at'>) => Promise<void>;
  deleteSlot: (id: number) => Promise<void>;
  createBooking: (b: {
    userId: number;
    slotId: number;
    areaId: number;
    vehicleNumber: string;
    vehicleType: string;
    startDate: string;
    startTime: string;
    endTime: string;
    durationHours: number;
  }) => Promise<boolean>;
  cancelBooking: (bookingId: number) => Promise<void>;
  getSlotBookings: (slotId: number) => Booking[];
  isSlotAvailable: (slotId: number, start: string, end: string) => boolean;
  submitFeedback: (fb: {
    userId: number;
    rating: number;
    comment?: string;
    bookingId?: number;
  }) => Promise<void>;
  respondFeedback: (id: number, response: string) => Promise<void>;
  markNotificationRead: (id: number) => Promise<void>;
  getAreaSlots: (areaId: number) => ParkingSlot[];
  getAreaAvailability: (areaId: number) => { total: number; available: number };
}

const ParkingContext = createContext<ParkingContextType | null>(null);

export const ParkingProvider = ({ children }: { children: ReactNode }) => {
  const [areas, setAreas] = useState<ParkingArea[]>([]);
  const [slots, setSlots] = useState<ParkingSlot[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const refreshData = useCallback(async () => {
    try {
      setIsLoading(true);
      const [areasData, slotsData, bookingsData, feedbacksData, notificationsData] = await Promise.all([
        parkingApi.getAreas(),
        parkingApi.getSlots(),
        parkingApi.getBookings(),
        parkingApi.getFeedbacks(),
        parkingApi.getNotifications(),
      ]);

      setAreas(areasData);
      setSlots(slotsData);
      setBookings(bookingsData);
      setFeedbacks(feedbacksData);
      setNotifications(notificationsData);
    } catch (error) {
      console.error('Failed to refresh data:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  const addArea = useCallback(async (area: Omit<ParkingArea, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const newArea = await parkingApi.admin.createArea(area);
      setAreas(prev => [...prev, newArea]);
      toast.success('Parking area added');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to add parking area');
    }
  }, []);

  const deleteArea = useCallback(async (id: number) => {
    try {
      await parkingApi.admin.deleteArea(id);
      setAreas(prev => prev.filter(a => a.id !== id));
      setSlots(prev => prev.filter(s => s.area_id !== id));
      toast.success('Parking area deleted');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete parking area');
    }
  }, []);

  const addSlot = useCallback(async (slot: Omit<ParkingSlot, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const newSlot = await parkingApi.admin.createSlot(slot);
      setSlots(prev => [...prev, newSlot]);
      toast.success('Slot added');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to add slot');
    }
  }, []);

  const deleteSlot = useCallback(async (id: number) => {
    try {
      await parkingApi.admin.deleteSlot(id);
      setSlots(prev => prev.filter(s => s.id !== id));
      toast.success('Slot deleted');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete slot');
    }
  }, []);

  const getSlotBookings = useCallback((slotId: number) => {
    return bookings.filter(b => b.slot_id === slotId && b.status === 'active');
  }, [bookings]);

  const isSlotAvailable = useCallback((slotId: number, start: string, end: string) => {
    const startDate = new Date(start).getTime();
    const endDate = new Date(end).getTime();
    return !bookings.some(b =>
      b.slot_id === slotId && b.status === 'active' &&
      new Date(`${b.start_date} ${b.start_time}`).getTime() < endDate && 
      new Date(`${b.start_date} ${b.end_time}`).getTime() > startDate
    );
  }, [bookings]);

  const createBooking = useCallback(async (b: {
    userId: number;
    slotId: number;
    areaId: number;
    vehicleNumber: string;
    vehicleType: string;
    startDate: string;
    startTime: string;
    endTime: string;
    durationHours: number;
  }) => {
    try {
      if (!isSlotAvailable(b.slotId, `${b.startDate} ${b.startTime}`, `${b.startDate} ${b.endTime}`)) {
        toast.error('Slot not available for this time!');
        return false;
      }

      const bookingData = {
        user_id: b.userId,
        area_id: b.areaId,
        slot_id: b.slotId,
        vehicle_number: b.vehicleNumber,
        vehicle_type: b.vehicleType,
        start_date: b.startDate,
        start_time: b.startTime,
        end_time: b.endTime,
        duration_hours: b.durationHours,
      };

      const newBooking = await parkingApi.createBooking(bookingData);
      setBookings(prev => [newBooking, ...prev]);
      
      await refreshData();
      toast.success(`Booking created successfully! ID: ${newBooking.id}`);
      return true;
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to create booking');
      return false;
    }
  }, [isSlotAvailable, refreshData]);

  const cancelBooking = useCallback(async (bookingId: number) => {
    try {
      await parkingApi.cancelBooking(bookingId);
      setBookings(prev => prev.map(b => 
        b.id === bookingId ? { ...b, status: 'cancelled' as const } : b
      ));
      await refreshData();
      toast.success('Booking cancelled');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to cancel booking');
    }
  }, [refreshData]);

  const submitFeedback = useCallback(async (fb: {
    userId: number;
    rating: number;
    comment?: string;
    bookingId?: number;
  }) => {
    try {
      const feedbackData = {
        user_id: fb.userId,
        rating: fb.rating,
        comment: fb.comment,
        booking_id: fb.bookingId
      };
      const newFeedback = await parkingApi.submitFeedback(feedbackData);
      setFeedbacks(prev => [newFeedback, ...prev]);
      toast.success('Feedback submitted');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to submit feedback');
    }
  }, []);

  const respondFeedback = useCallback(async (id: number, response: string) => {
    try {
      const updatedFeedback = await parkingApi.admin.respondToFeedback(id, response);
      setFeedbacks(prev => prev.map(f => f.id === id ? updatedFeedback : f));
      toast.success('Response sent');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to send response');
    }
  }, []);

  const markNotificationRead = useCallback(async (id: number) => {
    try {
      await parkingApi.markNotificationRead(id);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, status: 'read' as const } : n));
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to mark notification as read');
    }
  }, []);

  const getAreaSlots = useCallback((areaId: number) => 
    slots.filter(s => s.area_id === areaId), [slots]);

  const getAreaAvailability = useCallback((areaId: number) => {
    const areaSlots = slots.filter(s => s.area_id === areaId && s.status === 'available');
    const now = new Date();
    const oneHourLater = new Date(now.getTime() + 3600000);
    const available = areaSlots.filter(s => 
      isSlotAvailable(s.id, now.toISOString(), oneHourLater.toISOString())
    );
    return { total: areaSlots.length, available: available.length };
  }, [slots, isSlotAvailable]);

  return (
    <ParkingContext.Provider value={{ 
      areas, 
      slots, 
      bookings, 
      feedbacks, 
      notifications, 
      isLoading,
      refreshData,
      addArea, 
      deleteArea, 
      addSlot, 
      deleteSlot, 
      createBooking, 
      cancelBooking, 
      getSlotBookings, 
      isSlotAvailable, 
      submitFeedback, 
      respondFeedback, 
      markNotificationRead, 
      getAreaSlots, 
      getAreaAvailability 
    }}>
      {children}
    </ParkingContext.Provider>
  );
};

export const useParking = () => {
  const ctx = useContext(ParkingContext);
  if (!ctx) throw new Error('useParking must be used within ParkingProvider');
  return ctx;
};
