// REAL DATABASE API - Complete MySQL Integration
// No more localStorage - Only Database Operations

import { config } from './config';

// Create fetch-based API (no axios dependency issues)
class DatabaseAPI {
  private baseURL: string;

  constructor() {
    this.baseURL = config.apiBaseUrl;
  }

  private async request(endpoint: string, options: RequestInit = {}) {
    try {
      const url = `${this.baseURL}${endpoint}`;
      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        credentials: 'include',
        ...options,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Database API Error:', error);
      return {
        status: 'error',
        message: 'Database connection failed'
      };
    }
  }

  // User Authentication - Real Database
  async register(name: string, email: string, password: string, phone: string) {
    return this.request('/user_auth_db.php?action=register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, phone })
    });
  }

  async verifyEmail(userId: number, code: string) {
    return this.request('/user_auth_db.php?action=verify', {
      method: 'POST',
      body: JSON.stringify({ user_id: userId, verification_code: code })
    });
  }

  async login(email: string, password: string) {
    return this.request('/user_auth_db.php?action=login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
  }

  async checkUserSession() {
    return this.request('/user_auth_db.php?action=check_session');
  }

  async logoutUser() {
    return this.request('/user_auth_db.php?action=logout', {
      method: 'POST'
    });
  }

  // Admin Authentication - Real Database
  async adminLogin(email: string, password: string) {
    return this.request('/admin_auth_db.php', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
  }

  async checkAdminSession() {
    return this.request('/admin_auth_db.php?action=check_session');
  }

  async logoutAdmin() {
    return this.request('/admin_auth_db.php?action=logout', {
      method: 'POST'
    });
  }

  // Areas - Real Database
  async getAllAreas() {
    return this.request('/areas_complete_db.php');
  }

  async getAreaById(id: number) {
    return this.request(`/areas_complete_db.php?id=${id}`);
  }

  async createArea(areaData: any) {
    return this.request('/areas_complete_db.php', {
      method: 'POST',
      body: JSON.stringify(areaData)
    });
  }

  async updateArea(areaData: any) {
    return this.request('/areas_complete_db.php', {
      method: 'PUT',
      body: JSON.stringify(areaData)
    });
  }

  async deleteArea(id: number) {
    return this.request(`/areas_complete_db.php?id=${id}`, {
      method: 'DELETE'
    });
  }

  // Slots - Real Database
  async getAvailableSlots() {
    return this.request('/slots_complete_db.php');
  }

  async getSlotsByArea(areaId: number) {
    return this.request(`/slots_complete_db.php?area_id=${areaId}`);
  }

  async addSlot(slotData: any) {
    return this.request('/slots_complete_db.php', {
      method: 'POST',
      body: JSON.stringify(slotData)
    });
  }

  async updateSlotStatus(slotId: number, status: string) {
    return this.request('/slots_complete_db.php', {
      method: 'PUT',
      body: JSON.stringify({ id: slotId, status })
    });
  }

  // Bookings - Real Database
  async getUserBookings(userId: number) {
    return this.request(`/bookings_db.php?action=user_bookings&user_id=${userId}`);
  }

  async getActiveBookings() {
    return this.request('/bookings_db.php?action=active_bookings');
  }

  async createBooking(bookingData: any) {
    return this.request('/bookings_db.php', {
      method: 'POST',
      body: JSON.stringify(bookingData)
    });
  }

  async updateBooking(bookingData: any) {
    return this.request('/bookings_db.php', {
      method: 'PUT',
      body: JSON.stringify(bookingData)
    });
  }

  // Dashboard Stats - Real Database
  async getAdminStats() {
    return this.request('/dashboard_stats_db.php?type=admin');
  }

  async getUserStats(userId: string) {
    return this.request(`/dashboard_stats_db.php?type=user&user_id=${userId}`);
  }
}

// Create singleton instance
const databaseAPI = new DatabaseAPI();

// Export APIs
export const userAPI = {
  register: databaseAPI.register.bind(databaseAPI),
  verify: databaseAPI.verifyEmail.bind(databaseAPI),
  login: databaseAPI.login.bind(databaseAPI),
  checkSession: databaseAPI.checkUserSession.bind(databaseAPI),
  logout: databaseAPI.logoutUser.bind(databaseAPI)
};

export const adminAPI = {
  login: databaseAPI.adminLogin.bind(databaseAPI),
  checkSession: databaseAPI.checkAdminSession.bind(databaseAPI),
  logout: databaseAPI.logoutAdmin.bind(databaseAPI)
};

export const areasAPI = {
  getAll: databaseAPI.getAllAreas.bind(databaseAPI),
  getById: databaseAPI.getAreaById.bind(databaseAPI),
  create: databaseAPI.createArea.bind(databaseAPI),
  update: databaseAPI.updateArea.bind(databaseAPI),
  delete: databaseAPI.deleteArea.bind(databaseAPI)
};

export const slotsAPI = {
  getAvailable: databaseAPI.getAvailableSlots.bind(databaseAPI),
  getByArea: databaseAPI.getSlotsByArea.bind(databaseAPI),
  add: databaseAPI.addSlot.bind(databaseAPI),
  updateStatus: databaseAPI.updateSlotStatus.bind(databaseAPI)
};

export const bookingsAPI = {
  getUserBookings: databaseAPI.getUserBookings.bind(databaseAPI),
  getActiveBookings: databaseAPI.getActiveBookings.bind(databaseAPI),
  create: databaseAPI.createBooking.bind(databaseAPI),
  update: databaseAPI.updateBooking.bind(databaseAPI)
};

export const dashboardAPI = {
  getAdminStats: databaseAPI.getAdminStats.bind(databaseAPI),
  getUserStats: databaseAPI.getUserStats.bind(databaseAPI)
};

export default databaseAPI;
