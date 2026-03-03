import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { toast } from 'sonner';
import { areasAPI, slotsAPI, bookingsAPI, dashboardAPI } from '../lib/api_real_database';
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

  // Load all areas from REAL DATABASE
  const loadAreas = useCallback(async () => {
    try {
      setIsLoading(true);
      console.log('Loading areas from database...');
      
      // REAL DATABASE CALL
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
        console.log('Areas loaded from database:', areasData.length, 'areas');
      } else {
        toast.error('Failed to load parking areas from database');
        console.error('Database areas load failed:', response.message);
      }
    } catch (error) {
      console.error('Database areas load error:', error);
      toast.error('Failed to load parking areas - Database error');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Load slots for specific area from REAL DATABASE
  const loadSlots = useCallback(async (areaId: number) => {
    try {
      setIsLoading(true);
      console.log('Loading slots from database for area:', areaId);
      
      // REAL DATABASE CALL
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
        console.log('Slots loaded from database:', slotsData.length, 'slots');
      } else {
        toast.error('Failed to load parking slots from database');
        console.error('Database slots load failed:', response.message);
      }
    } catch (error) {
      console.error('Database slots load error:', error);
      toast.error('Failed to load parking slots - Database error');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Load user bookings from REAL DATABASE
  const loadUserBookings = useCallback(async (userId: string) => {
    try {
      setIsLoading(true);
      console.log('Loading user bookings from database for user:', userId);
      
      // REAL DATABASE CALL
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
        console.log('User bookings loaded from database:', bookingsData.length, 'bookings');
      } else {
        toast.error('Failed to load bookings from database');
        console.error('Database bookings load failed:', response.message);
      }
    } catch (error) {
      console.error('Database bookings load error:', error);
      toast.error('Failed to load bookings - Database error');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Load active bookings for admin from REAL DATABASE
  const loadActiveBookings = useCallback(async () => {
    try {
      setIsLoading(true);
      console.log('Loading active bookings from database...');
      
      // REAL DATABASE CALL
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
        console.log('Active bookings loaded from database:', bookingsData.length, 'bookings');
      } else {
        toast.error('Failed to load active bookings from database');
        console.error('Database active bookings load failed:', response.message);
      }
    } catch (error) {
      console.error('Database active bookings load error:', error);
      toast.error('Failed to load active bookings - Database error');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Load stats from REAL DATABASE
  const loadStats = useCallback(async (type: 'admin' | 'user', userId?: string) => {
    try {
      setIsLoading(true);
      console.log('Loading stats from database for:', type);
      
      // REAL DATABASE CALL
      const response = type === 'admin' 
        ? await dashboardAPI.getAdminStats()
        : await dashboardAPI.getUserStats(userId || '');
      
      if (response.status === 'success') {
        setStats(response.data);
        console.log('Stats loaded from database:', response.data);
      } else {
        toast.error('Failed to load statistics from database');
        console.error('Database stats load failed:', response.message);
      }
    } catch (error) {
      console.error('Database stats load error:', error);
      toast.error('Failed to load statistics - Database error');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Create new area (admin only) - REAL DATABASE OPERATION
  const createArea = useCallback(async (areaData: any): Promise<boolean> => {
    try {
      setIsLoading(true);
      console.log('Creating area in database:', areaData);
      
      // REAL DATABASE CALL
      const response = await areasAPI.create(areaData);
      
      if (response.status === 'success') {
        toast.success('Parking area created successfully in database');
        await loadAreas(); // Reload areas from database
        console.log('Area created in database successfully');
        return true;
      } else {
        toast.error(response.message || 'Failed to create area in database');
        console.error('Database area creation failed:', response.message);
        return false;
      }
    } catch (error) {
      console.error('Database area creation error:', error);
      toast.error('Failed to create area - Database error');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [loadAreas]);

  // Update area (admin only) - REAL DATABASE OPERATION
  const updateArea = useCallback(async (areaData: any): Promise<boolean> => {
    try {
      setIsLoading(true);
      console.log('Updating area in database:', areaData);
      
      // REAL DATABASE CALL
      const response = await areasAPI.update(areaData);
      
      if (response.status === 'success') {
        toast.success('Parking area updated successfully in database');
        await loadAreas(); // Reload areas from database
        console.log('Area updated in database successfully');
        return true;
      } else {
        toast.error(response.message || 'Failed to update area in database');
        console.error('Database area update failed:', response.message);
        return false;
      }
    } catch (error) {
      console.error('Database area update error:', error);
      toast.error('Failed to update area - Database error');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [loadAreas]);

  // Delete area (admin only) - REAL DATABASE OPERATION
  const deleteArea = useCallback(async (id: number): Promise<boolean> => {
    try {
      setIsLoading(true);
      console.log('Deleting area from database:', id);
      
      // REAL DATABASE CALL
      const response = await areasAPI.delete(id);
      
      if (response.status === 'success') {
        toast.success('Parking area deleted successfully from database');
        await loadAreas(); // Reload areas from database
        console.log('Area deleted from database successfully');
        return true;
      } else {
        toast.error(response.message || 'Failed to delete area from database');
        console.error('Database area deletion failed:', response.message);
        return false;
      }
    } catch (error) {
      console.error('Database area deletion error:', error);
      toast.error('Failed to delete area - Database error');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [loadAreas]);

  // Create booking - REAL DATABASE OPERATION
  const createBooking = useCallback(async (bookingData: any): Promise<boolean> => {
    try {
      setIsLoading(true);
      console.log('Creating booking in database:', bookingData);
      
      // REAL DATABASE CALL
      const response = await bookingsAPI.create(bookingData);
      
      if (response.status === 'success') {
        toast.success('Booking created successfully in database');
        // Reload slots to update availability
        if (selectedArea) {
          await loadSlots(parseInt(selectedArea.id));
        }
        console.log('Booking created in database successfully');
        return true;
      } else {
        toast.error(response.message || 'Failed to create booking in database');
        console.error('Database booking creation failed:', response.message);
        return false;
      }
    } catch (error) {
      console.error('Database booking creation error:', error);
      toast.error('Failed to create booking - Database error');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [selectedArea, loadSlots]);

  // Update booking - REAL DATABASE OPERATION
  const updateBooking = useCallback(async (bookingData: any): Promise<boolean> => {
    try {
      setIsLoading(true);
      console.log('Updating booking in database:', bookingData);
      
      // REAL DATABASE CALL
      const response = await bookingsAPI.update(bookingData);
      
      if (response.status === 'success') {
        toast.success('Booking updated successfully in database');
        // Reload bookings
        if (selectedArea) {
          await loadUserBookings(selectedArea.id);
        }
        console.log('Booking updated in database successfully');
        return true;
      } else {
        toast.error(response.message || 'Failed to update booking in database');
        console.error('Database booking update failed:', response.message);
        return false;
      }
    } catch (error) {
      console.error('Database booking update error:', error);
      toast.error('Failed to update booking - Database error');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Cancel booking - REAL DATABASE OPERATION
  const cancelBooking = useCallback(async (bookingId: number, userId: string): Promise<boolean> => {
    try {
      setIsLoading(true);
      console.log('Cancelling booking in database:', bookingId);
      
      // REAL DATABASE CALL
      const response = await bookingsAPI.update({
        booking_id: bookingId,
        user_id: parseInt(userId),
        status: 'cancelled'
      });
      
      if (response.status === 'success') {
        toast.success('Booking cancelled successfully in database');
        await loadUserBookings(userId); // Reload bookings from database
        console.log('Booking cancelled in database successfully');
        return true;
      } else {
        toast.error(response.message || 'Failed to cancel booking in database');
        console.error('Database booking cancellation failed:', response.message);
        return false;
      }
    } catch (error) {
      console.error('Database booking cancellation error:', error);
      toast.error('Failed to cancel booking - Database error');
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
