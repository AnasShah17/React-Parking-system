import axios from 'axios';
import { toast } from 'sonner';

// API Configuration
const API_BASE_URL = 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.message || error.message || 'An error occurred';
    toast.error(message);
    if (error.response?.status === 401) {
      localStorage.removeItem('auth_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

export interface LoginResponse {
  user: {
    id: number;
    name: string;
    email: string;
    role: 'user' | 'admin';
    phone?: string;
  };
  token: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: 'user' | 'admin';
  phone?: string;
  status: 'active' | 'inactive' | 'banned';
  created_at: string;
  updated_at: string;
  last_login?: string;
}

export interface ParkingArea {
  id: number;
  name: string;
  location: string;
  description?: string;
  total_slots: number;
  available_slots: number;
  status: 'active' | 'inactive' | 'maintenance';
  created_at: string;
  updated_at: string;
}

export interface ParkingSlot {
  id: number;
  area_id: number;
  label: string;
  status: 'available' | 'booked' | 'occupied' | 'maintenance';
  hourly_rate: number;
  slot_type: string;
  created_at: string;
  updated_at: string;
}

export interface Booking {
  id: number;
  user_id: number;
  area_id: number;
  slot_id: number;
  vehicle_number: string;
  vehicle_type: 'car' | 'bike' | 'truck' | 'bus' | 'other';
  status: 'active' | 'completed' | 'cancelled';
  start_date: string;
  start_time: string;
  end_time: string;
  duration_hours: number;
  created_at: string;
  updated_at: string;
  end_date?: string;
}

export interface Feedback {
  id: number;
  user_id: number;
  booking_id?: number;
  rating: number;
  comment?: string;
  status: 'pending' | 'approved' | 'rejected';
  admin_reply?: string;
  created_at: string;
  updated_at: string;
}

export interface Notification {
  id: number;
  user_id?: number;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  status: 'unread' | 'read';
  related_id?: number;
  related_type?: string;
  created_at: string;
}

export const authApi = {
  login: async (email: string, password: string): Promise<LoginResponse> => {
    const response = await api.post<ApiResponse<LoginResponse>>('/auth/login.php', { email, password });
    if (response.data.success && response.data.data?.token) {
      localStorage.setItem('auth_token', response.data.data.token);
    }
    return response.data.data!;
  },

  register: async (name: string, email: string, password: string, phone?: string): Promise<User> => {
    const response = await api.post<ApiResponse<User>>('/auth/register.php', { name, email, password, phone });
    return response.data.data!;
  },

  logout: async (): Promise<void> => {
    await api.post('/auth/logout.php');
    localStorage.removeItem('auth_token');
  },

  getCurrentUser: async (): Promise<User> => {
    const response = await api.get<ApiResponse<User>>('/auth/me.php');
    return response.data.data!;
  },

  verifyOTP: async (email: string, code: string): Promise<{ success: boolean; token?: string }> => {
    const response = await api.post<ApiResponse<{ token: string }>>('/auth/verify-otp.php', { email, code });
    if (response.data.success && response.data.data?.token) {
      localStorage.setItem('auth_token', response.data.data.token);
    }
    return { success: response.data.success, token: response.data.data?.token };
  },
};

export const parkingApi = {
  getAreas: async (): Promise<ParkingArea[]> => {
    const response = await api.get<ApiResponse<ParkingArea[]>>('/parking/areas.php');
    return response.data.data || [];
  },

  getSlots: async (areaId?: number): Promise<ParkingSlot[]> => {
    const url = areaId ? `/parking/slots.php?area_id=${areaId}` : '/parking/slots.php';
    const response = await api.get<ApiResponse<ParkingSlot[]>>(url);
    return response.data.data || [];
  },

  getBookings: async (userId?: number): Promise<Booking[]> => {
    const url = userId ? `/parking/bookings.php?user_id=${userId}` : '/parking/bookings.php';
    const response = await api.get<ApiResponse<Booking[]>>(url);
    return response.data.data || [];
  },

  createBooking: async (bookingData: {
    user_id: number;
    area_id: number;
    slot_id: number;
    vehicle_number: string;
    vehicle_type: string;
    start_date: string;
    start_time: string;
    end_time: string;
    duration_hours: number;
  }): Promise<Booking> => {
    const response = await api.post<ApiResponse<Booking>>('/parking/bookings.php', bookingData);
    return response.data.data!;
  },

  cancelBooking: async (bookingId: number): Promise<void> => {
    await api.put(`/parking/bookings.php?id=${bookingId}`, { status: 'cancelled' });
  },

  getFeedbacks: async (userId?: number): Promise<Feedback[]> => {
    const url = userId ? `/feedback/index.php?user_id=${userId}` : '/feedback/index.php';
    const response = await api.get<ApiResponse<Feedback[]>>(url);
    return response.data.data || [];
  },

  submitFeedback: async (feedbackData: {
    user_id: number;
    booking_id?: number;
    rating: number;
    comment?: string;
  }): Promise<Feedback> => {
    const response = await api.post<ApiResponse<Feedback>>('/feedback/index.php', feedbackData);
    return response.data.data!;
  },

  getNotifications: async (userId?: number): Promise<Notification[]> => {
    const url = userId ? `/notifications/index.php?user_id=${userId}` : '/notifications/index.php';
    const response = await api.get<ApiResponse<Notification[]>>(url);
    return response.data.data || [];
  },

  markNotificationRead: async (notificationId: number): Promise<void> => {
    await api.put(`/notifications/index.php?id=${notificationId}`, { status: 'read' });
  },

  admin: {
    getUsers: async (): Promise<User[]> => {
      const response = await api.get<ApiResponse<User[]>>('/admin/users.php');
      return response.data.data || [];
    },

    createUser: async (userData: {
      name: string;
      email: string;
      password: string;
      role: 'user' | 'admin';
      phone?: string;
    }): Promise<User> => {
      const response = await api.post<ApiResponse<User>>('/admin/users.php', userData);
      return response.data.data!;
    },

    updateUser: async (userId: number, userData: Partial<User>): Promise<User> => {
      const response = await api.put<ApiResponse<User>>(`/admin/users.php?id=${userId}`, userData);
      return response.data.data!;
    },

    deleteUser: async (userId: number): Promise<void> => {
      await api.delete(`/admin/users.php?id=${userId}`);
    },

    createArea: async (areaData: {
      name: string;
      location: string;
      description?: string;
      total_slots: number;
    }): Promise<ParkingArea> => {
      const response = await api.post<ApiResponse<ParkingArea>>('/admin/areas.php', areaData);
      return response.data.data!;
    },

    updateArea: async (areaId: number, areaData: Partial<ParkingArea>): Promise<ParkingArea> => {
      const response = await api.put<ApiResponse<ParkingArea>>(`/admin/areas.php?id=${areaId}`, areaData);
      return response.data.data!;
    },

    deleteArea: async (areaId: number): Promise<void> => {
      await api.delete(`/admin/areas.php?id=${areaId}`);
    },

    createSlot: async (slotData: {
      area_id: number;
      label: string;
      hourly_rate: number;
      slot_type?: string;
    }): Promise<ParkingSlot> => {
      const response = await api.post<ApiResponse<ParkingSlot>>('/admin/slots.php', slotData);
      return response.data.data!;
    },

    updateSlot: async (slotId: number, slotData: Partial<ParkingSlot>): Promise<ParkingSlot> => {
      const response = await api.put<ApiResponse<ParkingSlot>>(`/admin/slots.php?id=${slotId}`, slotData);
      return response.data.data!;
    },

    deleteSlot: async (slotId: number): Promise<void> => {
      await api.delete(`/admin/slots.php?id=${slotId}`);
    },

    respondToFeedback: async (feedbackId: number, response: string): Promise<Feedback> => {
      const apiResponse = await api.put<ApiResponse<Feedback>>(`/admin/feedback.php?id=${feedbackId}`, { 
        admin_reply: response,
        status: 'approved'
      });
      return apiResponse.data.data!;
    },
  },
};

export const adminAPI = {
  getUsers: async (): Promise<User[]> => {
    const response = await api.get<ApiResponse<User[]>>('/admin/users.php');
    return response.data.data || [];
  },

  createUser: async (userData: {
    name: string;
    email: string;
    password: string;
    role?: string;
    phone?: string;
  }): Promise<User> => {
    const response = await api.post<ApiResponse<User>>('/admin/users.php', userData);
    return response.data.data!;
  },

  updateUser: async (userId: number, userData: Partial<User>): Promise<User> => {
    const response = await api.put<ApiResponse<User>>(`/admin/users.php?id=${userId}`, userData);
    return response.data.data!;
  },

  deleteUser: async (userId: number): Promise<void> => {
    await api.delete(`/admin/users.php?id=${userId}`);
  },

  createArea: async (areaData: {
    name: string;
    location: string;
    description?: string;
    total_slots: number;
  }): Promise<ParkingArea> => {
    const response = await api.post<ApiResponse<ParkingArea>>('/admin/areas.php', areaData);
    return response.data.data!;
  },

  updateArea: async (areaId: number, areaData: Partial<ParkingArea>): Promise<ParkingArea> => {
    const response = await api.put<ApiResponse<ParkingArea>>(`/admin/areas.php?id=${areaId}`, areaData);
    return response.data.data!;
  },

  deleteArea: async (areaId: number): Promise<void> => {
    await api.delete(`/admin/areas.php?id=${areaId}`);
  },

  createSlot: async (slotData: {
    area_id: number;
    label: string;
    hourly_rate: number;
    slot_type?: string;
  }): Promise<ParkingSlot> => {
    const response = await api.post<ApiResponse<ParkingSlot>>('/admin/slots.php', slotData);
    return response.data.data!;
  },

  updateSlot: async (slotId: number, slotData: Partial<ParkingSlot>): Promise<ParkingSlot> => {
    const response = await api.put<ApiResponse<ParkingSlot>>(`/admin/slots.php?id=${slotId}`, slotData);
    return response.data.data!;
  },

  deleteSlot: async (slotId: number): Promise<void> => {
    await api.delete(`/admin/slots.php?id=${slotId}`);
  },

  respondToFeedback: async (feedbackId: number, response: string): Promise<Feedback> => {
    const apiResponse = await api.put<ApiResponse<Feedback>>(`/admin/feedback.php?id=${feedbackId}`, { 
      admin_reply: response,
      status: 'approved'
    });
    return apiResponse.data.data!;
  },
};

export default api;
