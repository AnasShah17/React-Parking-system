import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { User } from '@/types/parking';
import { userAPI, adminAPI } from '@/lib/api_complete';
import { toast } from 'sonner';

interface AuthState {
  currentUser: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  pendingEmail: string | null;
  pendingUserId: number | null;
  error: string | null;
}

const initialState: AuthState = {
  currentUser: null,
  isAuthenticated: false,
  isLoading: true,
  pendingEmail: null,
  pendingUserId: null,
  error: null,
};

// Async thunks
export const checkSession = createAsyncThunk(
  'auth/checkSession',
  async (_, { rejectWithValue }) => {
    try {
      // Try admin session first
      const adminResponse = await adminAPI.checkSession();
      if (adminResponse.status === 'success' && adminResponse.data?.user?.role === 'admin') {
        const adminUser = adminResponse.data.user;
        return {
          user: {
            id: adminUser.id.toString(),
            name: adminUser.name,
            email: adminUser.email,
            role: 'admin' as const,
            createdAt: new Date().toISOString()
          },
          isAdmin: true
        };
      }

      // Try user session
      const userResponse = await userAPI.checkSession();
      if (userResponse.status === 'success' && userResponse.data?.user?.role === 'user') {
        const userData = userResponse.data.user;
        return {
          user: {
            id: userData.id.toString(),
            name: userData.name,
            email: userData.email,
            role: 'user' as const,
            createdAt: new Date().toISOString()
          },
          isAdmin: false
        };
      }

      return null;
    } catch (error) {
      console.error('Session check failed:', error);
      return rejectWithValue('Session check failed');
    }
  }
);

export const register = createAsyncThunk(
  'auth/register',
  async (data: { name: string; email: string; password: string; phone: string }, { rejectWithValue }) => {
    try {
      const response = await userAPI.register(data.name, data.email, data.password, data.phone);
      
      if (response.status === 'success') {
        if (response.data?.verification_code) {
          toast.info(`Registration successful! Data saved to database.`, { duration: 3000 });
          toast(`Your 6-digit verification code: ${response.data.verification_code}`, {
            duration: 15000,
            description: '(Demo mode - in production this goes to your email)'
          });
        }
        
        return {
          pendingEmail: data.email,
          pendingUserId: response.data?.user_id || null
        };
      } else {
        toast.error(response.message || 'Registration failed');
        return rejectWithValue(response.message || 'Registration failed');
      }
    } catch (error) {
      console.error('Registration error:', error);
      toast.error('Registration failed. Please try again.');
      return rejectWithValue('Registration failed. Please try again.');
    }
  }
);

export const login = createAsyncThunk(
  'auth/login',
  async (data: { email: string; password: string }, { rejectWithValue }) => {
    try {
      // Try admin login first
      const adminResponse = await adminAPI.login(data.email, data.password);
      if (adminResponse.status === 'success') {
        const adminUser = adminResponse.data.user;
        toast.success('Admin login successful! Connected to database.');
        return {
          user: {
            id: adminUser.id.toString(),
            name: adminUser.name,
            email: adminUser.email,
            role: 'admin' as const,
            createdAt: new Date().toISOString()
          },
          isAdmin: true
        };
      }

      // Try user login
      const userResponse = await userAPI.login(data.email, data.password);
      if (userResponse.status === 'success') {
        const userData = userResponse.data.user;
        toast.success('User login successful! Connected to database.');
        return {
          user: {
            id: userData.id.toString(),
            name: userData.name,
            email: userData.email,
            role: 'user' as const,
            createdAt: new Date().toISOString()
          },
          isAdmin: false
        };
      }

      toast.error('Invalid email or password');
      return rejectWithValue('Invalid email or password');
    } catch (error) {
      console.error('Login error:', error);
      toast.error('Login failed. Please try again.');
      return rejectWithValue('Login failed. Please try again.');
    }
  }
);

export const verifyOTP = createAsyncThunk(
  'auth/verifyOTP',
  async (code: string, { getState, rejectWithValue }) => {
    try {
      const state = getState() as { auth: AuthState };
      const { pendingUserId } = state.auth;
      
      if (!pendingUserId) {
        return rejectWithValue('No pending verification');
      }

      const response = await userAPI.verify(pendingUserId, code);
      
      if (response.status === 'success') {
        toast.success('Email verified successfully! You can now login.');
        return true;
      } else {
        toast.error(response.message || 'Verification failed');
        return rejectWithValue(response.message || 'Verification failed');
      }
    } catch (error) {
      console.error('OTP verification error:', error);
      toast.error('Verification failed. Please try again.');
      return rejectWithValue('Verification failed. Please try again.');
    }
  }
);

export const logout = createAsyncThunk(
  'auth/logout',
  async (_, { getState, rejectWithValue }) => {
    try {
      const state = getState() as { auth: AuthState };
      const { currentUser } = state.auth;
      
      if (currentUser?.role === 'admin') {
        await adminAPI.logout();
      } else {
        await userAPI.logout();
      }
      
      toast.success('Logged out successfully');
      return true;
    } catch (error) {
      console.error('Logout error:', error);
      toast.error('Logout failed');
      return rejectWithValue('Logout failed');
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearPendingVerification: (state) => {
      state.pendingEmail = null;
      state.pendingUserId = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Check session
      .addCase(checkSession.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(checkSession.fulfilled, (state, action) => {
        state.isLoading = false;
        if (action.payload) {
          state.currentUser = action.payload.user;
          state.isAuthenticated = true;
        } else {
          state.currentUser = null;
          state.isAuthenticated = false;
        }
      })
      .addCase(checkSession.rejected, (state, action) => {
        state.isLoading = false;
        state.currentUser = null;
        state.isAuthenticated = false;
        state.error = action.payload as string;
      })
      
      // Register
      .addCase(register.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(register.fulfilled, (state, action) => {
        state.isLoading = false;
        state.pendingEmail = action.payload.pendingEmail;
        state.pendingUserId = action.payload.pendingUserId;
      })
      .addCase(register.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      // Login
      .addCase(login.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentUser = action.payload.user;
        state.isAuthenticated = true;
        state.pendingEmail = null;
        state.pendingUserId = null;
      })
      .addCase(login.rejected, (state, action) => {
        state.isLoading = false;
        state.currentUser = null;
        state.isAuthenticated = false;
        state.error = action.payload as string;
      })
      
      // Verify OTP
      .addCase(verifyOTP.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(verifyOTP.fulfilled, (state) => {
        state.isLoading = false;
        state.pendingEmail = null;
        state.pendingUserId = null;
      })
      .addCase(verifyOTP.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      // Logout
      .addCase(logout.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(logout.fulfilled, (state) => {
        state.isLoading = false;
        state.currentUser = null;
        state.isAuthenticated = false;
        state.pendingEmail = null;
        state.pendingUserId = null;
      })
      .addCase(logout.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError, clearPendingVerification } = authSlice.actions;
export default authSlice.reducer;
