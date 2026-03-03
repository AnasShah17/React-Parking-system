import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext_RealDatabase';
import { dashboardAPI, areasAPI, slotsAPI, bookingsAPI } from '../lib/api_real_database';
import { toast } from 'sonner';

interface DashboardStats {
  active_bookings: number;
  total_bookings: number;
  available_areas: number;
  available_slots: number;
}

interface ParkingArea {
  id: number;
  name: string;
  location: string;
  description: string;
  total_slots: number;
  available_slots: number;
  booked_slots: number;
  occupied_slots: number;
  status: string;
}

interface ParkingSlot {
  id: number;
  area_id: number;
  label: string;
  status: string;
  hourly_rate: number;
  slot_type: string;
  area_name: string;
  location: string;
}

interface Booking {
  id: number;
  vehicle_number: string;
  vehicle_type: string;
  start_date: string;
  start_time: string;
  end_time: string;
  area_name: string;
  slot_label: string;
  status: string;
}

const UserDashboard: React.FC = () => {
  const { currentUser, logout } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [areas, setAreas] = useState<ParkingArea[]>([]);
  const [slots, setSlots] = useState<ParkingSlot[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [selectedArea, setSelectedArea] = useState<ParkingArea | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<ParkingSlot | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [bookingForm, setBookingForm] = useState({
    vehicleNumber: '',
    vehicleType: 'car',
    startDate: '',
    startTime: '',
    endTime: ''
  });

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setIsLoading(true);
      
      if (currentUser) {
        // Load user stats
        const statsResponse = await dashboardAPI.getUserStats(currentUser.id);
        if (statsResponse.status === 'success') {
          setStats(statsResponse.data);
        }
        
        // Load user bookings
        const bookingsResponse = await bookingsAPI.getUserBookings(parseInt(currentUser.id));
        if (bookingsResponse.status === 'success') {
          setBookings(bookingsResponse.data);
        }
      }
      
      // Load all areas
      const areasResponse = await areasAPI.getAll();
      if (areasResponse.status === 'success') {
        setAreas(areasResponse.data);
      }
      
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAreaSelect = async (area: ParkingArea) => {
    setSelectedArea(area);
    setSelectedSlot(null);
    
    // Load slots for this area
    const slotsResponse = await slotsAPI.getByArea(area.id);
    if (slotsResponse.status === 'success') {
      setSlots(slotsResponse.data);
    }
  };

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedArea || !selectedSlot) {
      toast.error('Please select area and slot');
      return;
    }

    const bookingData = {
      user_id: parseInt(currentUser?.id || '0'),
      area_id: selectedArea.id,
      slot_id: selectedSlot.id,
      vehicle_number: bookingForm.vehicleNumber,
      vehicle_type: bookingForm.vehicleType,
      start_date: bookingForm.startDate,
      start_time: bookingForm.startTime,
      end_time: bookingForm.endTime
    };

    const success = await bookingsAPI.create(bookingData);
    if (success) {
      toast.success('Booking created successfully!');
      setBookingForm({
        vehicleNumber: '',
        vehicleType: 'car',
        startDate: '',
        startTime: '',
        endTime: ''
      });
      setSelectedSlot(null);
      loadDashboardData(); // Reload data
    }
  };

  const handleLogout = async () => {
    await logout();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">User Dashboard</h1>
              <p className="text-gray-600">Welcome, {currentUser?.name}</p>
            </div>
            <button
              onClick={handleLogout}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* User Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold text-gray-900">Active Bookings</h3>
            <p className="text-3xl font-bold text-blue-600">{stats?.active_bookings || 0}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold text-gray-900">Total Bookings</h3>
            <p className="text-3xl font-bold text-green-600">{stats?.total_bookings || 0}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold text-gray-900">Available Areas</h3>
            <p className="text-3xl font-bold text-yellow-600">{stats?.available_areas || 0}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold text-gray-900">Available Slots</h3>
            <p className="text-3xl font-bold text-purple-600">{stats?.available_slots || 0}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Booking Form */}
          <div className="bg-white shadow rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Book Parking Slot</h3>
            <form onSubmit={handleBookingSubmit} className="space-y-4">
              {/* Area Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700">Select Area</label>
                <select
                  value={selectedArea?.id || ''}
                  onChange={(e) => {
                    const area = areas.find(a => a.id === parseInt(e.target.value));
                    if (area) handleAreaSelect(area);
                  }}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  required
                >
                  <option value="">Select an area</option>
                  {areas.map((area) => (
                    <option key={area.id} value={area.id}>
                      {area.name} ({area.available_slots}/{area.total_slots} available)
                    </option>
                  ))}
                </select>
              </div>

              {/* Slot Selection */}
              {selectedArea && (
                <div>
                  <label className="block text-sm font-medium text-gray-700">Select Slot</label>
                  <div className="mt-1 grid grid-cols-4 gap-2">
                    {slots.filter(slot => slot.status === 'available').map((slot) => (
                      <button
                        key={slot.id}
                        type="button"
                        onClick={() => setSelectedSlot(slot)}
                        className={`p-2 text-sm border rounded ${
                          selectedSlot?.id === slot.id
                            ? 'bg-blue-500 text-white border-blue-500'
                            : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                        }`}
                      >
                        {slot.label}
                        <div className="text-xs">${slot.hourly_rate}/hr</div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Vehicle Details */}
              <div>
                <label className="block text-sm font-medium text-gray-700">Vehicle Number</label>
                <input
                  type="text"
                  value={bookingForm.vehicleNumber}
                  onChange={(e) => setBookingForm({...bookingForm, vehicleNumber: e.target.value})}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="ABC-123"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Vehicle Type</label>
                <select
                  value={bookingForm.vehicleType}
                  onChange={(e) => setBookingForm({...bookingForm, vehicleType: e.target.value})}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="car">Car</option>
                  <option value="bike">Bike</option>
                  <option value="truck">Truck</option>
                  <option value="bus">Bus</option>
                  <option value="other">Other</option>
                </select>
              </div>

              {/* Date and Time */}
              <div>
                <label className="block text-sm font-medium text-gray-700">Date</label>
                <input
                  type="date"
                  value={bookingForm.startDate}
                  onChange={(e) => setBookingForm({...bookingForm, startDate: e.target.value})}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Start Time</label>
                  <input
                    type="time"
                    value={bookingForm.startTime}
                    onChange={(e) => setBookingForm({...bookingForm, startTime: e.target.value})}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">End Time</label>
                  <input
                    type="time"
                    value={bookingForm.endTime}
                    onChange={(e) => setBookingForm({...bookingForm, endTime: e.target.value})}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-md"
              >
                Book Slot
              </button>
            </form>
          </div>

          {/* My Bookings */}
          <div className="bg-white shadow rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">My Bookings</h3>
            <div className="space-y-4">
              {bookings.map((booking) => (
                <div key={booking.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-medium text-gray-900">{booking.vehicle_number}</p>
                      <p className="text-sm text-gray-600">{booking.area_name} - {booking.slot_label}</p>
                      <p className="text-sm text-gray-600">{booking.start_date} {booking.start_time} - {booking.end_time}</p>
                    </div>
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                      booking.status === 'active' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {booking.status}
                    </span>
                  </div>
                </div>
              ))}
              {bookings.length === 0 && (
                <p className="text-gray-500 text-center py-8">No bookings found</p>
              )}
            </div>
          </div>
        </div>

        {/* Available Areas */}
        <div className="bg-white shadow rounded-lg mt-8">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">Available Parking Areas</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {areas.map((area) => (
                <div key={area.id} className="border border-gray-200 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900">{area.name}</h4>
                  <p className="text-sm text-gray-600">{area.location}</p>
                  <div className="mt-2 space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Total Slots:</span>
                      <span className="font-medium">{area.total_slots}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Available:</span>
                      <span className="font-medium text-green-600">{area.available_slots}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Booked:</span>
                      <span className="font-medium text-orange-600">{area.booked_slots}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Occupied:</span>
                      <span className="font-medium text-red-600">{area.occupied_slots}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default UserDashboard;
