import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { areasAPI, slotsAPI } from '@/lib/api_real_database';
import { toast } from 'sonner';

export interface ParkingArea {
  id: number;
  name: string;
  location: string;
  total_slots: number;
  available_slots: number;
  price_per_hour: number;
  status: 'active' | 'inactive';
  created_at: string;
  updated_at: string;
}

export interface ParkingSlot {
  id: number;
  area_id: number;
  slot_number: string;
  status: 'available' | 'occupied' | 'maintenance';
  vehicle_type: 'car' | 'bike' | 'truck' | 'any';
  created_at: string;
  updated_at: string;
}

interface ParkingState {
  areas: ParkingArea[];
  slots: ParkingSlot[];
  selectedArea: ParkingArea | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: ParkingState = {
  areas: [],
  slots: [],
  selectedArea: null,
  isLoading: false,
  error: null,
};

// Async thunks
export const fetchAreas = createAsyncThunk(
  'parking/fetchAreas',
  async (_, { rejectWithValue }) => {
    try {
      const response = await areasAPI.getAll();
      if (response.status === 'success') {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch areas');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch areas';
      toast.error(errorMessage);
      return rejectWithValue(errorMessage);
    }
  }
);

export const fetchAreaById = createAsyncThunk(
  'parking/fetchAreaById',
  async (areaId: number, { rejectWithValue }) => {
    try {
      const response = await areasAPI.getById(areaId);
      if (response.status === 'success') {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch area');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch area';
      toast.error(errorMessage);
      return rejectWithValue(errorMessage);
    }
  }
);

export const createArea = createAsyncThunk(
  'parking/createArea',
  async (areaData: Omit<ParkingArea, 'id' | 'created_at' | 'updated_at'>, { rejectWithValue }) => {
    try {
      const response = await areasAPI.create(areaData);
      if (response.status === 'success') {
        toast.success('Area created successfully');
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to create area');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to create area';
      toast.error(errorMessage);
      return rejectWithValue(errorMessage);
    }
  }
);

export const updateArea = createAsyncThunk(
  'parking/updateArea',
  async (areaData: ParkingArea, { rejectWithValue }) => {
    try {
      const response = await areasAPI.update(areaData);
      if (response.status === 'success') {
        toast.success('Area updated successfully');
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to update area');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update area';
      toast.error(errorMessage);
      return rejectWithValue(errorMessage);
    }
  }
);

export const deleteArea = createAsyncThunk(
  'parking/deleteArea',
  async (areaId: number, { rejectWithValue }) => {
    try {
      const response = await areasAPI.delete(areaId);
      if (response.status === 'success') {
        toast.success('Area deleted successfully');
        return areaId;
      } else {
        throw new Error(response.message || 'Failed to delete area');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to delete area';
      toast.error(errorMessage);
      return rejectWithValue(errorMessage);
    }
  }
);

export const fetchSlotsByArea = createAsyncThunk(
  'parking/fetchSlotsByArea',
  async (areaId: number, { rejectWithValue }) => {
    try {
      const response = await slotsAPI.getByArea(areaId);
      if (response.status === 'success') {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch slots');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch slots';
      toast.error(errorMessage);
      return rejectWithValue(errorMessage);
    }
  }
);

export const updateSlotStatus = createAsyncThunk(
  'parking/updateSlotStatus',
  async ({ slotId, status }: { slotId: number; status: string }, { rejectWithValue }) => {
    try {
      const response = await slotsAPI.updateStatus(slotId, status);
      if (response.status === 'success') {
        toast.success('Slot status updated successfully');
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to update slot status');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update slot status';
      toast.error(errorMessage);
      return rejectWithValue(errorMessage);
    }
  }
);

const parkingSlice = createSlice({
  name: 'parking',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setSelectedArea: (state, action: PayloadAction<ParkingArea | null>) => {
      state.selectedArea = action.payload;
    },
    clearSelectedArea: (state) => {
      state.selectedArea = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch areas
      .addCase(fetchAreas.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchAreas.fulfilled, (state, action) => {
        state.isLoading = false;
        state.areas = action.payload;
      })
      .addCase(fetchAreas.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      // Fetch area by ID
      .addCase(fetchAreaById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchAreaById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.selectedArea = action.payload;
      })
      .addCase(fetchAreaById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      // Create area
      .addCase(createArea.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createArea.fulfilled, (state, action) => {
        state.isLoading = false;
        state.areas.push(action.payload);
      })
      .addCase(createArea.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      // Update area
      .addCase(updateArea.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateArea.fulfilled, (state, action) => {
        state.isLoading = false;
        const index = state.areas.findIndex(area => area.id === action.payload.id);
        if (index !== -1) {
          state.areas[index] = action.payload;
        }
        if (state.selectedArea?.id === action.payload.id) {
          state.selectedArea = action.payload;
        }
      })
      .addCase(updateArea.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      // Delete area
      .addCase(deleteArea.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteArea.fulfilled, (state, action) => {
        state.isLoading = false;
        state.areas = state.areas.filter(area => area.id !== action.payload);
        if (state.selectedArea?.id === action.payload) {
          state.selectedArea = null;
        }
      })
      .addCase(deleteArea.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      // Fetch slots by area
      .addCase(fetchSlotsByArea.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchSlotsByArea.fulfilled, (state, action) => {
        state.isLoading = false;
        state.slots = action.payload;
      })
      .addCase(fetchSlotsByArea.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      // Update slot status
      .addCase(updateSlotStatus.pending, (state) => {
        state.error = null;
      })
      .addCase(updateSlotStatus.fulfilled, (state, action) => {
        const index = state.slots.findIndex(slot => slot.id === action.payload.id);
        if (index !== -1) {
          state.slots[index] = action.payload;
        }
      })
      .addCase(updateSlotStatus.rejected, (state, action) => {
        state.error = action.payload as string;
      });
  },
});

export const { clearError, setSelectedArea, clearSelectedArea } = parkingSlice.actions;
export default parkingSlice.reducer;
