// STABLE API - No more changing URLs
// Fixed axios import and stable configuration

// Try different import methods for axios
let axios;

try {
  // Try ES6 import first
  axios = require('axios');
} catch (error) {
  try {
    // Try CommonJS
    const axiosModule = eval('require')('axios');
    axios = axiosModule.default || axiosModule;
  } catch (error2) {
    console.error('Axios not found. Please install axios: npm install axios');
    // Create a fallback axios-like object
    axios = {
      create: (config) => ({
        get: async (url) => ({ data: { status: 'error', message: 'Axios not installed' } }),
        post: async (url, data) => ({ data: { status: 'error', message: 'Axios not installed' } }),
        put: async (url, data) => ({ data: { status: 'error', message: 'Axios not installed' } }),
        delete: async (url) => ({ data: { status: 'error', message: 'Axios not installed' } })
      })
    };
  }
}

// STABLE API Configuration - NEVER CHANGES
const API_BASE_URL = 'http://localhost/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// Dashboard Stats API
export const dashboardAPI = {
  getAdminStats: async () => {
    try {
      const response = await api.get('/dashboard_stats_db.php?type=admin');
      return response.data;
    } catch (error) {
      return { status: 'error', message: 'Failed to load admin stats' };
    }
  },

  getUserStats: async (user_id: string) => {
    try {
      const response = await api.get(`/dashboard_stats_db.php?type=user&user_id=${user_id}`);
      return response.data;
    } catch (error) {
      return { status: 'error', message: 'Failed to load user stats' };
    }
  }
};

// Complete Areas API
export const areasAPI = {
  getAll: async () => {
    try {
      const response = await api.get('/areas_complete_db.php');
      return response.data;
    } catch (error) {
      return { status: 'error', message: 'Failed to load areas' };
    }
  },
  
  getById: async (id: number) => {
    try {
      const response = await api.get(`/areas_complete_db.php?id=${id}`);
      return response.data;
    } catch (error) {
      return { status: 'error', message: 'Failed to load area' };
    }
  },
  
  create: async (areaData: any) => {
    try {
      const response = await api.post('/areas_complete_db.php', areaData);
      return response.data;
    } catch (error) {
      return { status: 'error', message: 'Failed to create area' };
    }
  },
  
  update: async (areaData: any) => {
    try {
      const response = await api.put('/areas_complete_db.php', areaData);
      return response.data;
    } catch (error) {
      return { status: 'error', message: 'Failed to update area' };
    }
  },
  
  delete: async (id: number) => {
    try {
      const response = await api.delete(`/areas_complete_db.php?id=${id}`);
      return response.data;
    } catch (error) {
      return { status: 'error', message: 'Failed to delete area' };
    }
  }
};

// Complete Slots API
export const slotsAPI = {
  getAvailable: async () => {
    try {
      const response = await api.get('/slots_complete_db.php');
      return response.data;
    } catch (error) {
      return { status: 'error', message: 'Failed to load slots' };
    }
  },
  
  getByArea: async (area_id: number) => {
    try {
      const response = await api.get(`/slots_complete_db.php?area_id=${area_id}`);
      return response.data;
    } catch (error) {
      return { status: 'error', message: 'Failed to load area slots' };
    }
  },
  
  add: async (slotData: any) => {
    try {
      const response = await api.post('/slots_complete_db.php', slotData);
      return response.data;
    } catch (error) {
      return { status: 'error', message: 'Failed to add slot' };
    }
  },
  
  updateStatus: async (slot_id: number, status: string) => {
    try {
      const response = await api.put('/slots_complete_db.php', {
        id: slot_id,
        status: status
      });
      return response.data;
    } catch (error) {
      return { status: 'error', message: 'Failed to update slot' };
    }
  }
};

// User API
export const userAPI = {
  register: async (name: string, email: string, password: string, phone: string) => {
    try {
      const response = await api.post('/user_auth_db.php?action=register', {
        name, email, password, phone
      });
      return response.data;
    } catch (error) {
      return { status: 'error', message: 'Registration failed' };
    }
  },

  verify: async (user_id: number, verification_code: string) => {
    try {
      const response = await api.post('/user_auth_db.php?action=verify', {
        user_id, verification_code
      });
      return response.data;
    } catch (error) {
      return { status: 'error', message: 'Verification failed' };
    }
  },

  login: async (email: string, password: string) => {
    try {
      const response = await api.post('/user_auth_db.php?action=login', {
        email, password
      });
      return response.data;
    } catch (error) {
      return { status: 'error', message: 'Login failed' };
    }
  },

  checkSession: async () => {
    try {
      const response = await api.get('/user_auth_db.php?action=check_session');
      return response.data;
    } catch (error) {
      return { status: 'error', message: 'Session check failed' };
    }
  },

  logout: async () => {
    try {
      const response = await api.post('/user_auth_db.php?action=logout');
      return response.data;
    } catch (error) {
      return { status: 'success', message: 'Logged out successfully' };
    }
  }
};

// Admin API
export const adminAPI = {
  login: async (email: string, password: string) => {
    try {
      const response = await api.post('/admin_auth_db.php', {
        email, password
      });
      return response.data;
    } catch (error) {
      return { status: 'error', message: 'Admin login failed' };
    }
  },

  checkSession: async () => {
    try {
      const response = await api.get('/admin_auth_db.php?action=check_session');
      return response.data;
    } catch (error) {
      return { status: 'error', message: 'Session check failed' };
    }
  },

  logout: async () => {
    try {
      const response = await api.post('/admin_auth_db.php?action=logout');
      return response.data;
    } catch (error) {
      return { status: 'success', message: 'Logged out successfully' };
    }
  }
};

// Bookings API
export const bookingsAPI = {
  getUserBookings: async (user_id: number) => {
    try {
      const response = await api.get(`/bookings_db.php?action=user_bookings&user_id=${user_id}`);
      return response.data;
    } catch (error) {
      return { status: 'error', message: 'Failed to load bookings' };
    }
  },

  getActiveBookings: async () => {
    try {
      const response = await api.get('/bookings_db.php?action=active_bookings');
      return response.data;
    } catch (error) {
      return { status: 'error', message: 'Failed to load active bookings' };
    }
  },

  create: async (bookingData: any) => {
    try {
      const response = await api.post('/bookings_db.php', bookingData);
      return response.data;
    } catch (error) {
      return { status: 'error', message: 'Failed to create booking' };
    }
  },

  update: async (bookingData: any) => {
    try {
      const response = await api.put('/bookings_db.php', bookingData);
      return response.data;
    } catch (error) {
      return { status: 'error', message: 'Failed to update booking' };
    }
  }
};

export default api;
