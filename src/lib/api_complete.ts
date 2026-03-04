import axios from 'axios';

// API Configuration - Use environment variables
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost/Pms/backend/public/api';

// Create axios instance with better error handling
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
  timeout: 10000, // 10 second timeout
});

// Enhanced error handling interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Enhanced error handling
    const errorMessage = error.response?.data?.message || 
                        error.response?.statusText || 
                        error.message || 
                        'Network error occurred';
    
    console.error('API Error:', {
      url: error.config?.url,
      method: error.config?.method,
      status: error.response?.status,
      message: errorMessage
    });
    
    return Promise.reject({
      status: 'error',
      message: errorMessage,
      code: error.response?.status,
      originalError: error
    });
  }
);

// Dashboard Stats API
export const dashboardAPI = {
  getAdminStats: async () => {
    try {
      const response = await api.get('/dashboard_stats_db.php?type=admin');
      return response.data;
    } catch (error) {
      console.error('Admin stats error:', error);
      throw error; // Let interceptor handle it
    }
  },

  getUserStats: async (user_id: string) => {
    try {
      const response = await api.get(`/dashboard_stats_db.php?type=user&user_id=${user_id}`);
      return response.data;
    } catch (error) {
      console.error('User stats error:', error);
      throw error; // Let interceptor handle it
    }
  }
};

// Complete Areas API
export const areasAPI = {
  // Get All Areas with real data
  getAll: async () => {
    try {
      const response = await api.get('/areas_complete_db.php');
      return response.data;
    } catch (error) {
      console.error('Areas fetch error:', error);
      throw error;
    }
  },
  
  // Get Single Area with slots
  getById: async (id: number) => {
    if (!id) throw new Error('Area ID is required');
    try {
      const response = await api.get(`/areas_complete_db.php?id=${id}`);
      return response.data;
    } catch (error) {
      console.error(`Area ${id} fetch error:`, error);
      throw error;
    }
  },
  
  // Create Area (Admin only)
  create: async (areaData: any) => {
    if (!areaData) throw new Error('Area data is required');
    try {
      const response = await api.post('/areas_complete_db.php', areaData);
      return response.data;
    } catch (error) {
      console.error('Area creation error:', error);
      throw error;
    }
  },
  
  // Update Area (Admin only)
  update: async (areaData: any) => {
    if (!areaData?.id) throw new Error('Area ID is required for update');
    try {
      const response = await api.put('/areas_complete_db.php', areaData);
      return response.data;
    } catch (error) {
      console.error('Area update error:', error);
      throw error;
    }
  },
  
  // Delete Area (Admin only)
  delete: async (id: number) => {
    if (!id) throw new Error('Area ID is required for deletion');
    try {
      const response = await api.delete(`/areas_complete_db.php?id=${id}`);
      return response.data;
    } catch (error) {
      console.error('Area deletion error:', error);
      throw error;
    }
  }
};

// Complete Slots API
export const slotsAPI = {
  // Get all available slots
  getAvailable: async () => {
    try {
      const response = await api.get('/slots_complete_db.php');
      return response.data;
    } catch (error) {
      console.error('Slots fetch error:', error);
      throw error;
    }
  },
  
  // Get slots for specific area
  getByArea: async (area_id: number) => {
    if (!area_id) throw new Error('Area ID is required');
    try {
      const response = await api.get(`/slots_complete_db.php?area_id=${area_id}`);
      return response.data;
    } catch (error) {
      console.error(`Area ${area_id} slots fetch error:`, error);
      throw error;
    }
  },
  
  // Add new slot (Admin only)
  add: async (slotData: any) => {
    if (!slotData) throw new Error('Slot data is required');
    try {
      const response = await api.post('/slots_complete_db.php', slotData);
      return response.data;
    } catch (error) {
      console.error('Slot creation error:', error);
      throw error;
    }
  },
  
  // Update slot status
  updateStatus: async (slot_id: number, status: string) => {
    if (!slot_id) throw new Error('Slot ID is required');
    if (!status) throw new Error('Status is required');
    try {
      const response = await api.put('/slots_complete_db.php', {
        id: slot_id,
        status: status
      });
      return response.data;
    } catch (error) {
      console.error('Slot status update error:', error);
      throw error;
    }
  }
};

// User API (existing)
export const userAPI = {
  register: async (name: string, email: string, password: string, phone: string) => {
    if (!name || !email || !password || !phone) {
      throw new Error('All fields are required for registration');
    }
    if (!email.includes('@')) throw new Error('Invalid email format');
    if (password.length < 6) throw new Error('Password must be at least 6 characters');
    
    try {
      const response = await api.post('/user_auth_db.php?action=register', {
        name, email, password, phone
      });
      return response.data;
    } catch (error) {
      console.error('User registration error:', error);
      throw error;
    }
  },

  verify: async (user_id: number, verification_code: string) => {
    if (!user_id || !verification_code) {
      throw new Error('User ID and verification code are required');
    }
    try {
      const response = await api.post('/user_auth_db.php?action=verify', {
        user_id, verification_code
      });
      return response.data;
    } catch (error) {
      console.error('User verification error:', error);
      throw error;
    }
  },

  login: async (email: string, password: string) => {
    if (!email || !password) throw new Error('Email and password are required');
    if (!email.includes('@')) throw new Error('Invalid email format');
    
    try {
      const response = await api.post('/user_auth_db.php?action=login', {
        email, password
      });
      return response.data;
    } catch (error) {
      console.error('User login error:', error);
      throw error;
    }
  },

  checkSession: async () => {
    try {
      const response = await api.get('/user_auth_db.php?action=check_session');
      return response.data;
    } catch (error) {
      console.error('Session check error:', error);
      throw error;
    }
  },

  logout: async () => {
    try {
      const response = await api.post('/user_auth_db.php?action=logout');
      return response.data;
    } catch (error) {
      console.error('User logout error:', error);
      // Even if logout fails on server, we should clear local state
      return { status: 'success', message: 'Logged out successfully' };
    }
  }
};

// Admin API (existing)
export const adminAPI = {
  login: async (email: string, password: string) => {
    if (!email || !password) throw new Error('Email and password are required');
    if (!email.includes('@')) throw new Error('Invalid email format');
    
    try {
      const response = await api.post('/admin_auth_db.php', {
        email, password
      });
      return response.data;
    } catch (error) {
      console.error('Admin login error:', error);
      throw error;
    }
  },

  checkSession: async () => {
    try {
      const response = await api.get('/admin_auth_db.php?action=check_session');
      return response.data;
    } catch (error) {
      console.error('Admin session check error:', error);
      throw error;
    }
  },

  logout: async () => {
    try {
      const response = await api.post('/admin_auth_db.php?action=logout');
      return response.data;
    } catch (error) {
      console.error('Admin logout error:', error);
      return { status: 'success', message: 'Logged out successfully' };
    }
  }
};

// Bookings API (existing)
export const bookingsAPI = {
  getUserBookings: async (user_id: number) => {
    if (!user_id) throw new Error('User ID is required');
    try {
      const response = await api.get(`/bookings_db.php?action=user_bookings&user_id=${user_id}`);
      return response.data;
    } catch (error) {
      console.error(`User ${user_id} bookings fetch error:`, error);
      throw error;
    }
  },

  getActiveBookings: async () => {
    try {
      const response = await api.get('/bookings_db.php?action=active_bookings');
      return response.data;
    } catch (error) {
      console.error('Active bookings fetch error:', error);
      throw error;
    }
  },

  create: async (bookingData: any) => {
    if (!bookingData) throw new Error('Booking data is required');
    if (!bookingData.user_id || !bookingData.slot_id) {
      throw new Error('User ID and Slot ID are required');
    }
    try {
      const response = await api.post('/bookings_db.php', bookingData);
      return response.data;
    } catch (error) {
      console.error('Booking creation error:', error);
      throw error;
    }
  },

  update: async (bookingData: any) => {
    if (!bookingData?.id) throw new Error('Booking ID is required for update');
    try {
      const response = await api.put('/bookings_db.php', bookingData);
      return response.data;
    } catch (error) {
      console.error('Booking update error:', error);
      throw error;
    }
  }
};

export default api;
