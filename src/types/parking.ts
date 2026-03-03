export interface User {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  createdAt: string;
}

export interface StoredUser extends User {
  password: string;
}

export interface ParkingArea {
  id: number;
  name: string;
  location: string;
  description: string;
  totalSlots: number;
  availableSlots: number;
  bookedSlots: number;
  occupiedSlots: number;
  status: string;
}

export interface ParkingSlot {
  id: string;
  areaId: string;
  label: string;
  type: 'normal' | 'disabled' | 'reserved';
  status: 'active' | 'inactive';
}

export interface Booking {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  slotId: string;
  slotLabel: string;
  areaId: string;
  areaName: string;
  startTime: string;
  endTime: string;
  status: 'booked' | 'cancelled';
  referenceCode: string;
  createdAt: string;
}

export interface Feedback {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  message: string;
  status: 'new' | 'responded';
  response?: string;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  message: string;
  type: 'booking' | 'cancellation' | 'system' | 'new_user';
  read: boolean;
  createdAt: string;
}
