import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { bookingsAPI } from '@/lib/api_real_database';
import { toast } from 'sonner';

export interface Booking {
  id: number;
  user_id: number;
  area_id: number;
  slot_id: number;
  vehicle_number: string;
  vehicle_type: 'car' | 'bike' | 'truck';
  start_time: string;
  end_time: string;
  duration: number;
  total_amount: number;
  status: 'pending' | 'confirmed' | 'active' | 'completed' | 'cancelled';
  payment_status: 'pending' | 'paid' | 'refunded';
  created_at: string;
  updated_at: string;
  area_name?: string;
  slot_number?: string;
}

interface BookingState {
  bookings: Booking[];
  activeBookings: Booking[];
  currentBooking: Booking | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: BookingState = {
  bookings: [],
  activeBookings: [],
  currentBooking: null,
  isLoading: false,
  error: null,
};

// Async thunks
export const fetchUserBookings = createAsyncThunk(
  'booking/fetchUserBookings',
  async (userId: number, { rejectWithValue }) => {
    try {
      const response = await bookingsAPI.getUserBookings(userId);
      if (response.status === 'success') {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch bookings');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch bookings';
      toast.error(errorMessage);
      return rejectWithValue(errorMessage);
    }
  }
);

export const fetchActiveBookings = createAsyncThunk(
  'booking/fetchActiveBookings',
  async (_, { rejectWithValue }) => {
    try {
      const response = await bookingsAPI.getActiveBookings();
      if (response.status === 'success') {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch active bookings');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch active bookings';
      toast.error(errorMessage);
      return rejectWithValue(errorMessage);
    }
  }
);

export const createBooking = createAsyncThunk(
  'booking/createBooking',
  async (bookingData: Omit<Booking, 'id' | 'created_at' | 'updated_at' | 'status' | 'payment_status'>, { rejectWithValue }) => {
    try {
      const response = await bookingsAPI.create(bookingData);
      if (response.status === 'success') {
        toast.success('Booking created successfully');
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to create booking');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to create booking';
      toast.error(errorMessage);
      return rejectWithValue(errorMessage);
    }
  }
);

export const updateBooking = createAsyncThunk(
  'booking/updateBooking',
  async (bookingData: Partial<Booking> & { id: number }, { rejectWithValue }) => {
    try {
      const response = await bookingsAPI.update(bookingData);
      if (response.status === 'success') {
        toast.success('Booking updated successfully');
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to update booking');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update booking';
      toast.error(errorMessage);
      return rejectWithValue(errorMessage);
    }
  }
);

export const cancelBooking = createAsyncThunk(
  'booking/cancelBooking',
  async (bookingId: number, { rejectWithValue }) => {
    try {
      const response = await bookingsAPI.update({ 
        id: bookingId, 
        status: 'cancelled' as const,
        payment_status: 'refunded' as const
      });
      if (response.status === 'success') {
        toast.success('Booking cancelled successfully');
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to cancel booking');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to cancel booking';
      toast.error(errorMessage);
      return rejectWithValue(errorMessage);
    }
  }
);

const bookingSlice = createSlice({
  name: 'booking',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setCurrentBooking: (state, action: PayloadAction<Booking | null>) => {
      state.currentBooking = action.payload;
    },
    clearCurrentBooking: (state) => {
      state.currentBooking = null;
    },
    updateBookingStatus: (state, action: PayloadAction<{ bookingId: number; status: Booking['status'] }>) => {
      const { bookingId, status } = action.payload;
      const booking = state.bookings.find(b => b.id === bookingId);
      if (booking) {
        booking.status = status;
      }
      const activeBooking = state.activeBookings.find(b => b.id === bookingId);
      if (activeBooking) {
        activeBooking.status = status;
      }
      if (state.currentBooking?.id === bookingId) {
        state.currentBooking.status = status;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch user bookings
      .addCase(fetchUserBookings.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchUserBookings.fulfilled, (state, action) => {
        state.isLoading = false;
        state.bookings = action.payload;
      })
      .addCase(fetchUserBookings.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      // Fetch active bookings
      .addCase(fetchActiveBookings.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchActiveBookings.fulfilled, (state, action) => {
        state.isLoading = false;
        state.activeBookings = action.payload;
      })
      .addCase(fetchActiveBookings.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      // Create booking
      .addCase(createBooking.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createBooking.fulfilled, (state, action) => {
        state.isLoading = false;
        state.bookings.push(action.payload);
        state.currentBooking = action.payload;
      })
      .addCase(createBooking.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      // Update booking
      .addCase(updateBooking.pending, (state) => {
        state.error = null;
      })
      .addCase(updateBooking.fulfilled, (state, action) => {
        const updatedBooking = action.payload;
        const index = state.bookings.findIndex(booking => booking.id === updatedBooking.id);
        if (index !== -1) {
          state.bookings[index] = updatedBooking;
        }
        const activeIndex = state.activeBookings.findIndex(booking => booking.id === updatedBooking.id);
        if (activeIndex !== -1) {
          state.activeBookings[activeIndex] = updatedBooking;
        }
        if (state.currentBooking?.id === updatedBooking.id) {
          state.currentBooking = updatedBooking;
        }
      })
      .addCase(updateBooking.rejected, (state, action) => {
        state.error = action.payload as string;
      })
      
      // Cancel booking
      .addCase(cancelBooking.pending, (state) => {
        state.error = null;
      })
      .addCase(cancelBooking.fulfilled, (state, action) => {
        const cancelledBooking = action.payload;
        const index = state.bookings.findIndex(booking => booking.id === cancelledBooking.id);
        if (index !== -1) {
          state.bookings[index] = cancelledBooking;
        }
        const activeIndex = state.activeBookings.findIndex(booking => booking.id === cancelledBooking.id);
        if (activeIndex !== -1) {
          state.activeBookings.splice(activeIndex, 1);
        }
        if (state.currentBooking?.id === cancelledBooking.id) {
          state.currentBooking = cancelledBooking;
        }
      })
      .addCase(cancelBooking.rejected, (state, action) => {
        state.error = action.payload as string;
      });
  },
});

export const { clearError, setCurrentBooking, clearCurrentBooking, updateBookingStatus } = bookingSlice.actions;
export default bookingSlice.reducer;
