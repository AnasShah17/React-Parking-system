import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { toast } from 'sonner';
import { areasAPI, slotsAPI, bookingsAPI, dashboardAPI } from '../lib/api_complete';
import { ParkingArea, ParkingSlot, Booking } from '@/types/parking';

interface ParkingContextType {
  areas: ParkingArea[];
  slots: ParkingSlot[];
  bookings: Booking[];
  isLoading: boolean;
  selectedArea: ParkingArea | null;
  selectedSlot: ParkingSlot | null;
  stats: any;
  
  // Areas
  loadAreas: () => Promise<void>;
  selectArea: (area: ParkingArea) => void;
  createArea: (areaData: any) => Promise<boolean>;
  updateArea: (areaData: any) => Promise<boolean>;
  deleteArea: (id: number) => Promise<boolean>;
  
  // Slots
  loadSlots: (areaId: number) => Promise<void>;
  selectSlot: (slot: ParkingSlot) => void;
  
  // Bookings
  loadUserBookings: (userId: string) => Promise<void>;
  loadActiveBookings: () => Promise<void>;
  createBooking: (bookingData: any) => Promise<boolean>;
  updateBooking: (bookingData: any) => Promise<boolean>;
  cancelBooking: (bookingId: number, userId: string) => Promise<boolean>;
  
  // Stats
  loadStats: (type: 'admin' | 'user', userId?: string) => Promise<void>;
  
  // Clear selections
  clearSelections: () => void;
}

const ParkingContext = createContext<ParkingContextType | null>(null);

export const ParkingProvider = ({ children }: { children: ReactNode }) => {
  const [areas, setAreas] = useState<ParkingArea[]>([]);
  const [slots, setSlots] = useState<ParkingSlot[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedArea, setSelectedArea] = useState<ParkingArea | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<ParkingSlot | null>(null);

  // Load all areas from database
  const loadAreas = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await areasAPI.getAll();
      
      if (response.status === 'success') {
        const areasData = response.data.map((area: any) => ({
          id: area.id.toString(),
          name: area.name,
          location: area.location,
          description: area.description || '',
          totalSlots: area.total_slots,
          availableSlots: area.available_slots,
          status: area.status,
          slots: []
        }));
        setAreas(areasData);
      } else {
        toast.error('Failed to load parking areas');
      }
    } catch (error) {
      console.error('Load areas error:', error);
      toast.error('Failed to load parking areas');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Load slots for specific area from database
  const loadSlots = useCallback(async (areaId: number) => {
    try {
      setIsLoading(true);
      const response = await slotsAPI.getByArea(areaId);
      
      if (response.status === 'success') {
        const slotsData = response.data.map((slot: any) => ({
          id: slot.id.toString(),
          areaId: areaId.toString(),
          label: slot.label,
          status: slot.status,
          hourlyRate: slot.hourly_rate,
          slotType: slot.slot_type
        }));
        setSlots(slotsData);
      } else {
        toast.error('Failed to load parking slots');
      }
    } catch (error) {
      console.error('Load slots error:', error);
      toast.error('Failed to load parking slots');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Load user bookings from database
  const loadUserBookings = useCallback(async (userId: string) => {
    try {
      setIsLoading(true);
      const response = await bookingsAPI.getUserBookings(parseInt(userId));
      
      if (response.status === 'success') {
        const bookingsData = response.data.map((booking: any) => ({
          id: booking.id.toString(),
          userId: booking.user_id.toString(),
          areaId: booking.area_id.toString(),
          slotId: booking.slot_id.toString(),
          vehicleNumber: booking.vehicle_number,
          vehicleType: booking.vehicle_type,
          status: booking.status,
          startDate: booking.start_date,
          startTime: booking.start_time,
          endTime: booking.end_time,
          durationHours: booking.duration_hours,
          createdAt: booking.created_at,
          areaName: booking.area_name,
          slotLabel: booking.slot_label
        }));
        setBookings(bookingsData);
      } else {
        toast.error('Failed to load bookings');
      }
    } catch (error) {
      console.error('Load bookings error:', error);
      toast.error('Failed to load bookings');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Load active bookings for admin from database
  const loadActiveBookings = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await bookingsAPI.getActiveBookings();
      
      if (response.status === 'success') {
        const bookingsData = response.data.map((booking: any) => ({
          id: booking.id.toString(),
          userId: booking.user_id.toString(),
          areaId: booking.area_id.toString(),
          slotId: booking.slot_id.toString(),
          vehicleNumber: booking.vehicle_number,
          vehicleType: booking.vehicle_type,
          status: booking.status,
          startDate: booking.start_date,
          startTime: booking.start_time,
          endTime: booking.end_time,
          durationHours: booking.duration_hours,
          createdAt: booking.created_at,
          userName: booking.user_name,
          userEmail: booking.user_email,
          areaName: booking.area_name,
          slotLabel: booking.slot_label
        }));
        setBookings(bookingsData);
      } else {
        toast.error('Failed to load active bookings');
      }
    } catch (error) {
      console.error('Load active bookings error:', error);
      toast.error('Failed to load active bookings');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Load stats from database
  const loadStats = useCallback(async (type: 'admin' | 'user', userId?: string) => {
    try {
      setIsLoading(true);
      const response = type === 'admin' 
        ? await dashboardAPI.getAdminStats()
        : await dashboardAPI.getUserStats(userId || '');
      
      if (response.status === 'success') {
        setStats(response.data);
      } else {
        toast.error('Failed to load statistics');
      }
    } catch (error) {
      console.error('Load stats error:', error);
      toast.error('Failed to load statistics');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Create new area (admin only) - database operation
  const createArea = useCallback(async (areaData: any): Promise<boolean> => {
    try {
      setIsLoading(true);
      const response = await areasAPI.create(areaData);
      
      if (response.status === 'success') {
        toast.success('Parking area created successfully');
        await loadAreas(); // Reload areas from database
        return true;
      } else {
        toast.error(response.message || 'Failed to create area');
        return false;
      }
    } catch (error) {
      console.error('Create area error:', error);
      toast.error('Failed to create area');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [loadAreas]);

  // Update area (admin only) - database operation
  const updateArea = useCallback(async (areaData: any): Promise<boolean> => {
    try {
      setIsLoading(true);
      const response = await areasAPI.update(areaData);
      
      if (response.status === 'success') {
        toast.success('Parking area updated successfully');
        await loadAreas(); // Reload areas from database
        return true;
      } else {
        toast.error(response.message || 'Failed to update area');
        return false;
      }
    } catch (error) {
      console.error('Update area error:', error);
      toast.error('Failed to update area');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [loadAreas]);

  // Delete area (admin only) - database operation
  const deleteArea = useCallback(async (id: number): Promise<boolean> => {
    try {
      setIsLoading(true);
      const response = await areasAPI.delete(id);
      
      if (response.status === 'success') {
        toast.success('Parking area deleted successfully');
        await loadAreas(); // Reload areas from database
        return true;
      } else {
        toast.error(response.message || 'Failed to delete area');
        return false;
      }
    } catch (error) {
      console.error('Delete area error:', error);
      toast.error('Failed to delete area');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [loadAreas]);

  // Create booking - database operation
  const createBooking = useCallback(async (bookingData: any): Promise<boolean> => {
    try {
      setIsLoading(true);
      const response = await bookingsAPI.create(bookingData);
      
      if (response.status === 'success') {
        toast.success('Booking created successfully');
        // Reload slots to update availability
        if (selectedArea) {
          await loadSlots(parseInt(selectedArea.id));
        }
        return true;
      } else {
        toast.error(response.message || 'Failed to create booking');
        return false;
      }
    } catch (error) {
      console.error('Create booking error:', error);
      toast.error('Failed to create booking');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [selectedArea, loadSlots]);

  // Update booking - database operation
  const updateBooking = useCallback(async (bookingData: any): Promise<boolean> => {
    try {
      setIsLoading(true);
      const response = await bookingsAPI.update(bookingData);
      
      if (response.status === 'success') {
        toast.success('Booking updated successfully');
        // Reload bookings
        if (selectedArea) {
          await loadUserBookings(selectedArea.id);
        }
        return true;
      } else {
        toast.error(response.message || 'Failed to update booking');
        return false;
      }
    } catch (error) {
      console.error('Update booking error:', error);
      toast.error('Failed to update booking');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Cancel booking - database operation
  const cancelBooking = useCallback(async (bookingId: number, userId: string): Promise<boolean> => {
    try {
      setIsLoading(true);
      const response = await bookingsAPI.update({
        booking_id: bookingId,
        user_id: parseInt(userId),
        status: 'cancelled'
      });
      
      if (response.status === 'success') {
        toast.success('Booking cancelled successfully');
        await loadUserBookings(userId); // Reload bookings from database
        return true;
      } else {
        toast.error(response.message || 'Failed to cancel booking');
        return false;
      }
    } catch (error) {
      console.error('Cancel booking error:', error);
      toast.error('Failed to cancel booking');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Select area
  const selectArea = useCallback((area: ParkingArea) => {
    setSelectedArea(area);
    setSelectedSlot(null);
    setSlots([]);
  }, []);

  // Select slot
  const selectSlot = useCallback((slot: ParkingSlot) => {
    setSelectedSlot(slot);
  }, []);

  // Clear selections
  const clearSelections = useCallback(() => {
    setSelectedArea(null);
    setSelectedSlot(null);
    setSlots([]);
  }, []);

  // Load areas on mount
  useEffect(() => {
    loadAreas();
  }, [loadAreas]);

  const value: ParkingContextType = {
    areas,
    slots,
    bookings,
    isLoading,
    selectedArea,
    selectedSlot,
    stats,
    loadAreas,
    selectArea,
    createArea,
    updateArea,
    deleteArea,
    loadSlots,
    selectSlot,
    loadUserBookings,
    loadActiveBookings,
    createBooking,
    updateBooking,
    cancelBooking,
    loadStats,
    clearSelections
  };

  return (
    <ParkingContext.Provider value={value}>
      {children}
    </ParkingContext.Provider>
  );
};

export const useParking = () => {
  const context = useContext(ParkingContext);
  if (!context) {
    throw new Error('useParking must be used within a ParkingProvider');
  }
  return context;
};

export default ParkingContext;
