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

  // Load all areas from database
  const loadAreas = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await areasAPI.getAll();
      
      if (response.status === 'success') {
        setAreas(response.data || []);
        console.log('Areas loaded from database:', response.data);
      } else {
        toast.error('Failed to load parking areas');
      }
    } catch (error) {
      console.error('Error loading areas:', error);
      toast.error('Failed to load parking areas');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Load slots for specific area
  const loadSlots = useCallback(async (areaId: number) => {
    try {
      setIsLoading(true);
      const response = await slotsAPI.getByArea(areaId);
      
      if (response.status === 'success') {
        setSlots(response.data || []);
        console.log('Slots loaded from database:', response.data);
      } else {
        toast.error('Failed to load parking slots');
      }
    } catch (error) {
      console.error('Error loading slots:', error);
      toast.error('Failed to load parking slots');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Load user bookings
  const loadUserBookings = useCallback(async (userId: string) => {
    try {
      setIsLoading(true);
      const response = await bookingsAPI.getUserBookings(parseInt(userId));
      
      if (response.status === 'success') {
        setBookings(response.data || []);
        console.log('User bookings loaded from database:', response.data);
      } else {
        toast.error('Failed to load bookings');
      }
    } catch (error) {
      console.error('Error loading bookings:', error);
      toast.error('Failed to load bookings');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Load active bookings (admin)
  const loadActiveBookings = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await bookingsAPI.getActiveBookings();
      
      if (response.status === 'success') {
        setBookings(response.data || []);
        console.log('Active bookings loaded from database:', response.data);
      } else {
        toast.error('Failed to load active bookings');
      }
    } catch (error) {
      console.error('Error loading active bookings:', error);
      toast.error('Failed to load active bookings');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Create new booking
  const createBooking = useCallback(async (bookingData: any): Promise<boolean> => {
    try {
      setIsLoading(true);
      const response = await bookingsAPI.create(bookingData);
      
      if (response.status === 'success') {
        toast.success('Booking created successfully!');
        console.log('Booking created in database:', response.data);
        
        // Refresh bookings list
        if (bookingData.user_id) {
          await loadUserBookings(bookingData.user_id.toString());
        } else {
          await loadActiveBookings();
        }
        
        return true;
      } else {
        toast.error(response.message || 'Failed to create booking');
        return false;
      }
    } catch (error) {
      console.error('Error creating booking:', error);
      toast.error('Failed to create booking');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [loadUserBookings, loadActiveBookings]);

  // Update booking
  const updateBooking = useCallback(async (bookingData: any): Promise<boolean> => {
    try {
      setIsLoading(true);
      const response = await bookingsAPI.update(bookingData);
      
      if (response.status === 'success') {
        toast.success('Booking updated successfully!');
        console.log('Booking updated in database:', response.data);
        
        // Refresh bookings list
        if (bookingData.user_id) {
          await loadUserBookings(bookingData.user_id.toString());
        } else {
          await loadActiveBookings();
        }
        
        return true;
      } else {
        toast.error(response.message || 'Failed to update booking');
        return false;
      }
    } catch (error) {
      console.error('Error updating booking:', error);
      toast.error('Failed to update booking');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [loadUserBookings, loadActiveBookings]);

  // Cancel booking
  const cancelBooking = useCallback(async (bookingId: number, userId: string): Promise<boolean> => {
    try {
      setIsLoading(true);
      const response = await bookingsAPI.update({
        id: bookingId,
        status: 'cancelled'
      });
      
      if (response.status === 'success') {
        toast.success('Booking cancelled successfully!');
        console.log('Booking cancelled in database:', response.data);
        
        // Refresh bookings list
        await loadUserBookings(userId);
        
        return true;
      } else {
        toast.error(response.message || 'Failed to cancel booking');
        return false;
      }
    } catch (error) {
      console.error('Error cancelling booking:', error);
      toast.error('Failed to cancel booking');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [loadUserBookings]);

  // Load statistics
  const loadStats = useCallback(async (type: 'admin' | 'user', userId?: string) => {
    try {
      setIsLoading(true);
      const response = type === 'admin' 
        ? await dashboardAPI.getAdminStats()
        : await dashboardAPI.getUserStats(userId || '');
      
      if (response.status === 'success') {
        setStats(response.data);
        console.log('Stats loaded from database:', response.data);
      } else {
        toast.error('Failed to load statistics');
      }
    } catch (error) {
      console.error('Error loading stats:', error);
      toast.error('Failed to load statistics');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Create new area (admin only)
  const createArea = useCallback(async (areaData: any): Promise<boolean> => {
    try {
      setIsLoading(true);
      const response = await areasAPI.create(areaData);
      
      if (response.status === 'success') {
        toast.success('Parking area created successfully!');
        console.log('Area created in database:', response.data);
        await loadAreas(); // Refresh areas list
        return true;
      } else {
        toast.error(response.message || 'Failed to create parking area');
        return false;
      }
    } catch (error) {
      console.error('Error creating area:', error);
      toast.error('Failed to create parking area');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [loadAreas]);

  // Update area (admin only)
  const updateArea = useCallback(async (areaData: any): Promise<boolean> => {
    try {
      setIsLoading(true);
      const response = await areasAPI.update(areaData);
      
      if (response.status === 'success') {
        toast.success('Parking area updated successfully!');
        console.log('Area updated in database:', response.data);
        await loadAreas(); // Refresh areas list
        return true;
      } else {
        toast.error(response.message || 'Failed to update parking area');
        return false;
      }
    } catch (error) {
      console.error('Error updating area:', error);
      toast.error('Failed to update parking area');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [loadAreas]);

  // Delete area (admin only)
  const deleteArea = useCallback(async (id: number): Promise<boolean> => {
    try {
      setIsLoading(true);
      const response = await areasAPI.delete(id);
      
      if (response.status === 'success') {
        toast.success('Parking area deleted successfully!');
        console.log('Area deleted from database:', response.data);
        await loadAreas(); // Refresh areas list
        return true;
      } else {
        toast.error(response.message || 'Failed to delete parking area');
        return false;
      }
    } catch (error) {
      console.error('Error deleting area:', error);
      toast.error('Failed to delete parking area');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [loadAreas]);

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
  }, []);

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
