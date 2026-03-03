import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext_RealDatabase';
import { useParking } from '../contexts/ParkingContext_RealDatabase';
import { toast } from 'sonner';

const UserDashboard: React.FC = () => {
  const { currentUser, logout } = useAuth();
  const { areas, bookings, loadAreas, loadUserBookings, selectArea, loadSlots, createBooking, isLoading } = useParking();
  const [selectedAreaId, setSelectedAreaId] = useState<string>('');
  const [selectedSlotId, setSelectedSlotId] = useState<string>('');
  const [bookingForm, setBookingForm] = useState({
    vehicleNumber: '',
    vehicleType: 'car',
    startDate: '',
    startTime: '',
    endTime: ''
  });

  useEffect(() => {
    loadAreas();
    if (currentUser) {
      loadUserBookings(currentUser.id);
    }
  }, [loadAreas, loadUserBookings, currentUser]);

  const handleAreaSelect = (areaId: string) => {
    const area = areas.find(a => a.id === areaId);
    if (area) {
      selectArea(area);
      setSelectedAreaId(areaId);
      loadSlots(parseInt(areaId));
      setSelectedSlotId('');
    }
  };

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedAreaId || !selectedSlotId) {
      toast.error('Please select area and slot');
      return;
    }

    const bookingData = {
      userId: parseInt(currentUser?.id || '0'),
      areaId: parseInt(selectedAreaId),
      slotId: parseInt(selectedSlotId),
      vehicleNumber: bookingForm.vehicleNumber,
      vehicleType: bookingForm.vehicleType,
      startDate: bookingForm.startDate,
      startTime: bookingForm.startTime,
      endTime: bookingForm.endTime
    };

    const success = await createBooking(bookingData);
    if (success) {
      setBookingForm({
        vehicleNumber: '',
        vehicleType: 'car',
        startDate: '',
        startTime: '',
        endTime: ''
      });
      setSelectedSlotId('');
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
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Booking Form */}
          <div className="bg-white shadow rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Book Parking Slot</h3>
            <form onSubmit={handleBookingSubmit} className="space-y-4">
              {/* Area Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700">Select Area</label>
                <select
                  value={selectedAreaId}
                  onChange={(e) => handleAreaSelect(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  required
                >
                  <option value="">Select an area</option>
                  {areas.map((area) => (
                    <option key={area.id} value={area.id}>
                      {area.name} ({(area as any).availableSlots || 0}/{(area as any).totalSlots || 0} available)
                    </option>
                  ))}
                </select>
              </div>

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
                      <p className="font-medium text-gray-900">{booking.vehicleNumber}</p>
                      <p className="text-sm text-gray-600">{booking.areaName} - {booking.slotLabel}</p>
                      <p className="text-sm text-gray-600">{booking.startDate} {booking.startTime} - {booking.endTime}</p>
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
      </main>
    </div>
  );
};

export default UserDashboard;
